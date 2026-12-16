import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import bellping from "./../assets/bellping.png"
import bellidle from "./../assets/bellidle.png"

const NotificationBell = () => {
    const [isOpen, setIsOpen] = useState(false)
    const [incomingFriendRequests, setIncomingFriendRequests] = useState([])
    const [gameInvites, setGameInvites] = useState([])
    const containerRef = useRef(null)
    const navigate = useNavigate()

    const fetchAllNotifications = async () => {
        try {
            const [friendRes, inviteRes] = await Promise.all([
                fetch("/api/friends/requests", { credentials: "include" }),
                fetch("/api/invites", { credentials: "include" }),
            ])

            if (friendRes.ok) {
                const data = await friendRes.json()
                setIncomingFriendRequests(data.incoming || [])
            }
            if (inviteRes.ok) {
                const invites = await inviteRes.json()
                setGameInvites(invites || [])
            }
        } catch (err) {
            console.error("Failed to fetch notifications:", err)
        }
    }
    //biome-ignore lint: no dependency
    useEffect(() => {
        fetchAllNotifications()
        const interval = setInterval(fetchAllNotifications, 5000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (!isOpen) return

        const handleOutsideClick = (e) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target)
            ) {
                setIsOpen(false)
            }
        }

        const handleEscape = (e) => {
            if (e.key === "Escape") setIsOpen(false)
        }

        document.addEventListener("mousedown", handleOutsideClick)
        document.addEventListener("keydown", handleEscape)
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick)
            document.removeEventListener("keydown", handleEscape)
        }
    }, [isOpen])

    const handleAccept = async (username) => {
        try {
            const res = await fetch(
                `/api/friends/requests/${username}/accept`,
                {
                    method: "POST",
                    credentials: "include",
                },
            )

            if (res.status === 204) {
                toast.success(`You and ${username} are now friends!`)
                setIncomingFriendRequests(
                    incomingFriendRequests.filter(
                        (req) => req.username !== username,
                    ),
                )
            } else if (res.status === 404) {
                toast.error("Request no longer exists.")
                fetchAllNotifications()
            } else {
                toast.error("Could not accept request.")
            }
        } catch (err) {
            console.error(err)
            toast.error("Server error.")
        }
    }

    const handleDecline = async (username) => {
        try {
            const res = await fetch(`/api/friends/${username}`, {
                method: "DELETE",
                credentials: "include",
            })

            if (res.status === 204) {
                toast.info(`Declined request from ${username}.`)
                setIncomingFriendRequests(
                    incomingFriendRequests.filter(
                        (req) => req.username !== username,
                    ),
                )
            } else {
                toast.error("Could not decline request.")
            }
        } catch (err) {
            console.error(err)
            toast.error("Server error.")
        }
    }

    const handleJoinGame = (invite) => {
        setIsOpen(false)
        navigate(`/Game?room=${encodeURIComponent(invite.room)}`)
    }

    const handleDeclineGame = async (from) => {
        try {
            const res = await fetch(`/api/invites/from/${from}`, {
                method: "DELETE",
                credentials: "include",
            })
            if (res.status === 204) {
                toast.info(`Declined game invite from ${from}.`)
                setGameInvites((prev) =>
                    prev.filter((inv) => inv.from !== from),
                )
            } else {
                toast.error("Could not decline invite.")
            }
        } catch (err) {
            toast.error("Server error.")
            console.error("Server error:", err)
        }
    }

    const notifCount = incomingFriendRequests.length + gameInvites.length
    const hasNotif = notifCount > 0

    const iconButtonClass = `inline-flex items-center justify-center p-1.5 sm:p-2 bg-black/30 hover:bg-black/50 
    border border-amber-300 hover:border-amber-400 rounded-lg transition cursor-pointer shrink-0`

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={() => {
                    setIsOpen(!isOpen)
                }}
                className={iconButtonClass}
                aria-label="Notification"
            >
                <img
                    src={hasNotif ? bellping : bellidle}
                    alt="Bell"
                    className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
                />
            </button>

            {isOpen && (
                <div className="fixed left-3 right-3 top-18 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 bg-wizard-purple border border-amber-300 rounded-lg shadow-lg z-50 p-3 sm:p-4 text-white font-kiwi-soda text-left">
                    <div className="px-3 py-2 bg-black/40 border-b border-amber-300 rounded-lg text-white text-base sm:text-lg flex justify-between items-center">
                        <span>Notifications</span>
                        <span className="text-xs text-amber-300 shrink-0">
                            {notifCount} pending
                        </span>
                    </div>

                    <div className="max-h-[60svh] sm:max-h-80 overflow-y-auto divide-y divide-amber-300/50 mt-1">
                        {!hasNotif ? (
                            <div className="p-6 text-center text-gray-300 text-sm">
                                No new notifications
                            </div>
                        ) : (
                            <>
                                {gameInvites.map((invite) => (
                                    <div
                                        key={invite.room}
                                        className="p-3 bg-black/20 hover:bg-black/30 transition"
                                    >
                                        <span className="inline-block text-[15px] font-grape-soda px-2 py-0.5 rounded-full mb-1 font-bold border-2 border-[rgba(42,87,201,1)] text-white">
                                            Game Invite
                                        </span>

                                        <p className="text-white text-sm mb-2 wrap-break-words">
                                            <span className="text-amber-300 font-bold">
                                                {invite.from}
                                            </span>{" "}
                                            invited you to a match!
                                        </p>

                                        <div className="flex gap-2 font-grape-soda text-sm font-bold">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleJoinGame(invite)
                                                }
                                                className="flex-1 py-2 bg-green-500 hover:bg-green-600 text-black rounded-md cursor-pointer transition"
                                            >
                                                Join
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeclineGame(
                                                        invite.from,
                                                    )
                                                }
                                                className="flex-1 py-2 bg-red-500/80 hover:bg-red-500 text-white rounded-md cursor-pointer transition"
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                {incomingFriendRequests.map((request) => (
                                    <div
                                        key={request.id}
                                        className="p-3 bg-black/20 hover:bg-black/30 transition"
                                    >
                                        <span className="inline-block text-[15px] font-grape-soda px-2 py-0.5 rounded-full mb-1 font-bold border-2 border-[rgba(127,247,108,1)] text-white">
                                            Friend Request
                                        </span>

                                        <p className="text-white text-sm mb-2 wrap-break-word">
                                            <span className="text-amber-300 font-bold">
                                                {request.username}
                                            </span>{" "}
                                            sent you a friend request
                                        </p>

                                        <div className="flex gap-2 font-sans text-sm font-bold">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleAccept(
                                                        request.username,
                                                    )
                                                }
                                                className="flex-1 py-2 bg-green-500 hover:bg-green-600 text-black rounded-md cursor-pointer transition"
                                            >
                                                Accept
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDecline(
                                                        request.username,
                                                    )
                                                }
                                                className="flex-1 py-2 bg-red-500/80 hover:bg-red-500 text-white rounded-md cursor-pointer transition"
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default NotificationBell
