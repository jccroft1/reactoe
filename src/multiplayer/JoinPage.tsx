import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { createGuest } from "./peer";

import { Board } from "../game/Board";
import { type GameState } from "../game/game";
import { parseHostMessage, type GuestMessage } from "./gameMessages";

export function JoinPage() {
    const { sessionId } = useParams();

    const [status, setStatus] = useState("Connecting to host…");
    const [game, setGame] = useState<GameState | null>(null);
    const [error, setError] = useState("");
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

        setStatus("Connecting to host…");
        setError("");
        setGame(null);
        setOpenChannel(null);

        const controller = new AbortController();

        let disposed = false;
        let peer: RTCPeerConnection | null = null;

        createGuest(sessionId, channel => {
            function handleOpen() {
                if (disposed) {
                    return;
                }

                channel.addEventListener("close", () => {
                    if (!disposed) {
                        setOpenChannel(null);
                        setAttempt(previous => previous + 1);
                    }
                }, { once: true });

                setStatus("Connected!");
                setOpenChannel(channel);
            }

            channel.addEventListener("message", event => {
                if (disposed) {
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
                if (disposed) {
                    connection.peer.close();
                    return;
                }

                peer = connection.peer;
            })
            .catch(error => {
                if (!disposed) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Could not join game",
                    );
                }
            });

        return () => {
            disposed = true;
            controller.abort();
            peer?.close();
        };
    }, [sessionId, attempt]);

    return (
        <main className="panel">
            <h1>Join a game</h1>

            {error ? (
                <p role="alert">{error}</p>
            ) : (
                <>
                    <p role="status">{status}</p>

                    {game !== null && openChannel?.readyState === "open" && (
                        <Board
                            game={game}
                            onMove={handleSquareClick}
                            canMove={game.currentPlayer === "O"}
                        />
                    )}
                </>
            )}

            <Link className="button" to="/">
                Back to Menu
            </Link>
        </main>
    );
}