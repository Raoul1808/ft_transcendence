import { useNavigate, useSearchParams } from "react-router-dom"
import { useEffect } from "react"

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
        const response = await fetch("/api/oauth/42/callback", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ code: code }),
        })
        if (response.status !== 200) {
            if (response.status === 202) {
                navigate("/ChooseUser")
            } else {
                alert("error")
                const text = await response.text()
                console.log(text)
                navigate("/Auth")
            }
            return
        }
        if (onLoginSuccess) onLoginSuccess()
        navigate("/Profile")
    }

    // biome-ignore lint: no dependency
    useEffect(() => {
        const _ = finalizeAuthentication()
    }, [])

    return <div>Authenticating...</div>
}

export default Callback
