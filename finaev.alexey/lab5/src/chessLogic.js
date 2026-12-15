export const pieceSymbols = {
  p: '♟',
  r: '♜',
  n: '♞',
  b: '♝',
  q: '♛',
  k: '♚',
  P: '♙',
  R: '♖',
  N: '♘',
  B: '♗',
  Q: '♕',
  K: '♔',
};

export const isWhite = (piece) => piece && piece === piece.toUpperCase();
export const isBlack = (piece) => piece && piece === piece.toLowerCase();

export const isEnemy = (piece, turn) => {
  if (!piece) {
    return false;
  }
  return turn === 'w' ? isBlack(piece) : isWhite(piece);
};

export function getPseudoMoves(board, index, turn) {
  const piece = board[index];
  if (!piece) {
    return [];
  }

  const moves = [];
  const x = index % 8;
  const y = Math.floor(index / 8);
  const type = piece.toLowerCase();

  if (type === 'p') {
    const dir = turn === 'w' ? -1 : 1;
    const startRow = turn === 'w' ? 6 : 1;

    if (y + dir >= 0 && y + dir < 8 && !board[index + dir * 8]) {
      moves.push(index + dir * 8);
      if (y === startRow && !board[index + dir * 16]) {
        moves.push(index + dir * 16);
      }
    }
    [-1, 1].forEach((dx) => {
      const nx = x + dx;
      const ny = y + dir;
      if (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
        const targetIndex = ny * 8 + nx;
        if (isEnemy(board[targetIndex], turn)) {
          moves.push(targetIndex);
        }
      }
    });
  }

  if (type === 'n') {
    const offsets = [-17, -15, -10, -6, 6, 10, 15, 17];
    offsets.forEach((offset) => {
      const target = index + offset;
      if (target >= 0 && target < 64) {
        const tx = target % 8;
        if (Math.abs(tx - x) <= 2) {
          if (!board[target] || isEnemy(board[target], turn)) {
            moves.push(target);
          }
        }
      }
    });
  }

  const slide = (directions) => {
    directions.forEach(([dx, dy]) => {
      let nx = x + dx;
      let ny = y + dy;
      while (nx >= 0 && nx < 8 && ny >= 0 && ny < 8) {
        const targetIndex = ny * 8 + nx;
        const targetPiece = board[targetIndex];
        if (!targetPiece) {
          moves.push(targetIndex);
        } else {
          if (isEnemy(targetPiece, turn)) {
            moves.push(targetIndex);
          }
          break;
        }
        nx += dx;
        ny += dy;
      }
    });
  };

  if (type === 'r') {
    slide([
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]);
  }
  if (type === 'b') {
    slide([
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]);
  }
  if (type === 'q') {
    slide([
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]);
  }
  if (type === 'k') {
    slide([
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]);
  }

  return moves;
}

export function isKingInCheck(board, turn) {
  const kingPiece = turn === 'w' ? 'K' : 'k';
  const kingIndex = board.indexOf(kingPiece);
  if (kingIndex === -1) {
    return false;
  }

  const enemyTurn = turn === 'w' ? 'b' : 'w';
  for (let i = 0; i < 64; i++) {
    if (board[i] && isEnemy(board[i], turn)) {
      const moves = getPseudoMoves(board, i, enemyTurn);
      if (moves.includes(kingIndex)) {
        return true;
      }
    }
  }
  return false;
}

export function getValidMoves(board, index, turn) {
  const pseudoMoves = getPseudoMoves(board, index, turn);
  return pseudoMoves.filter((targetIndex) => {
    const simBoard = [...board];
    simBoard[targetIndex] = simBoard[index];
    simBoard[index] = null;
    return !isKingInCheck(simBoard, turn);
  });
}

export function isCheckmate(board, turn) {
  if (!isKingInCheck(board, turn)) {
    return false;
  }

  for (let i = 0; i < 64; i++) {
    if (board[i] && (turn === 'w' ? isWhite(board[i]) : isBlack(board[i]))) {
      if (getValidMoves(board, i, turn).length > 0) {
        return false;
      }
    }
  }
  return true;
}
