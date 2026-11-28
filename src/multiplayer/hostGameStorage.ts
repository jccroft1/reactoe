import type { GameState } from "../game/game";
import { parseHostMessage, type HostMessage } from "./gameMessages";

function storageKey(sessionId: string): string {
    return `reactoe.hostGame.${sessionId}`;
}

export function loadHostGame(sessionId: string): GameState | null {
    const stored = sessionStorage.getItem(storageKey(sessionId));
    return parseHostMessage(stored)?.game ?? null;
}

export function saveHostGame(sessionId: string, game: GameState): void {
    const snapshot: HostMessage = { type: "state", game };
    sessionStorage.setItem(storageKey(sessionId), JSON.stringify(snapshot));
}
