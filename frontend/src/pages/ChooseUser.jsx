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
        <div className="flex flex-col items-center justify-center flex-1">
            <h1 className="text-5xl mb-2 text-center">Choose your username</h1>
            {error && <div className="text-center mb-3 min-h-6">{error}</div>}
            <form onSubmit={handleSubmit} className="flex flex-col w-80 gap-3">
                <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username..."
                    className="p-2 text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
                />
                <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address..."
                    className="p-2 text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
                />
                <button
                    type="submit"
                    className="mt-2 bg-wizard-purple border border-amber-300 rounded-lg text-white py-3 text-2xl cursor-pointer hover:bg-wizard-purple/80"
                >
                    Confirm
                </button>
            </form>
        </div>
    )
}

export default ChooseUser
