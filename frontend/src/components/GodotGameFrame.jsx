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
