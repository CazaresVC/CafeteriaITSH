import { env } from '../config/env';
import { ErrorDeDominio } from '../utils/errors';

function aMinutos(hhmm: string): number | null {
  const coincidencia = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!coincidencia) {
    return null;
  }
  const horas = Number(coincidencia[1]);
  const minutos = Number(coincidencia[2]);
  if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) {
    return null;
  }
  return horas * 60 + minutos;
}

function anticipacionValida(): boolean {
  return Number.isInteger(env.pedidoAnticipacionMin) && env.pedidoAnticipacionMin >= 0;
}

export function dentroDeVentana(ahora: Date = new Date()): boolean {
  const inicio = aMinutos(env.pedidoVentanaInicio);
  const fin = aMinutos(env.pedidoVentanaFin);
  if (inicio === null || fin === null || !anticipacionValida()) {
    return false;
  }
  const limite = fin - env.pedidoAnticipacionMin;
  if (fin < inicio || limite < inicio) {
    return false;
  }
  const actual = ahora.getHours() * 60 + ahora.getMinutes();
  return actual >= inicio && actual <= limite;
}

export function fechaRecoleccion(ahora: Date = new Date()): Date {
  const inicio = aMinutos(env.pedidoVentanaInicio);
  const fin = aMinutos(env.pedidoVentanaFin);
  if (inicio === null || fin === null || !anticipacionValida()) {
    throw new ErrorDeDominio(
      'CONFIGURACION_VENTANA_INVALIDA',
      500,
      'La ventana de pedidos no está configurada correctamente',
    );
  }
  const recoleccion = new Date(ahora);
  recoleccion.setHours(Math.floor(fin / 60), fin % 60, 0, 0);
  if (recoleccion.getTime() <= ahora.getTime()) {
    recoleccion.setMinutes(recoleccion.getMinutes() + env.pedidoAnticipacionMin);
  }
  return recoleccion;
}
