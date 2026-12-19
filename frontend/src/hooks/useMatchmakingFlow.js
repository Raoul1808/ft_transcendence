import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "react-toastify"

const RETRY_DELAY_MS = 30_100

const useMatchmakingFlow = ({
    enabled,
    username,
    onRoomReady,
    onCloseWs,
    onReconnectWs,
    onErrorRedirect,
}) => {
    const [status, setStatus] = useState("idle")
    const [room, setRoom] = useState("")
    const [secondsLeft, setSecondsLeft] = useState(0)

    const retryTimeoutRef = useRef(null)
    const tickIntervalRef = useRef(null)
    const inFlightRef = useRef(false)
    const finishedRef = useRef(false)
    const cancelledRef = useRef(false)

    const callbacksRef = useRef({
        onRoomReady,
        onCloseWs,
        onReconnectWs,
        onErrorRedirect,
    })
    callbacksRef.current = {
        onRoomReady,
        onCloseWs,
        onReconnectWs,
        onErrorRedirect,
    }

    const stopTimers = useCallback(() => {
        if (retryTimeoutRef.current) {
            clearTimeout(retryTimeoutRef.current)
            retryTimeoutRef.current = null
        }
        if (tickIntervalRef.current) {
            clearInterval(tickIntervalRef.current)
            tickIntervalRef.current = null
        }
    }, [])

    const deleteQueue = useCallback(async () => {
        try {
            await fetch("/api/matchmaking", {
                method: "DELETE",
                credentials: "include",
                keepalive: true,
            })
        } catch (err) {
            console.error("[matchmaking] DELETE failed:", err)
        }
    }, [])

    const requestMatchmaking = useCallback(
        async ({ isRetry = false } = {}) => {
            if (
                cancelledRef.current ||
                finishedRef.current ||
                inFlightRef.current
            ) {
                return
            }

            inFlightRef.current = true
            try {
                const res = await fetch("/api/matchmaking", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                })

                if (cancelledRef.current || finishedRef.current) return

                if (res.status === 401) {
                    toast.error("You need to be signed in for matchmaking.")
                    callbacksRef.current.onErrorRedirect?.("/")
                    return
                }

                if (!res.ok) {
                    toast.error("Matchmaking failed. Please try again.")
                    callbacksRef.current.onErrorRedirect?.("/")
                    return
                }

                const data = await res.json().catch(() => null)
                if (!data?.room) {
                    toast.error("Matchmaking did not return a room.")
                    callbacksRef.current.onErrorRedirect?.("/")
                    return
                }

                setRoom(data.room)
                callbacksRef.current.onRoomReady?.(data.room, { isRetry })

                if (data.status === "matched") {
                    stopTimers()
                    setSecondsLeft(0)
                    setStatus("matched")
                    if (isRetry) callbacksRef.current.onReconnectWs?.()
                    return
                }

                if (data.status === "waiting") {
                    setStatus("waiting")
                    if (isRetry) callbacksRef.current.onReconnectWs?.()

                    stopTimers()
                    const endAt = Date.now() + RETRY_DELAY_MS
                    setSecondsLeft(Math.ceil(RETRY_DELAY_MS / 1000))

                    tickIntervalRef.current = setInterval(() => {
                        if (cancelledRef.current || finishedRef.current) return
                        const left = Math.max(
                            0,
                            Math.ceil((endAt - Date.now()) / 1000),
                        )
                        setSecondsLeft(left)
                    }, 1000)

                    retryTimeoutRef.current = setTimeout(() => {
                        stopTimers()
                        if (cancelledRef.current || finishedRef.current) return
                        callbacksRef.current.onCloseWs?.()
                        requestMatchmaking({ isRetry: true })
                    }, RETRY_DELAY_MS)
                }
            } catch (err) {
                if (cancelledRef.current) return
                console.error("[matchmaking] POST error:", err)
                toast.error("Server error during matchmaking.")
                callbacksRef.current.onErrorRedirect?.("/")
            } finally {
                inFlightRef.current = false
            }
        },
        [stopTimers],
    )

    useEffect(() => {
        if (!enabled || !username) return

        cancelledRef.current = false
        finishedRef.current = false
        requestMatchmaking({ isRetry: false })

        return () => {
            cancelledRef.current = true
            stopTimers()
        }
    }, [enabled, username, requestMatchmaking, stopTimers])

    const handleGameReady = useCallback(async () => {
        if (finishedRef.current) return
        finishedRef.current = true
        stopTimers()
        setSecondsLeft(0)
        setStatus("matched")
        await deleteQueue()
    }, [stopTimers, deleteQueue])

    const cancelMatchmaking = useCallback(async () => {
        finishedRef.current = true
        stopTimers()
        await deleteQueue()
    }, [stopTimers, deleteQueue])

    return {
        status,
        room,
        secondsLeft,
        handleGameReady,
        cancelMatchmaking,
    }
}

export default useMatchmakingFlow
