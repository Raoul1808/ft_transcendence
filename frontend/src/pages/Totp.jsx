import { useSearchParams } from "react-router-dom"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import QRCode from "react-qr-code"
import { useState } from "react"
import useCurrentUser from "../hooks/useCurrentUser"
import { useEffect } from "react"

const Totp = () => {
    const { user, loading } = useCurrentUser()
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const qrCodeUrl = searchParams.get("link")
    const [code, setCode] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const response = await fetch("/api/totp/validate", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token: code }),
            })

            if (response.ok) {
                toast.success("2FA is now activated on your account")
                navigate("/Settings")
                return
            }
            if (response.status === 400) {
                toast.error("The code is wrong.")
            } else if (response.status === 401) {
                toast.error("You need to be connected.")
                navigate("/Auth")
                return
            } else if (response.status === 424) {
                toast.error("2fa expired, try again.")
                navigate("/Settings")
                return
            } else {
                toast.error("Could not start 2fa this account")
            }
        } catch (err) {
            console.log(err)
            toast.error("Server error, try again")
        }
    }

    useEffect(() => {
        if (!loading && !user) {
            toast.error("You can't access this page.", {
                toastId: "auth-required",
            })
            navigate("/")
        }
    }, [loading, user, navigate])

    if (loading || !user) return null

    return (
        <div className="flex flex-col items-center justify-center flex-1 w-full px-4 py-8 sm:py-10">
            <h1 className="text-3xl sm:text-5xl text-center mb-5 sm:mb-6">
                Two-Factor Authentication
            </h1>

            <div className="flex flex-col items-center w-full max-w-sm gap-4 mb-5">
                <p className="text-center text-sm sm:text-base text-gray-200">
                    Scan this QR code with your phone's authenticator app
                </p>

                <div className="w-48 h-48 sm:w-52 sm:h-52 p-3 bg-wizard-purple border border-amber-300 rounded-xl shadow-lg flex items-center justify-center">
                    {qrCodeUrl ? (
                        <div className="bg-white p-2 rounded-lg">
                            <QRCode value={qrCodeUrl} size={152} />
                        </div>
                    ) : (
                        <span className="text-xs sm:text-sm text-gray-300 text-center">
                            Missing 2FA setup link
                        </span>
                    )}
                </div>
            </div>

            <form
                onSubmit={handleSubmit}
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

            <button
                type="button"
                onClick={() => navigate("/Settings")}
                className="mt-4 py-1.5 px-3 text-sm sm:text-base text-amber-300 underline cursor-pointer hover:text-amber-200 transition"
            >
                Back to Settings
            </button>
        </div>
    )
}

export default Totp
