/* The ribbon. It keeps the state and sends it to the chat room preview (room.html in the iframe)
   on every change. */

// ---- the conversation: drawn as a chat thread, edited in place (aky's pick, 2026-12-12) ---------
//
// Each message is a bubble you type straight into: partner's on the left, yours on the right. Tap
// one to get its tools (who sends it, reaction, move, remove). The bar at the bottom adds the next
// one, or a song from a Spotify link.

/** { mine, text, reaction ("" or an emoji), count, replyTo } -- one per bubble. replyTo is the
 *  earlier message it answers (the object itself, so moving rows keeps it), or null. A song also has
 *  song: { link, title, artist, art, state, id }, filled from the pasted Spotify link; a photo has
 *  image: { link, ok, w, h, state }, from a pasted picture link. */
let messages = [];
let selected = -1;
let picking = false;
let replying = false;
// Motion: each message gets a key so a row can be followed across redraws (FLIP for moves), and
// what just appeared fades in from a blur. Only what changed animates, not every redraw.
let nextKey = 1;
const keyOf = (m) => (m.key ||= nextKey++);
let shown = { selected: -1, picking: false, replying: false };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let composeMine = false;

function bubbleHtml(m, i) {
  if (m.song) {
    const s = m.song;
    return `<button type="button" class="gen-songbub" data-i="${i}" aria-label="Song: ${esc(s.title || "no song yet")}">
      ${s.art ? `<img src="${esc(s.art)}" alt="">` : `<span class="gen-cover" aria-hidden="true">${lucide("music", 18, 2.2)}</span>`}
      <span><b>${esc(s.title || "Paste a Spotify link")}</b><small>${esc(s.artist || "Artist")}</small></span></button>`;
  }
  if (m.image) {
    const im = m.image;
    return `<button type="button" class="gen-imgbub" data-i="${i}" aria-label="Photo">
      ${im.ok ? `<img src="${esc(im.link)}" alt="">` : `<span class="gen-imgph">${lucide("image", 22, 2)}<small>Paste a picture link</small></span>`}</button>`;
  }
  return `<span class="gen-bub" contenteditable="plaintext-only" spellcheck="false" role="textbox" aria-label="${m.mine ? "Your message" : "Partner's message"}" data-i="${i}" data-placeholder="${m.mine ? "Your message" : "Partner's message"}">${esc(m.text)}</span>`;
}

/** A message in a few words: its text, or what it is. Used for reply quotes. */
const labelOf = (m) => m.song ? `Song: ${m.song.title || "untitled"}` : m.image ? "Photo" : m.text.trim() || "(empty message)";

function renderList() {
  messages.forEach((m) => { if (m.replyTo && !messages.includes(m.replyTo)) m.replyTo = null });
  const list = $("msgList");
  // Where each row was, so moved rows can glide to their new place.
  const before = new Map([...list.querySelectorAll(".gen-row")].map((li) => [li.dataset.key, li.getBoundingClientRect().top]));
  const fresh = { sel: selected !== shown.selected, pick: picking && !shown.picking, reply: replying && !shown.replying };
  shown = { selected, picking, replying };
  if (!messages.length) { list.innerHTML = `<li class="gen-empty gen-in">No messages yet. Type one below.</li>`; return }
  list.innerHTML = messages.map((m, i) => {
    const sel = i === selected;
    const s = m.song;
    const isNew = m.fresh; m.fresh = false;
    const tin = sel && fresh.sel ? " gen-in" : "";
    return `<li class="gen-row ${m.mine ? "is-me" : "is-them"}${sel ? " is-sel" : ""}${isNew ? " gen-in" : ""}" data-key="${keyOf(m)}">
      ${m.replyTo ? `<span class="gen-quote">${lucide("reply", 13, 2.2)}<span>${esc(labelOf(m.replyTo))}</span></span>` : ""}
      ${bubbleHtml(m, i)}
      ${m.reaction ? `<button type="button" class="gen-chip" data-act="react" data-i="${i}" title="Change the reaction">${m.reaction}<small>×${m.count}</small></button>` : ""}
      ${sel ? `<div class="gen-tools${tin}" role="toolbar" aria-label="Message tools">
        <button type="button" class="gen-tool-who" data-act="who" data-i="${i}" title="Switch who sends it">${m.mine ? "You" : "Partner"}</button>
        <button type="button" data-act="react" data-i="${i}" aria-label="Reaction" title="Reaction"${picking ? ' aria-pressed="true"' : ""}>${lucide("smilePlus", 17, 2.1)}</button>
        <button type="button" data-act="reply" data-i="${i}" aria-label="Reply to a message" title="Reply to a message"${replying || m.replyTo ? ' aria-pressed="true"' : ""}${i ? "" : " disabled"}>${lucide("reply", 17, 2.1)}</button>
        <button type="button" data-act="up" data-i="${i}" aria-label="Move up" title="Move up"${i ? "" : " disabled"}>${lucide("arrowUp", 17, 2.1)}</button>
        <button type="button" data-act="down" data-i="${i}" aria-label="Move down" title="Move down"${i < messages.length - 1 ? "" : " disabled"}>${lucide("arrowDown", 17, 2.1)}</button>
        <button type="button" class="danger" data-act="del" data-i="${i}" aria-label="Remove" title="Remove">${lucide("x", 17, 2.2)}</button>
      </div>` : ""}
      ${sel && picking ? `<div class="gen-picker${fresh.pick || tin ? " gen-in" : ""}" role="group" aria-label="Reaction">
        <button type="button" class="gen-none${m.reaction ? "" : " on"}" data-react="" data-i="${i}">None</button>
        ${REACTIONS.map((r) => `<button type="button" data-react="${r}" data-i="${i}"${m.reaction === r ? ' class="on"' : ""}>${r}</button>`).join("")}
        <span class="gen-counts">${[1, 2, 3].map((n) => `<button type="button" data-count="${n}" data-i="${i}"${m.count === n ? ' class="on"' : ""}${m.reaction ? "" : " disabled"} title="How many reacted">×${n}</button>`).join("")}</span>
      </div>` : ""}
      ${sel && replying ? `<label class="gen-replypick${fresh.reply || tin ? " gen-in" : ""}">Reply to
        <select data-replyto data-i="${i}"><option value="">Not a reply</option>${messages.slice(0, i).map((t, j) => `<option value="${j}"${m.replyTo === t ? " selected" : ""}>${j + 1}. ${t.mine ? "You" : "Partner"}: ${esc(labelOf(t).slice(0, 40))}</option>`).join("")}</select></label>` : ""}
      ${sel && m.image ? `<div class="gen-songfields${tin}">
        <input class="gen-img-link" data-i="${i}" value="${esc(m.image.link)}" placeholder="Paste a picture link (https://…)" inputmode="url" aria-label="Picture link">
        ${m.image.state ? `<small class="gen-song-note">${esc(m.image.state)}</small>` : ""}
      </div>` : ""}
      ${sel && s ? `<div class="gen-songfields${tin}">
        <input class="gen-song-link" data-i="${i}" value="${esc(s.link)}" placeholder="Paste a Spotify song link" inputmode="url" aria-label="Spotify song link">
        <input class="gen-song-title" data-i="${i}" value="${esc(s.title)}" placeholder="Song title" aria-label="Song title">
        <input class="gen-song-artist" data-i="${i}" value="${esc(s.artist)}" placeholder="Artist" aria-label="Artist">
        ${s.state ? `<small class="gen-song-note">${esc(s.state)}</small>` : ""}
      </div>` : ""}
    </li>`;
  }).join("");
  if (calm() || !before.size) return;
  list.querySelectorAll(".gen-row").forEach((li) => {
    const was = before.get(li.dataset.key);
    if (was === undefined) return;
    const dy = was - li.getBoundingClientRect().top;
    if (Math.abs(dy) > 1) li.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" });
  });
}

/** Picks a bubble and redraws, then puts the cursor back where the person was typing. */
function select(i, focusText = true) {
  if (i === selected) return;
  selected = i;
  picking = false;
  replying = false;
  renderList();
  if (!focusText) return;
  editBubble(i);
}
/** Puts the cursor at the end of bubble i's text, or in its link field for a song or photo. */
function editBubble(i) {
  const el = $("msgList").querySelector(`.gen-bub[data-i="${i}"]`);
  if (!el) { $("msgList").querySelector(".gen-song-link, .gen-img-link")?.focus(); return }
  el.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
}

$("msgList").addEventListener("focusin", (event) => {
  const el = event.target.closest(".gen-bub");
  if (el) select(Number(el.dataset.i));
});
$("msgList").addEventListener("input", (event) => {
  const el = event.target;
  const m = messages[Number(el.dataset.i)];
  if (!m) return;
  if (el.classList.contains("gen-bub")) m.text = el.innerText.replace(/\n$/, "");
  if (el.classList.contains("gen-song-title")) { m.song.title = el.value; refreshSongBubble(m) }
  if (el.classList.contains("gen-song-artist")) { m.song.artist = el.value; refreshSongBubble(m); if (m.song.state.startsWith("Type the artist") && el.value.trim()) { m.song.state = ""; renderNote(m) } }
  if (el.classList.contains("gen-song-link")) { m.song.link = el.value; lookUpSong(m) }
  if (el.classList.contains("gen-img-link")) { m.image.link = el.value.trim(); lookUpImage(m) }
  if ("replyto" in el.dataset) { m.replyTo = el.value === "" ? null : messages[Number(el.value)]; renderList() }
  render();
});
$("msgList").addEventListener("keydown", (event) => {
  // Enter finishes the bubble (Shift+Enter for a new line); Escape puts the tools away.
  if (event.key === "Enter" && !event.shiftKey && event.target.classList.contains("gen-bub")) { event.preventDefault(); $("compose").focus() }
  if (event.key === "Escape") { selected = -1; picking = false; replying = false; renderList() }
});
$("msgList").addEventListener("click", (event) => {
  const bub = event.target.closest(".gen-bub");
  if (bub) { select(Number(bub.dataset.i)); return }
  const song = event.target.closest(".gen-songbub");
  if (song) { const i = Number(song.dataset.i); if (i !== selected) { select(i, false); $("msgList").querySelector(".gen-song-link")?.focus() } return }
  const pic = event.target.closest(".gen-imgbub");
  if (pic) { const i = Number(pic.dataset.i); if (i !== selected) { select(i, false); $("msgList").querySelector(".gen-img-link")?.focus() } return }
  if (event.target === $("msgList")) { selected = -1; picking = false; replying = false; renderList(); return }
  const btn = event.target.closest("button[data-act], button[data-react], button[data-count]");
  if (!btn) return;
  const i = Number(btn.dataset.i);
  const m = messages[i];
  if ("react" in btn.dataset) { m.reaction = btn.dataset.react; if (!m.reaction) m.count = 1 }
  else if ("count" in btn.dataset) m.count = Number(btn.dataset.count) || 1;
  else if (btn.dataset.act === "react") { if (selected !== i) { selected = i; picking = true } else picking = !picking; replying = false }
  else if (btn.dataset.act === "reply") { replying = !replying; picking = false }
  else if (btn.dataset.act === "who") m.mine = !m.mine;
  else if (btn.dataset.act === "del") {
    // The bubble blurs away first, then the rows below close the gap.
    const li = btn.closest(".gen-row");
    selected = -1; picking = false; replying = false;
    const drop = () => { messages.splice(messages.indexOf(m), 1); renderList(); render() };
    if (calm() || !li) { drop(); return }
    li.classList.add("gen-out");
    li.querySelectorAll(".gen-tools, .gen-picker, .gen-replypick, .gen-songfields").forEach((el) => el.remove());
    setTimeout(drop, 220);
    return;
  }
  else if (btn.dataset.act === "up" && i > 0) { [messages[i - 1], messages[i]] = [messages[i], messages[i - 1]]; selected = i - 1 }
  else if (btn.dataset.act === "down" && i < messages.length - 1) { [messages[i + 1], messages[i]] = [messages[i], messages[i + 1]]; selected = i + 1 }
  renderList();
  render();
});

// A pasted Spotify song link is read through Spotify's public oEmbed (open to any page, no key):
// it gives the title and the cover. It has no artist, so that one is typed in. The link itself is
// never shown in the preview -- the chat draws a song as its card, not as a link.
const SPOTIFY_TRACK = /open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{22})/;
function lookUpSong(m) {
  const id = (m.song.link.match(SPOTIFY_TRACK) || [])[1];
  clearTimeout(m.song.timer);
  if (!id) { m.song.state = m.song.link.trim() ? "That isn't a Spotify song link." : ""; m.song.id = ""; renderNote(m); return }
  if (id === m.song.id) return;
  m.song.timer = setTimeout(async () => {
    m.song.id = id;
    m.song.state = "Reading the song…";
    renderNote(m);
    try {
      const res = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent("https://open.spotify.com/track/" + id)}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      if (m.song.id !== id) return;
      m.song.title = data.title || m.song.title;
      m.song.art = data.thumbnail_url || "";
      m.song.state = m.song.artist ? "" : "Type the artist. Spotify doesn't share it with the link.";
    } catch {
      if (m.song.id !== id) return;
      m.song.id = "";
      m.song.state = "Couldn't read that song. Check the link.";
    }
    const focused = document.activeElement?.className;
    renderList();
    if (focused) $("msgList").querySelector(`.${focused.split(" ")[0]}`)?.focus();
    render();
  }, 350);
}
// A photo from a pasted picture link: the panel loads it once to check it is a picture and to read
// its shape, which the chat's photo frame uses (kept between 0.6 and 1.6 wide per high, as the site does).
function lookUpImage(m) {
  clearTimeout(m.image.timer);
  const link = m.image.link;
  m.image.ok = false;
  if (!link) { m.image.state = ""; noteFor(m, ".gen-img-link", ""); refreshImageBubble(m); return }
  if (!/^https?:\/\//i.test(link)) { m.image.state = "Paste a link that starts with https://"; noteFor(m, ".gen-img-link", m.image.state); refreshImageBubble(m); return }
  m.image.timer = setTimeout(() => {
    m.image.state = "Loading the picture…";
    noteFor(m, ".gen-img-link", m.image.state);
    const img = new Image();
    img.onload = () => {
      if (m.image.link !== link) return;
      Object.assign(m.image, { ok: true, w: img.naturalWidth, h: img.naturalHeight, state: "" });
      noteFor(m, ".gen-img-link", ""); refreshImageBubble(m); render();
    };
    img.onerror = () => {
      if (m.image.link !== link) return;
      m.image.state = "Couldn't load that picture. Use a direct link to the image.";
      noteFor(m, ".gen-img-link", m.image.state); refreshImageBubble(m); render();
    };
    img.src = link;
  }, 350);
}
function noteFor(m, field, text) {
  const box = $("msgList").querySelector(`.gen-songfields ${field}[data-i="${messages.indexOf(m)}"]`)?.parentElement;
  if (!box) return;
  let note = box.querySelector(".gen-song-note");
  if (!text) { note?.remove(); return }
  if (!note) { note = document.createElement("small"); note.className = "gen-song-note"; box.append(note) }
  note.textContent = text;
}
function refreshImageBubble(m) {
  const b = $("msgList").querySelector(`.gen-imgbub[data-i="${messages.indexOf(m)}"]`);
  if (b) b.innerHTML = m.image.ok ? `<img src="${esc(m.image.link)}" alt="">` : `<span class="gen-imgph">${lucide("image", 22, 2)}<small>Paste a picture link</small></span>`;
}
function renderNote(m) {
  const box = $("msgList").querySelector(`.gen-songfields .gen-song-link[data-i="${messages.indexOf(m)}"]`)?.parentElement;
  if (!box) return;
  let note = box.querySelector(".gen-song-note");
  if (!m.song.state) { note?.remove(); return }
  if (!note) { note = document.createElement("small"); note.className = "gen-song-note"; box.append(note) }
  note.textContent = m.song.state;
}
function refreshSongBubble(m) {
  const b = $("msgList").querySelector(`.gen-songbub[data-i="${messages.indexOf(m)}"]`);
  if (!b) return;
  b.querySelector("b").textContent = m.song.title || "Paste a Spotify link";
  b.querySelector("small").textContent = m.song.artist || "Artist";
}

// ---- the bar at the bottom: who sends it, the text, a song, add ------------------------------

function setComposeWho(mine) {
  composeMine = mine;
  document.querySelectorAll(".gen-whoseg button").forEach((b) => b.classList.toggle("on", (b.dataset.who === "me") === mine));
  $("compose").placeholder = mine ? "Your message" : "Partner's message";
}
/** kind: "text", "song" (Spotify link) or "image" (picture link). */
function addMessage(kind) {
  const text = $("compose").value;
  if (kind === "text" && !text.trim()) { $("compose").focus(); return }
  messages.push({ mine: composeMine, text: kind === "text" ? text : "", reaction: "", count: 1, replyTo: null, fresh: true,
    ...(kind === "song" ? { song: { link: "", title: "", artist: "", art: "", state: "", id: "" } } : {}),
    ...(kind === "image" ? { image: { link: "", ok: false, w: 0, h: 0, state: "" } } : {}) });
  if (kind === "text") $("compose").value = "";
  selected = kind === "text" ? -1 : messages.length - 1;
  picking = false;
  replying = false;
  renderList();
  render();
  if (kind === "song") $("msgList").querySelector(".gen-song-link")?.focus();
  else if (kind === "image") $("msgList").querySelector(".gen-img-link")?.focus();
  else $("compose").focus();
  $("msgList").lastElementChild?.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" });
}
document.querySelectorAll(".gen-whoseg button").forEach((b) => b.addEventListener("click", () => { setComposeWho(b.dataset.who === "me"); $("compose").focus() }));
$("compose").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addMessage("text") } });
$("addMsg").addEventListener("click", () => addMessage("text"));
$("addSong").addEventListener("click", () => addMessage("song"));
$("addImage").addEventListener("click", () => addMessage("image"));

// ---- state --------------------------------------------------------------------------------

let startMinute = 21 * 60 + 41;
function readState() {
  return {
    theme: $("theme").value, frame: $("frame").value, zoom: $("zoom").value,
    pName: $("pName").value.trim(), pCampus: $("pCampus").value.trim(), pVibe: $("pVibe").value,
    pInterests: $("pInterests").value.split(",").map((v) => v.trim()).filter(Boolean).slice(0, 3),
    timer: $("timer").value.trim(), pPlus: $("pPlus").checked, pOnline: $("pOnline").checked,
    meStyle: $("meStyle").value, themStyle: $("themStyle").value,
    connected: $("xConnected").checked, divider: $("xDivider").checked, watermark: $("xWatermark").checked,
    typing: $("xTyping").checked, lsMode: $("lsMode").value, vibeCard: $("xVibeCard").checked,
    ended: $("xEnded").checked, endedBy: $("endedBy").value, endedStars: $("endedStars").value, endedShow: $("endedShow").checked,
    lsText: $("lsText").value, draft: $("draft").value, startMinute,
    // Empty rows are skipped, so a freshly added row does not show as a blank bubble.
    // A song shows once it has a title (from the link, or typed).
    messages: messages.filter((m) => m.song ? m.song.title.trim() : m.image ? m.image.ok : m.text.trim()).map((m) => ({ mine: m.mine, text: m.text,
      song: m.song ? { title: m.song.title.trim(), artist: m.song.artist.trim(), art: m.song.art } : null,
      image: m.image ? { src: m.image.link, aspect: Math.min(1.6, Math.max(0.6, m.image.w / m.image.h || 4 / 3)) } : null,
      replyTo: m.replyTo ? { mine: m.replyTo.mine, text: labelOf(m.replyTo) } : null,
      reactions: m.reaction ? { [m.reaction]: m.count || 1 } : {} })),
  };
}

let zoomNow = 1;
function render() {
  const s = readState();
  document.documentElement.dataset.theme = s.theme;
  const frame = { phone: [390, 844], story: [405, 720], post: [432, 540], square: [480, 480] }[s.frame];
  const box = $("frameBox");
  box.style.width = frame[0] + "px";
  box.style.height = frame[1] + "px";
  // "Fit to screen" shrinks the frame to the space under the ribbon (never enlarges it); a fixed
  // zoom is for sharper screenshots, scrolling if it has to.
  let zoom = Number(s.zoom) || 1;
  if (s.zoom === "fit") {
    const stage = document.querySelector(".gen-stage");
    // On a phone the page scrolls, so only the width has to fit; on a computer, the whole phone.
    const narrow = window.innerWidth <= 900;
    zoom = narrow ? Math.min(1, (stage.clientWidth - 24) / frame[0])
      : Math.min(1, (stage.clientHeight - 32) / frame[1], (stage.clientWidth - 32) / frame[0]);
  }
  zoomNow = zoom;
  box.style.zoom = zoom;
  $("roomFrame").contentWindow.postMessage({ type: "render", state: s }, "*");
}
window.addEventListener("message", (event) => {
  if (event.data && event.data.type === "room-ready") render();
  if (event.data && event.data.type === "draft") { $("draft").value = event.data.value; render() }
  // Tapped in the preview's ended screen: the reveal and the stars, kept in step with the ribbon.
  if (event.data && event.data.type === "ended") {
    if ("show" in event.data) $("endedShow").checked = event.data.show;
    if ("stars" in event.data) $("endedStars").value = String(event.data.stars);
    render();
  }
});

function fillSelects() {
  $("pVibe").innerHTML = `<option value="">(none)</option>` + VIBES.map((v) => `<option>${v}</option>`).join("");
  // Grouped like the site's skin picker: mascots, designs, Pro, team, characters, Christmas, streaks.
  const groups = [...new Set(SKINS.map((s) => s[2]))];
  const skinOpts = groups.map((g) => `<optgroup label="${g}">${SKINS.filter((s) => s[2] === g).map(([v, l]) => `<option value="skin:${v}">${l}</option>`).join("")}</optgroup>`).join("");
  const colorOpts = COLORS.map(([v, l]) => `<option value="color:${v}">Chat color · ${l}</option>`).join("");
  $("meStyle").innerHTML = `<option value="plain">Plain (default)</option>${skinOpts}<optgroup label="Chat colors">${colorOpts}</optgroup>`;
  $("themStyle").innerHTML = `<option value="plain">Plain (default)</option>${skinOpts}`;
}

// ---- download ------------------------------------------------------------------------------
//
// The preview is captured exactly as the browser draws it: the browser asks once to share this
// tab, one frame is taken, and the phone frame is cut out of it and saved as a PNG. (Drawing the
// page into an image by script cannot load the fonts and mascot pictures when the file is opened
// straight from the computer, so a tab capture is the faithful way.)
async function download() {
  const btn = $("download");
  if (!navigator.mediaDevices?.getDisplayMedia) { alert("This browser can't capture the page. Use Chrome or Edge, or take a screenshot."); return }
  btn.disabled = true;
  const wasHidden = $("panel").hidden;
  let stream;
  try {
    // Asked at the tab's full pixel size (doubled on sharp screens), or the browser hands back a
    // small, blurry copy.
    const dpr = window.devicePixelRatio || 1;
    stream = await navigator.mediaDevices.getDisplayMedia({
      video: { displaySurface: "browser", width: { ideal: Math.round(window.innerWidth * dpr) }, height: { ideal: Math.round(window.innerHeight * dpr) }, frameRate: { ideal: 30 } },
      audio: false, preferCurrentTab: true, selfBrowserSurface: "include",
    });
    const track = stream.getVideoTracks()[0];
    await track.applyConstraints?.({ width: { ideal: Math.round(window.innerWidth * dpr) }, height: { ideal: Math.round(window.innerHeight * dpr) } }).catch(() => {});
    // Square corners and no shadow for the picture, and the ribbon out of the way.
    document.body.classList.add("gen-clean", "gen-capturing");
    $("panel").hidden = true;
    render();
    await new Promise((r) => setTimeout(r, 450));
    const video = document.createElement("video");
    video.srcObject = stream;
    video.muted = true;
    await video.play();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // Only this tab can be cut to the chat room. A window or the whole screen has other things around it.
    const surface = track.getSettings?.().displaySurface;
    if (surface && surface !== "browser") { alert("Please pick this tab (\"SintaChat | Conversation Generator\") when the browser asks, not a window or the whole screen."); return }
    // The capture may come back at a different size from the page, so the cut is scaled on each side
    // on its own, which keeps it exactly on the chat room.
    const rect = $("frameBox").getBoundingClientRect();
    const sx = video.videoWidth / window.innerWidth, sy = video.videoHeight / window.innerHeight;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(rect.width * sx);
    canvas.height = Math.round(rect.height * sy);
    canvas.getContext("2d").drawImage(video, rect.left * sx, rect.top * sy, rect.width * sx, rect.height * sy, 0, 0, canvas.width, canvas.height);
    const link = document.createElement("a");
    link.download = `sintachat-${($("pName").value || "chat").replace(/[^\w-]+/g, "-")}-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch (error) {
    if (error && error.name !== "NotAllowedError") alert("Couldn't capture the image. You can still take a screenshot.");
  } finally {
    stream?.getTracks().forEach((t) => t.stop());
    document.body.classList.remove("gen-capturing");
    if (!wasHidden) { document.body.classList.remove("gen-clean"); $("panel").hidden = false }
    render();
    btn.disabled = false;
  }
}

// ---- wiring --------------------------------------------------------------------------------

// Lucide icons for the ribbon's buttons and tabs, drawn inline so the page works offline.
document.querySelectorAll("[data-icon]").forEach((el) => { el.outerHTML = lucide(el.dataset.icon, 16, 2.2) });

fillSelects();
// Everything starts empty, with placeholders: the thread waits for the first message.
setComposeWho(false);
renderList();
render();
document.querySelectorAll(".gen-top .gen-pane:not([data-pane=convo]) :is(input, select, textarea)").forEach((el) => {
  el.addEventListener("input", render);
  el.addEventListener("change", render);
});
$("download").addEventListener("click", download);
$("hide").addEventListener("click", () => { $("panel").hidden = true; $("show").hidden = false; document.body.classList.add("gen-clean"); render() });
$("show").addEventListener("click", () => { $("panel").hidden = false; $("show").hidden = true; document.body.classList.remove("gen-clean"); render() });
window.addEventListener("resize", () => { if ($("zoom").value === "fit") render() });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("panel").hidden) $("show").click() });

// ---- keyboard shortcuts (aky, 2026-12-12) ---------------------------------------------------
//
// Single keys only act when focus is not in a text box, so typing is never hijacked. Ctrl+S and
// Alt+Up/Down work anytime. The full list is the dialog in index.html (? or the panel's button).
const isTyping = (el) => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
function showTab(name) { document.querySelector(`.gen-tabs [data-tab="${name}"]`)?.click() }
function moveSelected(d) {
  const i = selected, j = i + d;
  if (i < 0 || j < 0 || j >= messages.length) return;
  const editing = document.activeElement?.classList.contains("gen-bub");
  [messages[i], messages[j]] = [messages[j], messages[i]];
  selected = j;
  renderList();
  render();
  if (editing) editBubble(j);
}
$("keysOpen").addEventListener("click", () => $("keys").showModal());
$("compose").addEventListener("keydown", (e) => {
  // Up in an empty box picks your last message to edit, like most chat apps.
  if (e.key === "ArrowUp" && !$("compose").value && messages.length) {
    e.preventDefault();
    const last = messages.map((m) => m.mine).lastIndexOf(true);
    select(last >= 0 ? last : messages.length - 1);
  }
});
document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || $("keys").open) return;
  const k = e.key;
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && k.toLowerCase() === "s") { e.preventDefault(); download(); return }
  if (e.altKey && !e.ctrlKey && !e.metaKey && (k === "ArrowUp" || k === "ArrowDown") && selected >= 0) { e.preventDefault(); moveSelected(k === "ArrowUp" ? -1 : 1); return }
  if (isTyping(document.activeElement) || e.ctrlKey || e.metaKey || e.altKey || $("panel").hidden) return;
  const tool = (act) => $("msgList").querySelector(`.gen-tools [data-act="${act}"]`)?.click();
  const key = k.length === 1 ? k.toLowerCase() : k;
  const run = {
    "?": () => $("keys").showModal(),
    "/": () => { showTab("convo"); $("compose").focus() },
    n: () => { showTab("convo"); $("compose").focus() },
    1: () => showTab("convo"), 2: () => showTab("partner"), 3: () => showTab("bubbles"), 4: () => showTab("extras"), 5: () => showTab("look"),
    p: () => { showTab("convo"); setComposeWho(false) },
    y: () => { showTab("convo"); setComposeWho(true) },
    i: () => { showTab("convo"); addMessage("image") },
    s: () => { showTab("convo"); addMessage("song") },
    t: () => { $("theme").value = $("theme").value === "dark" ? "light" : "dark"; render() },
    h: () => $("hide").click(),
    ArrowUp: () => { if (messages.length) select(selected < 0 ? messages.length - 1 : Math.max(0, selected - 1), false) },
    ArrowDown: () => { if (messages.length && selected >= 0) select(Math.min(messages.length - 1, selected + 1), false) },
    Escape: () => { if (selected >= 0) { selected = -1; picking = false; replying = false; renderList() } },
  }[key] || (selected >= 0 && {
    Enter: () => editBubble(selected),
    w: () => tool("who"),
    r: () => tool("react"),
    e: () => tool("reply"),
    Delete: () => tool("del"),
    Backspace: () => tool("del"),
  }[key]);
  if (!run) return;
  e.preventDefault();
  run();
});

// Tabs: one pane of fields at a time. The underline glides to the chosen tab, and the new pane
// fades in from a soft blur, coming from the side of the tab you moved to, its groups one by one.
const tabs = [...document.querySelectorAll(".gen-tabs [data-tab]")];
const ink = document.createElement("span");
ink.className = "gen-tab-ink";
ink.setAttribute("aria-hidden", "true");
document.querySelector(".gen-tabs").append(ink);
function placeInk(instant) {
  const tab = tabs.find((t) => t.getAttribute("aria-selected") === "true");
  if (!tab) return;
  if (instant) ink.style.transition = "none";
  ink.style.width = tab.offsetWidth * 0.6 + "px";
  ink.style.transform = `translateX(${tab.offsetLeft + tab.offsetWidth * 0.2}px)`;
  if (instant) { ink.offsetWidth; ink.style.transition = "" }
}
tabs.forEach((tab) => tab.addEventListener("click", () => {
  const from = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
  const to = tabs.indexOf(tab);
  if (from === to) return;
  tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
  placeInk(false);
  document.querySelectorAll(".gen-pane").forEach((pane) => {
    pane.hidden = pane.dataset.pane !== tab.dataset.tab;
    if (pane.hidden) return;
    pane.style.setProperty("--dx", to > from ? "18px" : "-18px");
    pane.classList.remove("gen-pane-in");
    pane.offsetWidth;
    pane.classList.add("gen-pane-in");
  });
  document.querySelector(".gen-ribbon").scrollTop = 0;
}));
placeInk(true);
window.addEventListener("resize", () => placeInk(true));
document.fonts?.ready.then(() => placeInk(true));
