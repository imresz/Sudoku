import { BOARD_SIZE, JUMP_LOOKUP, PLAYER_COLORS } from './board';
import type { GameState, MoveResolution, Player } from './types';

export function createPlayers(names: string[]): Player[] {
  return names.map((name, index) => ({
    id: `player-${index + 1}`,
    name: name.trim() || `Player ${index + 1}`,
    color: PLAYER_COLORS[index % PLAYER_COLORS.length],
    position: 1,
  }));
}

export function createInitialGameState(names: string[]): GameState {
  const players = createPlayers(names);

  return {
    players,
    currentPlayerIndex: 0,
    phase: 'playing',
    lastRoll: null,
    lastAction: `${players[0]?.name ?? 'Player 1'} starts the game.`,
  };
}

export function getCurrentPlayer(state: GameState): Player {
  return state.players[state.currentPlayerIndex];
}

export function rollDie(random: () => number = Math.random): number {
  return Math.floor(random() * 6) + 1;
}

export function resolveTurn(state: GameState, roll: number): MoveResolution {
  const currentPlayer = getCurrentPlayer(state);
  const origin = currentPlayer.position;
  const attemptedPosition = origin + roll;
  const overshot = attemptedPosition > BOARD_SIZE;
  const path = overshot
    ? []
    : Array.from({ length: roll }, (_, index) => origin + index + 1);

  const landingPosition = overshot ? origin : attemptedPosition;
  const jumped = JUMP_LOOKUP.get(landingPosition);
  const finalPosition = jumped?.end ?? landingPosition;
  const winnerId = finalPosition === BOARD_SIZE ? currentPlayer.id : undefined;
  const nextPlayerIndex = winnerId
    ? state.currentPlayerIndex
    : (state.currentPlayerIndex + 1) % state.players.length;

  const summary = buildSummary(
    currentPlayer.name,
    roll,
    origin,
    overshot,
    landingPosition,
    jumped?.type,
    finalPosition,
    Boolean(winnerId),
  );

  return {
    roll,
    origin,
    attemptedPosition,
    path,
    finalPosition,
    jumped,
    overshot,
    winnerId,
    nextPlayerIndex,
    summary,
  };
}

export function applyMove(state: GameState, resolution: MoveResolution): GameState {
  const currentPlayer = getCurrentPlayer(state);
  const players = state.players.map((player) =>
    player.id === currentPlayer.id
      ? { ...player, position: resolution.finalPosition }
      : player,
  );

  return {
    players,
    currentPlayerIndex: resolution.nextPlayerIndex,
    phase: resolution.winnerId ? 'finished' : 'playing',
    lastRoll: resolution.roll,
    lastAction: resolution.summary,
    winnerId: resolution.winnerId,
  };
}

function buildSummary(
  playerName: string,
  roll: number,
  origin: number,
  overshot: boolean,
  landingPosition: number,
  jumpType: 'snake' | 'ladder' | undefined,
  finalPosition: number,
  isWinner: boolean,
): string {
  if (overshot) {
    return `${playerName} rolled ${roll} from ${origin} and needs an exact finish.`;
  }

  if (jumpType === 'ladder') {
    return `${playerName} rolled ${roll}, climbed a ladder from ${landingPosition} to ${finalPosition}${isWinner ? ', and won the game!' : '.'}`;
  }

  if (jumpType === 'snake') {
    return `${playerName} rolled ${roll} and slid down a snake from ${landingPosition} to ${finalPosition}.`;
  }

  if (isWinner) {
    return `${playerName} rolled ${roll} and reached ${finalPosition} to win the game!`;
  }

  return `${playerName} rolled ${roll} and moved from ${origin} to ${finalPosition}.`;
}