export const MAX_MESSAGES = 100
export const INITIAL_MESSAGES = [
    { id: 1, user: "System", text: "Welcome to the lobby chat!" },
]

export const createMessageId = () =>
    `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

export const appendToBuffer = (prev, msg) => {
    const next = [...prev, msg]
    return next.length > MAX_MESSAGES
        ? next.slice(next.length - MAX_MESSAGES)
        : next
}

export const parseJsonPayload = (payload, fallback) => {
    if (!payload) return null
    if (typeof payload === "string") {
        try {
            return JSON.parse(payload)
        } catch {
            return fallback(payload)
        }
    }
    return payload
}

export const parseIncomingChatPayload = (payload) => {
    const parsed = parseJsonPayload(payload, (raw) => ({
        user: "Opponent",
        text: raw,
    }))
    if (!parsed) return null

    const text = parsed?.mss ?? parsed?.text ?? ""
    if (!text) return null

    return {
        user: parsed?.from ?? parsed?.user ?? "Opponent",
        text,
    }
}

export const parseErrorPayload = (payload) =>
    parseJsonPayload(payload, (raw) => ({ reason: raw }))

export const getInviteStorageKey = (currentUser, targetUser) =>
    `wizarena:invite:${currentUser}:${targetUser}`

export const getInviteErrorMessage = (status, invitedUser) => {
    switch (status) {
        case 404:
            return "Friend not found."
        case 409:
            return `An invite to ${invitedUser} is already pending!`
        case 503:
            return "Server busy, please try again."
        case 401:
            return "You need to be signed in."
        default:
            return "Could not send invite."
    }
}
