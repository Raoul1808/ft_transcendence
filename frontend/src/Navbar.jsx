import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import NotificationBell from "./components/NotificationBell.jsx"
import logo_icon from "./assets/logo_icon.png"
import setting_icon_white from "./assets/setting_icon_white.png"

const Navbar = ({ isLoggedIn, setIsLoggedIn }) => {
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            await fetch("/api/logout", {
                method: "POST",
                credentials: "include",
            })
            toast.success("You're logged out!")
        } catch (err) {
            console.log("Logout failed:", err)
            toast.error("Logout failed, try again")
        }

        setIsLoggedIn(false)
        navigate("/Auth")
    }

    const navButtonClass = `inline-flex items-center justify-center px-2.5 py-1.5 sm:px-4 sm:py-2 bg-black/30 hover:bg-black/50 
    border border-amber-300 hover:border-amber-400 rounded-lg font-kiwi-soda text-xs sm:text-base 
    text-white hover:text-gray-300 transition cursor-pointer whitespace-nowrap`

    const iconButtonClass = `inline-flex items-center justify-center p-1.5 sm:p-2 bg-black/30 hover:bg-black/50 
    border border-amber-300 hover:border-amber-400 rounded-lg transition cursor-pointer shrink-0`

    return (
        <nav className="bg-wizard-purple items-center border-b border-amber-300">
            <ul className="flex flex-wrap items-center gap-1 sm:gap-2 px-2 py-1.5 sm:px-4">
                <li className="shrink-0">
                    <Link
                        to="/"
                        className="relative inline-flex items-center justify-center p-1 rounded-lg hover:bg-black/25 transition"
                    >
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-1.5 rounded-full bg-purple-400/40 blur-md"
                        />
                        <img
                            src={logo_icon}
                            alt="Home"
                            className="relative z-10 w-12 h-12 sm:w-14 sm:h-14 object-contain [image-rendering:pixelated]"
                        />
                    </Link>
                </li>
                {isLoggedIn ? (
                    <>
                        <li className="shrink-0">
                            <Link to="/Friends" className={navButtonClass}>
                                Friends
                            </Link>
                        </li>
                        <li className="shrink-0">
                            <Link to="/Profile" className={navButtonClass}>
                                Profile
                            </Link>
                        </li>

                        <li className="ml-auto flex items-center gap-2 sm:gap-3 shrink-0">
                            <NotificationBell />
                            <Link
                                to="/Settings"
                                aria-label="Settings"
                                title="Settings"
                                className={iconButtonClass}
                            >
                                <img
                                    src={setting_icon_white}
                                    alt="Settings"
                                    className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
                                />
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className={navButtonClass}
                            >
                                Log out
                            </button>
                        </li>
                    </>
                ) : (
                    <li className="ml-auto shrink-0">
                        <Link to="/Auth" className={navButtonClass}>
                            Sign in / Sign Up
                        </Link>
                    </li>
                )}
            </ul>
        </nav>
    )
}

export default Navbar
