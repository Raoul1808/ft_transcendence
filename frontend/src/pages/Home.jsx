import { useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import logo from "./../assets/logo.png"

function GameButton({ isLoggedIn }) {
    const navigate = useNavigate()

    function handleClick() {
        if (isLoggedIn) {
            toast.info("To start playing, invite a friend!")
            navigate("/Friends")
        } else {
            toast.info("Sign in or create an account to play!")
            navigate("/Auth")
        }
    }

    return (
        <button
            onClick={handleClick}
            type="button"
            className="px-6 py-3 self-center border border-amber-300 bg-wizard-purple hover:bg-wizard-purple/80 rounded-lg text-white text-4xl m-4 cursor-pointer shadow-sm transition"
        >
            Start Playing
        </button>
    )
}

const Home = ({ isLoggedIn }) => {
    return (
        <div className="rounded-lg self-center flex-1 flex flex-col items-center justify-center">
            <img
                src={logo}
                alt="WizArena"
                className="w-150 max-w-[90vw] h-auto [image-rendering:pixelated] mb-4"
            />
            <p className="pt-2 text-center">
                A game about wizards shooting each other deep in the forest.
            </p>
            <GameButton isLoggedIn={isLoggedIn} />
        </div>
    )
}

export default Home
