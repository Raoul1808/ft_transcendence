import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import Wizard from "./../assets/Wizard.png"

const MatchesApiFetch = ({ username }) => {
    const [matches, setMatches] = useState([])
    const [isLoaded, setIsLoaded] = useState(false)

    //biome-ignore lint: matches unnessessary
    useEffect(() => {
        const fetchMatches = async () => {
            try {
                const res = await fetch(`/api/users/${username}/matches`, {
                    credentials: "include",
                })
                if (res.status === 404) {
                    setMatches([])
                    return
                }

                if (res.status === 400) {
                    toast.error("Invalid match history pagination parameters.")
                    return
                }

                if (res.ok) {
                    const json = await res.json()
                    const list = Array.isArray(json)
                        ? json
                        : (json.matches ?? json.items ?? json.data ?? [])
                    setMatches(list)
                    console.log("matches? ", matches)
                }
            } catch (err) {
                console.error("Failed to fetch matches:", err)
            } finally {
                setIsLoaded(true)
            }
        }
        fetchMatches()
        const interval = setInterval(fetchMatches, 15000)
        return () => clearInterval(interval)
    }, [username])

    if (!username) {
        return null
    }

    if (!isLoaded) {
        return (
            <div className="text-white text-center py-4">
                Loading matches...
            </div>
        )
    }

    if (matches.length === 0) {
        return (
            <div className="text-gray-300 text-center py-4">
                No matches yet :(
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {matches.map((match, idx) => {
                    const isWin = match.result === "win"
                    return (
                        <div
                            key={match.id ?? `${match.played_at}-${idx}`}
                            className="flex items-center gap-2.5 p-2.5 bg-black/40 border border-amber-300 rounded-lg min-w-0 transition"
                        >
                            <img
                                src={Wizard}
                                alt=""
                                className="w-10 h-10 rounded-lg object-cover border border-amber-300 bg-wizard-purple shrink-0"
                            />
                            <div className="min-w-0 flex-1 text-left">
                                <p className="font-bold text-white truncate text-sm">
                                    vs {match.opponent}
                                </p>
                                <p className="text-xs text-gray-300 tabular-nums">
                                    {match.player1} {match.score1} -{" "}
                                    {match.score2} {match.player2}
                                </p>
                            </div>
                            <span
                                className={`px-2 py-0.5 text-xs font-bold rounded uppercase shrink-0 ${
                                    isWin
                                        ? "bg-emerald-600/80 text-white"
                                        : "bg-red-600/80 text-white"
                                }`}
                            >
                                {match.result}
                            </span>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default MatchesApiFetch
