import { useEffect, useState } from "react";
import { getFeed } from "./api.js";
import Post from "./Post.jsx";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getFeed()
      .then(setPosts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app">
      <header className="topbar">
        <h1>InstaClone</h1>
      </header>

      <main className="feed">
        {loading && <p className="status">Loading feed...</p>}
        {error && <p className="status error">Error: {error}</p>}
        {!loading &&
          !error &&
          posts.map((post) => <Post key={post.id} post={post} />)}
      </main>
    </div>
  );
}
