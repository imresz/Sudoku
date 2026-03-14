export type CellValue = number | null;
export type SudokuGrid = CellValue[][];
export type Difficulty = 'easy' | 'medium' | 'hard';

const GRID_SIZE = 9;
const BOX_SIZE = 3;
const CLUES_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 40,
  medium: 32,
  hard: 28,
};

export const EXAMPLE_PUZZLE = [
  '530070000',
  '600195000',
  '098000060',
  '800060003',
  '400803001',
  '700020006',
  '060000280',
  '000419005',
  '000080079',
].join('');

export function createEmptyGrid(): SudokuGrid {
  return Array.from({ length: GRID_SIZE }, () => Array<CellValue>(GRID_SIZE).fill(null));
}

export function parsePuzzle(input: string): SudokuGrid {
  const normalized = input.replace(/[^0-9.]/g, '');

  if (normalized.length !== GRID_SIZE * GRID_SIZE) {
    throw new Error('Puzzle must contain exactly 81 cells.');
  }

  const grid = createEmptyGrid();

  for (let index = 0; index < normalized.length; index += 1) {
    const char = normalized[index];
    const row = Math.floor(index / GRID_SIZE);
    const col = index % GRID_SIZE;

    grid[row][col] = char === '.' || char === '0' ? null : Number(char);
  }

  return grid;
}

export function serializePuzzle(grid: SudokuGrid): string {
  return grid.flat().map((value) => value ?? '0').join('');
}

export function cloneGrid(grid: SudokuGrid): SudokuGrid {
  return grid.map((row) => [...row]);
}

export function isValidPlacement(
  grid: SudokuGrid,
  row: number,
  col: number,
  value: number,
): boolean {
  for (let index = 0; index < GRID_SIZE; index += 1) {
    if (index !== col && grid[row][index] === value) {
      return false;
    }

    if (index !== row && grid[index][col] === value) {
      return false;
    }
  }

  const boxRowStart = Math.floor(row / BOX_SIZE) * BOX_SIZE;
  const boxColStart = Math.floor(col / BOX_SIZE) * BOX_SIZE;

  for (let boxRow = boxRowStart; boxRow < boxRowStart + BOX_SIZE; boxRow += 1) {
    for (let boxCol = boxColStart; boxCol < boxColStart + BOX_SIZE; boxCol += 1) {
      if ((boxRow !== row || boxCol !== col) && grid[boxRow][boxCol] === value) {
        return false;
      }
    }
  }

  return true;
}

export function isValidGrid(grid: SudokuGrid): boolean {
  return grid.every((row, rowIndex) =>
    row.every((value, colIndex) => {
      if (value === null) {
        return true;
      }

      return isValidPlacement(grid, rowIndex, colIndex, value);
    }),
  );
}

function findBestEmptyCell(grid: SudokuGrid): { row: number; col: number; options: number[] } | null {
  let best: { row: number; col: number; options: number[] } | null = null;

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      if (grid[row][col] !== null) {
        continue;
      }

      const options: number[] = [];

      for (let value = 1; value <= GRID_SIZE; value += 1) {
        if (isValidPlacement(grid, row, col, value)) {
          options.push(value);
        }
      }

      if (options.length === 0) {
        return { row, col, options };
      }

      if (best === null || options.length < best.options.length) {
        best = { row, col, options };
      }
    }
  }

  return best;
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

function countSolutions(grid: SudokuGrid, limit = 2): number {
  if (!isValidGrid(grid)) {
    return 0;
  }

  const workingGrid = cloneGrid(grid);
  let count = 0;

  function search(): void {
    if (count >= limit) {
      return;
    }

    const next = findBestEmptyCell(workingGrid);

    if (next === null) {
      count += 1;
      return;
    }

    for (const value of next.options) {
      workingGrid[next.row][next.col] = value;
      search();
      workingGrid[next.row][next.col] = null;
    }
  }

  search();
  return count;
}

export function solveSudoku(grid: SudokuGrid): SudokuGrid | null {
  if (!isValidGrid(grid)) {
    return null;
  }

  const workingGrid = cloneGrid(grid);

  function search(): boolean {
    const next = findBestEmptyCell(workingGrid);

    if (next === null) {
      return true;
    }

    if (next.options.length === 0) {
      return false;
    }

    for (const value of next.options) {
      workingGrid[next.row][next.col] = value;

      if (search()) {
        return true;
      }
    }

    workingGrid[next.row][next.col] = null;
    return false;
  }

  return search() ? workingGrid : null;
}

export function generateSolvedGrid(): SudokuGrid {
  const grid = createEmptyGrid();

  function fill(): boolean {
    const next = findBestEmptyCell(grid);

    if (next === null) {
      return true;
    }

    for (const value of shuffle(next.options)) {
      grid[next.row][next.col] = value;

      if (fill()) {
        return true;
      }
    }

    grid[next.row][next.col] = null;
    return false;
  }

  if (!fill()) {
    throw new Error('Failed to generate a solved Sudoku grid.');
  }

  return grid;
}

export function generatePuzzle(difficulty: Difficulty = 'medium'): SudokuGrid {
  const solved = generateSolvedGrid();
  const puzzle = cloneGrid(solved);
  const positions = shuffle(
    Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => ({
      row: Math.floor(index / GRID_SIZE),
      col: index % GRID_SIZE,
    })),
  );

  let cluesRemaining = GRID_SIZE * GRID_SIZE;
  const targetClues = CLUES_BY_DIFFICULTY[difficulty];

  for (const position of positions) {
    if (cluesRemaining <= targetClues) {
      break;
    }

    const previous = puzzle[position.row][position.col];
    puzzle[position.row][position.col] = null;

    if (countSolutions(puzzle, 2) !== 1) {
      puzzle[position.row][position.col] = previous;
      continue;
    }

    cluesRemaining -= 1;
  }

  return puzzle;
}
