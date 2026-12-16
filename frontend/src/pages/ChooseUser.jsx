import { useState } from "react"
import { useNavigate } from "react-router-dom"

function ChooseUser({ onComplete }) {
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [error, setError] = useState("")
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (username.length > 32) {
            setError("Username must be less than 32 character long!")
            return
        }
        if (username.length < 3) {
            setError("Username must be more than 3 character long!")
            return
        }
        if (!email.includes("@")) {
            setError("Please enter a valid email address!")
            return
        }

        setError("")

        try {
            const response = await fetch("/api/oauth/42/complete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ username: username, email: email }),
            })
            if (response.ok) {
                if (onComplete) onComplete()
                navigate("/Profile")
                return
            }
            if (response.status === 401) {
                setError("This session has expired. Please log in again.")
            } else if (response.status === 409) {
                setError("Username or email already taken!")
            } else {
                const data = await response.json().catch(() => ({}))
                setError(
                    data.message ||
                        data.error ||
                        "Could not save username, try again",
                )
            }
        } catch (err) {
            console.error(err)
            setError("Can't connect to server!")
        }
    }

    return (
        <div className="flex flex-col items-center justify-center flex-1 w-full px-4 py-8 sm:py-10">
            <h1 className="text-3xl sm:text-5xl mb-3 sm:mb-4 text-center">
                Choose your username
            </h1>
            {error && (
                <div className="w-full max-w-sm text-center mb-3 min-h-6 text-sm sm:text-base text-red-300">
                    {error}
                </div>
            )}
            <form
                onSubmit={handleSubmit}
                className="flex flex-col w-full max-w-sm gap-3"
            >
                <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username..."
                    className="px-3.5 py-2.5 text-base sm:text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
                />
                <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address..."
                    className="px-3.5 py-2.5 text-base sm:text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
                />
                <button
                    type="submit"
                    className="mt-2 bg-wizard-purple border border-amber-300 rounded-lg text-white py-3 px-4 text-xl sm:text-2xl cursor-pointer hover:bg-wizard-purple/80 transition"
                >
                    Confirm
                </button>
            </form>
        </div>
    )
}

export default ChooseUser
