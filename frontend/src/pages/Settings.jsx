import { toast } from "react-toastify"

const Settings = () => {
    return (
        <div className="mx-auto max-w-3xl w-full flex-1 px-4 py-6 overflow-y-auto scrollbar-none">
            <h1 className="text-5xl font-kiwi-soda text-white mb-6 text-center">
                User Settings
            </h1>

            <div className="space-y-6">
                <div className="p-6 bg-wizard-purple rounded-xl border border-amber-300 shadow-lg">
                    <h2 className="text-2xl font-kiwi-soda text-white mb-4">
                        Profile Appearance
                    </h2>
                    <div className="flex flex-col items-center gap-2">
                        <img
                            src="/src/assets/Wizard.png"
                            alt=""
                            className="w-24 h-24 rounded-xl border border-amber-300 object-cover bg-black/40"
                        />
                        <div className="px-3 py-1 bg-black/40 border border-amber-300 text-white text-sm rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300">
                            Change Avatar
                            <button
                                type="button"
                                onClick={() => {
                                    toast.error("Coming soon")
                                }}
                            ></button>
                        </div>
                    </div>
                    <div className="flex-1 w-full flex flex-col mt-2 items-center gap-2">
                        <img
                            src="/src/assets/ducking_wizard.png"
                            alt=""
                            className="w-150 h-24 rounded-xl border border-amber-300 object-cover bg-black/40"
                        />
                        <div className="px-3 py-1 bg-black/40 border border-amber-300 text-white text-sm rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300">
                            Change Banner
                            <button
                                type="button"
                                onClick={() => {
                                    toast.error("Coming soon")
                                }}
                            ></button>
                        </div>
                    </div>
                </div>

                <form
                    onSubmit={() => {
                        toast.error("Coming soon")
                    }}
                    className="p-6 bg-wizard-purple border border-amber-300 rounded-lg shadow-lg flex flex-col gap-4"
                >
                    <h2 className="text-2xl font-kiwi-soda text-white ">
                        Account Info
                    </h2>
                    <div className="flex flex-col gap-1">
                        <div className="text-sm text-gray-200">Username</div>
                        <input
                            type="text"
                            placeholder="New Username.."
                            className="p-2 text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-3 py-1 bg-black/40 border border-amber-300 text-white text-sm rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300"
                    >
                        Save Info
                    </button>
                </form>

                <form
                    onSubmit={() => {
                        toast.error("Coming soon")
                    }}
                    className="p-6 bg-wizard-purple border border-amber-300 rounded-lg shadow-lg flex flex-col gap-4"
                >
                    <h2 className="text-2xl font-kiwi-soda text-white ">
                        Security
                    </h2>
                    <div className="flex flex-col gap-1">
                        <div className="text-sm text-gray-200">Password</div>
                        <input
                            type="text"
                            placeholder="New password.."
                            className="p-2 text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                        />
                        <input
                            type="text"
                            placeholder="Confirm new password.."
                            className="p-2 text-lg bg-black/40 border border-amber-300 rounded-lg text-white"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-3 py-1 bg-black/40 border border-amber-300 text-white text-sm rounded-lg cursor-pointer hover:bg-black/60 hover:text-gray-300"
                    >
                        Save New Password
                    </button>
                </form>

                <div className="p-6 bg-black/60 border-2 border-red-500 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div>
                        <h2 className="text-xl font-kiwi-soda text-red-400">
                            Caution
                        </h2>
                        <p className="text-sm text-gray-300">
                            Permanently delete your account and all data.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="px-5 bg-red-500 hover:bg-red-700 text-white font-bold rounded-lg cursor-pointer transition"
                    >
                        Delete account
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Settings
