import express from 'express';
import { getPosts, createPost, editPost, deletePost, likePost, commentPost } from '../controller/post.controller.js';
import { authMiddleware } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

const router = express.Router();

router.get('/', authMiddleware, getPosts);      // GET all posts
router.post('/', authMiddleware, upload.single('image'), createPost);   // POST a new post
router.put('/:id', authMiddleware, editPost);
router.delete('/:id', authMiddleware, deletePost);
router.post('/:id/like', authMiddleware, likePost);
router.post('/:id/comment', authMiddleware, commentPost);


export default router;
