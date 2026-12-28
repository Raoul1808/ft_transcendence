import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"

const Auth = ({ onLoginSuccess }) => {
    const navigate = useNavigate()

    const [isSignUp, setIsSignUp] = useState(false)

    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [passcheckstr, setPassCheckStr] = useState("")
    const [acceptedPolicies, setAcceptedPolicies] = useState(false)

    const [code, setCode] = useState("")
    const [needTotp, setNeedTotp] = useState(false)

    const [submitted, setSubmitted] = useState(false)
    const [error, setError] = useState("")

    const usernameTooShort = isSignUp && name.length > 0 && name.length < 3
    const usernameTooLong = isSignUp && name.length > 32 && !email.includes("@")
    const passwordTooShort =
        isSignUp && password.length > 0 && password.length < 8
    const passwordTooLong = isSignUp && password.length > 128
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
                password.length > 128 ||
                password !== passcheckstr
            ) {
                setSubmitted(false)
                setPassCheckStr(password === passcheckstr)
                setError("Please fill all the fields properly!")
                return
            }
            if (!acceptedPolicies) {
                setSubmitted(false)
                setError(
                    "Please accept the Terms and Conditions and Privacy Policy.",
                )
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
                const data = await response.json()
                if (data.message) {
                    toast.info("2FA is required.")
                    setNeedTotp(true)
                    return
                }

                setSubmitted(true)
                if (onLoginSuccess) onLoginSuccess()
                navigate("/Profile")
                return
            }

            if (response.status === 400) {
                setError("Invalid registration request, check your inputs!")
            } else if (response.status === 401) {
                const data = await response.json()
                console.log(data)
                if (data.message === "unauthorized")
                    setError("Username or password is wrong :(")
                else setError(data.message)
            } else if (response.status === 409) {
                setError("Username already taken!")
            } else if (response.status === 429) {
                toast.error(
                    "Too many requests! Please wait a few moments before trying again",
                )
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
        try {
            const response = await fetch("/api/oauth/42/login")

            if (response.ok) {
                const res = await response.json()
                window.location.href = res.url
                return
            }
            if (response.status === 503) {
                toast.error("42 app is unavailable. Try again later.")
            } else {
                toast.error("Could not connect. Try again")
            }
        } catch (err) {
            console.log(err)
            toast.error("Server error, try again")
        }
    }

    const handleTotp = async (e) => {
        e.preventDefault()
        try {
            const response = await fetch("/api/totp/verify", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token: code }),
            })

            if (response.ok) {
                toast.success("Welcome back!")
                setSubmitted(true)
                if (onLoginSuccess) onLoginSuccess()
                navigate("/Profile")
                return
            }
            if (response.status === 400) {
                toast.error(
                    "There is no 2FA on this account or the code is wrong.",
                )
            } else if (response.status === 401) {
                toast.error("You need to connect first.")
                navigate("/Auth")
                return
            } else if (response.status === 429) {
                toast.error(
                    "Too many requests! Please wait a few moments before trying again",
                )
            } else {
                toast.error("Could not connect. Try again")
            }
        } catch (err) {
            console.log(err)
            toast.error("Server error, try again")
        }
    }

    return (
        <div className="flex flex-col items-center justify-center flex-1 w-full px-4 py-8 sm:py-10">
            {!needTotp ? (
                <>
                    <h1 className="text-4xl sm:text-5xl text-center mb-5 sm:mb-6">
                        {isSignUp ? "Sign Up" : "Sign In"}
                    </h1>
                    <div className="w-full max-w-sm text-center mb-3 min-h-6 text-sm sm:text-base">
                        {submitted && <div>Success!</div>}
                        {error && <div>{error}</div>}
                        {usernameTooShort && (
                            <div>Username must be at least 3 characters...</div>
                        )}
                        {usernameTooLong && (
                            <div>
                                Username must be less than 32 characters...
                            </div>
                        )}
                        {passwordTooShort && (
                            <div>Password must be at least 8 characters...</div>
                        )}
                        {passwordTooLong && (
                            <div>
                                Password must be less than 128 characters...
                            </div>
                        )}
                        {passwordsDoNotMatch && (
                            <div>Password not identical...</div>
                        )}
                    </div>
                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col w-full max-w-sm gap-3"
                    >
                        {isSignUp && (
                            <input
                                className="px-3.5 py-2.5 text-base sm:text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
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
                            className="px-3.5 py-2.5 text-base sm:text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
                            type="text"
                            id="name"
                            name="name"
                            required
                            autoComplete="username"
                            placeholder={
                                (isSignUp && "Username") ||
                                "Username or Email address"
                            }
                            onChange={(e) => {
                                setName(e.target.value)
                                setSubmitted(false)
                            }}
                            value={name}
                        />
                        <input
                            className="px-3.5 py-2.5 text-base sm:text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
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
                                className="px-3.5 py-2.5 text-base sm:text-xl bg-wizard-purple border-amber-300 border rounded-md text-white"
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
                        {isSignUp && (
                            <label className="flex items-start gap-2.5 px-3 py-2.5 bg-wizard-purple border border-amber-300 rounded-md text-xs sm:text-sm text-gray-100 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={acceptedPolicies}
                                    required
                                    onChange={(e) => {
                                        setAcceptedPolicies(e.target.checked)
                                        setError("")
                                        setSubmitted(false)
                                    }}
                                    className="mt-0.5 h-4 w-4 shrink-0 accent-amber-300 cursor-pointer"
                                />
                                <span>
                                    I have read and agree to the{" "}
                                    <a
                                        href="/TermsOfServices"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="text-amber-300 hover:text-amber-200 underline underline-offset-2"
                                    >
                                        Terms and Conditions
                                    </a>{" "}
                                    and{" "}
                                    <a
                                        href="/PrivacyPolicy"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="text-amber-300 hover:text-amber-200 underline underline-offset-2"
                                    >
                                        Privacy Policy
                                    </a>
                                    .
                                </span>
                            </label>
                        )}
                        <button
                            type="submit"
                            className="mt-2 bg-wizard-purple border border-amber-300 rounded-lg text-white py-3 px-4 text-xl sm:text-2xl cursor-pointer hover:bg-wizard-purple/80 transition"
                        >
                            {isSignUp ? "Create Account" : "Sign In"}
                        </button>
                    </form>
                    <button
                        type="button"
                        onClick={handleToggleMode}
                        className="mt-4 py-1.5 px-2 text-sm sm:text-base text-amber-300 underline cursor-pointer hover:text-amber-200 transition"
                    >
                        {isSignUp
                            ? "Already have an account? Switch to Sign In"
                            : "Don't have an account? Switch to Sign Up"}
                    </button>
                    <div className="flex items-center w-full max-w-sm my-5 sm:my-6 gap-3">
                        <div className="flex-1 h-px bg-gray-500"></div>
                        <span className="text-gray-400 text-sm">OR</span>
                        <div className="flex-1 h-px bg-gray-500"></div>
                    </div>
                    <button
                        type="button"
                        onClick={handle42Login}
                        className="w-full max-w-sm py-3 px-4 bg-black text-white border-amber-300 border font-bold rounded-lg text-base sm:text-lg cursor-pointer hover:bg-gray-800 transition"
                    >
                        Continue with 42
                    </button>
                </>
            ) : (
                <>
                    <h1 className="text-3xl sm:text-5xl text-center mb-5 sm:mb-6">
                        Two-Factor Authentication
                    </h1>
                    <div className="flex flex-col items-center w-full max-w-sm gap-4 mb-5">
                        <p className="text-center text-sm sm:text-base text-gray-200">
                            Please enter the 2FA code from your App!
                        </p>
                    </div>
                    <form
                        onSubmit={handleTotp}
                        className="flex flex-col w-full max-w-sm gap-3"
                    >
                        <input
                            className="px-3.5 py-2.5 text-xl sm:text-2xl text-center tracking-widest bg-wizard-purple border-amber-300 border rounded-md text-white"
                            type="text"
                            id="code"
                            name="code"
                            value={code}
                            onChange={(e) => {
                                setCode(e.target.value)
                            }}
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            placeholder="6-digit code"
                        />

                        <button
                            type="submit"
                            className="mt-2 bg-wizard-purple border border-amber-300 rounded-lg text-white py-3 px-4 text-xl sm:text-2xl cursor-pointer hover:bg-wizard-purple/80 transition"
                        >
                            Verify Code
                        </button>
                    </form>
                </>
            )}
        </div>
    )
}

export default Auth
