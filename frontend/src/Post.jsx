import { useState } from "react";
import { likePost, unlikePost } from "./api.js";

export default function Post({ post }) {
  const [liked, setLiked] = useState(post.liked_by_me);
  const [count, setCount] = useState(post.like_count);
  const [busy, setBusy] = useState(false);

  async function toggleLike() {
    if (busy) return;
    setBusy(true);
    // optimistic UI update
    const wasLiked = liked;
    setLiked(!wasLiked);
    setCount((c) => c + (wasLiked ? -1 : 1));

    try {
      const result = wasLiked
        ? await unlikePost(post.id)
        : await likePost(post.id);
      setLiked(result.liked_by_me);
      setCount(result.like_count);
    } catch {
      // revert on failure
      setLiked(wasLiked);
      setCount((c) => c + (wasLiked ? 1 : -1));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="post-card">
      <div className="post-header">
        <img className="avatar" src={post.avatar_url} alt={post.username} />
        <span className="username">{post.username}</span>
      </div>

      <img className="post-image" src={post.image_url} alt={post.caption} />

      <div className="post-actions">
        <button
          className={`like-btn ${liked ? "liked" : ""}`}
          onClick={toggleLike}
          aria-label={liked ? "Unlike" : "Like"}
        >
          {liked ? "❤️" : "🤍"}
        </button>
        <span className="like-count">{count} likes</span>
      </div>

      <div className="caption">
        <span className="username">{post.username}</span> {post.caption}
      </div>
    </div>
  );
}
