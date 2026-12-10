import { useState, useEffect } from "react"
import { toast } from "react-toastify"

const FriendApiFetch = ({ compact = false }) => {
    const [items, setItems] = useState([])
    const [isLoaded, setIsLoaded] = useState(false)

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
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {items.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center gap-3 p-2.5 bg-black/40 border border-amber-300 rounded-lg transition"
                    >
                        <img
                            src="./src/assets/Wizard.png"
                            alt=""
                            className="w-10 h-10 rounded-lg object-cover border border-amber-300 bg-wizard-purple"
                        />
                        <p className="font-bold text-white truncate flex-1">
                            {item.username}
                        </p>
                    </div>
                ))}
            </div>
        )
    }

    return (
        <div className="m-0.5 grid gap-2.5 grid-cols-[repeat(auto-fill,minmax(280px,1fr))] justify-self-center min-w-6/10">
            {items.map((item) => (
                <div
                    className="UserCard border border-amber-300 rounded-lg inline-block h-30 relative w-full overflow-hidden"
                    key={item.id}
                >
                    <img
                        className="left-0 top-0 absolute opacity-70 rounded-lg h-full w-full object-cover [image-rendering:pixelated]"
                        src="./src/assets/ducking_wizard.png"
                        alt=""
                    />
                    <button
                        type="button"
                        onClick={() => handleRemoveFriend(item.username)}
                        className="absolute top-2 right-2 z-10 px-2 py-0.5 bg-red-600/90 hover:bg-red-600 text-white text-xs font-bold rounded cursor-pointer"
                    >
                        Remove
                    </button>
                    <div className="flex flex-col h-1/1 justify-between pointer-events-none relative no-underline">
                        <div className="grid grid-cols-[minmax(min-content,auto)_1fr]">
                            <div className="items-center flex h-(--avatar-size)">
                                <img src="./src/assets/Wizard.png" alt="" />
                            </div>
                        </div>
                        <div className="flex items-center justify-center h-(--avatar-size) bg-black/50">
                            <div className="items-center flex flex-wrap font-bold justify-self-center self-center text-white">
                                {" "}
                                {item.username}{" "}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default FriendApiFetch
