import { Player } from './types';

/**
 * Asegura que el valor de turno es válido
 */
export function turnoSeguro(turno: any): Player {
  return turno === 'jugador' || turno === 'ia' ? turno : 'jugador';
}
