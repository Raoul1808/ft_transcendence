import { useCallback, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import MobileLobbyHeader from "../components/MobileLobbyHeader"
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

    const { user } = useCurrentUser()
    const username = user?.username ?? ""

    const [mobileTab, setMobileTab] = useState("game")
    const [isReady, setIsReady] = useState(false)

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
    const wsUrl = `${protocol}//${window.location.host}/ws`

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
        enabled: isMatchmaking,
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

    return (
        <div className="flex flex-col lg:flex-row w-full min-h-[calc(100svh-4.5rem)] max-lg:landscape:min-h-0 max-lg:landscape:h-auto max-lg:landscape:overflow-visible lg:h-[calc(100svh-4.5rem)] lg:overflow-hidden">
            <MobileLobbyHeader
                mobileTab={mobileTab}
                setMobileTab={setMobileTab}
                isWaitingForInvite={isWaitingForInvite}
                invitedUser={headerTargetUser}
                timeLeft={headerTimeLeft}
                onLeave={handleLeave}
            />

            <div
                className={`${
                    mobileTab === "game" ? "flex" : "hidden"
                } lg:flex flex-1 lg:w-3/4 h-full min-h-0`}
            >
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

            <div
                className={`${
                    mobileTab === "chat" ? "flex" : "hidden"
                } lg:flex flex-col w-full lg:w-1/4 h-[calc(100svh-7.5rem)] max-lg:landscape:min-h-75 max-lg:landscape:h-auto lg:h-full min-h-0 bg-[#0d0718] lg:border-l border-amber-300 text-white overflow-hidden`}
            >
                <div className="hidden lg:block">
                    <LobbyHeader
                        isWaitingForInvite={isWaitingForInvite}
                        isReady={isReady}
                        invitedUser={headerTargetUser}
                        timeLeft={headerTimeLeft}
                        onLeave={handleLeave}
                    />
                </div>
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
