import { useCallback, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "react-toastify"
import MobileLobbyHeader from "../components/MobileLobbyHeader"
import LobbyHeader from "../components/LobbyHeader"
import LobbyChat from "../components/LobbyChat"
import GodotGameFrame from "../components/GodotGameFrame"
import useCurrentUser from "../hooks/useCurrentUser"
import useGameChat from "../hooks/useGameChat"
import useInviteFlow from "../hooks/useInviteFlow"
import { parseErrorPayload } from "../utils/gameHelpers"

const Game = () => {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const room = searchParams.get("room")
    const invitedUser = searchParams.get("invited")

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
        invitedUser,
        isReady,
        setIsReady,
        navigate,
    })

    const handleGameReady = useCallback(() => {
        setIsReady(true)
    }, [])

    const handleBridgeError = useCallback(
        (payload) => {
            const parsed = parseErrorPayload(payload)
            if (parsed?.reason === "not invited") {
                invite.setCloseWsSignal((prev) => prev + 1)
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
                isWaitingForInvite={invite.isWaitingForInvite}
                invitedUser={invite.currentInvitedUser}
                timeLeft={invite.timeLeft}
                onLeave={invite.handleLeave}
            />

            <div
                className={`${
                    mobileTab === "game" ? "flex" : "hidden"
                } lg:flex flex-1 lg:w-3/4 h-full min-h-0`}
            >
                {username && wsUrl && invite.activeRoom ? (
                    <GodotGameFrame
                        username={username}
                        wsUrl={wsUrl}
                        room={invite.activeRoom}
                        closeWsSignal={invite.closeWsSignal}
                        reconnectSignal={invite.reconnectSignal}
                        onGameReady={handleGameReady}
                        onMessage={chat.handleIncomingMessage}
                        toSendMessage={chat.toSendMessage}
                        onSentMessage={chat.clearOutgoingMessage}
                        onOpponentLeft={invite.handleOpponentLeft}
                        onError={handleBridgeError}
                    />
                ) : (
                    <div className="w-full h-full bg-[#0d0718] flex items-center justify-center p-4 text-center text-white font-kiwi-soda">
                        {invite.currentInvitedUser || invite.activeRoom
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
                        isWaitingForInvite={invite.isWaitingForInvite}
                        isReady={isReady}
                        invitedUser={invite.currentInvitedUser}
                        timeLeft={invite.timeLeft}
                        onLeave={invite.handleLeave}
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
