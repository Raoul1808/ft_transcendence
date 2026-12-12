const LobbyHeader = ({
    isWaitingForInvite,
    isReady,
    invitedUser,
    timeLeft,
    onLeave,
}) => {
    return (
        <div className="p-2 bg-black border-b border-amber-300 flex items-center justify-between gap-2 text-sm">
            {isWaitingForInvite ? (
                <div className="flex flex-col leading-tight">
                    <span>
                        Waiting for{" "}
                        <strong className="text-amber-300">
                            {invitedUser}
                        </strong>
                        ...
                    </span>
                    <span className="text-xs text-amber-200/80 tabular-nums">
                        Auto-leave in {timeLeft}s
                    </span>
                </div>
            ) : (
                <span className="text-amber-300 font-bold">
                    {isReady ? "Match in Progress" : "Lobby"}
                </span>
            )}
            <button
                type="button"
                onClick={onLeave}
                className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded cursor-pointer transition shrink-0"
            >
                {isWaitingForInvite ? "Cancel Invite" : "Leave Game"}
            </button>
        </div>
    )
}

export default LobbyHeader
