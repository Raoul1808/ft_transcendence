import { useEffect } from "react"

const PING_INTERVAL_MS = 20_000

export default function usePing(enabled = true) {
    useEffect(() => {
        if (!enabled) return

        let cancelled = false

        const sendPing = async () => {
            if (document.hidden) return
            try {
                await fetch("/api/me/ping", {
                    method: "POST",
                    credentials: "include",
                })
            } catch (err) {
                if (!cancelled) {
                    console.log("Presence ping failed:", err)
                }
            }
        }

        sendPing()
        const interval = setInterval(sendPing, PING_INTERVAL_MS)

        const handleVisibilityChange = () => {
            if (!document.hidden) sendPing()
        }
        document.addEventListener("visibilitychange", handleVisibilityChange)

        return () => {
            cancelled = true
            clearInterval(interval)
            document.removeEventListener(
                "visibilitychange",
                handleVisibilityChange,
            )
        }
    }, [enabled])
}
