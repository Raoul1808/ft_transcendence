
const MobileLobbyHeader = ({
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

export default MobileLobbyHeader