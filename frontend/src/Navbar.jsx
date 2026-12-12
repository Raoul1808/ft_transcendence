import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import NotificationBell from "./components/NotificationBell.jsx"
import Wizard from "./assets/Wizard.png"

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

    return (
        <nav className="bg-wizard-purple items-center max-h-[8svh]">
            <ul className="flex items-center">
                <li className="py-2 pl-2">
                    <Link to="/">
                        <img src={Wizard} alt="" />
                    </Link>
                </li>
                <li className="p-[8px_30px] font-kiwi-soda text-white hover:text-gray-300">
                    <Link to="/Friends">Friends</Link>
                </li>
                <li className="p-[8px_30px] font-kiwi-soda text-white hover:text-gray-300">
                    <Link to="/Profile">Profile</Link>
                </li>

                {isLoggedIn ? (
                    <li className="ml-auto flex items-center gap-3 pr-5 font-kiwi-soda">
                        <NotificationBell />
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="text-lg text-white hover:text-gray-300"
                        >
                            Log out
                        </button>
                    </li>
                ) : (
                    <li className="ml-auto p-[8px_20px] font-kiwi-soda text-white hover:text-gray-300">
                        <Link to="/Auth">Sign in / Sign Up</Link>
                    </li>
                )}
            </ul>
        </nav>
    )
}

export default Navbar
