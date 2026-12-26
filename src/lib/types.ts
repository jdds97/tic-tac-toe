import { Board, GameState, Player } from '@/domain/types';

/** La partida tal como la ve el navegador. */
export interface GameView {
  gameId: string;
  tablero: Board;
  turno: Player;
  estadoJuego: GameState;
}

export type ActionResponse<T> =
  | { success: true; data: T }
  | { success: false; message: string };
