import { useEffect, useRef, useState } from "react"
import arrow from "./../assets/arrow.png"

const LobbyChat = ({ username }) => {
    const [messages, setMessages] = useState([
        { id: 1, user: "System", text: "Welcome to the lobby chat!" },
    ])
    const bottomRef = useRef(null)
    const [input, setInput] = useState("")

    // biome-ignore lint: `messages` needed for auto-scroll
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const handleSend = (e) => {
        e.preventDefault()

        if (input === "") return
        const newMessage = {
            id: Date.now(),
            user: username,
            text: input,
        }
        setMessages([...messages, newMessage])
        setInput("")
    }

    return (
        <div className="flex-1 flex flex-col min-h-0">
            <div className="py-2 px-3 text-center text-xl sm:text-2xl underline">
                {" "}
                Chat{" "}
            </div>

            <div className="flex-1 overflow-y-auto p-3 flex flex-col scrollbar-none text-left text-sm sm:text-base">
                <div className="mt-auto space-y-2">
                    {messages.map((msg) => (
                        <div key={msg.id} className="wrap-break-word">
                            <span className="text-amber-300">{msg.user}: </span>
                            <span>{msg.text}</span>
                        </div>
                    ))}
                    <div ref={bottomRef} />
                </div>
            </div>

            <form
                onSubmit={handleSend}
                className="p-2 bg-wizard-purple flex items-center gap-2 border-t border-amber-300"
            >
                <input
                    type="text"
                    onChange={(e) => setInput(e.target.value)}
                    value={input}
                    disabled={!username}
                    placeholder={
                        username ? "Type a message..." : "Sign-in to chat..."
                    }
                    className="flex-1 min-w-0 p-2 text-sm sm:text-base rounded border border-amber-300 bg-black/50 text-white disabled:opacity-50"
                />
                <button
                    type="submit"
                    disabled={!username}
                    className="px-3.5 py-2.5 rounded-lg border border-amber-300 bg-black/30 hover:bg-black/50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0 transition"
                >
                    <img
                        src={arrow}
                        alt="send"
                        className="w-4 h-4 sm:w-5 sm:h-5 object-contain [image-rendering:pixelated]"
                    />
                </button>
            </form>
        </div>
    )
}

export default LobbyChat
