import { Outlet } from "react-router-dom"

import Sidebar from "../components/Sidebar"
import RightPanel from "../components/RightPanel"

const Layout = () => {
    return (
        <div className="flex justify-between">
            <div className="w-[30rem]">
                <Sidebar />
            </div>
            <div className="p-4">
                <Outlet />
            </div>
            <div className="w-[30rem]">
                <RightPanel />
            </div>
        </div>
    )
}

export default Layout