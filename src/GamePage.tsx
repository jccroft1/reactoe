import { useState } from "react";
import {
    createGame,
    getOutcome,
    makeMove,
} from "./game";

export function GamePage() {
    const [game, setGame] = useState(createGame);
    const { squares, currentPlayer } = game;

    function handleRestart() {
        setGame(createGame());
    }

    const outcome = getOutcome(game);

    function isWinningSquare(index: number): boolean {
        if (outcome.kind !== "won") {
            return false;
        }
        return outcome.winningLine.includes(index);
    }

    let status: string;

    if (outcome.kind === "won") {
        status = `Winner: ${outcome.winner}!`;
    } else if (outcome.kind === "draw") {
        status = "It's a draw!";
    } else {
        status = `Current turn: ${currentPlayer}`;
    }

    function handleSquareClick(index: number) {
        setGame(previous => makeMove(previous, index));
    }

    return (
        <main className="panel">
            <h1>Tic Tac Toe</h1>

            <p className="game-status" role="status">
                {status}
            </p>

            <div className="board">
                {squares.map((value, index) => {
                    const isDisabled = value !== null || outcome.kind == "won";

                    return (
                        <Square
                            key={index}
                            value={value}
                            onClick={() => handleSquareClick(index)}
                            disabled={isDisabled}
                            isWinning={isWinningSquare(index)}
                        />
                    );
                })}
            </div>

            <button type="button" className="button button--danger" onClick={handleRestart}>
                Restart Game
            </button>
        </main>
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