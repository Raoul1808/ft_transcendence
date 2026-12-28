import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { resolveAvatarSrc } from "../utils/appearanceHelpers"
import { resolveBannerSrc } from "../utils/appearanceHelpers"

const FriendApiFetch = ({ compact = false }) => {
    const [items, setItems] = useState([])
    const [isLoaded, setIsLoaded] = useState(false)
    const navigate = useNavigate()
    const [confirmUsername, setConfirmUsername] = useState(null)

    const handleRemoveClick = (username) => {
        if (confirmUsername !== username) {
            setConfirmUsername(username)
            return
        }
        setConfirmUsername(null)
        handleRemoveFriend(username)
    }

    const handleRemoveFriend = async (username) => {
        try {
            const res = await fetch(`/api/friends/${username}`, {
                method: "DELETE",
                credentials: "include",
            })

            if (res.status === 204) {
                toast.success(`Removed ${username} from friends.`)
                // Update the list immediately without refreshing the page
                setItems(items.filter((friend) => friend.username !== username))
            } else {
                toast.error("Could not remove friend.")
            }
        } catch (err) {
            console.error(err)
            toast.error("Server error.")
        }
    }

    const openProfile = (username) => {
        navigate(`/Profile/${encodeURIComponent(username)}`)
    }

    const handleInviteFriend = (username) => {
        navigate(`/Game?invited=${encodeURIComponent(username)}`)
    }

    useEffect(() => {
        const fetchFriends = async () => {
            try {
                const res = await fetch("/api/friends", {
                    credentials: "include",
                })
                if (res.ok) {
                    const json = await res.json()
                    setItems(json)
                }
            } catch (err) {
                console.error("Failed to fetch friends:", err)
            } finally {
                setIsLoaded(true)
            }
        }
        fetchFriends()
        const interval = setInterval(fetchFriends, 5000)
        return () => clearInterval(interval)
    }, [])

    if (!isLoaded) {
        return (
            <div className="text-white text-center py-4">
                Loading friends...
            </div>
        )
    }

    if (items.length === 0) {
        return (
            <div className="text-gray-300 text-center py-4">
                No friends yet :(
            </div>
        )
    }

    if (compact) {
        return (
            <div className="grid grid-cols-1 gap-2.5">
                {items.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center gap-2.5 p-2.5 bg-black/40 border border-amber-300 rounded-lg min-w-0 transition"
                    >
                        <img
                            src={resolveAvatarSrc({
                                avatar: item.avatar,
                                gravatar_url: item.gravatar_url,
                                preferGravatar: Boolean(item.gravatar_url),
                            })}
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover border border-amber-300 bg-wizard-purple shrink-0"
                        />
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span
                                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                    item.online ? "bg-green-400" : "bg-gray-500"
                                }`}
                                title={item.online ? "Online" : "Offline"}
                            />
                            <p className="font-bold text-white truncate text-left min-w-0">
                                {item.username}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => openProfile(item.username)}
                            className="px-2 py-1.5 bg-black/40 border border-amber-300 hover:bg-black/60 text-white text-xs sm:text-sm font-bold rounded cursor-pointer transition shrink-0"
                        >
                            Profile
                        </button>
                        <button
                            type="button"
                            onClick={() => handleInviteFriend(item.username)}
                            className="px-2 py-1.5 bg-black/40 border border-amber-300 hover:bg-black/60 text-white text-xs sm:text-sm font-bold rounded cursor-pointer transition shrink-0"
                        >
                            Invite
                        </button>
                    </div>
                ))}
            </div>
        )
    }

    return (
        <div className="w-full mt-3 grid gap-3 grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(250px,1fr))]">
            {items.map((item) => (
                <div
                    className="border border-amber-300 rounded-lg min-h-32 relative w-full overflow-hidden bg-wizard-purple/50 flex flex-col justify-between"
                    key={item.id}
                >
                    <img
                        className="left-0 top-0 absolute opacity-70 h-full w-full object-cover [image-rendering:pixelated]"
                        src={resolveBannerSrc(item.banner)}
                        alt=""
                    />
                    <div className="relative z-10 flex items-start justify-between gap-2 p-2">
                        <img
                            src={resolveAvatarSrc({
                                avatar: item.avatar,
                                username: item.username,
                                gravatar_url: item.gravatar_url,
                                preferGravatar: Boolean(item.gravatar_url),
                            })}
                            alt=""
                            className="w-12 h-12 rounded-lg object-cover border border-amber-300 bg-wizard-purple/80 shrink-0"
                        />
                        <div className="flex flex-wrap justify-end gap-1.5">
                            <button
                                type="button"
                                onClick={() => openProfile(item.username)}
                                className="px-2.5 py-1 bg-black/75 border border-amber-300 hover:bg-black/95 text-white text-xs font-bold rounded cursor-pointer transition"
                            >
                                Profile
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    handleInviteFriend(item.username)
                                }
                                className="px-2.5 py-1 bg-black/75 border border-amber-300 hover:bg-black/95 text-white text-xs font-bold rounded cursor-pointer transition"
                            >
                                Invite
                            </button>
                            <button
                                type="button"
                                onClick={() => handleRemoveClick(item.username)}
                                onMouseLeave={() => {
                                    if (confirmUsername === item.username)
                                        setConfirmUsername(null)
                                }}
                                className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded cursor-pointer transition"
                            >
                                {confirmUsername === item.username
                                    ? "Confirm?"
                                    : "Remove"}
                            </button>
                        </div>
                    </div>

                    <div className="relative z-10 flex items-center justify-center gap-2 px-3 py-2 bg-black/65">
                        <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                item.online ? "bg-green-400" : "bg-gray-500"
                            }`}
                            title={item.online ? "Online" : "Offline"}
                        />
                        <div className="font-bold text-white truncate max-w-full">
                            {item.username}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default FriendApiFetch
