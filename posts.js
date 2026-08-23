import { Router } from "express";
import Post from "../models/Post.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_req, res) => {
  const posts = await Post.find().populate("author", "username avatar").populate("comments.user", "username avatar").sort({ createdAt: -1 });
  res.json(posts);
});

router.post("/", auth, async (req, res) => {
  const { content, mediaUrl, mediaType } = req.body;
  if (!content?.trim() && !mediaUrl) return res.status(400).json({ message: "Post cannot be empty" });
  const post = await Post.create({ author: req.userId, content, mediaUrl, mediaType });
  res.status(201).json(await post.populate("author", "username avatar"));
});

router.post("/:id/like", auth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  const index = post.likes.findIndex(id => id.toString() === req.userId);
  if (index >= 0) post.likes.splice(index, 1);
  else post.likes.push(req.userId);
  await post.save();
  res.json(post);
});

router.post("/:id/comments", auth, async (req, res) => {
  if (!req.body.text?.trim()) return res.status(400).json({ message: "Comment cannot be empty" });
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found" });
  post.comments.push({ user: req.userId, text: req.body.text });
  await post.save();
  res.status(201).json(await post.populate("comments.user", "username avatar"));
});

router.delete("/:id", auth, async (req, res) => {
  const post = await Post.findOneAndDelete({ _id: req.params.id, author: req.userId });
  if (!post) return res.status(404).json({ message: "Post not found or not yours" });
  res.json({ message: "Post deleted" });
});

export default router;
