import { GameService } from '@/application/GameService';
import { GameRepository, StatsRepository } from '@/application/ports';
import { GameEntity } from '@/domain/entities/Game';
import { StatsEntity } from '@/domain/entities/Stats';

function montar() {
  const partidas = new Map<string, GameEntity>();
  let stats = new StatsEntity();
  let n = 0;
  const juegos: GameRepository = {
    nextId: () => `p${++n}`,
    findById: async id => partidas.get(id) ?? null,
    findActiveGame: async () =>
      [...partidas.values()].reverse().find(p => p.state === 'en_progreso') ?? null,
    save: async partida => void partidas.set(partida.id, partida),
  };
  const estadisticas: StatsRepository = {
    find: async () => stats,
    add: async result => void (stats = stats.addResult(result)),
  };
  return { servicio: new GameService(juegos, estadisticas), stats: () => stats, partidas };
}

/** X juega estas casillas y la máquina contesta mientras la partida siga. */
async function jugar(servicio: GameService, jugadas: [number, number][]) {
  let partida = await servicio.startGame();
  for (const [fila, columna] of jugadas) {
    partida = await servicio.makePlayerMove(partida.id, { fila, columna });
    if (!partida.isFinished()) partida = await servicio.makeAIMove(partida.id);
  }
  return partida;
}

describe('Una partida', () => {
  it('gana el jugador y suma una victoria', async () => {
    const { servicio, stats } = montar();
    const fin = await jugar(servicio, [[0, 0], [2, 2], [2, 0], [2, 1]]);
    expect(fin.state).toBe('victoria_jugador');
    expect(fin.winner).toBe('jugador');
    expect(stats()).toEqual(new StatsEntity(1, 0, 0));
  });

  it('gana la máquina y suma una derrota', async () => {
    const { servicio, stats } = montar();
    const fin = await jugar(servicio, [[0, 0], [0, 1], [1, 0]]);
    expect(fin.state).toBe('victoria_ia');
    expect(fin.winner).toBe('ia');
    expect(stats()).toEqual(new StatsEntity(0, 1, 0));
  });

  it('empata y no gana nadie', async () => {
    const { servicio, stats } = montar();
    const fin = await jugar(servicio, [[1, 1], [0, 1], [2, 0], [1, 2], [2, 2]]);
    expect(fin.state).toBe('empate');
    expect(fin.winner).toBeNull();
    expect(stats()).toEqual(new StatsEntity(0, 0, 1));
  });

  it('rechaza una casilla ocupada sin cambiar nada', async () => {
    const { servicio, partidas, stats } = montar();
    const partida = await jugar(servicio, [[0, 0]]);
    await expect(servicio.makePlayerMove(partida.id, { fila: 0, columna: 0 }))
      .rejects.toThrow('Movimiento no válido');
    expect(partidas.get(partida.id)).toBe(partida);
    expect(stats()).toEqual(new StatsEntity());
  });

  it('respeta los turnos', async () => {
    const { servicio } = montar();
    const partida = await servicio.startGame();
    await expect(servicio.makeAIMove(partida.id)).rejects.toThrow('No es el turno de la IA');
    await servicio.makePlayerMove(partida.id, { fila: 0, columna: 0 });
    await expect(servicio.makePlayerMove(partida.id, { fila: 0, columna: 1 }))
      .rejects.toThrow('No es el turno del jugador');
  });

  it('no deja jugar en una partida terminada o que no existe', async () => {
    const { servicio } = montar();
    const fin = await jugar(servicio, [[0, 0], [2, 2], [2, 0], [2, 1]]);
    await expect(servicio.makePlayerMove(fin.id, { fila: 1, columna: 1 }))
      .rejects.toThrow('El juego ya ha terminado');
    await expect(servicio.makePlayerMove('otra', { fila: 1, columna: 1 }))
      .rejects.toThrow('Juego no encontrado');
  });

  it('rechaza una casilla fuera del tablero', async () => {
    const { servicio } = montar();
    const partida = await servicio.startGame();
    for (const move of [{ fila: 3, columna: 0 }, { fila: 0, columna: -1 }]) {
      await expect(servicio.makePlayerMove(partida.id, move)).rejects.toThrow('Movimiento no válido');
    }
  });

  it('sigue la partida abierta, y al reiniciar crea otra solo si ya se ha jugado', async () => {
    const { servicio } = montar();
    const primera = await servicio.startGame();
    expect((await servicio.restartGame()).id).toBe(primera.id);
    await servicio.makePlayerMove(primera.id, { fila: 0, columna: 0 });
    expect((await servicio.startGame()).id).toBe(primera.id);
    expect((await servicio.restartGame()).id).not.toBe(primera.id);
  });
});
