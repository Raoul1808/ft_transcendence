import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "react-toastify"
import inviteCountdown from "./inviteCountdown"
import {
    getInviteErrorMessage,
    getInviteStorageKey,
} from "../utils/gameHelpers"

const useInviteFlow = ({
    username,
    room,
    invitedUser,
    isReady,
    setIsReady,
    navigate,
}) => {
    const [activeRoom, setActiveRoom] = useState(room || "")
    const [currentInvitedUser, setCurrentInvitedUser] = useState(
        invitedUser || "",
    )
    const [closeWsSignal, setCloseWsSignal] = useState(0)
    const [reconnectSignal, setReconnectSignal] = useState(0)

    const sentInviteKeyRef = useRef("")
    const isWaitingForInvite = Boolean(currentInvitedUser && !isReady)

    useEffect(() => {
        if (room) setActiveRoom(room)
    }, [room])

    useEffect(() => {
        if (invitedUser) setCurrentInvitedUser(invitedUser)
    }, [invitedUser])

    const cancelOutgoingInvite = useCallback(async () => {
        if (!currentInvitedUser) return
        if (username) {
            sessionStorage.removeItem(
                getInviteStorageKey(username, currentInvitedUser),
            )
        }
        try {
            await fetch(`/api/invites/to/${currentInvitedUser}`, {
                method: "DELETE",
                credentials: "include",
                keepalive: true,
            })
        } catch (err) {
            console.error("Failed to cancel invite:", err)
        }
    }, [currentInvitedUser, username])

    const postInvite = useCallback(
        async (targetUsername, { isReconnect = false } = {}) => {
            const res = await fetch("/api/invites", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ username: targetUsername }),
            })

            if (res.status === 201) {
                const data = await res.json().catch(() => ({}))
                if (!data?.room) {
                    toast.error("Invite created, but no room was returned.")
                    return null
                }
                setActiveRoom(data.room)
                if (isReconnect) {
                    setReconnectSignal((prev) => prev + 1)
                    toast.info(
                        `Re-invited ${targetUsername}. Waiting for them to join...`,
                    )
                } else {
                    toast.success(
                        `Invited ${targetUsername}! Waiting for them to join...`,
                    )
                }
                return data
            }

            toast.error(getInviteErrorMessage(res.status, targetUsername))
            if (res.status === 401) {
                navigate("/Auth")
                return null
            }
            return null
        },
        [navigate],
    )

    useEffect(() => {
        if (!invitedUser || !username) return

        const inviteKey = `${username}:${invitedUser}`
        const storageKey = getInviteStorageKey(username, invitedUser)

        if (sentInviteKeyRef.current === inviteKey) return
        if (sessionStorage.getItem(storageKey) === "sent") {
            sentInviteKeyRef.current = inviteKey
            if (!room) {
                cancelOutgoingInvite()
                toast.info("You left the room, your invite was canceled.")
                sessionStorage.removeItem(storageKey)
                navigate("/Friends")
            }
            return
        }

        sentInviteKeyRef.current = inviteKey
        sessionStorage.setItem(storageKey, "sent")

        const createInvite = async () => {
            try {
                const data = await postInvite(invitedUser)
                if (!data) {
                    sentInviteKeyRef.current = ""
                    sessionStorage.removeItem(storageKey)
                    navigate("/Friends")
                }
            } catch (err) {
                console.error("Failed to create invite:", err)
                sentInviteKeyRef.current = ""
                sessionStorage.removeItem(storageKey)
                toast.error("Server error while sending invite.")
                navigate("/Friends")
            }
        }

        createInvite()
    }, [
        invitedUser,
        username,
        room,
        navigate,
        cancelOutgoingInvite,
        postInvite,
    ])

    const timeLeft = inviteCountdown({
        isActive: isWaitingForInvite,
        invitedUser: currentInvitedUser,
        onExpire: cancelOutgoingInvite,
        navigate,
    })

    const handleOpponentLeft = useCallback(
        async (payload) => {
            const target =
                (typeof payload === "object" && payload?.username) ||
                currentInvitedUser ||
                invitedUser

            toast.info("Your opponent left the match.")
            setCloseWsSignal((prev) => prev + 1)
            setIsReady(false)

            if (!target) {
                navigate("/Friends")
                return
            }

            setCurrentInvitedUser(target)
            sentInviteKeyRef.current = `${username}:${target}`

            try {
                const data = await postInvite(target, { isReconnect: true })
                if (!data) navigate("/Friends")
            } catch (err) {
                console.error("Failed to re-invite opponent:", err)
                toast.error("Server error while sending new invite.")
                navigate("/Friends")
            }
        },
        [
            currentInvitedUser,
            invitedUser,
            navigate,
            username,
            postInvite,
            setIsReady,
        ],
    )

    const handleLeave = useCallback(async () => {
        if (isWaitingForInvite) {
            await cancelOutgoingInvite()
            toast.info("Invite cancelled.")
        } else {
            toast.info("You left the game.")
        }
        navigate("/Friends")
    }, [isWaitingForInvite, cancelOutgoingInvite, navigate])

    return {
        activeRoom,
        currentInvitedUser,
        isWaitingForInvite,
        timeLeft,
        closeWsSignal,
        setCloseWsSignal,
        reconnectSignal,
        handleOpponentLeft,
        handleLeave,
    }
}

export default useInviteFlow
