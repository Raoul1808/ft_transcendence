const LobbyHeader = ({
    isWaitingForInvite,
    isReady,
    invitedUser,
    timeLeft,
    onLeave,
}) => {
    return (
        <div className="p-2.5 bg-black border-b border-amber-300 flex flex-wrap items-center justify-between gap-2 text-sm text-left">
            {isWaitingForInvite ? (
                <div className="flex flex-col leading-tight min-w-0">
                    <span className="truncate">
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
                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold rounded cursor-pointer transition shrink-0 ml-auto"
            >
                {isWaitingForInvite ? "Cancel Invite" : "Leave Game"}
            </button>
        </div>
    )
}

export default LobbyHeader
