import React, { useEffect, useState } from "react";
import GraphPage from "./graph/GraphPage";
import { BlogIndex, BlogPost } from "./blog/Blog";

// Hash routing (#/blog, #/blog/<slug>) so GitHub Pages serves every route from index.html with no server config.
const useHash = () => {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => { setHash(window.location.hash); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash.replace(/^#\/?/, "");
};

export default function App() {
  const route = useHash().split("/");
  if (route[0] === "blog") return route[1] ? <BlogPost slug={route[1]} /> : <BlogIndex />;
  return <GraphPage />;
}
