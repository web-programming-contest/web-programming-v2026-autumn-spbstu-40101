import {pieceSymbols} from '../chessLogic.js';

export default function Square({
  index,
  piece,
  isSelected,
  isValidMove,
  canSelect,
  onClick,
}) {
  const x = index % 8;
  const y = Math.floor(index / 8);
  const isBlack = (x + y) % 2 !== 0;

  let className = `square ${isBlack ? 'black' : 'white'}`;
  if (isSelected) {
    className += ' selected';
  }
  if (isValidMove) {
    className += ' valid-move';
  }

  return (
    <div className={className} onClick={onClick} data-testid="chess-cell">
      {piece && (
        <div data-testid={canSelect ? 'movable-piece' : 'piece'}>
          <span className="piece" data-testid="chess-piece">
            {pieceSymbols[piece]}
          </span>
        </div>
      )}
      {isValidMove && (
        <div className="move-indicator" data-testid="available-move" />
      )}
    </div>
  );
}
