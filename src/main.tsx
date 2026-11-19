
import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
    BrowserRouter,
    Routes,
    Route,
    useNavigate
} from "react-router-dom";

import "./style.css";

function WelcomePage() {
    const navigate = useNavigate();

    return (
        <main>
            <h1>Welcome to Tic Tac Toe!</h1>
            <p>Ready to play?</p>

            <button
                type="button"
                onClick={() => navigate("/game")}
            >
                New Game
            </button>
        </main>
    );
}

const winningLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];

function calculateWinner(squares: ("X" | "O" | null)[]): "X" | "O" | null {
    for (const [a, b, c] of winningLines) {
        if (
            squares[a] !== null &&
            squares[a] === squares[b] &&
            squares[a] === squares[c]
        ) {
            return squares[a];
        }
    }

    return null;
}

function GamePage() {
    const [squares, setSquares] = useState<("X" | "O" | null)[]>(
        Array(9).fill(null)
    );

    const [currentPlayer, setCurrentPlayer] = useState<"X" | "O">("X");

    function handleRestart() {
        setSquares(Array(9).fill(null));
        setCurrentPlayer("X");
    }

    const winner = calculateWinner(squares);
    const isDraw = winner === null && squares.every(square => square !== null);

    let status: string;

    if (winner !== null) {
        status = `Winner: ${winner}!`;
    } else if (isDraw) {
        status = "It's a draw!";
    } else {
        status = `Current turn: ${currentPlayer}`;
    }


    function handleSquareClick(index: number) {
        if (winner !== null) {
            // we have a winner
            return;
        }

        if (squares[index] !== null) {
            // square already occupied 
            return;
        }

        const nextSquares = [...squares];

        nextSquares[index] = currentPlayer;

        setSquares(nextSquares);
        setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
    }

    return (
        <main>
            <h1>Tic Tac Toe</h1>

            <p>{status}</p>

            <div className="board">
                {squares.map((value, index) => {
                    const isDisabled = value !== null || winner !== null;

                    return (
                        <Square
                            key={index}
                            value={value}
                            onClick={() => handleSquareClick(index)}
                            disabled={isDisabled}
                        />
                    );
                })}
            </div>

            <button type="button" onClick={handleRestart}>
                Restart Game
            </button>
        </main>
    );
}

function App() {
    return (
        <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/game" element={<GamePage />} />
        </Routes>
    );
}

const root = document.getElementById("root");

if (root) {
    createRoot(root).render(
        <BrowserRouter>
            <App />
        </BrowserRouter>
    );
}


type SquareProps = {
    value: "X" | "O" | null;
    onClick: () => void;
    disabled: boolean;
};

function Square({ value, onClick, disabled }: SquareProps) {
    return (
        <button type="button" className="square"
            onClick={onClick}
            disabled={disabled}
        >
            {value}
        </button>
    );
}