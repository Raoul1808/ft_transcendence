import { useEffect, useState } from "react"

const useCurrentUser = () => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await fetch("/api/me", {
                    method: "GET",
                    credentials: "include",
                })

                if (response.ok) {
                    const data = await response.json()
                    setUser(data)
                } else {
                    setError("Please sign-in to see your profile!")
                }
            } catch (err) {
                console.error("Failed to fetch current user:", err)
                setError("Profile couldn't load, try again later :(")
            } finally {
                setLoading(false)
            }
        }

        fetchUser()
    }, [])

    return { user, loading, error }
}

export default useCurrentUser
