import { useNavigate, useSearchParams } from "react-router-dom"
import { useEffect } from "react"
import { toast } from "react-toastify"
import logo_icon from "./../assets/logo_icon.png"

const Callback = ({ onLoginSuccess }) => {
    const navigate = useNavigate()
    const [params, _setParams] = useSearchParams()

    const finalizeAuthentication = async () => {
        const code = params.get("code")
        if (code === null) {
            toast.error("No code provided")
            navigate("/Auth")
            return
        }
        try {
            const response = await fetch("/api/oauth/42/callback", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ code: code }),
            })

            if (response.status === 200) {
                const intent = sessionStorage.getItem("oauth_intent")
                sessionStorage.removeItem("oauth_intent")

                if (onLoginSuccess) onLoginSuccess()
                if (intent === "link") {
                    toast.success("Account successfully linked!")
                    navigate("/Settings")
                } else {
                    toast.success("Welcome back!")
                    navigate("/Profile")
                }
                return
            }
            if (response.status === 202) {
                navigate("/ChooseUser")
                return
            }
            if (response.status === 401 && intent === "link") {
                toast.error("You need to be connected to link your account.")
                navigate("/Auth")
                return
            }
            if (response.status === 401) {
                toast.error("no token received. try again")
                navigate("/Auth")
                return
            }
            if (response.status === 409) {
                toast.error("This account is already linked")
                navigate("/Settings")
                return
            }
            if (response.status === 502) {
                toast.error("42 app is unavailable. try again later.")
                navigate("/Auth")
                return
            }
        } catch (err) {
            console.error(err)
            toast.error("Server error during authentication.")
            navigate("/Auth")
        }
    }
    // biome-ignore lint: no dependency
    useEffect(() => {
        const _ = finalizeAuthentication()
    }, [])

    return (
        <div className="flex flex-col items-center justify-center flex-1 w-full px-4 py-10">
            <div className="w-full max-w-sm p-6 sm:p-8 bg-wizard-purple border-2 border-amber-300 rounded-2xl shadow-lg flex flex-col items-center gap-4 text-center">
                <img
                    src={logo_icon}
                    alt=""
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border border-amber-300 object-cover bg-black/40 animate-pulse"
                />
                <h1 className="text-2xl sm:text-3xl font-kiwi-soda text-amber-300">
                    Authenticating with 42, please wait a moment.
                </h1>
            </div>
        </div>
    )
}

export default Callback
