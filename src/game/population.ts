import type { Character, Role } from '../types';

export interface PopulationCounts {
  rock: number;
  paper: number;
  scissors: number;
}

export function getPopulation(characters: Character[]): PopulationCounts {
  const counts: PopulationCounts = { rock: 0, paper: 0, scissors: 0 };
  for (const character of characters) counts[character.role]++;
  return counts;
}

export function countMatchingBots(characters: Character[], role: Role): number {
  return characters.filter((character) => !character.isPlayer && character.role === role).length;
}
