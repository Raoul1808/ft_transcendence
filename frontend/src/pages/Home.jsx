import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import logo from "./../assets/logo.png"
import { useState } from "react"

const Home = ({ isLoggedIn }) => {
    const [playStart, setPlayStart] = useState(false)
    const navigate = useNavigate()

    const handleClick = () => {
        if (isLoggedIn) {
            setPlayStart(true)
        } else {
            toast.info("Sign in or create an account to play!")
            navigate("/Auth")
        }
    }

    const handleMatchmaking = () => {
        navigate("/Game?matchmaking=true")
    }

    const handleRedirect = () => {
        toast.info("Try adding or inviting a friend!")
        navigate("/Friends")
    }

    return (
        <div className="w-full px-4 py-8 sm:py-12 self-center flex-1 flex flex-col items-center justify-center gap-3 sm:gap-4">
            <div className="relative flex items-center justify-center mb-4">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 inset-y-4 sm:inset-x-10 sm:inset-y-6 rounded-full bg-purple-400/25 blur-xl sm:blur-2xl"
                />
                <img
                    src={logo}
                    alt="WizArena"
                    className="relative z-10 w-150 max-w-[90vw] h-auto [image-rendering:pixelated]"
                />
            </div>
            <p className="max-w-xl text-base sm:text-lg text-center">
                A game about wizards shooting each other deep in the forest.
            </p>
            {playStart ? (
                <div className="flex flex-row flex-wrap items-center justify-center gap-4 mt-4">
                    <button
                        onClick={handleMatchmaking}
                        type="button"
                        className="px-5 py-2.5 sm:px-7 sm:py-3.5 border border-amber-300 bg-wizard-purple hover:bg-wizard-purple/80 rounded-lg text-white text-2xl sm:text-4xl cursor-pointer shadow-sm transition"
                    >
                        Quick Start
                    </button>
                    <button
                        onClick={handleRedirect}
                        type="button"
                        className="px-5 py-2.5 sm:px-7 sm:py-3.5 border border-amber-300 bg-wizard-purple hover:bg-wizard-purple/80 rounded-lg text-white text-2xl sm:text-4xl cursor-pointer shadow-sm transition"
                    >
                        With Friends
                    </button>
                </div>
            ) : (
                <button
                    onClick={handleClick}
                    type="button"
                    className="px-5 py-2.5 sm:px-7 sm:py-3.5 self-center border border-amber-300 bg-wizard-purple hover:bg-wizard-purple/80 rounded-lg text-white text-2xl sm:text-4xl mt-4 cursor-pointer shadow-sm transition"
                >
                    Start Playing
                </button>
            )}
            <footer>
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
            </footer>
        </div>
    )
}

export default Home
