import express from "express"
import { getUserProfile, getSuggestedUsers, getSearchedUsers, followUnfollowUser, updateUser } from "../controllers/userController.js"
import { protectRoute } from "../middleware/protectRoute.js"

const router = express.Router()

router.get("/profile/:username", protectRoute, getUserProfile)
router.get("/suggested", protectRoute, getSuggestedUsers)
router.get("/search", protectRoute, getSearchedUsers)
router.post("/follow/:id", protectRoute, followUnfollowUser)
router.post("/update", protectRoute, updateUser)

export default router