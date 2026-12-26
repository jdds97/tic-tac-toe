import { GameRules } from '@/domain/rules/GameRules';
import { Board, GameState, Move, Player, Result } from '@/domain/types';

const NOMBRE_DEL_TURNO = { jugador: 'del jugador', ia: 'de la IA' } as const;

/** Una partida. No cambia nunca: cada jugada devuelve una partida nueva. */
export class GameEntity {
  constructor(
    public readonly id: string,
    public readonly board: Board,
    public readonly currentPlayer: Player,
    public readonly state: GameState,
    public readonly winner: Player | null = null
  ) {}

  static createNew(id: string): GameEntity {
    const emptyBoard: Board = [
      [null, null, null],
      [null, null, null],
      [null, null, null],
    ];
    return new GameEntity(id, emptyBoard, 'jugador', 'en_progreso');
  }

  play(player: Player, move: Move): GameEntity {
    if (this.isFinished()) throw new Error('El juego ya ha terminado');
    if (this.currentPlayer !== player) throw new Error(`No es el turno ${NOMBRE_DEL_TURNO[player]}`);
    if (this.board[move.fila]?.[move.columna] !== null) throw new Error('Movimiento no válido');

    const board = this.board.map(row => [...row]);
    board[move.fila][move.columna] = player === 'jugador' ? 'X' : 'O';

    const state = GameRules.getGameState(board);
    if (state === 'en_progreso') {
      return new GameEntity(this.id, board, player === 'jugador' ? 'ia' : 'jugador', state);
    }
    return new GameEntity(this.id, board, player, state, state === 'empate' ? null : player);
  }

  /** Quién ganó, `empate`, o nada si la partida sigue. */
  get result(): Result | null {
    if (!this.isFinished()) return null;
    return this.winner ?? 'empate';
  }

  isFinished(): boolean {
    return this.state !== 'en_progreso';
  }

  isEmpty(): boolean {
    return this.board.every(row => row.every(cell => cell === null));
  }
}
