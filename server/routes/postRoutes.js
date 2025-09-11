import express from 'express';
import * as dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import Post from '../mongodb/models/post.js';

dotenv.config();
const router = express.Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ET all posts
router.route('/').get(async (req, res) => {
  try {
    const posts = await Post.find({});
    res.status(200).json({ success: true, data: posts });
  } catch (err) {
    console.error("Error fetching posts:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// CREATE new post
router.route('/').post(async (req, res) => {
  try {
    console.log("Received POST request with body:", req.body);

    const { name, prompt, photo } = req.body;
    if (!name || !prompt || !photo) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields (name, prompt, or photo)",
      });
    }

    console.log(" Uploading image to Cloudinary...");
    const photoUrl = await cloudinary.uploader.upload(photo, {
      folder: "mern_posts", // optional: organize uploads in a folder
    });

    console.log(" Image uploaded:", photoUrl.secure_url);

    const newPost = await Post.create({
      name,
      prompt,
      photo: photoUrl.secure_url,
    });

    console.log("Post created:", newPost._id);
    res.status(201).json({ success: true, data: newPost });

  } catch (error) {
    console.error(" Error creating post:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
