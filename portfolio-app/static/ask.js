const one = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const small = matchMedia("(max-width:740px)");
function menuState(open) {
  one("#menu").hidden = !small.matches;
  one("#nav").hidden = small.matches && !open;
  one("#menu").setAttribute("aria-expanded", String(open));
}
menuState(false);
small.onchange = () => menuState(false);
one("#menu").onclick = () => menuState(one("#nav").hidden);
one("nav").onclick = () => menuState(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && small.matches && !one("nav").hidden) {
    menuState(false);
    one("#menu").focus();
  }
});
for (const id of ["#print", "#filters", "#ask"]) one(id).hidden = false;
one("#print").onclick = () => window.print();
function filter(topic) {
  for (const b of all("#filters button"))
    b.setAttribute("aria-pressed", String(b.textContent === topic));
  for (const a of all("article"))
    a.hidden = topic !== "All" && a.dataset.topic !== topic;
}
for (const b of all("#filters button")) b.onclick = () => filter(b.textContent);
document.addEventListener("click", (e) => {
  if (e.target.closest("a[href^='#']")) filter("All");
});
window.addEventListener("hashchange", () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.hidden) {
    filter("All");
    target.scrollIntoView();
  }
});
const words = (text) => text.toLowerCase().match(/[a-z0-9]+/g) || [];
const index = all("[data-search]").map((node) => ({
  node,
  tokens: new Set(
    words(
      node.dataset.search +
        " " +
        (node.dataset.topic || "") +
        " " +
        node.textContent,
    ),
  ),
}));
function ask(query) {
  const stop = words(
    "the what where how when can you does has have are did with from for and his about your tell work done which who experience saifur rahman what is he know does can relevant do me in to as of a on at",
  );
  const terms = words(query).filter((w) => !stop.includes(w));
  const matches = index.map(({ node, tokens }) => ({
    node,
    score: terms.filter((w) => tokens.has(w)).length,
  }));
  const best = matches.sort((a, b) => b.score - a.score)[0];
  const out = one("#answer");
  out.replaceChildren();
  if (!best.score) {
    out.textContent =
      "I couldn’t find that in the portfolio. Try a topic above.";
    return;
  }
  const link = document.createElement("a");
  link.href = "#" + best.node.id;
  link.textContent = "See source →";
  const p = document.createElement("p");
  p.textContent = (best.node.querySelector("p") || best.node).textContent + " ";
  p.append(link);
  out.append(p);
}
one("form").onsubmit = (e) => {
  e.preventDefault();
  ask(one("input").value);
};
for (const b of all("#tips button"))
  b.onclick = () => ask((one("input").value = b.textContent));
