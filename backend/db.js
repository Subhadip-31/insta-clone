import Database from "better-sqlite3";

const db = new Database("insta.db");
db.pragma("journal_mode = WAL");

// ---- Schema ----
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT
);

CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS likes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(post_id, user_id),
  FOREIGN KEY (post_id) REFERENCES posts(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
`);

// ---- Seed data (only if empty) ----
const userCount = db.prepare("SELECT COUNT(*) AS c FROM users").get().c;
if (userCount === 0) {
  const insertUser = db.prepare(
    "INSERT INTO users (username, avatar_url) VALUES (?, ?)"
  );
  const users = [
    ["alex_travels", "https://i.pravatar.cc/150?img=1"],
    ["priya.codes", "https://i.pravatar.cc/150?img=2"],
    ["sam_the_chef", "https://i.pravatar.cc/150?img=3"],
  ];
  const userIds = users.map(
    (u) => insertUser.run(...u).lastInsertRowid
  );

  const insertPost = db.prepare(
    "INSERT INTO posts (user_id, image_url, caption) VALUES (?, ?, ?)"
  );
  const posts = [
    [userIds[0], "https://picsum.photos/seed/travel1/600/600", "Sunset at the beach 🌅"],
    [userIds[1], "https://picsum.photos/seed/code1/600/600", "Late night debugging session 💻"],
    [userIds[2], "https://picsum.photos/seed/food1/600/600", "Homemade pasta night 🍝"],
    [userIds[0], "https://picsum.photos/seed/travel2/600/600", "Mountain hike views ⛰️"],
  ];
  posts.forEach((p) => insertPost.run(...p));
}

export default db;
