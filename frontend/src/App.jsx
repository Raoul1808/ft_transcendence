import "./App.css"
import { useState, useEffect } from "react"
import { Routes, Route } from "react-router-dom"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import useCurrentUser from "./hooks/useCurrentUser.js"
import usePing from "./hooks/usePing.js"
import StarryBackground from "./components/StarryBackground.jsx"
import Navbar from "./Navbar.jsx"
import Home from "./pages/Home.jsx"
import Game from "./pages/Game.jsx"
import Friends from "./pages/Friends.jsx"
import Profile from "./pages/Profile.jsx"
import Auth from "./pages/Auth.jsx"
import Callback from "./pages/Callback.jsx"
import ChooseUser from "./pages/ChooseUser.jsx"
import Settings from "./pages/Settings.jsx"
import Totp from "./pages/Totp.jsx"
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx"
import Terms from "./pages/TOS.jsx"

const RoutingTable = ({ isLoggedIn, setIsLoggedIn }) => {
    return (
        <Routes>
            <Route exact path="/" element={<Home isLoggedIn={isLoggedIn} />} />
            <Route exact path="/Game" element={<Game />} />
            <Route exact path="/Friends" element={<Friends />} />
            <Route exact path="/Profile" element={<Profile />} />
            <Route path="/Profile/:username" element={<Profile />} />
            <Route exact path="/Settings" element={<Settings />} />
            <Route exact path="/2FA" element={<Totp />} />
            <Route exact path="/TermsOfServices" element={<Terms />} />
            <Route exact path="/PrivacyPolicy" element={<PrivacyPolicy />} />
            <Route
                exact
                path="/Auth"
                element={<Auth onLoginSuccess={() => setIsLoggedIn(true)} />}
            />
            <Route
                exact
                path="/Callback"
                element={
                    <Callback onLoginSuccess={() => setIsLoggedIn(true)} />
                }
            />
            <Route
                exact
                path="/ChooseUser"
                element={<ChooseUser onComplete={() => setIsLoggedIn(true)} />}
            />
        </Routes>
    )
}

const Ping = () => {
    const { user } = useCurrentUser()
    usePing(Boolean(user))
    return null
}

function App() {
    const { user } = useCurrentUser()
    const [isLoggedIn, setIsLoggedIn] = useState(false)

    useEffect(() => {
        setIsLoggedIn(Boolean(user))
    }, [user])

    return (
        <div className="flex flex-col border-box min-h-svh">
            <StarryBackground />
            <Ping />
            <Navbar isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
            <main className="flex-1 flex flex-col min-w-0">
                <RoutingTable
                    isLoggedIn={isLoggedIn}
                    setIsLoggedIn={setIsLoggedIn}
                />
            </main>
            <ToastContainer
                position="bottom-right"
                autoClose={3000}
                hideProgressBar={false}
                closeOnClick
                pauseOnHover
                toastClassName="!bg-wizard-purple !text-white border border-amber-300 rounded-lg shadow-lg !font-kiwi-soda max-w-[calc(100vw-2rem)]"
            />
        </div>
    )
}

export default App
