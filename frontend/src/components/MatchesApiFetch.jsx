import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import Wizard from "./../assets/Wizard.png"
import ducking_wizard from "./../assets/ducking_wizard.png"

const MatchesApiFetch = ({username}) => {
    const [items, setItems] = useState([])
    const [isLoaded, setIsLoaded] = useState(false)

    useEffect(() => {
        const fetchFriends = async () => {
            try {
                const res = await fetch(`/api/users/${username}/matches`, {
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
                Loading matches...
            </div>
        )
    }

    if (items.length === 0) {
        return (
            <div className="text-gray-300 text-center py-4">
                No matches yet :(
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {items.map((item) => (
                <div
                    key={item.id}
                    className="flex items-center gap-2.5 p-2.5 bg-black/40 border border-amber-300 rounded-lg min-w-0 transition"
                >
                    <img
                        src={Wizard}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover border border-amber-300 bg-wizard-purple shrink-0"
                    />
                    <p className="font-bold text-white truncate flex-1 text-left min-w-0">
                        {item.username}
                    </p>
                </div>
            ))}
        </div>
    )
}

export default FriendApiFetch
