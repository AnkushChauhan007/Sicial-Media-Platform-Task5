import { Router } from "express";
import User from "../models/User.js";
import { auth } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_req, res) => {
  const users = await User.find().select("username bio avatar followers following");
  res.json(users);
});

router.get("/:username", async (req, res) => {
  const user = await User.findOne({ username: req.params.username }).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

router.post("/:id/follow", auth, async (req, res) => {
  if (req.params.id === req.userId) return res.status(400).json({ message: "Cannot follow yourself" });
  const [me, target] = await Promise.all([User.findById(req.userId), User.findById(req.params.id)]);
  if (!target) return res.status(404).json({ message: "User not found" });

  const already = me.following.some(id => id.toString() === target._id.toString());
  if (already) {
    me.following.pull(target._id);
    target.followers.pull(me._id);
  } else {
    me.following.push(target._id);
    target.followers.push(me._id);
  }
  await Promise.all([me.save(), target.save()]);
  res.json({ following: !already });
});

export default router;
