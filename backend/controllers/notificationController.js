import Notification from "../models/Notification.js"

export const getNotifications = async (req, res) => {
    try {
        const userId = req.user._id

        const notifications = await Notification.find({ to: userId })
            .sort({ createdAt: -1 })
            .populate({
                path: "from",
                select: "username profileImage"
            })

        await Notification.updateMany({ to: userId }, { read: true })

        res.status(200).json(notifications)
    } catch (error) {
        console.log("Error in getNotifications controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const deleteNotifications = async (req, res) => {
    try {
        const userId = req.user._id
        
        await Notification.deleteMany({ to: userId })

        res.status(200).json({ message: "Bildirimler başarıyla silindi" })
    } catch (error) {
        console.log("Error in deleteNotifications controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}