import type { GameState, Cell } from "../game/game";

export type GuestMessage = {
    type: "move";
    index: number;
};

export type HostMessage = {
    type: "state";
    game: GameState;
};

export function parseGuestMessage(data: unknown): GuestMessage | null {
    if (typeof data !== "string") {
        return null;
    }

    try {
        const value: unknown = JSON.parse(data);

        if (
            typeof value !== "object" ||
            value === null ||
            !("type" in value) ||
            value.type !== "move" ||
            !("index" in value) ||
            typeof value.index !== "number" ||
            !Number.isInteger(value.index) ||
            value.index < 0 ||
            value.index > 8
        ) {
            return null;
        }

        return {
            type: "move",
            index: value.index,
        };
    } catch {
        return null;
    }
}


export function parseHostMessage(data: unknown): HostMessage | null {
    if (typeof data !== "string") {
        return null;
    }

    let value: unknown;
    try {
        value = JSON.parse(data);
    } catch {
        return null;
    }

    if (
        typeof value !== "object" ||
        value === null ||
        !("type" in value) ||
        value.type !== "state" ||
        !("game" in value)
    ) {
        return null;
    }

    const game = value.game;
    if (
        typeof game !== "object" ||
        game === null ||
        !("squares" in game) ||
        !("currentPlayer" in game)
    ) {
        return null;
    }

    const squares = game.squares;
    const currentPlayer = game.currentPlayer;

    if (!Array.isArray(squares) || squares.length !== 9) {
        return null;
    }

    if (!squares.every((cell: unknown): cell is Cell =>
        cell === null || cell === "X" || cell === "O"
    )) {
        return null;
    }

    if (currentPlayer !== "X" && currentPlayer !== "O") {
        return null;
    }

    return { type: "state", game: { squares, currentPlayer } };
}