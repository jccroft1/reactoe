import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";

import { createHost, loadHostSession, waitForGuest, type HostSession } from "./peer";
import { parseGuestMessage, type HostMessage } from "./gameMessages";

import { Board } from "../game/Board";
import { createGame, makeMove } from "../game/game";

import { loadHostGame, saveHostGame } from "./hostGameStorage";
import { CopyButton } from "./CopyButton";

export function HostPage({ resume = false }: { resume?: boolean }) {
    const [initialSession] = useState(() => resume ? loadHostSession() : null);
    const hostSession = useRef<HostSession | null>(initialSession);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [error, setError] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [openChannel, setOpenChannel] = useState<RTCDataChannel | null>(null);

    const [game, setGame] = useState(createGame);

    function handleSquareClick(index: number) {
        if (openChannel?.readyState !== "open") {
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

        setError(false);
        setSessionId(null);
        setOpenChannel(null);

        if (resume && hostSession.current === null) {
            setError(true);
            return;
        }

        createHost(hostSession.current)
            .then(async connection => {
                if (disposed) {
                    connection.peer.close();
                    return;
                }

                peer = connection.peer;
                hostSession.current = {
                    sessionId: connection.sessionId,
                    hostToken: connection.hostToken,
                };
                setGame(loadHostGame(connection.sessionId) ?? createGame());
                setSessionId(connection.sessionId);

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
            .catch(() => {
                if (!disposed) {
                    setError(true);
                }
            });

        return () => {
            disposed = true;
            peer?.close();
        };
    }, [attempt, resume]);

    useEffect(() => {
        if (sessionId === null) {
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
    }, [openChannel, game]);

    const isConnected = openChannel?.readyState === "open";
    const inviteURL = sessionId
        ? new URL(`/join/${sessionId}`, window.location.origin).toString()
        : "";

    return (
        <main className="panel">
            <h1>Host a game</h1>

            {error ? (
                <p role="alert">Something went wrong :(</p>
            ) : isConnected ? (
                <>
                    <Board
                        game={game}
                        onMove={handleSquareClick}
                        canMove={game.currentPlayer === "X"}
                    />

                    <button type="button" className="button button--danger" onClick={() => setGame(createGame())}>
                        Restart Game
                    </button>
                </>
            ) : (
                <>
                    {sessionId ? (
                        <>
                            <div className="invitation-link">
                                <input
                                    aria-label="Invitation link"
                                    type="text"
                                    value={inviteURL}
                                    readOnly
                                    onFocus={event => event.currentTarget.select()}
                                />
                                <CopyButton text={inviteURL} />
                            </div>
                            <QRCodeSVG value={inviteURL} size={160} marginSize={4} title="Scan to join the game" />
                        </>
                    ) : (
                        <p>Creating invitation…</p>
                    )}
                </>
            )}
            <Link className="button" to="/">
                Back to Menu
            </Link>
        </main>
    );
}