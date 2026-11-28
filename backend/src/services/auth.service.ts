import type { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { conTransaccion, query } from '../config/db';
import { env } from '../config/env';
import { ErrorConflicto, ErrorCredenciales, ErrorNoEncontrado } from '../utils/errors';
import { hashPassword, verificarPassword } from '../utils/password';
import { esRolValido } from '../utils/roles';
import type { UsuarioPublico } from '../tipos';

// Hash señuelo: se compara cuando el correo no existe para igualar el tiempo
// de respuesta y no revelar si la cuenta existe (comparación de tiempo constante).
const HASH_SEÑUELO = '$2a$10$7pf6JsockZK6/w9GDrOGAecDXKFsHHz8uBbUpvEbLe58AJGRpvQPy';
const MAX_INTENTOS = 8;
const VENTANA_BLOQUEO_MS = 5 * 60 * 1000;
const RETARDO_FALLO_MS = 300;

interface RegistroIntentos {
  conteo: number;
  hasta: number;
}

const intentosPorCorreo = new Map<string, RegistroIntentos>();

function claveCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}

function retardoFallo(): Promise<void> {
  if (env.nodeEnv === 'test') return Promise.resolve();
  return new Promise((resolver) => setTimeout(resolver, RETARDO_FALLO_MS));
}

function registrarFallo(clave: string): void {
  const ahora = Date.now();
  const registro = intentosPorCorreo.get(clave);
  const conteo = (registro && ahora < registro.hasta ? registro.conteo : 0) + 1;
  intentosPorCorreo.set(clave, { conteo, hasta: ahora + VENTANA_BLOQUEO_MS });
}

function estaBloqueado(clave: string): boolean {
  const registro = intentosPorCorreo.get(clave);
  if (!registro) return false;
  if (Date.now() >= registro.hasta) {
    intentosPorCorreo.delete(clave);
    return false;
  }
  return registro.conteo >= MAX_INTENTOS;
}

interface FilaUsuario extends RowDataPacket {
  id: number;
  nombre: string;
  correo: string;
  password_hash: string;
  activo: number;
  rol: string;
}

const SELECT_USUARIO = `
  SELECT u.id, u.nombre, u.correo, u.password_hash, u.activo, r.nombre AS rol
    FROM usuario u
    JOIN rol r ON r.id = u.rol_id`;

function aUsuarioPublico(fila: FilaUsuario): UsuarioPublico {
  if (!esRolValido(fila.rol)) {
    throw new Error(`Rol desconocido en base de datos: ${fila.rol}`);
  }
  return {
    id: fila.id,
    nombre: fila.nombre,
    correo: fila.correo,
    rol: fila.rol,
    activo: Boolean(fila.activo),
  };
}

export async function obtenerRolId(nombre: string): Promise<number> {
  const filas = await query<RowDataPacket[]>(
    'SELECT id FROM rol WHERE nombre = ? LIMIT 1',
    [nombre],
  );
  const fila = filas[0] as { id?: number } | undefined;
  if (!fila || typeof fila.id !== 'number') {
    throw new Error(`Rol no encontrado en la base de datos: ${nombre}`);
  }
  return fila.id;
}

export async function autenticar(correo: string, password: string): Promise<UsuarioPublico> {
  const clave = claveCorreo(correo);
  if (estaBloqueado(clave)) {
    throw new ErrorCredenciales();
  }
  const filas = await query<FilaUsuario[]>(
    `${SELECT_USUARIO} WHERE u.correo = ? LIMIT 1`,
    [correo],
  );
  const fila = filas[0];
  if (!fila) {
    await verificarPassword(password, HASH_SEÑUELO);
    registrarFallo(clave);
    await retardoFallo();
    throw new ErrorCredenciales();
  }
  const coincide = await verificarPassword(password, fila.password_hash);
  if (!coincide || !fila.activo) {
    registrarFallo(clave);
    await retardoFallo();
    throw new ErrorCredenciales();
  }
  intentosPorCorreo.delete(clave);
  return aUsuarioPublico(fila);
}

export async function obtenerPorId(id: number): Promise<UsuarioPublico> {
  const filas = await query<FilaUsuario[]>(`${SELECT_USUARIO} WHERE u.id = ? LIMIT 1`, [id]);
  const fila = filas[0];
  if (!fila) {
    throw new ErrorNoEncontrado('Usuario no encontrado');
  }
  return aUsuarioPublico(fila);
}

export async function registrarCliente(
  nombre: string,
  correo: string,
  password: string,
  versionAviso: string,
): Promise<UsuarioPublico> {
  const hash = await hashPassword(password);

  return conTransaccion(async (conn) => {
    const [existentes] = await conn.execute<RowDataPacket[]>(
      'SELECT id FROM usuario WHERE correo = ? LIMIT 1',
      [correo],
    );
    if (existentes.length > 0) {
      throw new ErrorConflicto('El correo ya está en uso');
    }

    const [roles] = await conn.execute<RowDataPacket[]>(
      'SELECT id FROM rol WHERE nombre = ? LIMIT 1',
      ['usuario'],
    );
    const rolId = roles[0]?.id;
    if (typeof rolId !== 'number') {
      throw new ErrorConflicto('El rol cliente no está configurado');
    }

    const [resultado] = await conn.execute<ResultSetHeader>(
      `INSERT INTO usuario (nombre, correo, password_hash, rol_id)
       VALUES (?, ?, ?, ?)`,
      [nombre, correo, hash, rolId],
    );

    await conn.execute<ResultSetHeader>(
      `INSERT INTO consentimiento (usuario_id, tipo, version, aceptado_en)
       VALUES (?, 'aviso_privacidad', ?, NOW())`,
      [resultado.insertId, versionAviso],
    );
    await conn.execute<ResultSetHeader>(
      `UPDATE usuario SET consentimiento_version = ?, consentimiento_en = NOW()
        WHERE id = ?`,
      [versionAviso, resultado.insertId],
    );

    return {
      id: resultado.insertId,
      nombre,
      correo,
      rol: 'usuario',
      activo: true,
    };
  });
}
