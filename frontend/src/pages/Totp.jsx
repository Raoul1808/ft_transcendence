import { useSearchParams } from "react-router-dom"
import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import QRCode from "react-qr-code"
import { useState } from "react"

const Totp = () => {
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

    return (
        <div className="flex flex-col items-center justify-center flex-1">
            <h1 className="text-5xl mb-6">Two-Factor Authentication</h1>

            <div className="flex flex-col items-center w-80 gap-4 mb-5">
                <p className="text-center text-sm text-gray-200">
                    Scan this QR code with your phone's authenticator app
                </p>

                <div className="w-48 h-48 p-2 bg-wizard-purple border border-amber-300 rounded-md flex items-center justify-center">
                    <QRCode value={qrCodeUrl} />
                </div>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col w-80 gap-3">
                <input
                    className="p-2 text-xl text-center tracking-widest bg-wizard-purple border-amber-300 border rounded-md text-white"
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
                    className="mt-2 bg-wizard-purple border border-amber-300 rounded-lg text-white py-3 text-2xl cursor-pointer hover:bg-wizard-purple/80"
                >
                    Verify Code
                </button>
            </form>

            <button
                type="button"
                onClick={() => navigate("/Settings")}
                className="mt-4 text-amber-300 underline cursor-pointer hover:text-amber-200"
            >
                Back to Settings
            </button>
        </div>
    )
}

export default Totp
