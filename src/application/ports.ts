import { GameEntity } from '@/domain/entities/Game';
import { StatsEntity } from '@/domain/entities/Stats';
import { Result } from '@/domain/types';

/** Lo que el juego necesita de una base de datos. MongoDB está en `infrastructure`. */
export interface GameRepository {
  nextId(): string;
  findById(id: string): Promise<GameEntity | null>;
  findActiveGame(): Promise<GameEntity | null>;
  save(game: GameEntity): Promise<void>;
}

export interface StatsRepository {
  find(): Promise<StatsEntity>;
  add(result: Result): Promise<void>;
}
