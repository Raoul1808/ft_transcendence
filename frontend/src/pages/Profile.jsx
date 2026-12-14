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

    if (loading) return <div>Please wait...</div>
    if (error) return <div>{error}</div>

    return (
        <div className="self-center mx-auto max-w-5xl w-1/1 h-[92svh] flex-[0_0_auto] bg-black/50">
            <div className="h-full relative flex flex-col w-1/1">
                <div className="ppBackground rounded-2xl relative h-62.5">
                    <img
                        className="object-cover object-center overflow-hidden rounded-2xl h-full w-full [image-rendering:pixelated]"
                        src={ducking_wizard}
                        alt="background"
                    />
                    <div className="bottom-2.5 grid justify-center absolute right-2.5 gap-2.5">
                        <button
                            type="button"
                            onClick={() => {
                                navigate("/Settings")
                            }}
                            className="items-center text-white shadow-none inline-flex justify-center relative no-underline cursor-pointer h-8 pr-3 bg-wizard-purple border-amber-300 border rounded-full"
                        >
                            <img
                                className="w-9 h-9 object-contain px-2"
                                src={setting_icon}
                                alt=""
                            />
                            Settings
                        </button>
                    </div>
                </div>
                <div className="ppMainInfo flex h-20 items-center p-[0_50px] relative">
                    <div className="bg-wizard-purple border -mt-12 z-10 border-amber-300 self-start rounded-2xl shadow flex-none h-30 w-30 overflow-hidden transform-gpu">
                        <img
                            className="w-full h-full object-cover"
                            src={Wizard}
                            alt=""
                        />
                    </div>
                    <div className="items-start flex flex-1 flex-col ml-5 min-w-0 shadow">
                        <h1 className="object-contain items-center font-medium relative text-3xl m-[-5px_0_0] max-w-1/1 p-0">
                            {user.username}
                        </h1>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 px-4 flex-1 min-h-0">
                    <div className="bg-wizard-purple rounded-2xl shadow mt-3 p-[10px_20px] h-4/5 relative flex flex-col transform-gpu">
                        <h2 className="text-4xl my-3">Friends</h2>
                        <div className="overflow-y-auto h-[initial] scrollbar-none rounded-lg p-2 bg-black/25 my-[10px_!important]">
                            <FriendApiFetch compact={true} />
                        </div>
                    </div>
                    <div className="bg-wizard-purple rounded-2xl shadow mt-3 p-[10px_20px] h-4/5 relative flex flex-col transform-gpu">
                        <h2 className="text-4xl my-3">Match History</h2>
                        <div className="overflow-y-auto h-[initial] scrollbar-none rounded-lg p-2 bg-black/25 my-[10px_!important]">
                            uwu
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Profile
