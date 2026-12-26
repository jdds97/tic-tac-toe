import { Types } from 'mongoose';
import { GameRepository } from '@/application/ports';
import { GameEntity } from '@/domain/entities/Game';
import { connectToDatabase } from './connection';
import { GameModel, GameRecord } from './gameModel';

function toEntity(record: (GameRecord & { _id: Types.ObjectId }) | null): GameEntity | null {
  if (!record) return null;
  return new GameEntity(
    record._id.toString(),
    record.board,
    record.currentPlayer,
    record.state,
    record.winner ?? null
  );
}

export class MongoGameRepository implements GameRepository {
  nextId(): string {
    return new Types.ObjectId().toString();
  }

  async findById(id: string): Promise<GameEntity | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    await connectToDatabase();
    return toEntity(await GameModel.findById(id).lean());
  }

  async findActiveGame(): Promise<GameEntity | null> {
    await connectToDatabase();
    return toEntity(await GameModel.findOne({ state: 'en_progreso' }).sort({ createdAt: -1 }).lean());
  }

  async save({ id, board, currentPlayer, state, winner }: GameEntity): Promise<void> {
    await connectToDatabase();
    await GameModel.updateOne(
      { _id: id },
      { $set: { board, currentPlayer, state, winner } },
      { upsert: true, runValidators: true }
    );
  }
}
