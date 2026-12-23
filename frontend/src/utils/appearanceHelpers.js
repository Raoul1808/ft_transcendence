import Wizard from "../assets/Wizard.png"
import creature_wizard from "../assets/creature_wizard.jpg"
import duck_wizard from "../assets/duck_wizard.jpg"
import frog_wizard from "../assets/frog_wizard.jpg"
import gta_wizard from "../assets/gta_wizard.jpg"
import gun_wizard from "../assets/gun_wizard.jpg"
import minecart_wizard from "../assets/minecart_wizard.jpg"
import rat_wizard from "../assets/rat_wizard.jpg"
import rich_wizard from "../assets/rich_wizard.jpg"
import banner_0 from "../assets/banner_0.png"
import banner_1 from "../assets/banner_1.png"
import banner_2 from "../assets/banner_2.png"
import banner_3 from "../assets/banner_3.png"
import banner_4 from "../assets/banner_4.png"

export const AVATAR_OPTIONS = [
    { id: 0, label: "Default", src: "" },
    { id: 1, label: "Wizard", src: Wizard },
    { id: 2, label: "Creature", src: creature_wizard },
    { id: 3, label: "Duck", src: duck_wizard },
    { id: 4, label: "Frog", src: frog_wizard },
    { id: 5, label: "GTA", src: gta_wizard },
    { id: 6, label: "Gun", src: gun_wizard },
    { id: 7, label: "Minecart", src: minecart_wizard },
    { id: 8, label: "Rat", src: rat_wizard },
    { id: 9, label: "Rich", src: rich_wizard },
]

export const BANNER_OPTIONS = [
    { id: 0, label: "Default", src: "" },
    { id: 1, label: "Banner 0", src: banner_0 },
    { id: 2, label: "Banner 1", src: banner_1 },
    { id: 3, label: "Banner 2", src: banner_2 },
    { id: 4, label: "Banner 3", src: banner_3 },
    { id: 5, label: "Banner 4", src: banner_4 },
]

export const getAvatarOption = (id) =>
    AVATAR_OPTIONS.find((item) => item.id === id) ?? AVATAR_OPTIONS[0]

export const getBannerOption = (id) =>
    BANNER_OPTIONS.find((item) => item.id === id) ?? BANNER_OPTIONS[0]

export const resolveAvatarSrc = ({
    avatar = 0,
    gravatar_url = "",
    preferGravatar = false,
}) => {
    if (preferGravatar && gravatar_url) {
        return `${gravatar_url}?s=250`
    }
    if (avatar && avatar !== 0) {
        return getAvatarOption(avatar).src || Wizard
    }
    if (gravatar_url) {
        return `${gravatar_url}?s=250`
    }
    return Wizard
}

export const resolveBannerSrc = (banner = 0) =>
    banner && banner !== 0 ? getBannerOption(banner).src : ""
