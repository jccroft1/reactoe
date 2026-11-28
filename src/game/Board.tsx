import { getOutcome, type GameState } from "./game";

type BoardProps = {
    game: GameState;
    onMove: (index: number) => void;
    canMove: boolean;
};

export function Board({ game, onMove, canMove }: BoardProps) {
    const outcome = getOutcome(game);
    const boardDisabled = !canMove || outcome.kind !== "playing";
    const winningLine = outcome.kind === "won" ? outcome.winningLine : [];

    return (
        <div className="board">
            {game.squares.map((value, index) => {
                const isDisabled = boardDisabled || value !== null;
                const isWinning = winningLine.includes(index);

                return (
                    <Square
                        key={index}
                        value={value}
                        onClick={() => onMove(index)}
                        disabled={isDisabled}
                        isWinning={isWinning}
                    />
                );
            })}
        </div>
    );
}


type SquareProps = {
    value: "X" | "O" | null;
    onClick: () => void;
    disabled: boolean;
    isWinning: boolean;
};

function Square({ value, onClick, disabled, isWinning }: SquareProps) {
    const className = [
        "square",
        value === "X" ? "square--x" : "",
        value === "O" ? "square--o" : "",
        isWinning ? "square--winning" : "",
    ].filter(Boolean).join(" ");

    return (
        <button type="button" className={className}
            onClick={onClick}
            disabled={disabled}
        >
            {value}
        </button>
    );
}