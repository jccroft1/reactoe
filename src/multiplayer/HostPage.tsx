import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { createHost, waitForGuest } from "./peer";
import { parseGuestMessage, type HostMessage } from "./gameMessages";

import { Board } from "../game/Board";
import { createGame, makeMove } from "../game/game";

import { loadHostGame, saveHostGame } from "./hostGameStorage";

type HostConnection = Awaited<ReturnType<typeof createHost>>;

export function HostPage() {
    const [host, setHost] = useState<HostConnection | null>(null);
    const [status, setStatus] = useState("Waiting for the other player…");
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [openChannel, setOpenChannel] = useState<RTCDataChannel | null>(null);

    const [game, setGame] = useState(createGame);

    function handleRestart() {
        setGame(createGame());
    }

    function handleSquareClick(index: number) {
        if (host?.channel.readyState !== "open") {
            return;
        }

        setGame(previous => {
            if (previous.currentPlayer !== "X") {
                return previous;
            }

            return makeMove(previous, index);
        });
    }

    useEffect(() => {
        let disposed = false;
        let peer: RTCPeerConnection | null = null;

        setError("");
        setStatus("Preparing connection…");

        createHost()
            .then(async connection => {
                if (disposed) {
                    connection.peer.close();
                    return;
                }

                peer = connection.peer;
                setGame(loadHostGame(connection.sessionId) ?? createGame());
                setHost(connection);
                setStatus("Waiting for the other player…");

                connection.channel.addEventListener("open", () => {
                    if (disposed) {
                        return;
                    }

                    connection.channel.addEventListener("close", () => {
                        if (!disposed) {
                            setOpenChannel(null);
                            setAttempt(previous => previous + 1);
                        }
                    }, { once: true });

                    setStatus("Connected!");
                    setOpenChannel(connection.channel);
                }, { once: true });

                connection.channel.addEventListener("message", event => {
                    if (disposed) {
                        return;
                    }

                    const message = parseGuestMessage(event.data);
                    if (message === null) {
                        return;
                    }

                    setGame(previous => {
                        if (previous.currentPlayer !== "O") {
                            return previous;
                        }

                        return makeMove(previous, message.index);
                    });
                });

                await waitForGuest(connection);
            })
            .catch(error => {
                if (!disposed) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Could not create invitation",
                    );
                }
            });

        return () => {
            disposed = true;
            peer?.close();
        };
    }, [attempt]);

    const sessionId = host?.sessionId;

    useEffect(() => {
        if (sessionId === undefined) {
            return;
        }

        saveHostGame(sessionId, game);
    }, [sessionId, game]);

    useEffect(() => {
        if (openChannel?.readyState !== "open") {
            return;
        }

        const message: HostMessage = { type: "state", game };
        openChannel.send(JSON.stringify(message));
    }, [openChannel, game])


    const isConnected = openChannel?.readyState === "open";
    const inviteURL = host
        ? new URL(`/join/${host.sessionId}`, window.location.origin).toString()
        : "";


    return (
        <main className="panel">
            <h1>Host a game</h1>

            {error ? (
                <p role="alert">{error}</p>
            ) : (
                <>
                    <p role="status">
                        {host ? status : "Creating invitation…"}
                    </p>

                    {host && !isConnected && (
                        <label>
                            Invitation link
                            <input
                                type="text"
                                value={inviteURL}
                                readOnly
                                onFocus={event => event.currentTarget.select()}
                            />
                        </label>
                    )}

                    {isConnected && (
                        <>
                            <Board
                                game={game}
                                onMove={handleSquareClick}
                                canMove={game.currentPlayer === "X"}
                            />

                            <button type="button" className="button button--danger" onClick={handleRestart}>
                                Restart Game
                            </button>
                        </>
                    )}
                </>
            )}
            <Link className="button" to="/">
                Back to Menu
            </Link>
        </main>
    );
}