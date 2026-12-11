import React, { useEffect, useRef, useState } from "react";
import { createGraph } from "./engine";
import { tree, LINKS } from "./data";

const slug = s => s.toLowerCase().replace(/\W+/g, "_");

function Query({ path, open }) {
  const isRoot = path.length === 1;
  return (
    <div className="query" aria-hidden="true">
      <span className="kw">MATCH</span> (me:<span className="lbl">Person</span>)
      {path.slice(1).map(n => (
        <React.Fragment key={n.id}>-[:<span className="rel">{n.rel}</span>]-&gt;({slug(n.label)})</React.Fragment>
      ))}{" "}
      <span className="kw">RETURN</span> {isRoot ? "me" : slug(open.label)}{!isRoot && open.children ? ", children" : ""}
    </div>
  );
}

function Panel({ node, visited, onGo, onClose }) {
  const crumbs = [];
  for (let x = node && node.parent; x && x.parent; x = x.parent) crumbs.unshift(x.label);
  return (
    <aside className={"panel" + (node ? " open" : "")} style={{ "--c": node ? node.hex : undefined }} aria-hidden={!node}>
      {node && (
        <>
          <button className="close" onClick={onClose} aria-label="Close">×</button>
          <div className="kicker">{crumbs.join(" / ") || node.kind}</div>
          <h2>{node.label}</h2>
          {node.sub && <div className="when">{node.sub}</div>}
          <p>{node.desc}</p>
          {node.url && (
            <a className="out" href={node.url} {...(node.internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
              {node.urlLabel} {node.internal ? "→" : "↗"}
            </a>
          )}
          {node.children && (
            <>
              <h3>Connected to</h3>
              {node.children.map(c => (
                <button className="kid" key={c.id} onClick={() => onGo(c.id)}>
                  {c.label}
                  {visited.has(c.id) && <span className="seen">seen</span>}
                  <span className="arrow">{c.sub || ""} →</span>
                </button>
              ))}
            </>
          )}
        </>
      )}
    </aside>
  );
}

export default function GraphPage() {
  const svgRef = useRef(null);
  const graph = useRef(null);
  const [state, setState] = useState({ open: tree, selected: null, path: [tree], visited: new Set(["me"]), total: 1 });

  useEffect(() => {
    graph.current = createGraph(svgRef.current, tree, {
      onChange: setState,
      photo: `${process.env.PUBLIC_URL}/images/profilepic.jpg`,
    });
    const onKey = e => { if (e.key === "Escape") graph.current.back(); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); graph.current.destroy(); };
  }, []);

  const go = id => graph.current.go(id);
  const { open, selected, path, visited, total } = state;
  const atRoot = open === tree;

  return (
    <div className="graph-page">
      <svg ref={svgRef} className="graph" role="img" aria-label="Interactive knowledge graph of Bhavesh Shah" />

      <header className="masthead">
        <h1>Bhavesh <em>Shah</em></h1>
        <p>Founding engineer, AWS Context · New York</p>
      </header>
      <nav className="links">
        <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="#/blog">Blog</a>
      </nav>

      <div className="crumbs">
        {path.map((n, i) => (
          <React.Fragment key={n.id}>
            {i > 0 && <span>/</span>}
            <button onClick={() => go(n.id)}>{n.label}</button>
          </React.Fragment>
        ))}
      </div>

      <div className={"intro" + (atRoot ? "" : " hide")}>
        I build <strong>knowledge graphs</strong> that AI agents reason over. So here's me as one.{" "}
        <strong>Click any node</strong> to step inside it. <kbd>esc</kbd> steps back out.
      </div>
      <Query path={path} open={open} />
      <div className="progress">
        explored {visited.size} / {total} nodes
        <div className="bar"><i style={{ width: `${(100 * visited.size) / total}%` }} /></div>
      </div>

      <Panel node={selected} visited={visited} onGo={go} onClose={() => graph.current.deselect()} />
    </div>
  );
}
