import { useState } from "react"

import CreatePost from "../../components/CreatePost"
import Posts from "../../components/Posts"

const HomePage = () => {
    const [feedType, setFeedType] = useState("forYou")

    return (
        <div className="w-[50rem] flex flex-col">
            <div className="relative top-0 w-80 h-12 mb-4 rounded-xl">
                <div className="absolute flex inset-0">
                    <div className={`absolute top-0 w-1/2 h-full bg-neutral-800 rounded-xl transform transition-transform duration-300 ${feedType === "forYou" ? "translate-x-0" : "translate-x-full"}`} />
                    <button onClick={() => setFeedType("forYou")} className={`relative w-1/2 h-full text-center z-10 text-neutral-300 font-semibold transition-all outline-none ${feedType === "forYou" ? "pointer-events-none" : ""}`}>
                        Senin için
                    </button>
                    <button onClick={() => setFeedType("following")} className={`relative w-1/2 h-full text-center z-10 text-neutral-300 font-semibold transition-all outline-none ${feedType === "following" ? "pointer-events-none" : ""}`}>
                        Takip ettiklerin
                    </button>
                </div>
            </div>
            <CreatePost />
            <Posts feedType={feedType} />
        </div>
    )
}

export default HomePage