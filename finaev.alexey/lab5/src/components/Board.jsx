import Square from './Square.jsx';
import {isWhite, isBlack} from '../chessLogic.js';

export default function Board({
  board,
  selectedSquare,
  validMoves,
  onSquareClick,
  turn,
}) {
  return (
    <div className="board" data-testid="chess-board">
      {board.map((piece, index) => {
        const canSelect =
          piece && (turn === 'w' ? isWhite(piece) : isBlack(piece));
        return (
          <Square
            key={index}
            index={index}
            piece={piece}
            isSelected={selectedSquare === index}
            isValidMove={validMoves.includes(index)}
            canSelect={canSelect}
            onClick={() => onSquareClick(index)}
          />
        );
      })}
    </div>
  );
}
