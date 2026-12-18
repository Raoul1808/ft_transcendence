import { useEffect } from "react"
import { GodotBridgeProvider, GodotFrame, useGodot } from "react-godot-bridge"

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
        const unsubs = [
            on("ready", () => {
                emit("user-info", { username })
                emit("network-info", { websocket_url: wsUrl, room })
            }),
            onGameReady ? on("game_ready", () => onGameReady()) : null,
            onMessage ? on("chat_recv", (payload) => onMessage(payload)) : null,
            onOpponentLeft
                ? on("opponent_left", (payload) => onOpponentLeft(payload))
                : null,
            onError ? on("error", (payload) => onError(payload)) : null,
        ]

        return () => unsubs.forEach((unsub) => unsub?.())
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

const GodotGameFrame = ({ username, wsUrl, room, ...bridgeProps }) => (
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

export default GodotGameFrame