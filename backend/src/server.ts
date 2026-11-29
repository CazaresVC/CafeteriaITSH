import app from './app';
import { env } from './config/env';
import { cerrarPool } from './config/db';

const servidor = app.listen(env.port, () => {
  console.log(`API de Cafetería ITSH escuchando en http://localhost:${env.port}`);
});

let apagando = false;

async function apagar(senal: string): Promise<void> {
  if (apagando) return;
  apagando = true;

  console.log(`\nRecibida señal ${senal}; cerrando servidor...`);

  const limite = setTimeout(() => {
    console.error('El cierre controlado superó el tiempo límite; forzando salida');
    process.exit(1);
  }, 10_000);
  limite.unref();

  servidor.close(async (error) => {
    clearTimeout(limite);
    if (error) {
      console.error('Error al cerrar el servidor');
      process.exit(1);
      return;
    }
    try {
      await cerrarPool();
      process.exit(0);
    } catch {
      console.error('Error al cerrar el pool de MySQL');
      process.exit(1);
    }
  });
}

process.on('SIGINT', () => void apagar('SIGINT'));
process.on('SIGTERM', () => void apagar('SIGTERM'));
