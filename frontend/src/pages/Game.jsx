import { useCallback, useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useNavigate } from "react-router-dom"
import { GodotBridgeProvider, GodotFrame, useGodot } from "react-godot-bridge"
import { toast } from "react-toastify"
import LobbyHeader from "../components/LobbyHeader"
import LobbyChat from "../components/LobbyChat"
import inviteCountdown from "../hooks/inviteCountdown"

function Controls({ username, wsUrl, room, onGameReady }) {
    const { emit, on } = useGodot()

    useEffect(() => {
        const unsubReady = on("ready", () => {
            console.log("Game launched")
            emit("user-info", { username: username })
            emit("network-info", { websocket_url: wsUrl, room: room })
        })

        const unsubGameReady = onGameReady
            ? on("game_ready", (payload) => {
                  console.log("game_ready event from Godot:", payload)
                  onGameReady()
              })
            : undefined

        return () => {
            unsubReady?.()
            unsubGameReady?.()
        }
    }, [on, username, wsUrl, room, emit, onGameReady])
}

// need to listen for game-ready, match-end, opponent-left

const GameFrame = ({ username, wsUrl, room, onGameReady }) => {
    return (
        <GodotBridgeProvider appKey="">
            <GodotFrame
                className=" h-full w-3/4"
                src={`/game-export/game.htm`}
                title="game"
            />
            <Controls
                username={username}
                wsUrl={wsUrl}
                room={room}
                onGameReady={onGameReady}
            />
        </GodotBridgeProvider>
    )
}

const Game = () => {
    const [username, setUsername] = useState("")

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
    const wsUrl = `${protocol}//${window.location.host}/ws`
    const [searchParams] = useSearchParams()
    const room = searchParams.get("room")

    const invitedUser = searchParams.get("invited")
    const [isReady, setIsReady] = useState(false)

    const isWaitingForInvite = invitedUser && !isReady
    const navigate = useNavigate()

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

    const handleLeave = async () => {
        if (isWaitingForInvite) {
            await cancelOutgoingInvite()
            toast.info("Invite cancelled.")
        } else {
            toast.info("You left the game.")
        }
        navigate("/Friends")
    }

    const handleGameReady = useCallback(() => {
        console.log("game_ready received")
        setIsReady(true)
    }, [])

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

    return (
        <div className="flex w-full h-[92svh]">
            {username && wsUrl && room && (
                <GameFrame
                    username={username}
                    wsUrl={wsUrl}
                    room={room}
                    onGameReady={handleGameReady}
                />
            )}

            <div className="flex flex-col h-1/1 w-1/4 bg-black/75 rounded border border-amber-300 text-white">
                <LobbyHeader
                    isWaitingForInvite={isWaitingForInvite}
                    isReady={isReady}
                    invitedUser={invitedUser}
                    timeLeft={timeLeft}
                    onLeave={handleLeave}
                />
                <LobbyChat username={username} />
            </div>
        </div>
    )
}

export default Game
