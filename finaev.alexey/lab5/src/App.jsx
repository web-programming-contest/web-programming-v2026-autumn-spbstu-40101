import {useState} from 'react';
import Board from './components/Board.jsx';
import {getValidMoves, isKingInCheck, isCheckmate} from './chessLogic.js';

const initialBoard = [
  'r',
  'n',
  'b',
  'q',
  'k',
  'b',
  'n',
  'r',
  'p',
  'p',
  'p',
  'p',
  'p',
  'p',
  'p',
  'p',
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  null,
  'P',
  'P',
  'P',
  'P',
  'P',
  'P',
  'P',
  'P',
  'R',
  'N',
  'B',
  'Q',
  'K',
  'B',
  'N',
  'R',
];

export default function App() {
  const [board, setBoard] = useState(initialBoard);
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [turn, setTurn] = useState('w');
  const [validMoves, setValidMoves] = useState([]);
  const [status, setStatus] = useState('Ход белых');

  const handleSquareClick = (index) => {
    const piece = board[index];

    if (selectedSquare !== null && validMoves.includes(index)) {
      const newBoard = [...board];

      newBoard[index] = newBoard[selectedSquare];
      newBoard[selectedSquare] = null;

      const nextTurn = turn === 'w' ? 'b' : 'w';

      const inCheck = isKingInCheck(newBoard, nextTurn);
      const mate = isCheckmate(newBoard, nextTurn);

      if (mate) {
        setStatus(`Мат! Победили ${turn === 'w' ? 'Белые' : 'Черные'}`);
      } else if (inCheck) {
        setStatus(`Шах! Ход ${nextTurn === 'w' ? 'Белых' : 'Черных'}`);
      } else {
        setStatus(`Ход ${nextTurn === 'w' ? 'Белых' : 'Черных'}`);
      }

      setBoard(newBoard);
      setSelectedSquare(null);
      setValidMoves([]);
      setTurn(nextTurn);
      return;
    }

    if (
      piece &&
      ((turn === 'w' && piece === piece.toUpperCase()) ||
        (turn === 'b' && piece === piece.toLowerCase()))
    ) {
      setSelectedSquare(index);
      setValidMoves(getValidMoves(board, index, turn));
    } else {
      setSelectedSquare(null);
      setValidMoves([]);
    }
  };

  return (
    <div className="game-container">
      <h1>Шахматы</h1>
      <div className={`status ${status.includes('Мат') ? 'mate' : ''}`}>
        {status}
      </div>
      <Board
        board={board}
        selectedSquare={selectedSquare}
        validMoves={validMoves}
        onSquareClick={handleSquareClick}
        turn={turn}
      />
    </div>
  );
}
