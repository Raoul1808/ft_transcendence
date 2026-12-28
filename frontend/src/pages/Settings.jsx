import { useState, useEffect } from "react"
import { toast } from "react-toastify"
import { useNavigate } from "react-router-dom"
import fortytwologo from "./../assets/42-logo.png"
import totp_icon from "./../assets/totp_icon.png"
import useCurrentUser from "../hooks/useCurrentUser"
import {
    AVATAR_OPTIONS,
    BANNER_OPTIONS,
    resolveAvatarSrc,
    resolveBannerSrc,
} from "../utils/appearanceHelpers"

const Settings = () => {
    const { loading, user } = useCurrentUser()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [checkNewPassword, setCheckNewPassword] = useState("")
    const [isLinked, setIsLinked] = useState(false)
    const [isTotp, setIsTotp] = useState(false)
    const [isPass, setIsPass] = useState(false)
    const [gravatar, setGravatar] = useState("")
    const navigate = useNavigate()

    const [avatarId, setAvatarId] = useState(0)
    const [bannerId, setBannerId] = useState(0)
    const [showAvatars, setShowAvatars] = useState(false)
    const [showBanners, setShowBanners] = useState(false)
    const [savingAppearance, setSavingAppearance] = useState(false)

    useEffect(() => {
        if (!loading && !user) {
            toast.error("You can't access this page.", {
                toastId: "auth-required",
            })
            navigate("/")
        }
    }, [loading, user, navigate])

    useEffect(() => {
        if (!user) return
        setUsername("")
        setIsLinked(user.intra42)
        setIsPass(user.password)
        setIsTotp(user.totp)
        setGravatar(user.gravatar_url || "")
        setAvatarId(user.avatar ?? 0)
        setBannerId(user.banner ?? 0)
    }, [user])

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [deletePassword, setDeletePassword] = useState("")
    const [deletingAccount, setDeletingAccount] = useState(false)

    const handleDeleteAccount = async (e) => {
        e.preventDefault()

        if (isPass && !deletePassword) {
            toast.error("Please enter your password to confirm.")
            return
        }

        setDeletingAccount(true)
        try {
            const body = isPass ? { current_password: deletePassword } : {}
            const response = await fetch("/api/me", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(body),
            })

            if (response.ok) {
                toast.success("Account deleted.")
                navigate("/")
                return
            }

            if (response.status === 401) {
                toast.error("You need to be connected to delete your account.")
                navigate("/Auth")
                return
            } else if (response.status === 403) {
                toast.error("Wrong password :(")
            } else {
                toast.error("Could not delete account.")
            }
        } catch (err) {
            console.error(err)
            toast.error("Server error, try again")
        } finally {
            setDeletingAccount(false)
        }
    }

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
                navigate("/Auth")
                return
            } else if (response.status === 400) {
                toast.error("You can't have this username.")
            } else if (response.status === 403) {
                toast.error("Wrong password :(")
            } else if (response.status === 409) {
                toast.error("This username is already taken.")
            }
        } catch (err) {
            console.log(err)
            toast.error("Server error, try again")
        }
    }

    const handlePassChange = async (e) => {
        e.preventDefault()
        if (newPassword.length < 8 || newPassword.length > 32) {
            toast.error("Your password must be between 8 and 32 characters!")
            return
        }
        if (newPassword !== checkNewPassword) {
            toast.error("Register all the fields properly!")
            return
        }
        let body = { current_password: password, new_password: newPassword }
        if (isLinked && !isPass) body = { new_password: newPassword }
        try {
            const response = await fetch("/api/me/password", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(body),
            })

            if (response.ok) {
                toast.success("Your password was changed :D")
                return
            }
            if (response.status === 401) {
                toast.error("You need to be connected to change your password.")
                navigate("/Auth")
                return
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

    const handleGravatar = async (enable) => {
        try {
            const response = await fetch("/api/me/gravatar", {
                method: "PUT",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ enable }),
            })

            if (response.status === 401) {
                toast.error("You need to be connected to change Gravatar.")
                navigate("/Auth")
                return
            }

            if (!response.ok) {
                toast.error("Could not update Gravatar.")
                return
            }

            const data = await response.json().catch(() => ({}))
            setGravatar(enable ? data.gravatar_url || "" : "")
            toast.success(`${enable ? "Enabled" : "Disabled"} gravatar`)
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
                navigate("/Auth")
                return
            } else if (response.status === 503) {
                toast.error("42 app is unavailable. Try again later.")
            } else {
                toast.error("Could not start linking this account")
            }
        } catch (err) {
            console.log(err)
            toast.error("Server error, try again")
        }
    }

    const handleTotp = async () => {
        try {
            const response = await fetch("/api/totp/generate", {
                method: "POST",
                credentials: "include",
            })

            if (response.ok) {
                const data = await response.json()
                navigate(`/2FA?link=${encodeURIComponent(data.totp)}`)
                return
            }
            if (response.status === 401) {
                toast.error("You need to be connected to put 2fa.")
                navigate("/Auth")
                return
            } else if (response.status === 409) {
                toast.error("2fa is already set up.")
            } else {
                toast.error("Could not start 2fa this account")
            }
        } catch (err) {
            console.log(err)
            toast.error("Server error, try again")
        }
    }

    const handleTotpRemove = async () => {
        try {
            const response = await fetch("/api/totp/remove", {
                method: "POST",
                credentials: "include",
            })

            if (response.ok) {
                toast.success("2FA was successfully removed!")
                setIsTotp(false)
                return
            }
            if (response.status === 400) {
                toast.error("2FA wasn't set up")
            } else {
                toast.error("Could not remove 2FA")
            }
        } catch (err) {
            console.log(err)
            toast.error("Server error, try again")
        }
    }

    const handleAvatarSelect = async (nextAvatarId) => {
        const previousAvatarId = avatarId
        setAvatarId(nextAvatarId)
        setShowAvatars(false)
        setSavingAppearance(true)

        try {
            const response = await fetch("/api/me/appearance", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    avatar: nextAvatarId,
                    banner: bannerId,
                }),
            })

            if (!response.ok) {
                setAvatarId(previousAvatarId)
                toast.error("Could not update avatar.")
                return
            }
            toast.success("Avatar updated!")
        } catch (err) {
            console.error(err)
            setAvatarId(previousAvatarId)
            toast.error("Server error, try again")
        } finally {
            setSavingAppearance(false)
        }
    }

    const handleBannerSelect = async (nextBannerId) => {
        const previousBannerId = bannerId
        setBannerId(nextBannerId)
        setShowBanners(false)
        setSavingAppearance(true)

        try {
            const response = await fetch("/api/me/appearance", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    avatar: avatarId,
                    banner: nextBannerId,
                }),
            })

            if (!response.ok) {
                setBannerId(previousBannerId)
                toast.error("Could not update banner.")
                return
            }
            toast.success("Banner updated!")
        } catch (err) {
            console.error(err)
            setBannerId(previousBannerId)
            toast.error("Server error, try again")
        } finally {
            setSavingAppearance(false)
        }
    }

    const avatarSrc = resolveAvatarSrc({
        avatar: avatarId,
        gravatar_url: gravatar,
        preferGravatar: Boolean(gravatar),
    })
    const bannerSrc = resolveBannerSrc(bannerId)

    if (!user)
        return (
            <div className="text-white text-center py-8">
                Loading settings...
            </div>
        )

    return (
        <div className="mx-auto max-w-3xl w-full flex-1 px-3 sm:px-4 py-4 sm:py-6 overflow-y-auto scrollbar-none">
            <h1 className="text-3xl sm:text-5xl font-kiwi-soda text-white mb-5 sm:mb-6 text-center">
                User Settings
            </h1>

            <div className="space-y-5 sm:space-y-6">
                <div className="p-4 sm:p-6 bg-wizard-purple rounded-xl border border-amber-300 shadow-lg">
                    <h2 className="text-xl sm:text-2xl font-kiwi-soda text-white mb-4">
                        Profile Appearance
                    </h2>
                    <div className="flex flex-col items-center gap-2.5">
                        <img
                            src={avatarSrc}
                            alt="avatar"
                            onError={(e) => {
                                e.currentTarget.onerror = null
                                e.currentTarget.src = AVATAR_OPTIONS[1].src
                            }}
                            className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl border border-amber-300 object-cover bg-black/40 [image-rendering:pixelated]"
                        />
                        <button
                            className="px-4 py-2 bg-black/40 border border-amber-300 text-white text-sm sm:text-base rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300 transition"
                            type="button"
                            onClick={() => setShowAvatars((prev) => !prev)}
                        >
                            Change Avatar
                        </button>
                        {showAvatars && (
                            <div className="w-full p-3 border border-amber-300 rounded-lg bg-black/25 grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                                {AVATAR_OPTIONS.filter(
                                    (option) => option.id !== 0,
                                ).map((option) => (
                                    <button
                                        key={option.id}
                                        type="button"
                                        onClick={() =>
                                            handleAvatarSelect(option.id)
                                        }
                                        disabled={savingAppearance}
                                        className={`p-1.5 rounded-lg border cursor-pointer transition bg-black/40 hover:border-amber-300 ${
                                            avatarId === option.id
                                                ? "border-amber-300 ring-2 ring-amber-300"
                                                : "border-amber-300/35"
                                        }`}
                                    >
                                        {option.src && (
                                            <img
                                                src={option.src}
                                                alt={option.label}
                                                className="w-full aspect-square rounded-md object-cover [image-rendering:pixelated]"
                                            />
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className=" border-t border-amber-300/40 pt-5 w-full flex flex-col mt-4 items-center gap-2.5">
                        {bannerSrc ? (
                            <img
                                src={bannerSrc}
                                alt=""
                                className="w-full max-w-xl h-24 sm:h-32 rounded-xl border border-amber-300 object-cover bg-black/40 [image-rendering:pixelated]"
                            />
                        ) : (
                            <div className="w-full max-w-xl h-24 sm:h-32 rounded-xl border border-dashed border-amber-300/60 bg-black/40 flex items-center justify-center text-sm text-gray-300">
                                No banner
                            </div>
                        )}
                        <button
                            className="px-4 py-2 bg-black/40 border border-amber-300 text-white text-sm sm:text-base rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300 transition"
                            type="button"
                            onClick={() => setShowBanners((prev) => !prev)}
                        >
                            Change Banner
                        </button>
                        {showBanners && (
                            <div className="w-full p-3 border border-amber-300 rounded-lg bg-black/25 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                {BANNER_OPTIONS.filter(
                                    (option) => option.id !== 0,
                                ).map((option) => (
                                    <button
                                        key={option.id}
                                        type="button"
                                        onClick={() =>
                                            handleBannerSelect(option.id)
                                        }
                                        disabled={savingAppearance}
                                        className={`h-20 rounded-lg overflow-hidden border cursor-pointer transition bg-black/40 hover:border-amber-300 ${
                                            bannerId === option.id
                                                ? "border-amber-300 ring-2 ring-amber-300"
                                                : "border-amber-300/35"
                                        }`}
                                    >
                                        {option.src && (
                                            <img
                                                src={option.src}
                                                alt={option.label}
                                                className="w-full h-full object-cover [image-rendering:pixelated]"
                                            />
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className=" border-t border-amber-300/40 pt-5 w-full flex flex-col mt-4 items-center gap-2.5">
                        <h2 className="text-xl sm:text-2xl font-kiwi-soda text-white">
                            Gravatar
                        </h2>
                        <p className="text-sm sm:text-base">
                            Use your gravatar as a profile picture!
                        </p>
                        <p className="text-sm sm:text-sm -mt-4">
                            (requires an account on gravatar with the same email
                            address)
                        </p>
                        <button
                            className="px-4 py-2 bg-black/40 border border-amber-300 text-white text-sm sm:text-base rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300 transition"
                            type="button"
                            onClick={() => handleGravatar(!gravatar)}
                        >
                            {gravatar ? "Disable" : "Enable"} gravatar
                        </button>
                    </div>
                </div>

                <form
                    onSubmit={handleUserChange}
                    className="p-4 sm:p-6 bg-wizard-purple border border-amber-300 rounded-xl shadow-lg flex flex-col gap-4"
                >
                    <h2 className="text-xl sm:text-2xl font-kiwi-soda text-white ">
                        Account Info
                    </h2>
                    <div className="flex flex-col gap-2 text-left">
                        <div className="text-md text-gray-200 self-center">
                            Change your username
                        </div>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => {
                                setUsername(e.target.value)
                            }}
                            placeholder="New Username..."
                            className="w-full p-2.5 text-base sm:text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                        />
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value)
                            }}
                            placeholder="Current Password..."
                            className="w-full p-2.5 text-base sm:text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-black/40 border border-amber-300 text-white text-sm sm:text-base rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300 transition"
                    >
                        Save Info
                    </button>
                </form>

                <div className="p-4 sm:p-6 bg-wizard-purple border border-amber-300 rounded-xl shadow-lg flex flex-col gap-5">
                    <h2 className="text-xl sm:text-2xl font-kiwi-soda text-white">
                        Security
                    </h2>

                    <form
                        onSubmit={handlePassChange}
                        className="flex flex-col gap-4"
                    >
                        <div className="flex flex-col gap-2 text-left">
                            <div className="text-md text-gray-200 self-center">
                                Change your password
                            </div>
                            {isPass && (
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value)
                                    }}
                                    placeholder="Current password.."
                                    className="w-full p-2.5 text-base sm:text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                                />
                            )}

                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => {
                                    setNewPassword(e.target.value)
                                }}
                                placeholder="New password.."
                                className="w-full p-2.5 text-base sm:text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                            />
                            <input
                                type="password"
                                value={checkNewPassword}
                                onChange={(e) => {
                                    setCheckNewPassword(e.target.value)
                                }}
                                placeholder="Confirm new password.."
                                className="w-full p-2.5 text-base sm:text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                            />
                        </div>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-black/40 border border-amber-300 text-white text-sm sm:text-base rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300 transition"
                        >
                            Save New Password
                        </button>
                    </form>
                    <div className="border-t border-amber-300/40 pt-5 flex flex-col gap-3">
                        <h2 className="text-xl sm:text-2xl font-kiwi-soda text-white">
                            Two Factor Authentication
                        </h2>
                        <p className="text-sm sm:text-base">
                            Connect your 2FA app to sign-in more securely
                        </p>
                        <p className="text-xs sm:text-sm text-gray-300">
                            (Code asked only when logging in with a password)
                        </p>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-black/40 border border-amber-300 rounded-xl">
                            <div className="flex items-center gap-3 text-left">
                                <div className="w-10 h-10 rounded-lg bg-black text-white font-bold flex items-center justify-center text-lg shrink-0">
                                    <img
                                        src={totp_icon}
                                        className="w-8 h-8 [image-rendering:pixelated]"
                                        alt="2fa"
                                    />
                                </div>
                                <div>
                                    <p className="font-bold text-white">2FA</p>
                                    {isTotp ? (
                                        <p className="text-xs text-green-400">
                                            Activated
                                        </p>
                                    ) : (
                                        <p className="text-xs text-gray-400">
                                            Not activated
                                        </p>
                                    )}
                                </div>
                            </div>
                            {isTotp ? (
                                <button
                                    type="button"
                                    onClick={handleTotpRemove}
                                    className="w-full sm:w-auto px-4 py-2 bg-red-500 hover:bg-red-700 text-white font-bold text-sm rounded-lg cursor-pointer transition"
                                >
                                    Remove 2FA
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleTotp}
                                    className="w-full sm:w-auto px-4 py-2 bg-black/40 text-white font-bold text-sm rounded-lg cursor-pointer hover:bg-black/60 border border-amber-300 transition"
                                >
                                    Add 2FA
                                </button>
                            )}
                        </div>
                    </div>
                </div>
                <div className="p-4 sm:p-6 bg-wizard-purple border border-amber-300 rounded-xl shadow-lg flex flex-col gap-3">
                    <h2 className="text-xl sm:text-2xl font-kiwi-soda text-white">
                        Link Account
                    </h2>
                    <p className="text-sm sm:text-base">
                        Connect your 42 account to sign-in more easily
                    </p>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-black/40 border border-amber-300 rounded-xl">
                        <div className="flex items-center gap-3 text-left">
                            <div className="w-10 h-10 rounded-lg bg-black text-white font-bold flex items-center justify-center text-lg shrink-0">
                                <img
                                    src={fortytwologo}
                                    className="w-6 h-6"
                                    alt="42"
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
                            <span className="px-4 py-2 bg-green-500/20 border border-green-500 text-green-400 font-bold text-sm rounded-lg text-center">
                                Linked
                            </span>
                        ) : (
                            <button
                                type="button"
                                onClick={handleLink}
                                className="w-full sm:w-auto px-4 py-2 bg-black/40 text-white font-bold text-sm rounded-lg cursor-pointer hover:bg-black/60 border border-amber-300 transition"
                            >
                                Link 42 Account
                            </button>
                        )}
                    </div>
                </div>

                <div className="p-4 sm:p-6 bg-black/60 border-2 border-red-500 rounded-2xl flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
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
                                setShowDeleteConfirm((prev) => !prev)
                                setDeletePassword("")
                            }}
                            className="w-full sm:w-auto px-5 py-2.5 bg-red-500 hover:bg-red-700 text-white font-bold rounded-lg cursor-pointer transition shrink-0"
                        >
                            {showDeleteConfirm ? "Cancel" : "Delete account"}
                        </button>
                    </div>

                    {showDeleteConfirm && (
                        <form
                            onSubmit={handleDeleteAccount}
                            className="p-4 bg-black/60 border border-red-500 rounded-xl flex flex-col gap-3"
                        >
                            <p className="text-sm sm:text-base text-red-300 font-bold text-center sm:text-left">
                                Are you sure? This action cannot be undone.
                            </p>

                            {isPass && (
                                <input
                                    type="password"
                                    value={deletePassword}
                                    onChange={(e) =>
                                        setDeletePassword(e.target.value)
                                    }
                                    placeholder="Enter your password to confirm..."
                                    autoComplete="current-password"
                                    required
                                    className="w-full p-2.5 text-base sm:text-lg bg-black/40 border border-red-500/70 rounded-lg text-white"
                                />
                            )}

                            <div className="flex flex-col sm:flex-row justify-end gap-2.5">
                                <button
                                    type="submit"
                                    disabled={deletingAccount}
                                    className="px-4 py-2 bg-red-500 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-sm sm:text-base rounded-lg cursor-pointer transition"
                                >
                                    {deletingAccount
                                        ? "Deleting..."
                                        : "Confirm Delete"}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Settings
