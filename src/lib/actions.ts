'use server';

import { ZodError } from 'zod';
import { GameService } from '@/application/GameService';
import { GameEntity } from '@/domain/entities/Game';
import { GameStats, Move } from '@/domain/types';
import { MongoGameRepository } from '@/infrastructure/mongo/MongoGameRepository';
import { MongoStatsRepository } from '@/infrastructure/mongo/MongoStatsRepository';
import { GameIdSchema, MoveSchema } from './schemas';
import { ActionResponse, GameView } from './types';

const service = new GameService(new MongoGameRepository(), new MongoStatsRepository());

const toView = (game: GameEntity): GameView => ({
  gameId: game.id,
  tablero: game.board,
  turno: game.currentPlayer,
  estadoJuego: game.state,
});

/** El navegador siempre recibe una respuesta: los datos o un mensaje. */
async function respond<T>(action: () => Promise<T>): Promise<ActionResponse<T>> {
  try {
    return { success: true, data: await action() };
  } catch (error) {
    if (error instanceof ZodError) return { success: false, message: error.issues[0].message };
    return { success: false, message: error instanceof Error ? error.message : String(error) };
  }
}

export async function iniciarJuego(): Promise<ActionResponse<GameView>> {
  return respond(async () => toView(await service.startGame()));
}

export async function reiniciarJuego(): Promise<ActionResponse<GameView>> {
  return respond(async () => toView(await service.restartGame()));
}

export async function realizarMovimientoJugador(gameId: string, movimiento: Move): Promise<ActionResponse<GameView>> {
  return respond(async () =>
    toView(await service.makePlayerMove(GameIdSchema.parse(gameId), MoveSchema.parse(movimiento)))
  );
}

export async function realizarMovimientoIA(gameId: string): Promise<ActionResponse<GameView>> {
  return respond(async () => toView(await service.makeAIMove(GameIdSchema.parse(gameId))));
}

export async function obtenerEstadisticas(): Promise<ActionResponse<GameStats>> {
  return respond(() => service.getStats());
}
