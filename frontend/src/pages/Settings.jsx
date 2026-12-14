import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import Wizard from "./../assets/Wizard.png"
import ducking_wizard from "./../assets/ducking_wizard.png"
import fortytwologo from "./../assets/42-logo.png"

const Settings = () => {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    // const [newPassword, setNewPassword] = useState("")
    const [isLinked, setIsLinked] = useState(false)
    const [isPass, setIsPass] = useState(false)

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const response = await fetch("/api/me", {
                    method: "GET",
                    credentials: "include",
                })

                if (response.ok) {
                    const data = await response.json()
                    setUsername(data.username || "")
                    setIsLinked(data.intra42)
                    setIsPass(data.password)
                }
            } catch (err) {
                console.log(err)
            }
        }
        fetchUserData()
    }, [])

    const handleUserChange = async (e) => {
        e.preventDefault()
        if (username.length < 3 || username.length > 32) {
            toast.error("Username must be between 3 and 32 characters!")
            return
        }
        try {
            const response = await fetch("/api/me/username", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    username: username,
                    current_password: isLinked && !isPass ? "" : password,
                }),
            })

            if (response.ok) {
                toast.success("Your username was changed :D")
                return
            }
            if (response.status === 401) {
                toast.error("You need to be connected to change your username.")
            } else if (response.status === 403) {
                toast.error("Wrong password :(")
            } else if (response.status === 409) {
                toast.error("This username is already taken")
            }
        } catch (err) {
            console.log(err)
            toast.error("Server error, try again")
        }
    }

    const handleLink = async () => {
        try {
            const response = await fetch("/api/oauth/42/link", {
                method: "POST",
                credentials: "include",
            })

            if (response.ok) {
                const data = await response.json()
                sessionStorage.setItem("oauth_intent", "link")
                window.location.href = data.url
                return
            }
            if (response.status === 401) {
                toast.error("You need to be connected to link your account.")
            } else {
                toast.error("Could not start linking this account")
            }
        } catch (err) {
            console.log(err)
            toast.error("Server error, try again")
        }
    }

    return (
        <div className="mx-auto max-w-3xl w-full flex-1 px-4 py-6 overflow-y-auto scrollbar-none">
            <h1 className="text-5xl font-kiwi-soda text-white mb-6 text-center">
                User Settings
            </h1>

            <div className="space-y-6">
                <div className="p-6 bg-wizard-purple rounded-xl border border-amber-300 shadow-lg">
                    <h2 className="text-2xl font-kiwi-soda text-white mb-4">
                        Profile Appearance
                    </h2>
                    <div className="flex flex-col items-center gap-2">
                        <img
                            src={Wizard}
                            alt=""
                            className="w-24 h-24 rounded-xl border border-amber-300 object-cover bg-black/40"
                        />
                        <button
                            className="px-3 py-1 bg-black/40 border border-amber-300 text-white text-sm rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300"
                            type="button"
                            onClick={() => {
                                toast.error("Coming soon")
                            }}
                        >
                            Change Avatar
                        </button>
                    </div>
                    <div className="flex-1 w-full flex flex-col mt-2 items-center gap-2">
                        <img
                            src={ducking_wizard}
                            alt=""
                            className="w-150 h-24 rounded-xl border border-amber-300 object-cover bg-black/40"
                        />
                        <button
                            className="px-3 py-1 bg-black/40 border border-amber-300 text-white text-sm rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300"
                            type="button"
                            onClick={() => {
                                toast.error("Coming soon")
                            }}
                        >
                            Change Banner
                        </button>
                    </div>
                </div>

                <form
                    onSubmit={handleUserChange}
                    className="p-6 bg-wizard-purple border border-amber-300 rounded-lg shadow-lg flex flex-col gap-4"
                >
                    <h2 className="text-2xl font-kiwi-soda text-white ">
                        Account Info
                    </h2>
                    <div className="flex flex-col gap-1">
                        <div className="text-sm text-gray-200">Username</div>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => {
                                setUsername(e.target.value)
                            }}
                            placeholder="New Username..."
                            className="p-2 text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                        />
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value)
                            }}
                            placeholder="Current Password..."
                            className="p-2 text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-3 py-1 bg-black/40 border border-amber-300 text-white text-sm rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300"
                    >
                        Save Info
                    </button>
                </form>

                <form className="p-6 bg-wizard-purple border border-amber-300 rounded-lg shadow-lg flex flex-col gap-4">
                    <h2 className="text-2xl font-kiwi-soda text-white ">
                        Security
                    </h2>
                    <div className="flex flex-col gap-1">
                        <div className="text-sm text-gray-200">Password</div>
                        <input
                            type="password"
                            placeholder="Current password.."
                            className="p-2 text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                        />
                        <input
                            type="password"
                            placeholder="New password.."
                            className="p-2 text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                        />
                        <input
                            type="password"
                            placeholder="Confirm new password.."
                            className="p-2 text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            toast.error("Coming soon")
                        }}
                        className="px-3 py-1 bg-black/40 border border-amber-300 text-white text-sm rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300"
                    >
                        Save New Password
                    </button>
                </form>

                <div className="p-6 bg-wizard-purple border border-amber-300 rounded-lg shadow-lg fflex flex-col sm:flex-row justify-between items-center gap-4">
                    <h2 className="text-2xl font-kiwi-soda text-white ">
                        Link Account
                    </h2>
                    <p>Connect your 42 account to sign-in more easily</p>
                    <div className="flex items-center justify-between p-3 bg-black/40 border border-amber-300 rounded-xl">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-black text-white font-bold flex items-center justify-center text-lg">
                                <img
                                    src={fortytwologo}
                                    className="w-5 h-5"
                                    alt=""
                                />
                            </div>
                            <div>
                                <p className="font-bold text-white">42 Intra</p>
                                {isLinked ? (
                                    <p className="text-xs text-green-400">
                                        Connected
                                    </p>
                                ) : (
                                    <p className="text-xs text-gray-400">
                                        Not connected
                                    </p>
                                )}
                            </div>
                        </div>
                        {isLinked ? (
                            <span className="px-4 py-1.5 bg-green-500/20 border border-green-500 text-green-400 font-bold text-sm rounded-lg">
                                Linked
                            </span>
                        ) : (
                            <button
                                type="button"
                                onClick={handleLink}
                                className="px-4 py-1.5 bg-black/40 text-white font-bold text-sm rounded-lg cursor-pointer hover:bg-black/60 border border-amber-300 transition"
                            >
                                Link 42 Account
                            </button>
                        )}
                    </div>
                </div>

                <div className="p-6 bg-black/60 border-2 border-red-500 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div>
                        <h2 className="text-xl font-kiwi-soda text-red-400">
                            Caution
                        </h2>
                        <p className="text-sm text-gray-300">
                            Permanently delete your account and all data.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            toast.error("coming soon....")
                        }}
                        className="px-5 py-2 bg-red-500 hover:bg-red-700 text-white font-bold rounded-lg cursor-pointer transition"
                    >
                        Delete account
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Settings
