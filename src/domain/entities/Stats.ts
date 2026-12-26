import { GameStats, Result } from '@/domain/types';

export class StatsEntity {
  constructor(
    public readonly playerWins = 0,
    public readonly aiWins = 0,
    public readonly draws = 0
  ) {}

  addResult(result: Result): StatsEntity {
    return new StatsEntity(
      this.playerWins + Number(result === 'jugador'),
      this.aiWins + Number(result === 'ia'),
      this.draws + Number(result === 'empate')
    );
  }

  toGameStats(): GameStats {
    return {
      jugador: { victorias: this.playerWins, empates: this.draws, derrotas: this.aiWins },
      ia: { victorias: this.aiWins, empates: this.draws, derrotas: this.playerWins },
    };
  }
}
