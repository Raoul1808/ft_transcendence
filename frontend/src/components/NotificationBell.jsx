import { useState, useEffect } from "react"
import { toast } from "react-toastify"

const NotificationBell = () => {
    const [isOpen, setIsOpen] = useState(false)
    const [incomingFriendRequests, setIncomingFriendRequests] = useState([])

    useEffect(() => {
        const fetchIncomingFriendRequests = async () => {
            try {
                const res = await fetch("/api/friends/requests", {
                    credentials: "include",
                })
                if (res.ok) {
                    const data = await res.json()
                    setIncomingFriendRequests(data.incoming || [])
                }
            } catch (err) {
                console.error("Failed to fetch notifications:", err)
            }
        }
        fetchIncomingFriendRequests()
    }, [])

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
                fetchIncomingFriendRequests()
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

    const hasNotif = incomingFriendRequests.length > 0

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => {
                    if (!isOpen) fetchIncomingFriendRequests()
                    setIsOpen(!isOpen)
                }}
                className="p-1 hover:scale-105 cursor-pointer transition"
                aria-label="Notification"
            >
                <img
                    src={
                        hasNotif
                            ? "/src/assets/bell-ping.png"
                            : "/src/assets/bell-idle.png"
                    }
                    alt="Bell"
                    className="w-8 h-8 object-contain [image-rendering:pixelated]"
                />
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-wizard-purple border border-amber-300 rounded-lg shadow-lg z-50 p-4 text-white font-kiwi-soda">
                    <div className="px-4 py-2 bg-black/40 border-b border-amber-300 rounded-lg text-white text-lg flex justify-between items-center">
                        <span>Notifications</span>
                        <span className="text-xs text-amber-300">
                            {incomingFriendRequests.length} pending
                        </span>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-amber-300">
                        {!hasNotif ? (
                            <div className="p-6 text-center text-gray-300 text-sm">
                                No new notifications
                            </div>
                        ) : (
                            incomingFriendRequests.map((request) => (
                                <div
                                    key={request.id}
                                    className="p-3 bg-black/20 hover:bg-black/30 transition"
                                >
                                    <span className="inline-block text-[15px] font-grape-soda px-2 py-0.5 rounded-full mb-1 font-bold border-2 border-[rgba(127,247,108,1)] text-white">
                                        Friend Request
                                    </span>

                                    <p className="text-white text-sm mb-2">
                                        <span className="text-amber-300 font-bold">
                                            {request.username}
                                        </span>{" "}
                                        sent you a friend request
                                    </p>

                                    <div className="flex gap-2 font-sans text-sm font-bold">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleAccept(request.username)
                                            }
                                            className="flex-1 py-1.5 bg-green-500 hover:bg-green-600 text-black rounded-md cursor-pointer transition"
                                        >
                                            Accept
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleDecline(request.username)
                                            }
                                            className="flex-1 py-1.5 bg-red-500/80 hover:bg-red-500 text-white rounded-md cursor-pointer transition"
                                        >
                                            Decline
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default NotificationBell
