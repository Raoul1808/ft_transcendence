import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useNavigate } from "react-router-dom"
import { GodotBridgeProvider, GodotFrame, useGodot } from "react-godot-bridge"
import { toast } from "react-toastify"

function Controls({ username, wsUrl }) {
    const { emit, on } = useGodot()

    useEffect(
        () =>
            on("ready", () => {
                console.log("Game launched")
                emit("user-info", { username: username })
                emit("network-info", { websocket_url: wsUrl })
            }),
        [on, username, emit],
    )
}

const GameFrame = ({ username, wsUrl }) => {
    return (
        <GodotBridgeProvider appKey="">
            <GodotFrame
                className=" h-full w-3/4"
                src="game-export/game.html"
                title="game"
            />
            <Controls username={username} wsUrl={wsUrl} />
        </GodotBridgeProvider>
    )
}

const Game = () => {
    const [messages, setMessages] = useState([
        { id: 1, user: "System", text: "Welcome to the lobby chat!" },
    ])
    const bottomRef = useRef(null)
    const [input, setInput] = useState("")
    const [username, setUsername] = useState("")
    const [isReady, _setIsReady] = useState(false)
    const navigate = useNavigate()

    const [searchParams] = useSearchParams()
    const room = searchParams.get("room")
    const invitedUser = searchParams.get("invited")

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
    const wsUrl = `${protocol}//${window.location.host}/ws`

    const cancelOutgoingInvite = async () => {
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
    }

    const handleLeave = async () => {
        await cancelOutgoingInvite()
        toast.info("Invite cancelled.")
        navigate("/")
    }

    useEffect(() => {
        if (!room) return

        const ws = new WebSocket(wsUrl)

        ws.onopen = () => {
            console.log("Websocket connected. Joining room:", room)
            ws.send(JSON.stringify({ channel: room }))
        }
        ws.onmessage = (event) => {
            const msg = JSON.parse(event.data)
            console.log("Server message:", msg)
        }
        ws.onerror = () => {
            toast.error("Could not connect to game server (ws error)")
        }

        return () => ws.close()
    }, [room])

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

    // biome-ignore lint: `messages` needed for auto-scroll
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleSend = (e) => {
        e.preventDefault()

        if (input === "") return
        const newMessage = {
            id: Date.now(),
            user: username,
            text: input,
        }
        setMessages([...messages, newMessage])
        setInput("")
    }

    return (
        <div className="flex w-full h-[92svh]">
            <GameFrame username={username} wsUrl={wsUrl} />

            <div className="flex flex-col h-1/1 w-1/4 bg-black/75 rounded border border-amber-300 text-white">
                {invitedUser && !isReady && (
                    <div className="p-2 bg-black border-b border-amber-300 flex items-center justify-between text-sm">
                        <span>
                            Waiting for{" "}
                            <strong className="text-amber-300">
                                {invitedUser}
                            </strong>
                            ...
                        </span>
                        <button
                            type="button"
                            onClick={handleLeave}
                            className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded cursor-pointer transition"
                        >
                            Cancel Invite
                        </button>
                    </div>
                )}
                <div className="p-3 text-center text-2xl"> Chat </div>

                <div className="flex-1 overflow-y-auto p-3 flex flex-col scrollbar-none">
                    <div className="mt-auto space-y-2">
                        {messages.map((msg) => (
                            <div key={msg.id} className="wrap-break-word">
                                <span className="text-amber-300">
                                    {msg.user}:{" "}
                                </span>
                                <span>{msg.text}</span>
                            </div>
                        ))}
                        <div ref={bottomRef} />
                    </div>
                </div>

                <form
                    onSubmit={handleSend}
                    className="p-2 bg-wizard-purple flex gap-2"
                >
                    <input
                        type="text"
                        onChange={(e) => setInput(e.target.value)}
                        value={input}
                        disabled={!username}
                        placeholder={
                            username
                                ? "Type a message..."
                                : "Sign-in to chat..."
                        }
                        className="flex-1 p-2 rounded border border-amber-300 bg-black/50 text-white"
                    />
                    <button
                        type="submit"
                        disabled={!username}
                        className="px-3 py-2 rounded-lg border border-amber-300 hover:bg-black/50 hover:cursor-pointer"
                    >
                        <img
                            src="./src/assets/arrow.png"
                            alt=""
                            className="[image-rendering:pixelated]"
                        />
                    </button>
                </form>
            </div>
        </div>
    )
}

export default Game
