import { GameRepository, StatsRepository } from '@/application/ports';
import { GameEntity } from '@/domain/entities/Game';
import { GameRules } from '@/domain/rules/GameRules';
import { GameStats, Move } from '@/domain/types';

export class GameService {
  constructor(
    private readonly games: GameRepository,
    private readonly stats: StatsRepository
  ) {}

  /** Sigue la partida abierta, si hay una. */
  async startGame(): Promise<GameEntity> {
    return (await this.games.findActiveGame()) ?? this.createGame();
  }

  /** Una partida sin jugadas ya sirve como partida nueva. */
  async restartGame(): Promise<GameEntity> {
    const active = await this.games.findActiveGame();
    return active?.isEmpty() ? active : this.createGame();
  }

  async makePlayerMove(gameId: string, move: Move): Promise<GameEntity> {
    const game = await this.findGame(gameId);
    return this.saveTurn(game.play('jugador', move));
  }

  async makeAIMove(gameId: string): Promise<GameEntity> {
    const game = await this.findGame(gameId);
    const move = GameRules.getBestMove(game.board);
    if (!move) throw new Error('No hay movimientos disponibles para la IA');
    return this.saveTurn(game.play('ia', move));
  }

  async getStats(): Promise<GameStats> {
    return (await this.stats.find()).toGameStats();
  }

  private async createGame(): Promise<GameEntity> {
    const game = GameEntity.createNew(this.games.nextId());
    await this.games.save(game);
    return game;
  }

  private async findGame(id: string): Promise<GameEntity> {
    const game = await this.games.findById(id);
    if (!game) throw new Error('Juego no encontrado');
    return game;
  }

  private async saveTurn(game: GameEntity): Promise<GameEntity> {
    await this.games.save(game);
    if (game.result) await this.stats.add(game.result);
    return game;
  }
}
