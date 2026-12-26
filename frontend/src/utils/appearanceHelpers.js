import avatar_0 from "../assets/avatar/avatar_0.png"
import avatar_1 from "../assets/avatar/avatar_1.png"
import avatar_2 from "../assets/avatar/avatar_2.png"
import avatar_3 from "../assets/avatar/avatar_3.png"
import avatar_4 from "../assets/avatar/avatar_4.png"
import avatar_5 from "../assets/avatar/avatar_5.png"
import avatar_6 from "../assets/avatar/avatar_6.png"
import avatar_7 from "../assets/avatar/avatar_7.png"
import avatar_8 from "../assets/avatar/avatar_8.png"
import avatar_9 from "../assets/avatar/avatar_9.png"
import avatar_10 from "../assets/avatar/avatar_10.png"
import avatar_11 from "../assets/avatar/avatar_11.png"
import avatar_12 from "../assets/avatar/avatar_12.png"
import avatar_13 from "../assets/avatar/avatar_13.png"
import avatar_14 from "../assets/avatar/avatar_14.png"
import banner_0 from "../assets/banner/banner_0.png"
import banner_1 from "../assets/banner/banner_1.png"
import banner_2 from "../assets/banner/banner_2.png"
import banner_3 from "../assets/banner/banner_3.png"
import banner_4 from "../assets/banner/banner_4.png"
import banner_5 from "../assets/banner/banner_5.png"
import banner_6 from "../assets/banner/banner_6.png"

export const AVATAR_OPTIONS = [
    { id: 0, label: "Default", src: "" },
    { id: 1, label: "Avatar 0", src: avatar_0 },
    { id: 2, label: "Avatar 1", src: avatar_1 },
    { id: 3, label: "Avatar 2", src: avatar_2 },
    { id: 4, label: "Avatar 3", src: avatar_3 },
    { id: 5, label: "Avatar 4", src: avatar_4 },
    { id: 6, label: "Avatar 5", src: avatar_5 },
    { id: 7, label: "Avatar 6", src: avatar_6 },
    { id: 8, label: "Avatar 7", src: avatar_7 },
    { id: 9, label: "Avatar 8", src: avatar_8 },
    { id: 10, label: "Avatar 9", src: avatar_9 },
    { id: 11, label: "Avatar 10", src: avatar_10 },
    { id: 12, label: "Avatar 11", src: avatar_11 },
    { id: 13, label: "Avatar 12", src: avatar_12 },
    { id: 14, label: "Avatar 13", src: avatar_13 },
    { id: 15, label: "Avatar 14", src: avatar_14 },
]

export const BANNER_OPTIONS = [
    { id: 0, label: "Default", src: "" },
    { id: 1, label: "Banner 0", src: banner_0 },
    { id: 2, label: "Banner 1", src: banner_1 },
    { id: 3, label: "Banner 2", src: banner_2 },
    { id: 4, label: "Banner 3", src: banner_3 },
    { id: 5, label: "Banner 4", src: banner_4 },
    { id: 6, label: "Banner 5", src: banner_5 },
    { id: 7, label: "Banner 6", src: banner_6 },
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
        return getAvatarOption(avatar).src
    }
    if (gravatar_url) {
        return `${gravatar_url}?s=250`
    }
    return avatar_0
}

export const resolveBannerSrc = (banner = 0) =>
    banner && banner !== 0 ? getBannerOption(banner).src : ""
