export type CellValue = null | 'X' | 'O';
export type Board = CellValue[][];
export type Player = 'jugador' | 'ia';
export type Result = Player | 'empate';
export type GameState = 'en_progreso' | 'victoria_jugador' | 'victoria_ia' | 'empate';

export interface Move {
  fila: number;
  columna: number;
}

export interface PlayerStats {
  victorias: number;
  empates: number;
  derrotas: number;
}

export interface GameStats {
  jugador: PlayerStats;
  ia: PlayerStats;
}
