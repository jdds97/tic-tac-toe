'use client';

import { FaRedo } from 'react-icons/fa';
import GameBoard from '@/components/GameBoard';
import GameStats from '@/components/GameStats';
import GameStatus from '@/components/GameStatus';
import { Board } from '@/domain/types';
import useGame from '@/hooks/useGame';

const TABLERO_VACIO: Board = [
  [null, null, null],
  [null, null, null],
  [null, null, null],
];

export default function Home() {
  const { partida, estadisticas, cargando, error, jugar, reiniciar } = useGame();
  const turno = partida?.turno ?? 'jugador';
  const estadoJuego = partida?.estadoJuego ?? 'en_progreso';

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-start p-4 sm:p-8 bg-gradient-to-br from-blue-200 via-purple-100 to-pink-100 animate-bg">
      <h1 className="text-5xl font-extrabold mb-8 text-center text-gray-900 drop-shadow-lg tracking-tight">Tres en Raya</h1>
      <GameStatus estadoJuego={estadoJuego} turno={turno} error={error} />
      <div className="flex flex-col md:flex-row w-full max-w-4xl gap-10 items-start justify-center mt-8">
        <div className="flex-1 flex flex-col items-center md:items-end w-full max-w-md">
          <GameBoard
            tablero={partida?.tablero ?? TABLERO_VACIO}
            bloqueado={cargando || turno === 'ia' || estadoJuego !== 'en_progreso'}
            pensando={cargando && turno === 'ia' && estadoJuego === 'en_progreso'}
            jugar={jugar}
          />
          <div className="flex justify-center w-full mt-8">
            <button
              className="py-3 px-8 max-w-xs w-full cursor-pointer bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xl font-bold rounded-full shadow-lg hover:scale-105 hover:from-blue-600 hover:to-purple-600 transition-all flex items-center justify-center gap-3 disabled:opacity-60 btn-pulse btn-press btn-tooltip"
              data-tooltip="Reinicia la partida"
              onClick={reiniciar}
              disabled={cargando}
              aria-label="Reiniciar Juego"
              type="button"
            >
              {cargando ? (
                <span className="spinner" aria-label="Cargando" />
              ) : (
                <FaRedo className="text-2xl animate-spin-slow drop-shadow" />
              )}
              <span className="font-bold tracking-wide text-xl">Reiniciar Juego</span>
            </button>
          </div>
        </div>
        <div className="flex-1 flex justify-center md:justify-start w-full max-w-sm mt-10 md:mt-0">
          <GameStats estadisticas={estadisticas} />
        </div>
      </div>
    </main>
  );
}
