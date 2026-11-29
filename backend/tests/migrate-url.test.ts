import { describe, expect, it } from 'vitest';
import { resolverUrlMigracion } from '../src/db/migrate';

describe('resolverUrlMigracion', () => {
  it('usa DATABASE_URL fuera de producción cuando no hay URL de migración', () => {
    expect(
      resolverUrlMigracion({
        esProduccion: false,
        databaseUrl: 'mysql://app:app@db:3306/cafe_itsh_test',
        databaseUrlMigracion: null,
      }),
    ).toBe('mysql://app:app@db:3306/cafe_itsh_test');
  });

  it('permite expresar la URL de migración fuera de producción', () => {
    expect(
      resolverUrlMigracion({
        esProduccion: false,
        databaseUrl: 'mysql://app:app@db:3306/cafe_itsh',
        databaseUrlMigracion: 'mysql://migrate:migrate@db:3306/cafe_itsh',
      }),
    ).toBe('mysql://migrate:migrate@db:3306/cafe_itsh');
  });

  it('exige URL de migración en producción', () => {
    expect(() =>
      resolverUrlMigracion({
        esProduccion: true,
        databaseUrl: 'mysql://app:app@db:3306/cafe_itsh_prod',
        databaseUrlMigracion: null,
      }),
    ).toThrow('DATABASE_URL_MIGRACION');
  });

  it('rechaza que el usuario de migración sea el de ejecución', () => {
    const url = 'mysql://app:app@db:3306/cafe_itsh_prod';
    expect(() =>
      resolverUrlMigracion({
        esProduccion: true,
        databaseUrl: url,
        databaseUrlMigracion: url,
      }),
    ).toThrow('distinto');
  });

  it('usa la URL de migración en producción cuando es distinta', () => {
    expect(
      resolverUrlMigracion({
        esProduccion: true,
        databaseUrl: 'mysql://app:app@db:3306/cafe_itsh_prod',
        databaseUrlMigracion: 'mysql://migrate:migrate@db:3306/cafe_itsh_prod',
      }),
    ).toBe('mysql://migrate:migrate@db:3306/cafe_itsh_prod');
  });
});
