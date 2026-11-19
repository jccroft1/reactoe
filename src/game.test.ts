import { expect, test } from "vitest";
import { createGame, makeMove } from "./game";
import type { GameState } from "./game";

test("createGame creates an empty board, X starts", () => {
    const got = createGame();
    const want: GameState = {
        squares: [
            null, null, null,
            null, null, null,
            null, null, null,
        ],
        currentPlayer: "X",
    }

    expect(got).toEqual(want);
})

test("makeMove blocks moves after someone has won", () => {
    const state: GameState = {
        squares: [
            "X", "O", "X",
            null, "O", null,
            "X", "O", null,
        ],
        currentPlayer: "X",
    };

    const result = makeMove(state, 8);

    expect(result).toEqual({
        squares: [
            "X", "O", "X",
            null, "O", null,
            "X", "O", null,
        ],
        currentPlayer: "X",
    });
})