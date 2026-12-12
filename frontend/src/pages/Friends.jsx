import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import FriendApiFetch from "../components/FriendApiFetch"

const Friends = () => {
    const [targetUser, setTargetUser] = useState("")
    const [sentRequests, setSentRequests] = useState([])
    const [refreshKey, setRefreshKey] = useState(0)

    const fetchSentRequests = async () => {
        try {
            const res = await fetch("/api/friends/requests", {
                credentials: "include",
            })
            if (res.ok) {
                const data = await res.json()
                setSentRequests(data.sent || [])
            }
        } catch (err) {
            console.error("Failed to fetch sent requests:", err)
        }
    }

    //biome-ignore lint: no dependency
    useEffect(() => {
        fetchSentRequests()
        const interval = setInterval(fetchSentRequests, 5000)
        return () => clearInterval(interval)
    }, [])

    const handleSendRequest = async (e) => {
        e.preventDefault()
        const targetName = targetUser.trim()
        if (!targetName) return

        try {
            const response = await fetch("/api/friends/requests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ username: targetName }),
            })

            if (response.status === 200) {
                toast.success(`You and ${targetName} are now friends!`)
                setTargetUser("")
                setRefreshKey((prev) => prev + 1)
                return
            }

            if (response.status === 201) {
                toast.success(`A friend request has been sent to ${targetName}`)
                setTargetUser("")
                fetchSentRequests()
                return
            }

            if (response.status === 400) {
                toast.error("You cannot add yourself!")
            } else if (response.status === 401) {
                toast.error("You need to be connected to add friends!")
            } else if (response.status === 404) {
                toast.error("This user doesn't exist!")
            } else if (response.status === 409) {
                toast.error(
                    `You're already friend or already sent a request to ${targetName}`,
                )
            } else {
                toast.error("Could not send request.")
            }
        } catch (err) {
            console.error(err)
            toast.error("Server error.")
        }
    }

    const handleCancel = async (username) => {
        try {
            const response = await fetch(`/api/friends/${username}`, {
                method: "DELETE",
                credentials: "include",
            })

            if (response.status === 204) {
                toast.info(`Canceled request to ${username}.`)
                setSentRequests(
                    sentRequests.filter((req) => req.username !== username),
                )
            } else {
                toast.error("Could not cancel request.")
            }
        } catch (err) {
            console.error(err)
            toast.error("Server error.")
        }
    }

    return (
        <div className="mx-auto max-w-5xl w-full flex-1 px-4 py-6 flex flex-col gap-6 overflow-y-auto">
            <h1 className="text-5xl font-kiwi-soda text-white text-center">
                Friends
            </h1>

            <div className="p-5 bg-wizard-purple border-2 border-amber-300 rounded-2xl shadow-lg flex flex-col justify-between gap-3">
                <h2 className="text-2xl font-kiwi-soda text-amber-300">
                    Add a Friend
                </h2>
                <form onSubmit={handleSendRequest} className="flex gap-2">
                    <input
                        type="text"
                        placeholder="Enter a username..."
                        onChange={(e) => {
                            setTargetUser(e.target.value)
                        }}
                        value={targetUser}
                        className="flex-1 p-2 text-lg bg-black/40 border border-amber-300 rounded-lg text-white focus:outline-none"
                    />
                    <button
                        type="submit"
                        className="px-5 py-2 bg-black/40 border border-amber-300 text-white font-bold rounded-lg cursor-pointer hover:bg-black/60 transition"
                    >
                        Add
                    </button>
                </form>
            </div>

            <div className="p-5 bg-wizard-purple border-2 border-amber-300 rounded-2xl shadow-lg flex flex-col gap-2 max-h-48">
                <h2 className="text-2xl font-kiwi-soda text-amber-300">
                    Sent Requests: ({sentRequests.length})
                </h2>
                <div className="overflow-y-auto flex-1">
                    {sentRequests.length === 0 ? (
                        <p className="text-sm text-gray-300">
                            No pending sent requests.
                        </p>
                    ) : (
                        sentRequests.map((request) => (
                            <div
                                key={request.id}
                                className="flex items-center justify-between p-2 bg-black/40 border border-amber-300/40 rounded-lg"
                            >
                                <span className="font-bold text-white">
                                    {request.username}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCancel(request.username)
                                    }
                                    className="px-3 py-1 bg-red-500/80 hover:bg-red-500 text-white text-sm font-bold rounded cursor-pointer transition"
                                >
                                    Cancel
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="p-5 bg-wizard-purple border-2 border-amber-300 rounded-2xl shadow-lg flex-1">
                <h2 className="text-2xl"> Friends List </h2>
                <FriendApiFetch key={refreshKey} />
            </div>
        </div>
    )
}

export default Friends
