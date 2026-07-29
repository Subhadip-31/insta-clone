const BASE = "/api";

export async function getFeed() {
  const res = await fetch(`${BASE}/feed`);
  if (!res.ok) throw new Error("Failed to load feed");
  return res.json();
}

export async function likePost(postId) {
  const res = await fetch(`${BASE}/posts/${postId}/like`, { method: "POST" });
  return res.json();
}

export async function unlikePost(postId) {
  const res = await fetch(`${BASE}/posts/${postId}/like`, { method: "DELETE" });
  return res.json();
}

export async function createPost(image_url, caption) {
  const res = await fetch(`${BASE}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image_url, caption }),
  });
  return res.json();
}
