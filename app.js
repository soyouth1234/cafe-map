(() => {
const $ = id => document.getElementById(id);
const COLORS = ["pink", "yellow", "blue", "green", "plum"];
const DARK_TEXT = { yellow: true };            // 밝은 스티커 위에는 진한 글씨
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const cafes = (Array.isArray(window.CAFES) ? window.CAFES : [])
  .filter(c => c && c.id && isFinite(c.lat) && isFinite(c.lng))
  .sort((a, b) => String(b.visited || "").localeCompare(String(a.visited || "")));

const state = { map: null, openId: null, anims: null };

/* ---------- 작은 도우미들 ---------- */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return el;
}
function svg(markup) { const t = document.createElement("template"); t.innerHTML = markup.trim(); return t.content.firstChild; }
const CUP = c => svg(`<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3c-.6 1 .6 2 0 3M12 3c-.6 1 .6 2 0 3"/></svg>`);
const BEAN = on => svg(`<svg viewBox="0 0 16 16"><ellipse cx="8" cy="8" rx="5" ry="6.5" transform="rotate(30 8 8)" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.4" opacity="${on ? 1 : .55}"/><path d="M5.5 3.5c2 2.5 2.8 6 1 9.5" fill="none" stroke="${on ? "rgba(255,255,255,.8)" : "currentColor"}" stroke-width="1.2" opacity="${on ? 1 : .4}" transform="rotate(30 8 8)"/></svg>`);
const beans = n => h("span", { class: "beans", "aria-label": `원두 5개 중 ${n}개` }, [1, 2, 3, 4, 5].map(i => BEAN(i <= n)));
const tilt = id => { let s = 0; for (const ch of String(id)) s = (s * 31 + ch.charCodeAt(0)) | 0; return (Math.abs(s) % 17) - 8; };
const colorOf = c => COLORS.includes(c.color) ? c.color : "pink";
const cupStroke = col => DARK_TEXT[col] ? "#1F2B33" : "#fff";
const won = p => { const n = Number(p); return p === "" || p == null || isNaN(n) ? "" : n.toLocaleString("ko-KR") + "원"; };
const fmtDate = d => { const [y, m, dd] = String(d || "").split("-"); return y && m && dd ? `${y}.${m}.${dd}` : (d || ""); };
const kakaoLink = (kind, c) => `https://map.kakao.com/link/${kind}/${encodeURIComponent(c.name)},${c.lat},${c.lng}`;

/* ---------- 목록 + 숫자 ---------- */
function renderList() {
  $("items").replaceChildren(...cafes.map(c => h("button", { class: "item", type: "button", onclick: () => openCafe(c.id) },
    h("span", { class: "mini", style: `--c:var(--${colorOf(c)})` }),
    h("span", { style: "min-width:0" },
      h("div", { class: "nm" }, c.name, c.example ? h("span", { class: "muted", style: "font-weight:400;font-size:12px" }, " · 예시") : null),
      h("div", { class: "sub" }, c.area || "")),
    h("span", { class: "dt" }, fmtDate(c.visited)))));
  $("st-count").textContent = cafes.length;
  $("st-area").textContent = new Set(cafes.map(c => c.area).filter(Boolean)).size;
  $("st-photo").textContent = cafes.reduce((s, c) => s + (Array.isArray(c.photos) ? c.photos.length : 0), 0);
}

/* ---------- 카카오맵 ---------- */
function showMapMsg(title, body) {
  $("mapMsg").replaceChildren(h("div", {}, h("strong", {}, title), body));
  $("mapMsg").hidden = false;
}
function fitAll() {
  const map = state.map; if (!map || !cafes.length) return;
  if (cafes.length === 1) { map.setCenter(new kakao.maps.LatLng(cafes[0].lat, cafes[0].lng)); map.setLevel(5); return; }
  const b = new kakao.maps.LatLngBounds();
  cafes.forEach(c => b.extend(new kakao.maps.LatLng(c.lat, c.lng)));
  map.setBounds(b, 60, 60, 60, 60);
}
function initMap() {
  const map = new kakao.maps.Map($("map"), { center: new kakao.maps.LatLng(37.5563, 126.9723), level: 7 });
  state.map = map;
  map.addControl(new kakao.maps.ZoomControl(), kakao.maps.ControlPosition.RIGHT);
  for (const c of cafes) {
    const col = colorOf(c);
    const el = h("button", {
      class: "sticker" + (c.example ? " ex" : ""), type: "button", "data-id": c.id,
      style: `--c:var(--${col});--r:${tilt(c.id)}deg`, "aria-label": `${c.name} 열기`,
      onclick: e => { e.stopPropagation(); openCafe(c.id); }
    }, h("span", { class: "disc" }, CUP(cupStroke(col))), h("span", { class: "tag" }, c.name));
    new kakao.maps.CustomOverlay({ map, position: new kakao.maps.LatLng(c.lat, c.lng), content: el, yAnchor: 0.35, clickable: true });
  }
  fitAll();
  if (!cafes.length) showMapMsg("아직 붙인 스티커가 없어요", "data/cafes.js 에 첫 카페를 추가해 보세요.");
}
$("fitBtn").onclick = fitAll;

/* ---------- 카페 페이지 채우기 ---------- */
function fillDetail(c) {
  const col = colorOf(c);
  const hero = $("dHero");
  hero.style.setProperty("--c", `var(--${col})`);
  hero.classList.toggle("light", !!DARK_TEXT[col]);
  $("dBig").replaceChildren(CUP(cupStroke(col)));
  $("d-name").textContent = c.name;
  $("dMeta").replaceChildren(
    c.area ? h("span", {}, c.area) : null,
    c.visited ? h("span", { class: "mono" }, fmtDate(c.visited) + " 방문") : null,
    c.rating ? beans(Math.max(0, Math.min(5, Number(c.rating) || 0))) : null,
    c.example ? h("span", { class: "mono" }, "예시 기록") : null);
  $("dLinks").replaceChildren(
    h("a", { class: "btn ghost", href: kakaoLink("map", c), target: "_blank", rel: "noopener" }, "카카오맵에서 보기"),
    h("a", { class: "btn ghost", href: kakaoLink("to", c), target: "_blank", rel: "noopener" }, "길찾기"));

  const photos = Array.isArray(c.photos) ? c.photos.filter(p => typeof p === "string") : [];
  $("dPhotos").replaceChildren(photos.length
    ? h("div", { class: "photos" }, photos.map((src, i) => h("button", {
        class: "polaroid", type: "button", style: `--r:${tilt(src + i) / 2.5}deg`, "aria-label": "사진 크게 보기",
        onclick: () => { $("lbImg").src = src; $("lbImg").alt = `${c.name} 사진 ${i + 1}`; $("lightbox").hidden = false; }
      }, h("img", { src, alt: `${c.name} 사진 ${i + 1}`, loading: "lazy" }))))
    : h("div", { class: "ph-empty" }, CUP("var(--line)"), "아직 사진이 없어요."));

  $("dReview").replaceChildren(c.review ? c.review : h("span", { class: "muted" }, "아직 후기를 쓰지 않았어요."));
  const menus = Array.isArray(c.menus) ? c.menus.filter(m => m && m.name) : [];
  $("dMenu").replaceChildren(...(menus.length
    ? menus.map(m => h("div", { class: "menu-row" },
        h("div", { class: "l" }, h("span", { class: "n" }, m.name), h("span", { class: "lead" }), h("span", { class: "p" }, won(m.price))),
        m.note ? h("div", { class: "c" }, m.note) : null))
    : [h("span", { class: "muted" }, "기록한 메뉴가 없어요.")]));
}

/* ---------- 빨려 들어가기 / 빠져나오기 ---------- */
function stickerPoint(id) {
  const disc = document.querySelector(`.sticker[data-id="${CSS.escape(id)}"] .disc`);
  if (disc) {
    const r = disc.getBoundingClientRect();
    const f = $("mapFrame").getBoundingClientRect();
    const inside = r.width && r.left > f.left && r.right < f.right && r.top > f.top && r.bottom < f.bottom;
    if (inside) return { x: r.left + r.width / 2, y: r.top + r.height / 2, disc };
  }
  const f = $("mapFrame").getBoundingClientRect();
  return { x: f.left + f.width / 2, y: f.top + f.height / 2, disc: null };
}

function openCafe(id, { instant = false } = {}) {
  const c = cafes.find(x => x.id === id);
  if (!c || state.anims || state.openId) return;
  // 스티커가 지도 밖에 있으면 먼저 지도를 그쪽으로 옮겨요
  if (state.map && !instant) {
    const pt = stickerPoint(id);
    if (!pt.disc) { state.map.setCenter(new kakao.maps.LatLng(c.lat, c.lng)); }
  }
  state.openId = id;
  fillDetail(c);
  if (location.hash !== "#" + id) history.replaceState(null, "", "#" + id);

  const det = $("detail"), inner = $("detailInner"), mapEl = $("map"), vx = $("vortex");
  det.scrollTop = 0; det.hidden = false;
  document.body.style.overflow = "hidden";
  document.body.classList.add("diving");

  if (instant || reduce.matches) {
    state.anims = [det.animate([{ opacity: 0 }, { opacity: 1 }], { duration: instant ? 1 : 200, fill: "both" })];
    state.anims[0].finished.then(() => $("backBtn").focus()).catch(() => {});
    return;
  }
  requestAnimationFrame(() => {
    const { x, y, disc } = stickerPoint(id);
    const mr = mapEl.getBoundingClientRect();
    mapEl.style.transformOrigin = `${x - mr.left}px ${y - mr.top}px`;
    vx.style.left = x + "px"; vx.style.top = y + "px";
    vx.style.setProperty("--c", `var(--${colorOf(c)})`);
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
    const anims = [
      mapEl.animate([
        { transform: "scale(1) rotate(0deg)", filter: "blur(0px)", opacity: 1 },
        { transform: "scale(1.12) rotate(3deg)", filter: "blur(0px)", opacity: 1, offset: .18 },
        { transform: "scale(11) rotate(-40deg)", filter: "blur(7px)", opacity: .2 }
      ], { duration: 1000, easing: "cubic-bezier(.6,0,.85,.4)", fill: "both" }),
      vx.animate([
        { transform: "scale(.2) rotate(0deg)", opacity: 0 },
        { opacity: .9, offset: .35 },
        { transform: "scale(9) rotate(-540deg)", opacity: 0 }
      ], { duration: 1100, easing: "cubic-bezier(.5,0,.6,1)", fill: "both" }),
      det.animate([
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${far}px at ${x}px ${y}px)` }
      ], { duration: 750, delay: 520, easing: "cubic-bezier(.2,.75,.25,1)", fill: "both" }),
      inner.animate([
        { transform: "scale(.35) rotate(30deg)", opacity: 0 },
        { transform: "scale(1) rotate(0deg)", opacity: 1 }
      ], { duration: 800, delay: 560, easing: "cubic-bezier(.2,.9,.3,1.15)", fill: "both" })
    ];
    if (disc) anims.push(disc.animate([{ transform: "rotate(0) scale(1)" }, { transform: "rotate(-200deg) scale(.6)" }], { duration: 600, easing: "cubic-bezier(.6,0,.8,.4)", fill: "both" }));
    state.anims = anims;
    Promise.all(anims.map(a => a.finished)).then(() => $("backBtn").focus()).catch(() => {});
  });
}

function closeCafe() {
  if (!state.openId) return;
  const anims = state.anims;
  const done = () => {
    (anims || []).forEach(a => a.cancel());
    state.anims = null; state.openId = null;
    $("detail").hidden = true;
    document.body.style.overflow = "";
    document.body.classList.remove("diving");
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  };
  if (!anims) { done(); return; }
  anims.forEach(a => { a.playbackRate = 1.25; a.reverse(); });
  Promise.all(anims.map(a => a.finished)).then(done, done);
}

$("backBtn").onclick = closeCafe;
$("lightbox").onclick = () => { $("lightbox").hidden = true; };
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (!$("lightbox").hidden) { $("lightbox").hidden = true; return; }
  closeCafe();
});
window.addEventListener("hashchange", () => {
  const id = decodeURIComponent(location.hash.slice(1));
  if (id && id !== state.openId && cafes.some(c => c.id === id)) openCafe(id, { instant: true });
  else if (!id && state.openId) closeCafe();
});

/* ---------- 시작 ---------- */
renderList();
if (window.kakao && kakao.maps && kakao.maps.load) {
  kakao.maps.load(() => {
    try { initMap(); }
    catch (err) { showMapMsg("지도를 그리지 못했어요", "잠시 후 새로고침해 주세요."); }
    const first = decodeURIComponent(location.hash.slice(1));
    if (first && cafes.some(c => c.id === first)) openCafe(first, { instant: true });
  });
} else {
  showMapMsg("카카오맵을 불러오지 못했어요",
    "카카오 개발자 사이트에서 이 사이트 주소가 JavaScript SDK 도메인에 등록됐는지, 카카오맵 사용 설정이 켜져 있는지 확인해 주세요. 목록에서 카페를 눌러도 기록을 볼 수 있어요.");
  const first = decodeURIComponent(location.hash.slice(1));
  if (first && cafes.some(c => c.id === first)) openCafe(first, { instant: true });
}
})();
