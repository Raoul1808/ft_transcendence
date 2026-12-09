import { useNavigate, useSearchParams } from "react-router-dom"
import { useEffect } from "react"
import { toast } from "react-toastify"

const Callback = ({ onLoginSuccess }) => {
    const navigate = useNavigate()
    const [params, _setParams] = useSearchParams()

    const finalizeAuthentication = async () => {
        const code = params.get("code")
        if (code === null) {
            alert("no code provided")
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
            if (response.status === 401) {
                toast.error("You're disconnected")
                navigate("/Auth")
                return
            }
            if (response.status === 409) {
                toast.error("This account is already linked")
                navigate("/Settings")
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

    return <div>Authenticating...</div>
}

export default Callback
