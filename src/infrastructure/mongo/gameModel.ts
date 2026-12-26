import mongoose, { InferSchemaType, Model, Schema } from 'mongoose';
import { Board } from '@/domain/types';

const isBoard = (board: unknown): boolean =>
  Array.isArray(board) &&
  board.length === 3 &&
  board.every(row =>
    Array.isArray(row) &&
    row.length === 3 &&
    row.every(cell => cell === null || cell === 'X' || cell === 'O')
  );

const gameSchema = new Schema({
  board: {
    type: Schema.Types.Mixed,
    required: true,
    validate: {
      validator: isBoard,
      message: 'El tablero debe ser una matriz 3x3 con valores null, "X" o "O"',
    },
  },
  currentPlayer: { type: String, enum: ['jugador', 'ia'] as const, required: true },
  state: {
    type: String,
    enum: ['en_progreso', 'victoria_jugador', 'victoria_ia', 'empate'] as const,
    required: true,
  },
  winner: { type: String, enum: ['jugador', 'ia', null] as const, default: null },
}, { timestamps: true });

export type GameRecord = Omit<InferSchemaType<typeof gameSchema>, 'board'> & { board: Board };

// En desarrollo, Next.js recarga este archivo y el modelo ya existe.
export const GameModel =
  (mongoose.models.Game as Model<GameRecord>) ?? mongoose.model<GameRecord>('Game', gameSchema as unknown as Schema<GameRecord>);
