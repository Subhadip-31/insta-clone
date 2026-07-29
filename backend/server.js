import express from "express";
import cors from "cors";
import db from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

// Simple "current user" simulation — in a real app this comes from auth/session
const CURRENT_USER_ID = 2; // pretend priya.codes is logged in

// GET /api/feed - all posts with like counts + whether current user liked it
app.get("/api/feed", (req, res) => {
  const posts = db
    .prepare(
      `
    SELECT
      posts.id,
      posts.image_url,
      posts.caption,
      posts.created_at,
      users.username,
      users.avatar_url,
      (SELECT COUNT(*) FROM likes WHERE likes.post_id = posts.id) AS like_count,
      EXISTS(
        SELECT 1 FROM likes
        WHERE likes.post_id = posts.id AND likes.user_id = ?
      ) AS liked_by_me
    FROM posts
    JOIN users ON users.id = posts.user_id
    ORDER BY posts.created_at DESC
  `
    )
    .all(CURRENT_USER_ID);

  res.json(posts.map((p) => ({ ...p, liked_by_me: !!p.liked_by_me })));
});

// POST /api/posts/:id/like - like a post
app.post("/api/posts/:id/like", (req, res) => {
  const postId = Number(req.params.id);
  try {
    db.prepare(
      "INSERT INTO likes (post_id, user_id) VALUES (?, ?)"
    ).run(postId, CURRENT_USER_ID);
  } catch (err) {
    // already liked (UNIQUE constraint) — ignore, treat as success
  }
  const like_count = db
    .prepare("SELECT COUNT(*) AS c FROM likes WHERE post_id = ?")
    .get(postId).c;
  res.json({ liked_by_me: true, like_count });
});

// DELETE /api/posts/:id/like - unlike a post
app.delete("/api/posts/:id/like", (req, res) => {
  const postId = Number(req.params.id);
  db.prepare(
    "DELETE FROM likes WHERE post_id = ? AND user_id = ?"
  ).run(postId, CURRENT_USER_ID);
  const like_count = db
    .prepare("SELECT COUNT(*) AS c FROM likes WHERE post_id = ?")
    .get(postId).c;
  res.json({ liked_by_me: false, like_count });
});

// POST /api/posts - create a new post
app.post("/api/posts", (req, res) => {
  const { image_url, caption } = req.body;
  if (!image_url) return res.status(400).json({ error: "image_url required" });

  const result = db
    .prepare(
      "INSERT INTO posts (user_id, image_url, caption) VALUES (?, ?, ?)"
    )
    .run(CURRENT_USER_ID, image_url, caption || "");

  res.status(201).json({ id: result.lastInsertRowid });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
