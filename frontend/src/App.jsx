import "./App.css"
import { useState, useEffect } from "react"
import { Routes, Route } from "react-router-dom"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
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

const RoutingTable = ({ isLoggedIn, setIsLoggedIn }) => {
    return (
        <Routes>
            <Route
                exact
                path="/"
                element={<Home isLoggedIn={isLoggedIn} />}
            ></Route>
            <Route exact path="/Game" element={<Game />}></Route>
            <Route exact path="/Friends" element={<Friends />}></Route>
            <Route exact path="/Profile" element={<Profile />}></Route>
            <Route exact path="/Settings" element={<Settings />}></Route>
            <Route exact path="/2FA" element={<Totp />}></Route>
            <Route
                exact
                path="/Auth"
                element={<Auth onLoginSuccess={() => setIsLoggedIn(true)} />}
            ></Route>
            <Route
                exact
                path="/Callback"
                element={
                    <Callback onLoginSuccess={() => setIsLoggedIn(true)} />
                }
            ></Route>
            <Route
                exact
                path="/ChooseUser"
                element={<ChooseUser onComplete={() => setIsLoggedIn(true)} />}
            ></Route>
        </Routes>
    )
}

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false)

    useEffect(() => {
        const checkLoginStatus = async () => {
            try {
                const response = await fetch("/api/me", {
                    credentials: "include",
                })

                if (response.ok) {
                    setIsLoggedIn(true)
                }
            } catch (_err) {
                setIsLoggedIn(false)
            }
        }

        checkLoginStatus()
    }, [])

    return (
        <div className="flex flex-col border-box min-h-svh">
            <StarryBackground />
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
