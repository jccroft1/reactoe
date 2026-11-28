import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { createGuest } from "./peer";

import { Board } from "../game/Board";
import { type GameState } from "../game/game";
import { parseHostMessage, type GuestMessage } from "./gameMessages";

export function GuestPage() {
    const { sessionId } = useParams();

    const [error, setError] = useState(false);
    const [game, setGame] = useState<GameState | null>(null);
    const [attempt, setAttempt] = useState(0);

    const [openChannel, setOpenChannel] = useState<RTCDataChannel | null>(null);

    function handleSquareClick(index: number) {
        if (openChannel?.readyState !== "open" || game?.currentPlayer !== "O") {
            return;
        }

        const message: GuestMessage = { type: "move", index };
        openChannel.send(JSON.stringify(message));
    }

    useEffect(() => {
        if (!sessionId) {
            return;
        }

        setError(false);
        setGame(null);
        setOpenChannel(null);

        const controller = new AbortController();

        let peer: RTCPeerConnection | null = null;

        createGuest(sessionId, channel => {
            function handleOpen() {
                if (controller.signal.aborted) {
                    return;
                }

                channel.addEventListener("close", () => {
                    if (!controller.signal.aborted) {
                        setOpenChannel(null);
                        setAttempt(previous => previous + 1);
                    }
                }, { once: true });

                setOpenChannel(channel);
            }

            channel.addEventListener("message", event => {
                if (controller.signal.aborted) {
                    return;
                }

                const message = parseHostMessage(event.data);
                if (message !== null) {
                    setGame(message.game);
                }
            });

            if (channel.readyState === "open") {
                handleOpen();
            } else {
                channel.addEventListener("open", handleOpen, { once: true });
            }
        }, controller.signal)
            .then(connection => {
                if (controller.signal.aborted) {
                    connection.peer.close();
                    return;
                }

                peer = connection.peer;
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setError(true);
                }
            });

        return () => {
            controller.abort();
            peer?.close();
        };
    }, [sessionId, attempt]);

    return (
        <main className="panel">
            <h1>Join a game</h1>

            {error ? (
                <p role="alert">Something went wrong :(</p>
            ) : game !== null && openChannel?.readyState === "open" ? (
                <Board
                    game={game}
                    onMove={handleSquareClick}
                    canMove={game.currentPlayer === "O"}
                />
            ) : (
                <div className="spinner" role="status" aria-label="Loading" />
            )}

            <Link className="button" to="/">
                Back to Menu
            </Link>
        </main>
    );
}