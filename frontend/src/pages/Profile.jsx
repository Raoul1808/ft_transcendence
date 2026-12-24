import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import FriendApiFetch from "../components/FriendApiFetch"
import MatchesApiFetch from "../components/MatchesApiFetch"
import setting_icon from "./../assets/setting_icon.png"
import { resolveAvatarSrc } from "../utils/appearanceHelpers"
import { resolveBannerSrc } from "../utils/appearanceHelpers"
import useCurrentUser from "../hooks/useCurrentUser"

const Profile = () => {
    const {
        user: currentUser,
        loading: authLoading,
        error: authError,
    } = useCurrentUser()
    const { username } = useParams()
    const navigate = useNavigate()

    const isOwnProfile =
        !username ||
        (currentUser &&
            currentUser.username.toLowerCase() === username.toLowerCase())

    const [profileUser, setProfileUser] = useState(null)
    const [loading, setLoading] = useState(!isOwnProfile)
    const [error, setError] = useState("")

    useEffect(() => {
        if (isOwnProfile) {
            setProfileUser(currentUser || null)
            setLoading(authLoading)
            setError(authError || "")
            return
        }

        let cancelled = false
        setLoading(true)
        setError("")

        const fetchProfile = async () => {
            try {
                const res = await fetch(`/api/users/${username}`, {
                    credentials: "include",
                })
                if (!res.ok) {
                    if (!cancelled) {
                        setError(
                            res.status === 404
                                ? "User not found."
                                : "Could not load profile.",
                        )
                        setProfileUser(null)
                    }
                    return
                }
                const data = await res.json()
                if (!cancelled) {
                    setProfileUser(data)
                }
            } catch (err) {
                console.error(err)
                if (!cancelled) {
                    setError("Server error while loading profile.")
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        fetchProfile()
        return () => {
            cancelled = true
        }
    }, [username, isOwnProfile, currentUser, authLoading, authError])

    if (loading)
        return (
            <div className="flex-1 flex items-center justify-center p-6 text-white">
                Please wait...
            </div>
        )
    if (error || !profileUser) {
        return (
            <div className="flex-1 flex items-center justify-center p-6 text-white">
                {error || "Profile unavailable."}
            </div>
        )
    }

    const bannerSrc = resolveBannerSrc(profileUser.banner)
    const avatarSrc = resolveAvatarSrc({
        avatar: profileUser.avatar,
        username: profileUser.username,
        gravatar_url: profileUser.gravatar_url,
        preferGravatar: Boolean(profileUser.gravatar_url),
    })

    return (
        <div className="mx-auto max-w-5xl w-full flex-1 flex flex-col bg-black/50 pb-6">
            <div className="flex-1 flex flex-col w-full">
                <div className="rounded-b-2xl sm:rounded-2xl relative h-40 sm:h-56 md:h-64">
                    {bannerSrc && (
                        <img
                            className="object-cover object-center h-full w-full [image-rendering:pixelated]"
                            src={bannerSrc}
                            alt="background"
                        />
                    )}
                    {isOwnProfile && (
                        <div className="bottom-2.5 right-2.5 absolute bg-black rounded-full">
                            <button
                                type="button"
                                onClick={() => navigate("/Settings")}
                                className="items-center text-white inline-flex justify-center cursor-pointer px-3 py-1.5 bg-wizard-purple hover:bg-wizard-purple/90 border-amber-300 border rounded-full text-sm sm:text-base transition"
                            >
                                <img
                                    className="w-5 h-5 sm:w-6 sm:h-6 object-contain mr-1.5"
                                    src={setting_icon}
                                    alt=""
                                />
                                Settings
                            </button>
                        </div>
                    )}
                </div>
                <div className="flex items-end sm:items-center px-4 sm:px-8 md:px-12 pt-2 relative gap-4">
                    <div className="bg-wizard-purple border -mt-14 sm:-mt-16 z-10 border-amber-300 self-start rounded-2xl shadow flex-none h-28 w-28 sm:h-32 sm:w-32 overflow-hidden transform-gpu">
                        <img
                            className="w-full h-full object-cover [image-rendering:pixelated]"
                            src={avatarSrc}
                            alt="avatar"
                        />
                    </div>
                    <div className="flex items-center justify-between flex-1 gap-3 ml-1 sm:ml-2 min-w-0 pb-1 sm:py-2">
                        <h1 className="font-medium text-3xl sm:text-4xl md:text-5xl text-white m-0 min-w-0 truncate p-0">
                            {profileUser.username}
                        </h1>
                        {!isOwnProfile && (
                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        `/Game?invited=${encodeURIComponent(profileUser.username)}`,
                                    )
                                }
                                className="px-4 py-2 bg-wizard-purple hover:bg-wizard-purple/80 border border-amber-300 text-white font-bold text-sm sm:text-base rounded-lg cursor-pointer transition shrink-0"
                            >
                                Invite
                            </button>
                        )}
                    </div>
                </div>
                {isOwnProfile ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 px-3 sm:px-4 flex-1">
                        <div className="bg-wizard-purple border border-amber-300 rounded-2xl shadow p-4 sm:p-5 flex flex-col min-h-64 max-h-96 md:max-h-128">
                            <h2 className="text-2xl sm:text-3xl my-2">
                                Friends
                            </h2>
                            <div className="overflow-y-auto flex-1 scrollbar-none rounded-lg p-2 bg-black/25 mt-2">
                                <FriendApiFetch compact={true} />
                            </div>
                        </div>
                        <div className="bg-wizard-purple border border-amber-300 rounded-2xl shadow p-4 sm:p-5 flex flex-col min-h-64 max-h-96 md:max-h-128">
                            <h2 className="text-2xl sm:text-3xl my-2">
                                Match history
                            </h2>
                            <div className="overflow-y-auto flex-1 scrollbar-none rounded-lg p-2 bg-black/25 mt-2">
                                <MatchesApiFetch
                                    username={profileUser.username}
                                />
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 mt-4 px-3 sm:px-4 flex-1">
                        <div className="bg-wizard-purple border border-amber-300 rounded-2xl shadow p-4 sm:p-5 flex flex-col min-h-64 max-h-96 md:max-h-128">
                            <h2 className="text-2xl sm:text-3xl my-2">
                                Match history
                            </h2>
                            <div className="overflow-y-auto flex-1 scrollbar-none rounded-lg p-2 bg-black/25 mt-2">
                                <MatchesApiFetch
                                    username={profileUser.username}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Profile
