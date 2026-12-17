import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import FriendApiFetch from "../components/FriendApiFetch"
import setting_icon from "./../assets/setting_icon.png"
import Wizard from "./../assets/Wizard.png"
import ducking_wizard from "./../assets/ducking_wizard.png"

const Profile = () => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const navigate = useNavigate()

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await fetch("/api/me", {
                    method: "GET",
                    cretendials: "include",
                })

                if (response.ok) {
                    const data = await response.json()
                    setUser(data)
                } else {
                    setError("Please sign-in to see your profile!")
                }
            } catch (err) {
                console.log(err)
                setError("Profile couldn't load, try again later :(")
            } finally {
                setLoading(false)
            }
        }
        fetchProfile()
    }, [])

    if (loading)
        return (
            <div className="flex-1 flex items-center justify-center p-6 text-white">
                Please wait...
            </div>
        )
    if (error)
        return (
            <div className="flex-1 flex items-center justify-center p-6 text-white">
                {error}
            </div>
        )

    return (
        <div className="mx-auto max-w-5xl w-full flex-1 flex flex-col bg-black/50 pb-6">
            <div className="flex-1 flex flex-col w-full">
                <div className="rounded-b-2xl sm:rounded-2xl relative h-40 sm:h-56 md:h-64">
                    <img
                        className="object-cover object-center overflow-hidden rounded-b-2xl sm:rounded-2xl h-full w-full [image-rendering:pixelated]"
                        src={ducking_wizard}
                        alt="background"
                    />
                    <div className="bottom-2.5 right-2.5 absolute bg-black rounded-full">
                        <button
                            type="button"
                            onClick={() => {
                                navigate("/Settings")
                            }}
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
                </div>
                <div className="flex items-end sm:items-center px-4 sm:px-8 md:px-12 pt-2 relative">
                    <div className="bg-wizard-purple border -mt-14 sm:-mt-16 z-10 border-amber-300 self-start rounded-2xl shadow flex-none h-28 w-28 sm:h-32 sm:w-32 overflow-hidden transform-gpu">
                        {user.gravatar_url ? (
                            <img
                                className="w-full h-full object-cover"
                                src={`${user.gravatar_url}?s=250`}
                                alt={Wizard}
                            />
                        ) : (
                            <img
                                className="w-full h-full object-cover [image-rendering:pixelated]"
                                src={Wizard}
                                alt=""
                            />
                        )}
                    </div>
                    <div className="items-start flex flex-1 flex-col ml-3.5 sm:ml-5 min-w-0 pb-1 sm:py-2">
                        <h1 className="font-medium text-3xl sm:text-4xl md:text-5xl text-white m-0 max-w-full truncate p-0">
                            {user.username}
                        </h1>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 px-3 sm:px-4 flex-1">
                    <div className="bg-wizard-purple border border-amber-300 rounded-2xl shadow p-4 sm:p-5 flex flex-col min-h-64 max-h-96 md:max-h-128">
                        <h2 className="text-2xl sm:text-3xl my-2">Friends</h2>
                        <div className="overflow-y-auto flex-1 scrollbar-none rounded-lg p-2 bg-black/25 mt-2">
                            <FriendApiFetch compact={true} />
                        </div>
                    </div>
                    <div className="bg-wizard-purple border border-amber-300 rounded-2xl shadow p-4 sm:p-5 flex flex-col min-h-64 max-h-96 md:max-h-128">
                        <h2 className="text-2xl sm:text-3xl my-2">
                            Match history
                        </h2>
                        <div className="overflow-y-auto flex-1 scrollbar-none rounded-lg p-2 bg-black/25 mt-2">
                            UwU
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profile
