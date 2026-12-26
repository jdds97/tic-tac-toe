import { useCallback, useEffect, useState } from 'react';
import { GameStats } from '@/domain/types';
import {
  iniciarJuego,
  obtenerEstadisticas,
  realizarMovimientoIA,
  realizarMovimientoJugador,
  reiniciarJuego,
} from '@/lib/actions';
import { ActionResponse, GameView } from '@/lib/types';

const ESPERA_IA = 1200;
const ESPERA_NUEVA_PARTIDA = 3000;

/** Una acción del servidor, también cuando no hay red. */
async function pedir<T>(accion: Promise<ActionResponse<T>>): Promise<ActionResponse<T>> {
  try {
    return await accion;
  } catch {
    return { success: false, message: 'No hay conexión con el servidor' };
  }
}

export default function useGame() {
  const [partida, setPartida] = useState<GameView | null>(null);
  const [estadisticas, setEstadisticas] = useState<GameStats | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const gameId = partida?.gameId;
  const terminada = partida !== null && partida.estadoJuego !== 'en_progreso';
  const turnoIA = partida?.estadoJuego === 'en_progreso' && partida.turno === 'ia';

  const cargarEstadisticas = useCallback(async () => {
    const res = await pedir(obtenerEstadisticas());
    if (res.success) setEstadisticas(res.data);
    else setError(res.message);
  }, []);

  const recibir = useCallback((res: ActionResponse<GameView>) => {
    setCargando(false);
    setError(res.success ? null : res.message);
    if (res.success) setPartida(res.data);
  }, []);

  const reiniciar = useCallback(async () => {
    setCargando(true);
    recibir(await pedir(reiniciarJuego()));
  }, [recibir]);

  const jugar = async (fila: number, columna: number) => {
    if (!partida || cargando || terminada || turnoIA) return;
    setCargando(true);
    recibir(await pedir(realizarMovimientoJugador(partida.gameId, { fila, columna })));
  };

  useEffect(() => {
    void pedir(iniciarJuego()).then(recibir);
  }, [recibir]);

  useEffect(() => {
    if (!turnoIA || !gameId) return;
    const espera = setTimeout(async () => {
      setCargando(true);
      recibir(await pedir(realizarMovimientoIA(gameId)));
    }, ESPERA_IA);
    return () => clearTimeout(espera);
  }, [turnoIA, gameId, recibir]);

  // Al abrir y cada vez que termina una partida.
  useEffect(() => {
    if (gameId && !terminada) return;
    const espera = setTimeout(cargarEstadisticas);
    return () => clearTimeout(espera);
  }, [gameId, terminada, cargarEstadisticas]);

  useEffect(() => {
    if (!terminada) return;
    const espera = setTimeout(reiniciar, ESPERA_NUEVA_PARTIDA);
    return () => clearTimeout(espera);
  }, [terminada, reiniciar]);

  return { partida, estadisticas, cargando, error, jugar, reiniciar };
}
