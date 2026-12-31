(() => {
  "use strict";
  const header = document.querySelector("body > header");
  const nav = document.querySelector("[data-page-nav]");
  if (!header) return;
  if (!nav) {
    const sizeHeader = () => document.documentElement.style.setProperty("--anchor-offset", Math.ceil(header.getBoundingClientRect().height + 12) + "px");
    sizeHeader(); addEventListener("resize", sizeHeader, {passive:true});
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(sizeHeader).observe(header);
    return;
  }
  const root = document.documentElement;
  function decodeHash(hash) { try { return decodeURIComponent(hash.slice(1)); } catch { return ""; } }
  const links = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({
    link, target: document.getElementById(decodeHash(link.hash))
  })).filter(item => item.target);
  let offset = 136;
  let active = null;
  let pending = false;
  function measure() {
    const headerHeight = Math.ceil(header.getBoundingClientRect().height);
    const navHeight = Math.ceil(nav.getBoundingClientRect().height);
    offset = headerHeight + navHeight + 12;
    root.style.setProperty("--site-header-height", headerHeight + "px");
    root.style.setProperty("--page-nav-height", navHeight + "px");
    root.style.setProperty("--anchor-offset", offset + "px");
  }
  function sync() {
    pending = false;
    let next = null;
    for (const item of links) {
      if (item.target.getBoundingClientRect().top <= offset + 48) next = item;
    }
    const selectedHash = decodeHash(location.hash);
    if (selectedHash && scrollY + innerHeight >= root.scrollHeight - 4) {
      const selected = links.find(item => item.target.id === selectedHash);
      if (selected) {
        const top = selected.target.getBoundingClientRect().top;
        if (top >= offset - 24 && top < innerHeight - 40) next = selected;
      }
    }
    if (next === active) return;
    if (active) active.link.removeAttribute("aria-current");
    if (next) {
      next.link.setAttribute("aria-current", "location");
      const linkRect = next.link.getBoundingClientRect(), navRect = nav.getBoundingClientRect();
      if (linkRect.left < navRect.left || linkRect.right > navRect.right) {
        const delta = linkRect.left < navRect.left ? linkRect.left - navRect.left - 5 : linkRect.right - navRect.right + 5;
        nav.scrollBy({left:delta,behavior:"auto"});
      }
    }
    active = next;
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(sync); } }
  function resized() { measure(); schedule(); }
  measure();
  schedule();
  addEventListener("scroll", schedule, {passive:true});
  addEventListener("resize", resized, {passive:true});
  addEventListener("hashchange", schedule, {passive:true});
  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(resized);
    observer.observe(header);
    observer.observe(nav);
  }
  addEventListener("load", () => {
    measure();
    const hash = location.hash;
    if (hash) {
      const target = document.getElementById(decodeHash(hash));
      if (target && target !== nav && target.getBoundingClientRect().top < offset - 2) target.scrollIntoView({block:"start",behavior:"auto"});
    }
    schedule();
  }, {once:true});
})();