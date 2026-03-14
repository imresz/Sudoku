import { useState } from 'react';
import {
  EXAMPLE_PUZZLE,
  createEmptyGrid,
  generatePuzzle,
  isValidGrid,
  parsePuzzle,
  solveSudoku,
  type Difficulty,
  type SudokuGrid,
} from './sudoku';

function App() {
  const [grid, setGrid] = useState<SudokuGrid>(() => parsePuzzle(EXAMPLE_PUZZLE));
  const [message, setMessage] = useState('Edit the puzzle and click solve.');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');

  function updateCell(row: number, col: number, rawValue: string) {
    if (!/^[1-9]?$/.test(rawValue)) {
      return;
    }

    setGrid((current) =>
      current.map((currentRow, rowIndex) =>
        currentRow.map((cell, colIndex) => {
          if (rowIndex !== row || colIndex !== col) {
            return cell;
          }

          return rawValue === '' ? null : Number(rawValue);
        }),
      ),
    );

    setMessage('Puzzle updated.');
  }

  function handleSolve() {
    if (!isValidGrid(grid)) {
      setMessage('This puzzle has conflicting numbers.');
      return;
    }

    const solved = solveSudoku(grid);

    if (!solved) {
      setMessage('No solution exists for this puzzle.');
      return;
    }

    setGrid(solved);
    setMessage('Solved.');
  }

  function handleClear() {
    setGrid(createEmptyGrid());
    setMessage('Grid cleared.');
  }

  function handleLoadExample() {
    setGrid(parsePuzzle(EXAMPLE_PUZZLE));
    setMessage('Example puzzle loaded.');
  }

  function handleGenerate() {
    setGrid(generatePuzzle(difficulty));
    setMessage(`Generated a ${difficulty} puzzle.`);
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">Logic Puzzle Solver</p>
        <h1>Sudoku</h1>
        <p className="intro">
          Enter digits 1-9, leave blanks for unknown cells, and let the solver finish the board.
        </p>
      </section>

      <section className="workspace">
        <div className="toolbar">
          <label className="difficulty-picker">
            Difficulty
            <select
              onChange={(event) => setDifficulty(event.target.value as Difficulty)}
              value={difficulty}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </label>
        </div>

        <div className="board" aria-label="Sudoku grid" role="grid">
          {grid.map((row, rowIndex) =>
            row.map((value, colIndex) => {
              const thickRight = (colIndex + 1) % 3 === 0 && colIndex !== 8;
              const thickBottom = (rowIndex + 1) % 3 === 0 && rowIndex !== 8;

              return (
                <input
                  key={`${rowIndex}-${colIndex}`}
                  aria-label={`Row ${rowIndex + 1} column ${colIndex + 1}`}
                  className={`cell${thickRight ? ' cell-right' : ''}${thickBottom ? ' cell-bottom' : ''}`}
                  inputMode="numeric"
                  maxLength={1}
                  onChange={(event) => updateCell(rowIndex, colIndex, event.target.value)}
                  value={value ?? ''}
                />
              );
            }),
          )}
        </div>

        <div className="controls">
          <button onClick={handleGenerate} type="button">
            Generate
          </button>
          <button onClick={handleSolve} type="button">
            Solve
          </button>
          <button onClick={handleLoadExample} type="button">
            Load Example
          </button>
          <button className="ghost" onClick={handleClear} type="button">
            Clear
          </button>
        </div>

        <p className="status" aria-live="polite">
          {message}
        </p>
      </section>
    </main>
  );
}

export default App;
