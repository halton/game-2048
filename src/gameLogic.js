// 2048 Game Logic

export const BOARD_SIZE = 4;

export function createEmptyBoard() {
  return Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(0));
}

export function addRandomTile(board) {
  const empty = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return board;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const newBoard = board.map(row => [...row]);
  newBoard[r][c] = Math.random() < 0.9 ? 2 : 4;
  return newBoard;
}

export function initBoard() {
  let board = createEmptyBoard();
  board = addRandomTile(board);
  board = addRandomTile(board);
  return board;
}

function slideRow(row) {
  let filtered = row.filter(v => v !== 0);
  let merged = [];
  let score = 0;
  let i = 0;
  while (i < filtered.length) {
    if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
      const val = filtered[i] * 2;
      merged.push(val);
      score += val;
      i += 2;
    } else {
      merged.push(filtered[i]);
      i++;
    }
  }
  while (merged.length < BOARD_SIZE) merged.push(0);
  return { row: merged, score };
}

export function moveLeft(board) {
  let totalScore = 0;
  let moved = false;
  const newBoard = board.map(row => {
    const { row: newRow, score } = slideRow(row);
    totalScore += score;
    if (newRow.join(',') !== row.join(',')) moved = true;
    return newRow;
  });
  return { board: newBoard, score: totalScore, moved };
}

export function moveRight(board) {
  let totalScore = 0;
  let moved = false;
  const newBoard = board.map(row => {
    const reversed = [...row].reverse();
    const { row: newRow, score } = slideRow(reversed);
    totalScore += score;
    const final = newRow.reverse();
    if (final.join(',') !== row.join(',')) moved = true;
    return final;
  });
  return { board: newBoard, score: totalScore, moved };
}

export function transpose(board) {
  return board[0].map((_, c) => board.map(r => r[c]));
}

export function moveUp(board) {
  const transposed = transpose(board);
  const { board: moved, score, moved: hasMoved } = moveLeft(transposed);
  return { board: transpose(moved), score, moved: hasMoved };
}

export function moveDown(board) {
  const transposed = transpose(board);
  const { board: moved, score, moved: hasMoved } = moveRight(transposed);
  return { board: transpose(moved), score, moved: hasMoved };
}

export function hasWon(board) {
  return board.some(row => row.some(v => v >= 2048));
}

export function hasLost(board) {
  // Check if any empty cell exists
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === 0) return false;
    }
  }
  // Check if any adjacent cells can merge
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (c + 1 < BOARD_SIZE && board[r][c] === board[r][c + 1]) return false;
      if (r + 1 < BOARD_SIZE && board[r][c] === board[r + 1][c]) return false;
    }
  }
  return true;
}
