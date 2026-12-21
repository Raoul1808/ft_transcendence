import { useCallback, useState } from "react"
import {
    INITIAL_MESSAGES,
    appendToBuffer,
    createMessageId,
    parseIncomingChatPayload,
} from "../utils/gameHelpers"

const useGameChat = (username) => {
    const [messages, setMessages] = useState(INITIAL_MESSAGES)
    const [toSendMessage, setToSendMessage] = useState("")

    const handleSendMessage = useCallback(
        (text) => {
            if (!username) return
            setMessages((prev) =>
                appendToBuffer(prev, {
                    id: createMessageId(),
                    user: username,
                    text,
                }),
            )
            setToSendMessage(text)
        },
        [username],
    )

    const handleIncomingMessage = useCallback((payload) => {
        const parsed = parseIncomingChatPayload(payload)
        if (!parsed) return
        setMessages((prev) =>
            appendToBuffer(prev, { id: createMessageId(), ...parsed }),
        )
    }, [])

    const clearOutgoingMessage = useCallback(() => {
        setToSendMessage("")
    }, [])

    return {
        messages,
        toSendMessage,
        handleSendMessage,
        handleIncomingMessage,
        clearOutgoingMessage,
    }
}

export default useGameChat
