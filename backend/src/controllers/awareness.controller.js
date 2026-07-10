import db from "../models/index.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── CREATE POST (Admin) ────────────────────────────────────────────
export const createPost = async (req, res) => {
  try {
    const { title, content, type, isPublished } = req.body;
    const userId = req.user.id;

    if (!title) {
      return res.status(400).json({ success: false, message: "Title is required." });
    }

    let mediaUrl = null;
    let thumbnailUrl = null;

    if (req.files?.media?.[0]) {
      mediaUrl = `/uploads/${req.files.media[0].filename}`;
    }
    if (req.files?.thumbnail?.[0]) {
      thumbnailUrl = `/uploads/${req.files.thumbnail[0].filename}`;
    }

    const post = await db.AwarenessPost.create({
      title,
      content: content || null,
      type: type || "BLOG",
      mediaUrl,
      thumbnailUrl,
      isPublished: isPublished !== undefined ? isPublished === "true" : true,
      createdBy: userId,
    });

    res.status(201).json({ success: true, message: "Post created.", post });
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── GET PUBLISHED POSTS (Public) ────────────────────────────────────
export const getPublishedPosts = async (req, res) => {
  try {
    const posts = await db.AwarenessPost.findAll({
      where: { isPublished: true },
      include: [{ model: db.User, as: "author", attributes: ["id", "name"] }],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({ success: true, posts });
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── GET ALL POSTS (Admin) ───────────────────────────────────────────
export const getAllPosts = async (req, res) => {
  try {
    const posts = await db.AwarenessPost.findAll({
      include: [{ model: db.User, as: "author", attributes: ["id", "name"] }],
      order: [["createdAt", "DESC"]],
    });

    res.status(200).json({ success: true, posts });
  } catch (error) {
    console.error("Error fetching all posts:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── UPDATE POST (Admin) ─────────────────────────────────────────────
export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await db.AwarenessPost.findByPk(id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });

    const { title, content, type, isPublished } = req.body;
    const uploadsDir = path.resolve(__dirname, "../../uploads");

    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (type !== undefined) post.type = type;
    if (isPublished !== undefined) post.isPublished = isPublished === "true";

    // Replace media if new file uploaded
    if (req.files?.media?.[0]) {
      if (post.mediaUrl) {
        const old = path.join(uploadsDir, path.basename(post.mediaUrl));
        if (fs.existsSync(old)) fs.unlinkSync(old);
      }
      post.mediaUrl = `/uploads/${req.files.media[0].filename}`;
    }

    // Replace thumbnail if new file uploaded
    if (req.files?.thumbnail?.[0]) {
      if (post.thumbnailUrl) {
        const old = path.join(uploadsDir, path.basename(post.thumbnailUrl));
        if (fs.existsSync(old)) fs.unlinkSync(old);
      }
      post.thumbnailUrl = `/uploads/${req.files.thumbnail[0].filename}`;
    }

    await post.save();
    res.status(200).json({ success: true, message: "Post updated.", post });
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};

// ─── DELETE POST (Admin) ─────────────────────────────────────────────
export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await db.AwarenessPost.findByPk(id);

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found." });
    }

    // Clean up uploaded files
    const uploadsDir = path.resolve(__dirname, "../../uploads");
    if (post.mediaUrl) {
      const filePath = path.join(uploadsDir, path.basename(post.mediaUrl));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    if (post.thumbnailUrl) {
      const filePath = path.join(uploadsDir, path.basename(post.thumbnailUrl));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await post.destroy();
    res.status(200).json({ success: true, message: "Post deleted." });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
