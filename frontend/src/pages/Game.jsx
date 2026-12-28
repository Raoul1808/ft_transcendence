import { useCallback, useState, useEffect } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import LobbyHeader from "../components/LobbyHeader"
import LobbyChat from "../components/LobbyChat"
import GodotGameFrame from "../components/GodotGameFrame"
import useCurrentUser from "../hooks/useCurrentUser"
import useMatchmakingFlow from "../hooks/useMatchmakingFlow"
import useGameChat from "../hooks/useGameChat"
import useInviteFlow from "../hooks/useInviteFlow"
import { parseErrorPayload } from "../utils/gameHelpers"

const Game = () => {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const room = searchParams.get("room")
    const invitedUser = searchParams.get("invited")
    const isMatchmaking = searchParams.get("matchmaking") === "true"
    const [matchmakingCloseWsSignal, setMatchmakingCloseWsSignal] = useState(0)
    const [matchmakingReconnectSignal, setMatchmakingReconnectSignal] =
        useState(0)

    const { user, loading } = useCurrentUser()
    const username = user?.username ?? ""
    const [isReady, setIsReady] = useState(false)
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== "undefined"
            ? window.matchMedia("(max-width: 1023px)").matches
            : false,
    )

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
    const wsUrl = `${protocol}//${window.location.host}/ws`

    useEffect(() => {
        if (!loading && !user) {
            toast.error("You can't access this page.", {
                toastId: "totp-auth-required",
            })
            navigate("/")
        }
    }, [loading, user, navigate])

    useEffect(() => {
        const mq = window.matchMedia("(max-width: 1023px)")
        const onChange = () => setIsMobile(mq.matches)
        onChange()
        mq.addEventListener("change", onChange)
        return () => mq.removeEventListener("change", onChange)
    }, [])

    const chat = useGameChat(username)
    const invite = useInviteFlow({
        username,
        room,
        invitedUser: isMatchmaking ? "" : invitedUser,
        isReady,
        setIsReady,
        navigate,
    })

    const handleMatchmakingRoomReady = useCallback((nextRoom) => {
        setIsReady(false)
        if (nextRoom) {
            setMatchmakingCloseWsSignal(0)
        }
    }, [])

    const handleMatchmakingCloseWs = useCallback(() => {
        setMatchmakingCloseWsSignal((prev) => prev + 1)
    }, [])

    const handleMatchmakingReconnectWs = useCallback(() => {
        setMatchmakingReconnectSignal((prev) => prev + 1)
    }, [])

    const matchmaking = useMatchmakingFlow({
        enabled: isMatchmaking && !isMobile,
        username,
        onRoomReady: handleMatchmakingRoomReady,
        onCloseWs: handleMatchmakingCloseWs,
        onReconnectWs: handleMatchmakingReconnectWs,
        onErrorRedirect: (path) => navigate(path),
    })

    const activeRoom = isMatchmaking ? matchmaking.room : invite.activeRoom
    const closeWsSignal = isMatchmaking
        ? matchmakingCloseWsSignal
        : invite.closeWsSignal
    const reconnectSignal = isMatchmaking
        ? matchmakingReconnectSignal
        : invite.reconnectSignal
    const isWaitingForInvite = isMatchmaking
        ? matchmaking.status === "waiting" && !isReady
        : invite.isWaitingForInvite
    const headerTargetUser = isMatchmaking
        ? "Quick Play"
        : invite.currentInvitedUser
    const headerTimeLeft = isMatchmaking
        ? matchmaking.secondsLeft
        : invite.timeLeft

    const handleGameReady = useCallback(() => {
        setIsReady(true)
        if (isMatchmaking) {
            matchmaking.handleGameReady()
        }
    }, [isMatchmaking, matchmaking])

    const handleLeave = useCallback(async () => {
        if (isMatchmaking) {
            await matchmaking.cancelMatchmaking()
            setMatchmakingCloseWsSignal((prev) => prev + 1)
            toast.info("Left matchmaking queue.")
            navigate("/")
            return
        }
        await invite.handleLeave()
    }, [isMatchmaking, matchmaking, invite, navigate])

    const handleBridgeError = useCallback(
        (payload) => {
            const parsed = parseErrorPayload(payload)
            if (parsed?.reason === "not invited") {
                invite.setCloseWsSignal((prev) => prev + 1)
                setMatchmakingCloseWsSignal((prev) => prev + 1)
                toast.error(
                    "You are not invited to this room. Try checking your invites!",
                )
                navigate("/")
            } else if (parsed?.reason === "ws") {
                toast.error("Invalid connection. Try again.")
                navigate("/")
            }
        },
        [invite, navigate],
    )

    if (loading || !user) return null

    if (isMobile) {
        return (
            <div className="flex-1 w-full flex items-center justify-center p-6 bg-[#0d0718] text-white">
                <div className="max-w-md w-full p-6 rounded-2xl bg-wizard-purple border border-amber-300 shadow-lg text-center flex flex-col gap-4">
                    <h1 className="text-2xl sm:text-3xl font-kiwi-soda">
                        Desktop Required
                    </h1>
                    <p className="text-sm sm:text-base text-gray-200">
                        Get back on PC to play the game — mobile screens
                        aren&apos;t supported for the arena.
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="px-4 py-2.5 bg-black/50 hover:bg-black/70 border border-amber-300 rounded-lg font-bold cursor-pointer transition"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-row w-full h-[calc(100svh-4.5rem)] overflow-hidden">
            <div className="flex w-3/4 h-full min-h-0">
                {username && wsUrl && activeRoom ? (
                    <GodotGameFrame
                        username={username}
                        wsUrl={wsUrl}
                        room={activeRoom}
                        closeWsSignal={closeWsSignal}
                        reconnectSignal={reconnectSignal}
                        onGameReady={handleGameReady}
                        onMessage={chat.handleIncomingMessage}
                        toSendMessage={chat.toSendMessage}
                        onSentMessage={chat.clearOutgoingMessage}
                        onOpponentLeft={invite.handleOpponentLeft}
                        onError={handleBridgeError}
                    />
                ) : (
                    <div className="w-full h-full bg-[#0d0718] flex items-center justify-center p-4 text-center text-white font-kiwi-soda">
                        {isMatchmaking
                            ? "Searching for a match..."
                            : invite.currentInvitedUser || invite.activeRoom
                              ? "Preparing arena and sending invite..."
                              : "No room specified. Invite a friend from the Friends page to start!"}
                    </div>
                )}
            </div>

            <div className="flex flex-col w-1/4 h-full min-h-0 bg-[#0d0718] border-l border-amber-300 text-white overflow-hidden">
                <LobbyHeader
                    isWaitingForInvite={isWaitingForInvite}
                    isReady={isReady}
                    invitedUser={headerTargetUser}
                    timeLeft={headerTimeLeft}
                    onLeave={handleLeave}
                />
                <LobbyChat
                    username={username}
                    messages={chat.messages}
                    onSendMessage={chat.handleSendMessage}
                />
            </div>
        </div>
    )
}

export default Game
