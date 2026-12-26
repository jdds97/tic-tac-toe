import { StatsRepository } from '@/application/ports';
import { StatsEntity } from '@/domain/entities/Stats';
import { Result } from '@/domain/types';
import { connectToDatabase } from './connection';
import { StatsModel } from './statsModel';

const COUNTER = { jugador: 'playerWins', ia: 'aiWins', empate: 'draws' } as const;

export class MongoStatsRepository implements StatsRepository {
  async find(): Promise<StatsEntity> {
    await connectToDatabase();
    const stats = await StatsModel.findOne().lean();
    return new StatsEntity(stats?.playerWins, stats?.aiWins, stats?.draws);
  }

  /** Suma en la base de datos, para que dos partidas que acaban a la vez cuenten las dos. */
  async add(result: Result): Promise<void> {
    await connectToDatabase();
    await StatsModel.updateOne(
      {},
      { $inc: { [COUNTER[result]]: 1, totalGames: 1 } },
      { upsert: true }
    );
  }
}
