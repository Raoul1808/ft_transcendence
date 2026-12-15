import { useMemo } from "react"
import lilWhite from "../assets/lil_star_white.png"
import lilYellow from "../assets/lil_star_yellow.png"
import smallStar from "../assets/small_star.png"
import midStar from "../assets/mid_star.png"
import bigStar from "../assets/big_star.png"

const STAR_TYPES = [
    { src: lilWhite, size: 4, opacity: 0.55, minDist: 2.2, weight: 32 },
    { src: lilYellow, size: 4, opacity: 0.55, minDist: 2.2, weight: 28 },
    { src: lilWhite, size: 6, opacity: 0.85, minDist: 3.5, weight: 16 },
    { src: lilYellow, size: 6, opacity: 0.85, minDist: 3.5, weight: 12 },
    { src: smallStar, size: 12, opacity: 0.9, minDist: 6.5, weight: 8 },
    { src: midStar, size: 28, opacity: 0.95, minDist: 11, weight: 5 },
]

const BIG_STAR_SPEC = {
    src: bigStar,
    size: 58,
    opacity: 1,
    minDist: 22,
}

const TOTAL_WEIGHT = STAR_TYPES.reduce((sum, item) => sum + item.weight, 0)

function pickWeightedStar() {
    let roll = Math.random() * TOTAL_WEIGHT
    for (const star of STAR_TYPES) {
        roll -= star.weight
        if (roll <= 0) return star
    }
    return STAR_TYPES[0]
}

function isFarFromBigStars(x, y, bigStars, aspect) {
    return bigStars.every((big) => {
        const dx = (x - big.x) * aspect
        const dy = y - big.y
        return Math.hypot(dx, dy) >= BIG_STAR_SPEC.minDist
    })
}

function isValidSpot(x, y, placed, minDist, aspect) {
    return placed.every((item) => {
        const effectiveOtherDist = item.src === bigStar ? 5 : item.minDist
        const requiredGap = Math.max(minDist, effectiveOtherDist)
        const dx = (x - item.x) * aspect
        const dy = y - item.y
        return Math.hypot(dx, dy) >= requiredGap
    })
}

const StarryBackground = ({ targetCount = 140, maxBigStars = 4 }) => {
    const stars = useMemo(() => {
        const aspect =
            typeof window !== "undefined" && window.innerHeight
                ? window.innerWidth / window.innerHeight
                : 16 / 9

        const placed = []
        const bigStars = []

        let bigAttempts = 0
        while (bigStars.length < maxBigStars && bigAttempts < 300) {
            bigAttempts += 1
            const x = 6 + Math.random() * 88
            const y = 6 + Math.random() * 88

            if (isFarFromBigStars(x, y, bigStars, aspect)) {
                const entry = {
                    id: `big-${bigStars.length}`,
                    src: BIG_STAR_SPEC.src,
                    x,
                    y,
                    size: BIG_STAR_SPEC.size,
                    opacity: BIG_STAR_SPEC.opacity,
                    minDist: BIG_STAR_SPEC.minDist,
                }
                bigStars.push(entry)
                placed.push(entry)
            }
        }

        const maxAttempts = targetCount * 25
        for (
            let attempt = 0;
            attempt < maxAttempts && placed.length < targetCount;
            attempt++
        ) {
            const spec = pickWeightedStar()
            const x = 1 + Math.random() * 98
            const y = 1 + Math.random() * 98

            if (!isValidSpot(x, y, placed, spec.minDist, aspect)) {
                continue
            }

            placed.push({
                id: `star-${placed.length}`,
                src: spec.src,
                x,
                y,
                size: spec.size,
                opacity: spec.opacity,
                minDist: spec.minDist,
            })
        }

        return placed
    }, [targetCount, maxBigStars])

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#090510]"
        >
            {stars.map((star) => (
                <img
                    key={star.id}
                    src={star.src}
                    alt=""
                    style={{
                        left: `${star.x.toFixed(2)}%`,
                        top: `${star.y.toFixed(2)}%`,
                        height: `${star.size}px`,
                        width: "auto",
                        opacity: star.opacity,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 select-none [image-rendering:pixelated]"
                />
            ))}
        </div>
    )
}

export default StarryBackground
