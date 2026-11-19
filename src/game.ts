export type Player = "X" | "O";
export type Cell = Player | null;

type GameOutcome =
    | { kind: "playing" }
    | { kind: "draw" }
    | { kind: "won"; winner: Player; winningLine: number[] };

export type GameState = {
    squares: Cell[];
    currentPlayer: Player;
};

export function createGame(): GameState {
    return {
        squares: Array<Cell>(9).fill(null),
        currentPlayer: "X",
    };
}

export function makeMove(state: GameState, index: number): GameState {
    if (calculateWinner(state.squares) !== null) {
        return state;
    }

    if (state.squares[index] !== null) {
        return state;
    }

    const nextSquares = [...state.squares];
    nextSquares[index] = state.currentPlayer;

    return {
        squares: nextSquares,
        currentPlayer: state.currentPlayer === "X" ? "O" : "X",
    };
}

export function getOutcome(state: GameState): GameOutcome {
    const winningLine = calculateWinner(state.squares)
    const winner = winningLine !== null ? state.squares[winningLine[0]] : null;
    if (winningLine !== null && winner !== null) {
        return {
            kind: "won",
            winner: winner,
            winningLine: winningLine,
        };
    }

    if (state.squares.every(square => square !== null)) {
        return { kind: "draw" };
    }
    return {
        kind: "playing"
    };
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

function calculateWinner(squares: Cell[]): number[] | null {
    for (const [a, b, c] of winningLines) {
        if (
            squares[a] !== null &&
            squares[a] === squares[b] &&
            squares[a] === squares[c]
        ) {
            return [a, b, c];
        }
    }

    return null;
}
