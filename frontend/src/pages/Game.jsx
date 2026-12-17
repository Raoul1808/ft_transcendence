import { useCallback, useEffect, useRef, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { GodotBridgeProvider, GodotFrame, useGodot } from "react-godot-bridge"
import { toast } from "react-toastify"
import MobileLobbyHeader from "../components/MobileLobbyHeader"
import LobbyHeader from "../components/LobbyHeader"
import LobbyChat from "../components/LobbyChat"
import inviteCountdown from "../hooks/inviteCountdown"
import useCurrentUser from "../hooks/useCurrentUser"

const MAX_MESSAGES = 100
const INITIAL_MESSAGES = [
    { id: 1, user: "System", text: "Welcome to the lobby chat!" },
]

const createMessageId = () =>
    `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

const appendToBuffer = (prev, msg) => {
    const next = [...prev, msg]
    return next.length > MAX_MESSAGES
        ? next.slice(next.length - MAX_MESSAGES)
        : next
}

const parseIncomingChatPayload = (payload) => {
    if (!payload) return null

    let parsed = payload
    if (typeof payload === "string") {
        try {
            parsed = JSON.parse(payload)
        } catch {
            return { user: "Opponent", text: payload }
        }
    }

    const text = parsed?.mss ?? parsed?.text ?? ""
    if (!text) return null

    return {
        user: parsed?.from ?? parsed?.user ?? "Opponent",
        text,
    }
}

const parseErrorPayload = (payload) => {
    if (!payload) return null
    if (typeof payload === "string") {
        try {
            return JSON.parse(payload)
        } catch {
            return { reason: payload }
        }
    }
    return payload
}

const getInviteStorageKey = (currentUser, targetUser) =>
    `wizarena:invite:${currentUser}:${targetUser}`

function Controls({
    username,
    wsUrl,
    room,
    closeWsSignal,
    reconnectSignal,
    onGameReady,
    onMessage,
    toSendMessage,
    onSentMessage,
    onOpponentLeft,
    onError,
}) {
    const { emit, on } = useGodot()

    useEffect(() => {
        const unsubReady = on("ready", () => {
            emit("user-info", { username })
            emit("network-info", { websocket_url: wsUrl, room })
        })

        const unsubGameReady = onGameReady
            ? on("game_ready", () => onGameReady())
            : undefined

        const unsubMessage = onMessage
            ? on("chat_recv", (payload) => onMessage(payload))
            : undefined

        const unsubLeft = onOpponentLeft
            ? on("opponent_left", (payload) => onOpponentLeft(payload))
            : undefined

        const unsubError = onError
            ? on("error", (payload) => onError(payload))
            : undefined

        return () => {
            unsubReady?.()
            unsubGameReady?.()
            unsubMessage?.()
            unsubLeft?.()
            unsubError?.()
        }
    }, [
        on,
        emit,
        username,
        wsUrl,
        room,
        onGameReady,
        onMessage,
        onOpponentLeft,
        onError,
    ])

    useEffect(() => {
        if (!closeWsSignal) return
        emit("close_ws", {})
    }, [closeWsSignal, emit])

    useEffect(() => {
        if (!reconnectSignal || !room || !wsUrl) return
        emit("network-info", { websocket_url: wsUrl, room })
    }, [reconnectSignal, room, wsUrl, emit])

    useEffect(() => {
        if (!toSendMessage) return
        emit("chat_send", { mss: toSendMessage })
        onSentMessage?.()
    }, [toSendMessage, emit, onSentMessage])

    return null
}

const GameFrame = ({ username, wsUrl, room, ...bridgeProps }) => (
    <div className="w-full h-full bg-black [&>div]:h-full [&>div]:w-full [&_iframe]:h-full [&_iframe]:w-full [&_iframe]:block [&_iframe]:border-0">
        <GodotBridgeProvider appKey="">
            <GodotFrame
                className="w-full h-[78svh] min-h-85 lg:h-full block"
                src="/game-export/game.htm"
                title="game"
            />
            <Controls
                username={username}
                wsUrl={wsUrl}
                room={room}
                {...bridgeProps}
            />
        </GodotBridgeProvider>
    </div>
)

const Game = () => {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const room = searchParams.get("room")
    const invitedUser = searchParams.get("invited")
    const [activeRoom, setActiveRoom] = useState(room || "")
    const [currentInvitedUser, setCurrentInvitedUser] = useState(
        invitedUser || "",
    )

    const { user } = useCurrentUser()
    const username = user?.username ?? ""
    const [mobileTab, setMobileTab] = useState("game")
    const [isReady, setIsReady] = useState(false)
    const [messages, setMessages] = useState(INITIAL_MESSAGES)
    const [toSendMessage, setToSendMessage] = useState("")

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
    const wsUrl = `${protocol}//${window.location.host}/ws`
    const isWaitingForInvite = Boolean(currentInvitedUser && !isReady)
    const sentInviteKeyRef = useRef("")

    useEffect(() => {
        if (room) {
            setActiveRoom(room)
        }
    }, [room])

    useEffect(() => {
        if (invitedUser) {
            setCurrentInvitedUser(invitedUser)
        }
    }, [invitedUser])
    const cancelOutgoingInvite = useCallback(async () => {
        if (!currentInvitedUser) return
        if (username) {
            sessionStorage.removeItem(
                getInviteStorageKey(username, currentInvitedUser),
            )
        }
        try {
            await fetch(`/api/invites/to/${currentInvitedUser}`, {
                method: "DELETE",
                credentials: "include",
                keepalive: true,
            })
        } catch (err) {
            console.error("Failed to cancel invite:", err)
        }
    }, [currentInvitedUser, username])
    useEffect(() => {
        if (!invitedUser || !username) return

        const inviteKey = `${username}:${invitedUser}`
        const storageKey = getInviteStorageKey(username, invitedUser)

        if (sentInviteKeyRef.current === inviteKey) return
        if (sessionStorage.getItem(storageKey) === "sent") {
            sentInviteKeyRef.current = inviteKey
            if (!room) {
                cancelOutgoingInvite()
                toast.info("You left the room, your invite was canceled.")
                navigate("/Friends")
            }
            return
        }

        sentInviteKeyRef.current = inviteKey
        sessionStorage.setItem(storageKey, "sent")

        const createInvite = async () => {
            try {
                const res = await fetch("/api/invites", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ username: invitedUser }),
                })

                if (res.status === 201) {
                    const data = await res.json()
                    if (!data?.room) {
                        sentInviteKeyRef.current = ""
                        sessionStorage.removeItem(storageKey)
                        toast.error("Invite created, but no room was returned.")
                        navigate("/Friends")
                        return
                    }
                    setActiveRoom(data.room)
                    toast.success(
                        `Invited ${invitedUser}! Waiting for them to join...`,
                    )
                    return
                }

                sentInviteKeyRef.current = ""
                sessionStorage.removeItem(storageKey)
                if (res.status === 404) {
                    toast.error("Friend not found.")
                } else if (res.status === 409) {
                    toast.error(
                        `An invite to ${invitedUser} is already pending!`,
                    )
                } else if (res.status === 503) {
                    toast.error("Server busy, please try again.")
                } else if (res.status === 401) {
                    toast.error("You need to be signed in.")
                } else {
                    toast.error("Could not send invite.")
                }
                navigate("/Friends")
            } catch (err) {
                console.error("Failed to create invite:", err)
                sentInviteKeyRef.current = ""
                sessionStorage.removeItem(storageKey)
                toast.error("Server error while sending invite.")
                navigate("/Friends")
            }
        }

        createInvite()
    }, [invitedUser, username, navigate, cancelOutgoingInvite, room])

    const timeLeft = inviteCountdown({
        isActive: isWaitingForInvite,
        invitedUser: currentInvitedUser,
        onExpire: cancelOutgoingInvite,
        navigate,
    })

    const [closeWsSignal, setCloseWsSignal] = useState(0)
    const [reconnectSignal, setReconnectSignal] = useState(0)

    const sendInviteToUser = useCallback(
        async (targetUsername) => {
            if (!targetUsername) return
            try {
                const res = await fetch("/api/invites", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ username: targetUsername }),
                })

                if (res.status === 201) {
                    const data = await res.json().catch(() => ({}))
                    if (data?.room) {
                        setActiveRoom(data.room)
                        setReconnectSignal((prev) => prev + 1)
                    }
                    toast.info(
                        `Re-invited ${targetUsername}. Waiting for them to join...`,
                    )
                } else {
                    toast.error(`Could not re-invite ${targetUsername}.`)
                    navigate("/Friends")
                }
            } catch (err) {
                console.error("Failed to re-invite opponent:", err)
                toast.error("Server error while sending new invite.")
                navigate("/Friends")
            }
        },
        [navigate],
    )

    const handleOpponentLeft = useCallback(
        async (payload) => {
            const target = typeof payload === "object" && payload?.username

            toast.info("Your opponent left the match.")
            setCloseWsSignal((prev) => prev + 1)
            setIsReady(false)

            if (!target) {
                navigate("/Friends")
                return
            }
            setCurrentInvitedUser(target)
            sentInviteKeyRef.current = `${username}:${target}`
            await sendInviteToUser(target)
        },
        [sendInviteToUser, navigate, username],
    )

    const handleLeave = useCallback(async () => {
        if (isWaitingForInvite) {
            await cancelOutgoingInvite()
            toast.info("Invite cancelled.")
        } else {
            toast.info("You left the game.")
        }
        navigate("/Friends")
    }, [isWaitingForInvite, cancelOutgoingInvite, navigate])

    const handleGameReady = useCallback(() => {
        setIsReady(true)
    }, [])

    const handleSendMessage = useCallback(
        (text) => {
            if (!username) return
            setMessages((prev) =>
                appendToBuffer(prev, {
                    id: createMessageId(),
                    user: username,
                    text,
                }),
            )
            setToSendMessage(text)
        },
        [username],
    )

    const handleIncomingMessage = useCallback((payload) => {
        const parsed = parseIncomingChatPayload(payload)
        if (!parsed) return

        setMessages((prev) =>
            appendToBuffer(prev, {
                id: createMessageId(),
                ...parsed,
            }),
        )
    }, [])

    const clearOutgoingMessage = useCallback(() => {
        setToSendMessage("")
    }, [])

    const handleBridgeError = useCallback(
        (payload) => {
            const parsed = parseErrorPayload(payload)
            if (parsed?.reason === "not invited") {
                setCloseWsSignal((prev) => prev + 1)
                toast.error(
                    "You are not invited to this room. Try checking your invites!",
                )
                navigate("/")
            }
            if (parsed?.reason === "ws") {
                toast.error("Invalid connection. Try again.")
                navigate("/")
            }
        },
        [navigate],
    )

    return (
        <div className="flex flex-col lg:flex-row w-full min-h-[calc(100svh-4.5rem)] max-lg:landscape:min-h-0 max-lg:landscape:h-auto max-lg:landscape:overflow-visible lg:h-[calc(100svh-4.5rem)] lg:overflow-hidden">
            <MobileLobbyHeader
                mobileTab={mobileTab}
                setMobileTab={setMobileTab}
                isWaitingForInvite={isWaitingForInvite}
                invitedUser={currentInvitedUser}
                timeLeft={timeLeft}
                onLeave={handleLeave}
            />

            <div
                className={`${
                    mobileTab === "game" ? "flex" : "hidden"
                } lg:flex flex-1 lg:w-3/4 h-full min-h-0`}
            >
                {username && wsUrl && activeRoom ? (
                    <GameFrame
                        username={username}
                        wsUrl={wsUrl}
                        room={activeRoom}
                        closeWsSignal={closeWsSignal}
                        reconnectSignal={reconnectSignal}
                        onGameReady={handleGameReady}
                        onMessage={handleIncomingMessage}
                        toSendMessage={toSendMessage}
                        onSentMessage={clearOutgoingMessage}
                        onOpponentLeft={handleOpponentLeft}
                        onError={handleBridgeError}
                    />
                ) : (
                    <div className="w-full h-full bg-[#0d0718] flex items-center justify-center p-4 text-center text-white font-kiwi-soda">
                        {currentInvitedUser || activeRoom
                            ? "Preparing arena and sending invite..."
                            : "No room specified. Invite a friend from the Friends page to start!"}
                    </div>
                )}
            </div>

            <div
                className={`${
                    mobileTab === "chat" ? "flex" : "hidden"
                } lg:flex flex-col w-full lg:w-1/4 h-[calc(100svh-7.5rem)] max-lg:landscape:min-h-75 max-lg:landscape:h-auto lg:h-full min-h-0 bg-[#0d0718] lg:border-l border-amber-300 text-white overflow-hidden`}
            >
                <div className="hidden lg:block">
                    <LobbyHeader
                        isWaitingForInvite={isWaitingForInvite}
                        isReady={isReady}
                        invitedUser={currentInvitedUser}
                        timeLeft={timeLeft}
                        onLeave={handleLeave}
                    />
                </div>
                <LobbyChat
                    username={username}
                    messages={messages}
                    onSendMessage={handleSendMessage}
                />
            </div>
        </div>
    )
}

export default Game
