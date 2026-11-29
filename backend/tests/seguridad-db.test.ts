import { describe, expect, it } from 'vitest';
import { validarEntornoIntegracion } from './seguridad-db';

describe('validarEntornoIntegracion', () => {
  it('rechaza la ausencia de DATABASE_URL_TEST', () => {
    expect(() => validarEntornoIntegracion()).toThrow('DATABASE_URL_TEST es obligatoria');
  });

  it('acepta una base de datos sufijada _test', () => {
    const url = 'mysql://usuario:clave@127.0.0.1:3306/cafe_itsh_test';
    expect(validarEntornoIntegracion({ databaseUrlTest: url })).toBe(url);
  });

  it('rechaza explícitamente NODE_ENV=production', () => {
    expect(() => validarEntornoIntegracion({ nodeEnv: 'production' })).toThrow(
      'prohibidas en producción',
    );
  });

  it('rechaza una base de datos de producción aunque esté en localhost', () => {
    expect(() =>
      validarEntornoIntegracion({
        databaseUrlTest: 'mysql://root:root@127.0.0.1:3306/cafe_itsh_prod',
      }),
    ).toThrow('sufijada _test');
  });

  it('rechaza bases sin sufijo _test', () => {
    expect(() =>
      validarEntornoIntegracion({
        databaseUrlTest: 'mysql://root:root@127.0.0.1:3306/cafe_itsh',
      }),
    ).toThrow('sufijada _test');
  });

  it('rechaza anfitriones remotos', () => {
    expect(() =>
      validarEntornoIntegracion({
        databaseUrlTest: 'mysql://usuario:clave@db.ejemplo.com:3306/cafe_itsh_test',
      }),
    ).toThrow('anfitrión de pruebas');
  });

  it('rechaza URLs inválidas', () => {
    expect(() => validarEntornoIntegracion({ databaseUrlTest: 'no-es-una-url' })).toThrow(
      'no es una URL válida',
    );
  });
});
