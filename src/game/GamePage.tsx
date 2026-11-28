import { useState } from "react";
import { Link } from "react-router-dom";

import {
    createGame,
    getOutcome,
    makeMove,
} from "./game";

import { Board } from "./Board";

export function GamePage() {
    const [game, setGame] = useState(createGame);
    const currentPlayer = game.currentPlayer;

    function handleRestart() {
        setGame(createGame());
    }

    const outcome = getOutcome(game);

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

            <Board game={game} onMove={handleSquareClick} canMove={true} />

            <button type="button" className="button button--danger" onClick={handleRestart}>
                Restart Game
            </button>

            <Link className="button" to="/">
                Back to Menu
            </Link>
        </main>
    );
}
