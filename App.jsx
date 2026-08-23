import { useEffect, useState } from "react";
import api from "./api.js";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ content: "", mediaUrl: "", mediaType: "none" });
  const [auth, setAuth] = useState({ username: "", email: "", password: "" });
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [p, u] = await Promise.all([api.get("/posts"), api.get("/users")]);
      setPosts(p.data); setUsers(u.data);
    } catch (e) { setError("Start the backend server and MongoDB first."); }
  };

  useEffect(() => { load(); }, []);

  const submitAuth = async e => {
    e.preventDefault(); setError("");
    try {
      const endpoint = register ? "/auth/register" : "/auth/login";
      const { data } = await api.post(endpoint, auth);
      localStorage.setItem("token", data.token);
      setLoggedIn(true);
    } catch (e) { setError(e.response?.data?.message || "Authentication failed"); }
  };

  const createPost = async e => {
    e.preventDefault();
    try {
      await api.post("/posts", form);
      setForm({ content: "", mediaUrl: "", mediaType: "none" });
      load();
    } catch (e) { setError(e.response?.data?.message || "Could not create post"); }
  };

  const like = async id => { await api.post(`/posts/${id}/like`); load(); };
  const follow = async id => { await api.post(`/users/${id}/follow`); load(); };

  if (!loggedIn) return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Connect<span>.</span></h1>
        <p>Share moments. Discover people. Build your community.</p>
        <form onSubmit={submitAuth}>
          {register && <input placeholder="Username" value={auth.username} onChange={e => setAuth({...auth, username:e.target.value})} />}
          <input type="email" placeholder="Email" value={auth.email} onChange={e => setAuth({...auth, email:e.target.value})} required />
          <input type="password" placeholder="Password" value={auth.password} onChange={e => setAuth({...auth, password:e.target.value})} required />
          <button>{register ? "Create account" : "Login"}</button>
        </form>
        {error && <small>{error}</small>}
        <button className="link" onClick={() => setRegister(!register)}>{register ? "Already have an account? Login" : "Create a new account"}</button>
      </section>
    </main>
  );

  return (
    <main>
      <nav><strong>Connect<span>.</span></strong><button onClick={() => { localStorage.removeItem("token"); setLoggedIn(false); }}>Logout</button></nav>
      <div className="layout">
        <aside><h3>People to follow</h3>{users.map(u => <div className="user" key={u._id}><div><b>@{u.username}</b><p>{u.bio || "Social community member"}</p></div><button onClick={() => follow(u._id)}>Follow</button></div>)}</aside>
        <section className="feed">
          <form className="composer" onSubmit={createPost}>
            <textarea placeholder="What's happening?" value={form.content} onChange={e => setForm({...form, content:e.target.value})} />
            <input placeholder="Image/video URL (optional)" value={form.mediaUrl} onChange={e => setForm({...form, mediaUrl:e.target.value})} />
            <select value={form.mediaType} onChange={e => setForm({...form, mediaType:e.target.value})}><option value="none">No media</option><option value="image">Image</option><option value="video">Video</option></select>
            <button>Publish Post</button>
          </form>
          {error && <p className="error">{error}</p>}
          {posts.map(post => <article className="post" key={post._id}>
            <header><b>@{post.author?.username}</b><time>{new Date(post.createdAt).toLocaleString()}</time></header>
            <p>{post.content}</p>
            {post.mediaUrl && post.mediaType === "image" && <img src={post.mediaUrl} alt="post media" />}
            {post.mediaUrl && post.mediaType === "video" && <video controls src={post.mediaUrl} />}
            <div className="actions"><button onClick={() => like(post._id)}>♥ {post.likes.length}</button><span>💬 {post.comments.length}</span></div>
            <div className="comments">{post.comments.map(c => <p key={c._id}><b>@{c.user?.username}</b> {c.text}</p>)}</div>
          </article>)}
        </section>
      </div>
    </main>
  );
}
