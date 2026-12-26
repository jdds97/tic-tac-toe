import { z } from 'zod';

const casilla = z.number().int().min(0).max(2);

export const MoveSchema = z.object({ fila: casilla, columna: casilla }, 'Movimiento inválido');

export const GameIdSchema = z.string('ID de juego inválido').min(1, 'ID de juego inválido');
