import {
    createSession,
    getAnswer,
    joinSession,
    setOffer,
    submitAnswer,
} from "./handshakerClient";

// Host

export async function createHost() {
    const peer = createPeerConnection();

    try {
        const channel = peer.createDataChannel("game");

        const offer = await peer.createOffer();
        const description = await gatherLocalDescription(peer, offer);

        let session = loadHostSession();
        let expiresAt: string;

        if (session !== null) {
            expiresAt = new Date(Date.now() + 5 * 60_000).toISOString();

            await setOffer(
                session.sessionId,
                session.hostToken,
                description,
            );
        } else {
            const created = await createSession(description);

            session = {
                sessionId: created.sessionId,
                hostToken: created.hostToken,
            };

            saveHostSession(session);
            expiresAt = created.expiresAt;
        }

        return {
            peer,
            channel,
            sessionId: session.sessionId,
            hostToken: session.hostToken,
            expiresAt,
        };
    } catch (error) {
        peer.close();
        throw error;
    }
}

type HostConnection = Awaited<ReturnType<typeof createHost>>;

export async function waitForGuest(
    host: HostConnection,
): Promise<void> {
    const expiresAt = Date.parse(host.expiresAt);

    try {
        if (!Number.isFinite(expiresAt)) {
            throw new Error("Invitation has an invalid expiry");
        }

        while (Date.now() < expiresAt) {
            if (host.peer.signalingState === "closed") {
                throw new Error("Host connection was closed");
            }

            const result = await getAnswer(
                host.sessionId,
                host.hostToken,
            );

            if (result.status === "ready") {
                await host.peer.setRemoteDescription(result.answer);
                return;
            }

            await new Promise<void>(resolve => {
                window.setTimeout(resolve, 5_000);
            });
        }

        throw new Error("Invitation expired");
    } catch (error) {
        host.peer.close();
        throw error;
    }
}

// Guest 

export async function createGuest(
    sessionId: string,
    onChannel: (channel: RTCDataChannel) => void,
    signal?: AbortSignal,
) {
    signal?.throwIfAborted();

    const peer = createPeerConnection();

    function cancel() {
        peer.close();
    }

    signal?.addEventListener("abort", cancel, { once: true });

    try {
        peer.addEventListener("datachannel", event => {
            onChannel(event.channel);
        }, { once: true });

        const session = await acquireOffer(sessionId, peer);

        signal?.throwIfAborted();
        await peer.setRemoteDescription(session.offer);

        const answer = await peer.createAnswer();
        const description = await gatherLocalDescription(peer, answer);

        await submitAnswer(
            session.sessionId,
            session.guestToken,
            description,
        );

        return { peer };
    } catch (error) {
        peer.close();
        throw error;
    } finally {
        signal?.removeEventListener("abort", cancel);
    }
}

async function acquireOffer(
    sessionId: string,
    peer: RTCPeerConnection,
) {
    const deadline = Date.now() + 5 * 60_000;
    const guestToken = loadGuestToken(sessionId);

    while (Date.now() < deadline) {
        if (peer.signalingState === "closed") {
            throw new Error("Guest connection was closed");
        }

        const result = await joinSession(
            sessionId,
            guestToken ?? undefined,
        );

        if (result.status === "joined") {
            saveGuestToken(result.sessionId, result.guestToken);
            return result;
        }

        await new Promise<void>(resolve => {
            window.setTimeout(resolve, 1_000);
        });
    }

    throw new Error("Timed out waiting for a fresh offer from the host");
}

// WebRTC stuff 

export function createPeerConnection(): RTCPeerConnection {
    return new RTCPeerConnection({
        iceServers: [],
    });
}

async function gatherLocalDescription(
    peer: RTCPeerConnection,
    description: RTCSessionDescriptionInit,
): Promise<RTCSessionDescriptionInit> {
    await peer.setLocalDescription(description);
    await waitForIceGathering(peer);

    const localDescription = peer.localDescription;

    if (localDescription === null) {
        throw new Error("Peer connection has no local description");
    }

    return localDescription.toJSON();
}

function waitForIceGathering(
    peer: RTCPeerConnection,
): Promise<void> {
    return new Promise((resolve, reject) => {
        const timeout = window.setTimeout(() => {
            finish(new Error("ICE gathering timed out"));
        }, 15_000);

        function cleanup() {
            window.clearTimeout(timeout);
            peer.removeEventListener("icegatheringstatechange", checkState);
            peer.removeEventListener("connectionstatechange", checkState);
        }

        function finish(error?: Error) {
            cleanup();

            if (error) {
                reject(error);
            } else {
                resolve();
            }
        }

        function checkState() {
            if (peer.connectionState === "closed") {
                finish(new Error("Peer connection was closed"));
                return;
            }

            if (peer.iceGatheringState === "complete") {
                finish();
            }
        }

        peer.addEventListener("icegatheringstatechange", checkState);
        peer.addEventListener("connectionstatechange", checkState);

        checkState();
    });
}

// Storage stuff 

// Host storage 

export type HostSession = {
    sessionId: string;
    hostToken: string;
};

const hostSessionKey = "reactoe.hostSession";

export function saveHostSession(session: HostSession): void {
    sessionStorage.setItem(hostSessionKey, JSON.stringify(session));
}

export function loadHostSession(): HostSession | null {
    const stored = sessionStorage.getItem(hostSessionKey);

    if (stored === null) {
        return null;
    }

    try {
        const value: unknown = JSON.parse(stored);

        if (
            typeof value !== "object" ||
            value === null ||
            !("sessionId" in value) ||
            typeof value.sessionId !== "string" ||
            !("hostToken" in value) ||
            typeof value.hostToken !== "string"
        ) {
            return null;
        }

        return {
            sessionId: value.sessionId,
            hostToken: value.hostToken,
        };
    } catch {
        return null;
    }
}

export function clearHostSession(): void {
    sessionStorage.removeItem(hostSessionKey);
}

// Guest storage 

export function saveGuestToken(
    sessionId: string,
    guestToken: string,
): void {
    sessionStorage.setItem(
        `reactoe.guestToken.${sessionId}`,
        guestToken,
    );
}

export function loadGuestToken(sessionId: string): string | null {
    return sessionStorage.getItem(`reactoe.guestToken.${sessionId}`);
}