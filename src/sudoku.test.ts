import { describe, expect, it } from 'vitest';
import {
  EXAMPLE_PUZZLE,
  generatePuzzle,
  generateSolvedGrid,
  isValidGrid,
  parsePuzzle,
  solveSudoku,
} from './sudoku';

describe('solveSudoku', () => {
  it('solves the example puzzle', () => {
    const result = solveSudoku(parsePuzzle(EXAMPLE_PUZZLE));

    expect(result).not.toBeNull();
    expect(result?.[0]).toEqual([5, 3, 4, 6, 7, 8, 9, 1, 2]);
    expect(result?.[8]).toEqual([3, 4, 5, 2, 8, 6, 1, 7, 9]);
  });

  it('returns null for an invalid puzzle', () => {
    const invalid = parsePuzzle(EXAMPLE_PUZZLE);
    invalid[0][1] = 5;

    expect(isValidGrid(invalid)).toBe(false);
    expect(solveSudoku(invalid)).toBeNull();
  });
});

describe('generation', () => {
  it('creates a valid solved grid', () => {
    const solved = generateSolvedGrid();

    expect(isValidGrid(solved)).toBe(true);
    expect(solved.every((row) => row.every((cell) => cell !== null))).toBe(true);
  });

  it('creates a solvable puzzle with blanks', () => {
    const puzzle = generatePuzzle('medium');
    const solved = solveSudoku(puzzle);
    const blankCount = puzzle.flat().filter((cell) => cell === null).length;

    expect(isValidGrid(puzzle)).toBe(true);
    expect(blankCount).toBeGreaterThan(0);
    expect(solved).not.toBeNull();
  });
});
