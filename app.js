/* The ribbon. It keeps the state and sends it to the chat room preview (room.html in the iframe)
   on every change. */

// ---- the conversation: a list of messages, edited row by row ------------------------------

/** { mine, text, reaction ("" or an emoji), count } -- one per row in the Conversation tab. */
let messages = [];

function renderList() {
  const list = $("msgList");
  list.innerHTML = messages.map((m, i) => `
    <li class="gen-msg ${m.mine ? "is-me" : "is-them"}">
      <span class="gen-num" aria-hidden="true">${i + 1}</span>
      <button type="button" class="gen-who" data-act="who" data-i="${i}" title="Switch who sends it">${m.mine ? "You" : "Partner"}</button>
      <input class="gen-text" data-i="${i}" value="${esc(m.text)}" placeholder="${m.mine ? "Your message" : "Partner's message"}">
      <select class="gen-react" data-i="${i}" title="Reaction">
        <option value="">No reaction</option>
        ${REACTIONS.map((r) => `<option value="${r}"${m.reaction === r ? " selected" : ""}>${r}</option>`).join("")}
      </select>
      <select class="gen-count" data-i="${i}" title="How many reacted"${m.reaction ? "" : " disabled"}>
        ${[1, 2, 3].map((n) => `<option value="${n}"${m.count === n ? " selected" : ""}>×${n}</option>`).join("")}
      </select>
      <button type="button" class="gen-icon" data-act="up" data-i="${i}" title="Move up"${i ? "" : " disabled"}>${lucide("arrowUp", 15, 2.2)}</button>
      <button type="button" class="gen-icon" data-act="down" data-i="${i}" title="Move down"${i < messages.length - 1 ? "" : " disabled"}>${lucide("arrowDown", 15, 2.2)}</button>
      <button type="button" class="gen-icon danger" data-act="del" data-i="${i}" title="Remove">${lucide("x", 15, 2.2)}</button>
    </li>`).join("");
}

$("msgList").addEventListener("input", (event) => {
  const el = event.target;
  const m = messages[Number(el.dataset.i)];
  if (!m) return;
  if (el.classList.contains("gen-text")) m.text = el.value;
  if (el.classList.contains("gen-react")) { m.reaction = el.value; renderList() }
  if (el.classList.contains("gen-count")) m.count = Number(el.value) || 1;
  render();
});
$("msgList").addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-act]");
  if (!btn) return;
  const i = Number(btn.dataset.i);
  if (btn.dataset.act === "who") messages[i].mine = !messages[i].mine;
  if (btn.dataset.act === "del") messages.splice(i, 1);
  if (btn.dataset.act === "up" && i > 0) [messages[i - 1], messages[i]] = [messages[i], messages[i - 1]];
  if (btn.dataset.act === "down" && i < messages.length - 1) [messages[i + 1], messages[i]] = [messages[i], messages[i + 1]];
  renderList();
  render();
});
function addMessage(mine) {
  messages.push({ mine, text: "", reaction: "", count: 1 });
  renderList();
  render();
  const inputs = $("msgList").querySelectorAll(".gen-text");
  inputs[inputs.length - 1]?.focus();
  $("msgList").scrollTop = $("msgList").scrollHeight;
}
$("addThem").addEventListener("click", () => addMessage(false));
$("addMe").addEventListener("click", () => addMessage(true));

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
    messages: messages.filter((m) => m.text.trim()).map((m) => ({ mine: m.mine, text: m.text, reactions: m.reaction ? { [m.reaction]: m.count || 1 } : {} })),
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

function randomize() {
  const pack = pick(PACKS);
  $("pName").value = pick(NAMES);
  $("pCampus").value = pick(SCHOOLS);
  $("pVibe").value = pack.vibe;
  const extra = pick(INTERESTS.filter((i) => !pack.interests.includes(i)));
  $("pInterests").value = [...pack.interests, ...(Math.random() < 0.5 ? [extra] : [])].join(", ");
  $("timer").value = `${String(2 + Math.floor(Math.random() * 25)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`;
  // About half the time the partner is a Plus member wearing a skin.
  const partnerPlus = Math.random() < 0.5;
  const everyday = SKINS.filter((s) => ["Plus mascots", "Designs", "Pro designs", "Characters"].includes(s[2]));
  $("pPlus").checked = partnerPlus;
  $("themStyle").value = partnerPlus ? `skin:${pick(everyday)[0]}` : "plain";
  const roll = Math.random();
  $("meStyle").value = roll < 0.45 ? `skin:${pick(everyday)[0]}` : roll < 0.8 ? `color:${pick(COLORS)[0]}` : "plain";
  // The pack's own reactions, plus a sprinkle of random ones.
  messages = pack.lines.map(([who, text, r]) => {
    const [reaction, count] = r ? Object.entries(r)[0] : Math.random() < 0.15 ? [pick(REACTIONS), 1] : ["", 1];
    return { mine: who === "me", text, reaction, count };
  });
  $("xVibeCard").checked = Math.random() < 0.4;
  startMinute = (18 + Math.floor(Math.random() * 6)) * 60 + Math.floor(Math.random() * 60);
  renderList();
  render();
}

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
$("lsText").value = "Org fair bukas sa Main Building, 9 AM! See you! 🎉";
randomize();
document.querySelectorAll(".gen-top .gen-pane:not([data-pane=convo]) :is(input, select, textarea)").forEach((el) => {
  el.addEventListener("input", render);
  el.addEventListener("change", render);
});
$("randomize").addEventListener("click", randomize);
$("download").addEventListener("click", download);
$("hide").addEventListener("click", () => { $("panel").hidden = true; $("show").hidden = false; document.body.classList.add("gen-clean"); render() });
$("show").addEventListener("click", () => { $("panel").hidden = false; $("show").hidden = true; document.body.classList.remove("gen-clean"); render() });
window.addEventListener("resize", () => { if ($("zoom").value === "fit") render() });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("panel").hidden) $("show").click() });

// Ribbon tabs: one pane of fields at a time, like Word's ribbon.
document.querySelectorAll(".gen-tabs [data-tab]").forEach((tab) => tab.addEventListener("click", () => {
  document.querySelectorAll(".gen-tabs [data-tab]").forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
  document.querySelectorAll(".gen-pane").forEach((pane) => { pane.hidden = pane.dataset.pane !== tab.dataset.tab });
}));
