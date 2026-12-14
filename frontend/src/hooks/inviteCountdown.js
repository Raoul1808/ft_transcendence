import { useEffect, useRef, useState } from "react"
import { toast } from "react-toastify"

const TIMEOUT_VALUE = 60

function inviteCountdown({ isActive, invitedUser, onExpire, navigate }) {
    // biome-ignore lint: is a hook
    const [timeLeft, setTimeLeft] = useState(TIMEOUT_VALUE)
    // biome-ignore lint: is a hook
    const hasTimedOutRef = useRef(false)

    // biome-ignore lint: is a hook
    useEffect(() => {
        if (!isActive) {
            setTimeLeft(TIMEOUT_VALUE)
            hasTimedOutRef.current = false
            return
        }

        hasTimedOutRef.current = false
        setTimeLeft(TIMEOUT_VALUE)

        const intervalId = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
        }, 1000)

        return () => clearInterval(intervalId)
    }, [isActive])

    // biome-ignore lint: is a hook
    useEffect(() => {
        if (!isActive || timeLeft > 0 || hasTimedOutRef.current) {
            return
        }

        hasTimedOutRef.current = true

        const expire = async () => {
            await onExpire()
            toast.info(`${invitedUser} didn't respond in time. Invite expired.`)
            navigate("/Friends")
        }

        expire()
    }, [isActive, timeLeft, invitedUser, onExpire, navigate])

    return timeLeft
}

export default inviteCountdown
