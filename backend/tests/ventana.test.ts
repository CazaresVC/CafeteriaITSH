import { afterEach, describe, expect, it } from 'vitest';
import { env } from '../src/config/env';
import { dentroDeVentana, fechaRecoleccion } from '../src/services/ventana.service';

const envMutable = env as unknown as {
  pedidoVentanaInicio: string;
  pedidoVentanaFin: string;
  pedidoAnticipacionMin: number;
};

const original = {
  inicio: envMutable.pedidoVentanaInicio,
  fin: envMutable.pedidoVentanaFin,
  anticipacion: envMutable.pedidoAnticipacionMin,
};

afterEach(() => {
  envMutable.pedidoVentanaInicio = original.inicio;
  envMutable.pedidoVentanaFin = original.fin;
  envMutable.pedidoAnticipacionMin = original.anticipacion;
});

describe('ventana de pedidos fail-closed', () => {
  it('cierra la ventana si el inicio es inválido', () => {
    envMutable.pedidoVentanaInicio = '25:00';
    expect(dentroDeVentana(new Date('2026-11-28T12:00:00'))).toBe(false);
    expect(() => fechaRecoleccion(new Date('2026-11-28T12:00:00'))).toThrow();
  });

  it('cierra la ventana si la anticipación no es válida', () => {
    envMutable.pedidoAnticipacionMin = Number.NaN;
    expect(dentroDeVentana(new Date('2026-11-28T12:00:00'))).toBe(false);
    expect(() => fechaRecoleccion(new Date('2026-11-28T12:00:00'))).toThrow();
  });

  it('cierra la ventana si el fin es menor al inicio', () => {
    envMutable.pedidoVentanaInicio = '18:00';
    envMutable.pedidoVentanaFin = '09:00';
    expect(dentroDeVentana(new Date('2026-11-28T12:00:00'))).toBe(false);
  });

  it('respeta una ventana válida', () => {
    envMutable.pedidoVentanaInicio = '10:00';
    envMutable.pedidoVentanaFin = '20:00';
    envMutable.pedidoAnticipacionMin = 30;
    expect(dentroDeVentana(new Date('2026-11-28T12:00:00'))).toBe(true);
    expect(dentroDeVentana(new Date('2026-11-28T21:00:00'))).toBe(false);
  });
});
