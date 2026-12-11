import React from "react";
import posts from "./posts";

const fmt = d => new Date(d + "T00:00:00").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

function Shell({ children }) {
  return (
    <div className="blog">
      <nav className="blog-nav">
        <a href="#/" className="home">← Bhavesh <em>Shah</em></a>
        <a href="#/blog">Writing</a>
      </nav>
      <main>{children}</main>
    </div>
  );
}

export function BlogIndex() {
  return (
    <Shell>
      <h1>Writing</h1>
      <p className="lede">Notes on knowledge graphs, retrieval, and building for agents.</p>
      {posts.length === 0 ? (
        <p className="empty">The first posts are on their way.</p>
      ) : (
        <ul className="post-list">
          {posts.map(p => (
            <li key={p.slug}>
              <a href={`#/blog/${p.slug}`}>
                <span className="date">{fmt(p.date)}</span>
                <span className="title">{p.title}</span>
                {p.summary && <span className="summary">{p.summary}</span>}
              </a>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}

export function BlogPost({ slug }) {
  const post = posts.find(p => p.slug === slug);
  if (!post) return <Shell><h1>Not found</h1><p className="lede"><a href="#/blog">Back to all posts</a></p></Shell>;
  return (
    <Shell>
      <article>
        <div className="date">{fmt(post.date)}</div>
        <h1>{post.title}</h1>
        {post.body.map((para, i) => (para.startsWith("## ") ? <h2 key={i}>{para.slice(3)}</h2> : <p key={i}>{para}</p>))}
      </article>
    </Shell>
  );
}
