import type { NextFunction, Request, RequestHandler, Response } from 'express';
import * as privacidadService from '../services/privacidad.service';
import type { ConsentimientoInput } from '../utils/schemas';

function idUsuario(req: Request): number {
  if (!req.usuario) {
    throw new Error('Ruta de privacidad sin autenticación');
  }
  return req.usuario.id;
}

export const exportar: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    res.status(200).json(await privacidadService.exportar(idUsuario(req)));
  } catch (error) {
    next(error);
  }
};

export const anonimizar: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    res.status(200).json(await privacidadService.anonimizar(idUsuario(req)));
  } catch (error) {
    next(error);
  }
};

export const actualizarConsentimiento: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { version, acepta } = req.body as ConsentimientoInput;
    res.status(200).json(await privacidadService.actualizarConsentimiento(idUsuario(req), version, acepta));
  } catch (error) {
    next(error);
  }
};
