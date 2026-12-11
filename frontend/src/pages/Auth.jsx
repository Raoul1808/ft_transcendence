import { useState } from "react"
import { useNavigate } from "react-router-dom"

const Auth = ({ onLoginSuccess }) => {
    const navigate = useNavigate()

    const [isSignUp, setIsSignUp] = useState(false)

    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [passcheckstr, setPassCheckStr] = useState("")

    const [submitted, setSubmitted] = useState(false)
    const [error, setError] = useState("")

    const usernameTooShort = isSignUp && name.length > 0 && name.length < 3
    const usernameTooLong = isSignUp && name.length > 32 && !email.includes("@")
    const passwordTooShort =
        isSignUp && password.length > 0 && password.length < 8
    const passwordTooLong = isSignUp && password.length > 32
    const passwordsDoNotMatch =
        isSignUp && passcheckstr.length > 0 && password !== passcheckstr

    const handleToggleMode = () => {
        setIsSignUp(!isSignUp)
        setEmail("")
        setName("")
        setError("")
        setSubmitted(false)
        setPassword("")
        setPassCheckStr("")
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (isSignUp) {
            if (
                name.length < 3 ||
                name.length > 32 ||
                !email.includes("@") ||
                passcheckstr === "" ||
                password.length < 8 ||
                password.length > 32 ||
                password !== passcheckstr
            ) {
                setSubmitted(false)
                setPassCheckStr(password === passcheckstr)
                setError("Please fill all the fields properly!")
                return
            }
        } else {
            if (name === "" || password === "") {
                setSubmitted(false)
                setError("Please fill all the fields properly!")
                return
            }
        }

        setError("")

        const endpoint = isSignUp ? "/api/register" : "/api/login"
        const body = isSignUp
            ? { username: name, password: password, email: email }
            : { login: name, password: password }

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include", 
                body: JSON.stringify(body),
            })

            console.log(response)
            if (response.ok) {
                if (isSignUp) {
                    const loginRes = await fetch("/api/login", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({
                            login: name,
                            password: password,
                        }),
                    })
                    if (!loginRes.ok) {
                        setIsSignUp(false)
                        setError("Account created! Please sign in.")
                        setSubmitted(false)
                        return
                    }
                }
                setSubmitted(true)
                if (onLoginSuccess) onLoginSuccess()
                navigate("/Profile")
                return
            }

            if (response.status === 400) {
                setError("Invalid registration request, check your inputs!")
            } else if (response.status === 401) {
                setError("Username or password is wrong :(")
            } else if (response.status === 409) {
                setError("Username already taken!")
            } else {
                const data = await response.json().catch(() => ({}))
                setError(
                    data.message ||
                        data.error ||
                        `Server error: (${response.status})`,
                )
            }
            setSubmitted(false)
        } catch (err) {
            console.log(err)
            setError("Can't connect to server, check your internet!")
            setSubmitted(false)
        }
    }

    const handle42Login = async () => {
        await fetch("/api/oauth/42/login")
            .then((res) => res.json())
            .then((res) => (window.location.href = res.url))
    }

    return (
        <div className="flex flex-col items-center justify-center flex-1">
            <h1 className="text-5xl mb-6">
                {isSignUp ? "Sign Up" : "Sign In"}
            </h1>

            <div className="text-center mb-3 min-h-6">
                {submitted && <div>Success!</div>}
                {error && <div>{error}</div>}
                {usernameTooShort && (
                    <div>Username must be at least 3 characters...</div>
                )}
                {usernameTooLong && (
                    <div>Username must be less than 32 characters...</div>
                )}
                {passwordTooShort && (
                    <div>Password must be at least 8 characters...</div>
                )}
                {passwordTooLong && (
                    <div>Password must be less than 32 characters...</div>
                )}
                {passwordsDoNotMatch && <div>Password not identical...</div>}
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col w-80 gap-3">
                {isSignUp && (
                    <input
                        className="p-2 text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
                        type="email"
                        id="email"
                        name="email"
                        required
                        autoComplete="email"
                        placeholder="Email Address"
                        onChange={(e) => {
                            setEmail(e.target.value)
                            setSubmitted(false)
                        }}
                        value={email}
                    />
                )}
                <input
                    className="p-2 text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
                    type="text"
                    id="name"
                    name="name"
                    required
                    autoComplete="username"
                    placeholder={
                        (isSignUp && "Username") || "Username or Email address"
                    }
                    onChange={(e) => {
                        setName(e.target.value)
                        setSubmitted(false)
                    }}
                    value={name}
                />
                <input
                    className="p-2 text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
                    type="password"
                    placeholder="Password"
                    id="password"
                    name="password"
                    required
                    autoComplete={
                        isSignUp ? "new-password" : "current-password"
                    }
                    onChange={(e) => {
                        setPassword(e.target.value)
                        setSubmitted(false)
                    }}
                    value={password}
                />
                {isSignUp && (
                    <input
                        className="p-2 text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
                        type="password"
                        name="password"
                        required
                        autoComplete="new-password"
                        onChange={(e) => {
                            setPassCheckStr(e.target.value)
                            setSubmitted(false)
                        }}
                        value={passcheckstr}
                        placeholder="Confirm password"
                    />
                )}
                <button
                    type="submit"
                    className="mt-2 bg-wizard-purple border border-amber-300 rounded-lg text-white py-3 text-2xl cursor-pointer hover:bg-wizard-purple/80"
                >
                    {isSignUp ? "Create Account" : "Sign In"}
                </button>
            </form>

            <button
                type="button"
                onClick={handleToggleMode}
                className="mt-4 text-amber-300 underline cursor-pointer hover:text-amber-200"
            >
                {isSignUp
                    ? "Already have an account? Switch to Sign In"
                    : "Don't have an account? Switch to Sign Up"}
            </button>

            <div className="flex items-center w-80 my-6 gap-3">
                <div className="flex-1 h-px bg-gray-500"></div>
                <span className="text-gray-400 text-sm">OR</span>
                <div className="flex-1 h-px bg-gray-500"></div>
            </div>

            <button
                type="button"
                onClick={handle42Login}
                className="w-80 py-3 px-4 bg-black text-white border-amber-300 border font-bold rounded-lg text-lg cursor-pointer hover:bg-gray-600 transition"
            >
                Continue with 42
            </button>
        </div>
    )
}

export default Auth
