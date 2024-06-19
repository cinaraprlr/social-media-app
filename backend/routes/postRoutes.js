import express from "express"
import { getAllPosts, getFollowingPosts, getLikedPosts, getSavedPosts, getUserPosts, createPost, likeUnlikePost, saveUnsavePost, commentOnPost, deletePost } from "../controllers/postController.js"
import { protectRoute } from "../middleware/protectRoute.js"

const router = express.Router()

router.get("/all", protectRoute, getAllPosts)
router.get("/following", protectRoute, getFollowingPosts)
router.get("/likes/:id", protectRoute, getLikedPosts)
router.get("/saved/:id", protectRoute, getSavedPosts)
router.get("/user/:username", protectRoute, getUserPosts)
router.post("/create", protectRoute, createPost)
router.post("/like/:id", protectRoute, likeUnlikePost)
router.post("/save/:id", protectRoute, saveUnsavePost)
router.post("/comment/:id", protectRoute, commentOnPost)
router.delete("/:id", protectRoute, deletePost)

export default router