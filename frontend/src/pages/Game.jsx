import { useCallback, useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { GodotBridgeProvider, GodotFrame, useGodot } from "react-godot-bridge"
import { toast } from "react-toastify"
import LobbyHeader from "../components/LobbyHeader"
import LobbyChat from "../components/LobbyChat"
import inviteCountdown from "../hooks/inviteCountdown"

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

function Controls({
    username,
    wsUrl,
    room,
    onGameReady,
    onMessage,
    toSendMessage,
    onSentMessage,
    onOpponentLeft,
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

        return () => {
            unsubReady?.()
            unsubGameReady?.()
            unsubMessage?.()
            unsubLeft?.()
        }
    }, [on, emit, username, wsUrl, room, onGameReady, onMessage, onOpponentLeft])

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

const MobileLobbyBar = ({
    mobileTab,
    setMobileTab,
    isWaitingForInvite,
    invitedUser,
    timeLeft,
    onLeave,
}) => (
    <div className="flex lg:hidden items-center justify-between gap-2 px-3 py-2 bg-[#140b24] border-b border-amber-300 text-white shrink-0">
        <div className="flex rounded-lg bg-black/50 p-0.5 border border-amber-300/60 font-kiwi-soda text-sm">
            {["game", "chat"].map((tab) => (
                <button
                    key={tab}
                    type="button"
                    onClick={() => setMobileTab(tab)}
                    className={`px-3 py-1 rounded-md transition cursor-pointer ${
                        mobileTab === tab
                            ? "bg-wizard-purple text-amber-300 font-bold"
                            : "text-gray-300 hover:text-white"
                    }`}
                >
                    {tab === "game" ? "Arena" : "Chat"}
                </button>
            ))}
        </div>

        {isWaitingForInvite && (
            <span className="text-xs font-kiwi-soda text-amber-300 truncate">
                {invitedUser} ({timeLeft}s)
            </span>
        )}

        <button
            type="button"
            onClick={onLeave}
            className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white font-kiwi-soda text-xs rounded-md shrink-0 cursor-pointer"
        >
            {isWaitingForInvite ? "Cancel" : "Leave"}
        </button>
    </div>
)

const Game = () => {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const room = searchParams.get("room")
    const invitedUser = searchParams.get("invited")

    const [username, setUsername] = useState("")
    const [mobileTab, setMobileTab] = useState("game")
    const [isReady, setIsReady] = useState(false)
    const [messages, setMessages] = useState(INITIAL_MESSAGES)
    const [toSendMessage, setToSendMessage] = useState("")

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
    const wsUrl = `${protocol}//${window.location.host}/ws`
    const isWaitingForInvite = Boolean(invitedUser && !isReady)

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await fetch("/api/me", {
                    credentials: "include",
                })
                if (response.ok) {
                    const data = await response.json()
                    setUsername(data.username)
                }
            } catch (err) {
                console.log("Could not fetch user data for the chat:", err)
            }
        }
        fetchUser()
    }, [])

    const cancelOutgoingInvite = useCallback(async () => {
        if (!invitedUser) return
        try {
            await fetch(`/api/invites/to/${invitedUser}`, {
                method: "DELETE",
                credentials: "include",
                keepalive: true,
            })
        } catch (err) {
            console.error("Failed to cancel invite:", err)
        }
    }, [invitedUser])

    const timeLeft = inviteCountdown({
        isActive: isWaitingForInvite,
        invitedUser,
        onExpire: cancelOutgoingInvite,
        navigate,
    })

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

    const handleOpponentLeft = useCallback(() => {
        toast.info("Your opponent left the match.")
        navigate("/Friends")
    }, [navigate])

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

    return (
        <div className="flex flex-col lg:flex-row w-full min-h-[calc(100svh-4.5rem)] max-lg:landscape:min-h-0 max-lg:landscape:h-auto max-lg:landscape:overflow-visible lg:h-[calc(100svh-4.5rem)] lg:overflow-hidden">
            <MobileLobbyBar
                mobileTab={mobileTab}
                setMobileTab={setMobileTab}
                isWaitingForInvite={isWaitingForInvite}
                invitedUser={invitedUser}
                timeLeft={timeLeft}
                onLeave={handleLeave}
            />

            <div
                className={`${
                    mobileTab === "game" ? "flex" : "hidden"
                } lg:flex flex-1 lg:w-3/4 h-full min-h-0`}
            >
                {username && wsUrl && room ? (
                    <GameFrame
                        username={username}
                        wsUrl={wsUrl}
                        room={room}
                        onGameReady={handleGameReady}
                        onMessage={handleIncomingMessage}
                        toSendMessage={toSendMessage}
                        onSentMessage={clearOutgoingMessage}
                        onOpponentLeft={handleOpponentLeft}
                    />
                ) : (
                    <div className="w-full h-full bg-[#0d0718] flex items-center justify-center p-4 text-center text-white font-kiwi-soda">
                        {room
                            ? "Loading arena..."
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
                        invitedUser={invitedUser}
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
