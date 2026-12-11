import * as d3 from "d3";

// Imperative d3 renderer for the explorable graph. React owns the chrome (panel, breadcrumbs, query bar);
// this owns the SVG. Only the open path is expanded, so the screen never shows more than ~15 nodes.
export function createGraph(svgEl, tree, { onChange, photo }) {
  // ── index the tree
  const byId = new Map();
  (function walk(n, p, depth) {
    n.parent = p; n.depth = depth; n.hex = n.hex || (p && p.hex) || "#c8781a";
    n.x = n.y = n._x = n._y = n.vx = n.vy = null; // fresh layout on every mount
    byId.set(n.id, n);
    (n.children || []).forEach(c => walk(c, n, depth + 1));
  })(tree, null, 0);
  const pathTo = n => { const p = []; for (let x = n; x; x = x.parent) p.unshift(x); return p; };
  const visited = new Set([tree.id]);
  let open = tree, selected = null;
  const visible = () => {
    const s = new Set([tree, ...tree.children]);
    pathTo(open).forEach(n => (n.children || []).forEach(c => s.add(c)));
    return [...s];
  };

  // ── geometry
  const PAPER = "#f4f1ea";
  const tint = (hex, t) => d3.interpolateRgb("#fbf9f4", hex)(t);
  const pillW = n => Math.max(64, n.label.length * 7.4 + 30, n.sub ? n.sub.length * 6.4 + 30 : 0);
  const size = n => (n.depth === 0 ? 46 : n.depth === 1 ? 30 : pillW(n) / 2);
  const isMobile = () => window.innerWidth < 760;
  let W = window.innerWidth, H = window.innerHeight;
  const center = () => [W * (isMobile() ? 0.5 : 0.44), H * 0.53];
  let [cx, cy] = center();

  const svg = d3.select(svgEl).attr("viewBox", [0, 0, W, H]);
  svg.selectAll("*").remove();
  svg.append("defs").append("clipPath").attr("id", "face").append("circle").attr("r", 44);
  const cam = svg.append("g");
  const zoom = d3.zoom().scaleExtent([0.5, 2.4]).on("zoom", e => cam.attr("transform", e.transform));
  svg.call(zoom).on("dblclick.zoom", null);
  const gE = cam.append("g"), gL = cam.append("g"), gN = cam.append("g");
  tree.fx = cx; tree.fy = cy; tree.x = cx; tree.y = cy;

  const sim = d3.forceSimulation()
    .force("link", d3.forceLink().id(d => d.id).distance(l => [0, 170, 150, 125][l.target.depth]).strength(0.85))
    .force("charge", d3.forceManyBody().strength(n => -[0, 1100, 500, 340][n.depth]))
    .force("collide", d3.forceCollide(n => size(n) + 18).strength(0.9))
    .force("x", d3.forceX(cx).strength(0.015)).force("y", d3.forceY(cy).strength(0.02))
    .stop();

  const curve = d => {
    const sx = d.source._x, sy = d.source._y, tx = d.target._x, ty = d.target._y;
    const mx = (sx + tx) / 2, my = (sy + ty) / 2, dx = tx - sx, dy = ty - sy;
    return `M${sx},${sy} Q${mx - dy * 0.12},${my + dx * 0.12} ${tx},${ty}`;
  };
  const tid = d => (d.target.id !== undefined ? d.target.id : d.target);
  let timer = null;

  function render(initial) {
    const ns = visible();
    const onPath = new Set(pathTo(open).map(n => n.id));
    const focus = new Set([...onPath, ...(open.children || []).map(c => c.id)]);
    ns.forEach(n => {
      if (n.x == null) {
        const p = n.parent || tree, a = Math.random() * 6.28;
        n.x = (p.x != null ? p.x : cx) + 24 * Math.cos(a);
        n.y = (p.y != null ? p.y : cy) + 24 * Math.sin(a);
      }
    });
    const ls = ns.filter(n => n.parent).map(n => ({ id: n.id, source: n.parent.id, target: n.id, rel: n.rel }));

    const edge = gE.selectAll("path").data(ls, d => d.id)
      .join(en => en.append("path").attr("class", "edge").attr("opacity", 0))
      .classed("live", d => onPath.has(tid(d)) && open !== tree);
    edge.transition().duration(400).attr("opacity", d => (open === tree || focus.has(tid(d)) ? 1 : 0.3));
    const elbl = gL.selectAll("text").data(ls.filter(l => l.source === open.id), d => d.id)
      .join("text").attr("class", "elbl").text(d => d.rel);

    const node = gN.selectAll("g.node").data(ns, d => d.id).join(
      enter => {
        const g = enter.append("g").attr("class", "node").attr("opacity", 0)
          .attr("tabindex", 0).attr("role", "button").attr("aria-label", d => d.label)
          .on("click", (e, d) => { e.stopPropagation(); go(d); })
          .on("keydown", (e, d) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(d); } });
        g.each(function (d) {
          const s = d3.select(this);
          if (d.depth === 0) {
            s.append("circle").attr("class", "orbit").attr("r", 58).attr("stroke", d.hex);
            s.append("circle").attr("r", 46).attr("fill", PAPER).attr("stroke", d.hex).attr("stroke-width", 2);
            s.append("image").attr("href", photo).attr("x", -44).attr("y", -44).attr("width", 88).attr("height", 88)
              .attr("clip-path", "url(#face)").attr("preserveAspectRatio", "xMidYMid slice");
            s.append("text").attr("class", "hl").attr("text-anchor", "middle").attr("dy", 82).text(d.label);
          } else if (d.depth === 1) {
            s.append("circle").attr("class", "orbit").attr("r", 38).attr("stroke", d.hex).attr("opacity", d.children ? 0.7 : 0);
            s.append("circle").attr("class", "hub").attr("r", 30).attr("fill", tint(d.hex, 0.14)).attr("stroke", d.hex).attr("stroke-width", 1.5);
            s.append("text").attr("class", "badge").attr("text-anchor", "middle").attr("dy", 4).attr("fill", d.hex)
              .text(d.children ? d.children.length : "✎");
            s.append("text").attr("class", "hl").attr("text-anchor", "middle").attr("dy", 60).text(d.label);
          } else {
            const w = pillW(d), h = d.sub ? 40 : 30;
            s.append("rect").attr("class", "pill").attr("x", -w / 2).attr("y", -h / 2).attr("width", w).attr("height", h)
              .attr("rx", d.children ? 4 : h / 2).attr("fill", tint(d.hex, d.children ? 0.16 : 0.04)).attr("stroke", d.hex);
            s.append("text").attr("class", "t").attr("text-anchor", "middle").attr("dy", d.sub ? -2 : 4).text(d.label);
            if (d.sub) s.append("text").attr("class", "s").attr("text-anchor", "middle").attr("dy", 12).text(d.sub);
            if (d.children) s.append("text").attr("class", "s").attr("x", w / 2 + 7).attr("dy", 4).attr("fill", d.hex).text("+" + d.children.length);
          }
          s.append("circle").attr("class", "dot").attr("r", 3).attr("fill", d.hex)
            .attr("cx", d.depth >= 2 ? -pillW(d) / 2 + 12 : 0).attr("cy", d.depth >= 2 ? 0 : -40).attr("opacity", 0);
        });
        return g;
      },
      update => update,
      exit => exit.transition().duration(250).attr("opacity", 0).remove()
    );

    node.transition().delay((d, i) => (initial ? 250 + i * 140 : 0)).duration(450)
      .attr("opacity", d => (open === tree || focus.has(d.id) ? 1 : 0.28));
    node.select(".dot").attr("opacity", d => (visited.has(d.id) && d.depth ? 1 : 0));

    // Settle the layout synchronously, then tween from the drawn positions to the settled ones.
    // Same click → same calm motion, no jitter.
    const from = new Map(ns.map(n => [n.id, [n._x != null ? n._x : n.x, n._y != null ? n._y : n.y]]));
    sim.nodes(ns); sim.force("link").links(ls); sim.alpha(1);
    for (let i = 0; i < 320; i++) sim.tick();
    const draw = () => {
      edge.attr("d", curve);
      elbl.attr("x", d => (d.source._x + d.target._x) / 2 - (d.target._y - d.source._y) * 0.06)
        .attr("y", d => (d.source._y + d.target._y) / 2 + (d.target._x - d.source._x) * 0.06 - 4);
      node.attr("transform", d => `translate(${d._x},${d._y})`);
    };
    if (timer) timer.stop();
    timer = d3.timer(el => {
      const t = d3.easeCubicInOut(Math.min(1, el / 750));
      ns.forEach(n => { const [x0, y0] = from.get(n.id); n._x = x0 + (n.x - x0) * t; n._y = y0 + (n.y - y0) * t; });
      draw();
      if (t >= 1) timer.stop();
    });
    camera();
    emit();
  }

  function camera() {
    if (open === tree) { svg.transition().duration(800).call(zoom.transform, d3.zoomIdentity); return; }
    const pts = [open, ...(open.children || [])];
    const free = isMobile() ? W : W - 420, freeH = isMobile() ? H * 0.5 : H;
    const x0 = d3.min(pts, d => d.x - size(d)) - 60, x1 = d3.max(pts, d => d.x + size(d)) + 60;
    const y0 = d3.min(pts, d => d.y) - 90, y1 = d3.max(pts, d => d.y) + 90;
    const k = Math.min(1.45, 0.85 * Math.min(free / (x1 - x0), freeH / (y1 - y0)));
    svg.transition().duration(800).ease(d3.easeCubicInOut)
      .call(zoom.transform, d3.zoomIdentity.translate(free / 2 - (k * (x0 + x1)) / 2, freeH / 2 - (k * (y0 + y1)) / 2).scale(k));
  }

  function emit() {
    onChange({ open, selected, path: pathTo(open), visited: new Set(visited), total: byId.size });
  }

  function go(d) {
    if (typeof d === "string") d = byId.get(d);
    if (!d) return;
    visited.add(d.id);
    open = d.children ? (open === d && d !== tree ? d.parent : d) : d.parent;
    selected = d === tree ? null : d;
    const keep = new Set(visible());
    byId.forEach(n => { if (!keep.has(n)) n.x = n.y = n._x = n._y = n.vx = n.vy = null; });
    render(false);
  }
  function back() { if (open !== tree) go(open.parent); else { selected = null; emit(); } }
  function deselect() { selected = null; emit(); }

  svg.on("click", deselect);
  const onResize = () => {
    W = window.innerWidth; H = window.innerHeight; [cx, cy] = center();
    svg.attr("viewBox", [0, 0, W, H]);
    tree.fx = cx; tree.fy = cy;
    sim.force("x", d3.forceX(cx).strength(0.015)).force("y", d3.forceY(cy).strength(0.02));
    render(false);
  };
  window.addEventListener("resize", onResize);

  render(true);
  return {
    go, back, deselect, pathTo, byId,
    destroy() { window.removeEventListener("resize", onResize); if (timer) timer.stop(); sim.stop(); svg.selectAll("*").remove(); },
  };
}
