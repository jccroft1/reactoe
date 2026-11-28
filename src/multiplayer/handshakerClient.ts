const baseURL = import.meta.env.VITE_HANDSHAKE_URL;
const appKey = import.meta.env.VITE_HANDSHAKE_APP_KEY;
const appHeaders: Record<string, string> = appKey ? { "x-app-key": appKey } : {};

type CreateSessionResponse = {
    sessionId: string;
    hostToken: string;
    expiresIn: number;
    expiresAt: string;
};

export async function createSession(
    offer: RTCSessionDescriptionInit,
): Promise<CreateSessionResponse> {
    if (!baseURL) {
        throw new Error("VITE_HANDSHAKE_URL is not configured");
    }

    const response = await fetch(`${baseURL}/sessions`, {
        method: "POST",
        headers: {
            ...appHeaders,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ offer }),
    });

    if (!response.ok) {
        throw new Error(`Creating session failed: HTTP ${response.status}`);
    }

    return await response.json() as CreateSessionResponse;
}

export async function setOffer(
    sessionId: string,
    hostToken: string,
    offer: RTCSessionDescriptionInit,
): Promise<void> {
    if (!baseURL) {
        throw new Error("VITE_HANDSHAKE_URL is not configured");
    }

    const response = await fetch(
        `${baseURL}/sessions/${encodeURIComponent(sessionId)}`,
        {
            method: "POST",
            headers: {
                ...appHeaders,
                "Content-Type": "application/json",
                Authorization: `Bearer ${hostToken}`,
            },
            body: JSON.stringify({ offer }),
        },
    );

    if (!response.ok) {
        throw new Error(`Setting offer failed: HTTP ${response.status}`);
    }
}


type JoinSessionResponse = {
    status: "joined";
    guestToken: string;
    offer: RTCSessionDescriptionInit;
    sessionId: string;
};

type JoinSessionResult =
    | JoinSessionResponse
    | { status: "waiting" };

export async function joinSession(
    sessionId: string,
    guestToken?: string,
): Promise<JoinSessionResult> {
    if (!baseURL) {
        throw new Error("VITE_HANDSHAKE_URL is not configured");
    }

    const response = await fetch(
        `${baseURL}/join/${encodeURIComponent(sessionId)}`,
        {
            method: "POST",
            headers: {
                ...appHeaders,
                ...(guestToken ? { Authorization: `Bearer ${guestToken}` } : {}),
            },
        },
    );

    if (response.status === 409) {
        return { status: "waiting" };
    }

    if (!response.ok) {
        throw new Error(`Joining session failed: HTTP ${response.status}`);
    }

    return await response.json() as JoinSessionResponse;
}

export async function submitAnswer(
    sessionId: string,
    guestToken: string,
    answer: RTCSessionDescriptionInit,
): Promise<void> {
    if (!baseURL) {
        throw new Error("VITE_HANDSHAKE_URL is not configured");
    }

    const response = await fetch(
        `${baseURL}/sessions/${encodeURIComponent(sessionId)}/answer`,
        {
            method: "PUT",
            headers: {
                ...appHeaders,
                "Content-Type": "application/json",
                Authorization: `Bearer ${guestToken}`,
            },
            body: JSON.stringify({ answer }),
        },
    );

    if (!response.ok) {
        throw new Error(`Submitting answer failed: HTTP ${response.status}`);
    }
}

type GetAnswerResponse =
    | { status: "pending" }
    | { status: "ready"; answer: RTCSessionDescriptionInit };

export async function getAnswer(
    sessionId: string,
    hostToken: string,
    signal?: AbortSignal,
): Promise<GetAnswerResponse> {
    if (!baseURL) {
        throw new Error("VITE_HANDSHAKE_URL is not configured");
    }

    const response = await fetch(
        `${baseURL}/sessions/${encodeURIComponent(sessionId)}/answer`,
        {
            headers: {
                ...appHeaders,
                Authorization: `Bearer ${hostToken}`,
            },
            cache: "no-store",
            signal,
        },
    );

    if (!response.ok) {
        throw new Error(`Getting answer failed: HTTP ${response.status}`);
    }

    return await response.json() as GetAnswerResponse;
}
