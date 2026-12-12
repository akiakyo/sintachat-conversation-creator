/* The chat room preview, drawn inside an iframe the size of the phone frame so the real chat
   stylesheets lay it out as a phone (their media queries read this frame, not the whole window).
   The control panel (app.js) sends the state with postMessage; nothing here talks to a server. */

// ---- rendering ----------------------------------------------------------------------------

// The site prints its name under every fifth message.
const WATERMARK_EVERY = 5;

/** Classes and style for one bubble, decided the way MessageRow decides them. */
function bubbleLook(style, mine, emoji, text) {
  if (emoji) return { row: "message-system-emoji emoji-only-row", bubble: "", css: "" };
  const [kind, value] = style.split(":");
  if (kind === "skin") {
    const length = text.trim().length;
    const size = length <= 8 ? "plus-message-xs" : length <= 22 ? "plus-message-short" : "";
    const art = value in ART ? value : "";
    return { row: `message-system-normal sender-plus-message ${value !== "cat" ? `plus-bubble-${value}` : ""} ${art ? "plus-art" : ""} ${size}`,
      bubble: art ? `sa-bubble sa-${art}` : "", css: "", art: art ? ART[art] : "" };
  }
  if (kind === "color" && mine) {
    return { row: "message-system-normal", bubble: "bubble-accent", css: `--bubble-accent:${value};--bubble-fill:${COLOR_FILL[value] || value}` };
  }
  return { row: "message-system-normal", bubble: "", css: "" };
}

// The message bar behaves like the live one on a phone: while it is focused or has text, End and the
// action icons fold behind a ">" so the field can grow; tapping ">" brings them back until you type.
let lastState = null, fieldFocused = false, actionsPinned = false, redrawing = false, headerOpen = false;

/** "04:12" as the Conversation Ended panel says it: "4 minutes 12 seconds". */
function spokenDuration(timer) {
  const [m, s] = String(timer || "").split(":").map(Number);
  const total = (m || 0) * 60 + (s || 0), minutes = Math.floor(total / 60), seconds = total % 60, parts = [];
  if (minutes) parts.push(`${minutes} minute${minutes === 1 ? "" : "s"}`);
  if (seconds || !minutes) parts.push(`${seconds} second${seconds === 1 ? "" : "s"}`);
  return parts.join(" ");
}

/** The Conversation Ended sheet: the site's own markup (captured.js) with this chat's details in it.
 *  With the conversation shown, the sheet shrinks to its pill, as on the site. */
function endedDock(s) {
  const name = esc(s.pName || "your match"), stars = Number(s.endedStars) || 0;
  const row = [1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="${n === stars}" data-star="${n}" class="${n <= stars ? "lit" : ""}">${n <= stars ? ICON.starFull : ICON.starEmpty}</button>`).join("");
  const thanks = stars ? `<small class="ended-dock-thanks" role="status">Thanks — you gave ${stars} ${stars === 1 ? "star" : "stars"}.</small>` : "";
  return ENDED_SHEET
    .replace("%SHEET%", s.endedShow ? " is-pill is-settled" : "")
    .replace("%WHO%", s.endedBy === "self" ? "You ended the chat" : `${name} ended the chat`)
    .replaceAll("%TALK%", spokenDuration(s.timer))
    .replace("%STARS%", `<div class="ended-dock-stars" role="radiogroup" aria-labelledby="ended-dock-rate-label"${stars ? ` data-rated="${stars}"` : ""}>${row}</div>`)
    .replace("%THANKS%", thanks)
    .replaceAll("%NAME%", name);
}

function render(s) {
  lastState = s;
  const collapsed = (fieldFocused || !!(s.draft || "").trim()) && !actionsPinned;
  const ended = !!s.ended;
  document.documentElement.dataset.theme = s.theme;
  document.documentElement.classList.toggle("live-chat", !ended);

  const messages = s.messages || [];
  const meColor = s.meStyle.startsWith("color:") ? s.meStyle.slice(6) : "";
  let minute = s.startMinute;
  // Steady from one edit to the next: whether a message lands in the same minute as the one before
  // is decided by its position, not by a fresh dice roll on every keystroke.
  const times = messages.map((m, i) => { if (i) minute += ((i * 7919 + s.startMinute * 31) % 100) < 55 ? 0 : 1; return minute });

  const rows = [];
  const connected = s.connected ? `<div class="connected-note">You are now connected with ${esc(s.pName || "your match")}.</div>` : "";
  messages.forEach((m, i) => {
    // The same-vibe line opens the thread, before the first time divider, as it does when two people match.
    if (i === 0 && s.vibeCard) {
      const line = `You're both ${[s.pVibe, s.pInterests.length ? `Into ${s.pInterests.slice(0, 2).join(", ")}` : ""].filter(Boolean).join(" & ")}`;
      rows.push(`<div class="game-row game-row-invite game-row-vibe" role="status"><p class="game-row-vibe-line"><i class="game-row-mark" aria-hidden="true">✨</i><b>${esc(line)}</b></p></div>`);
    }
    if (i === 0 && s.divider) rows.push(`<div class="imessage-date-divider" aria-hidden="true">${fmtTime(times[0])}</div>`);
    const prev = messages[i - 1], next = messages[i + 1];
    const groupedBefore = !!prev && prev.mine === m.mine && times[i - 1] === times[i];
    const groupedAfter = !!next && next.mine === m.mine && times[i + 1] === times[i];
    const emoji = !m.song && !m.image && isEmojiOnly(m.text);
    const look = bubbleLook(m.mine ? s.meStyle : s.themStyle, m.mine, emoji, m.text);
    const reactions = Object.entries(m.reactions);
    const total = reactions.reduce((sum, [, n]) => sum + n, 0);
    const last = i === messages.length - 1;
    // A song is the chat's song card (SongShare): record, sleeve with the cover, play badge, title and
    // artist, progress line. The row drops the bubble look, as MessageRow does for songs.
    const song = m.song ? `<div class="song-share"><span class="song-share-vinyl" aria-hidden="true">${m.song.art ? `<img src="${esc(m.song.art)}" alt="">` : ""}</span>
      <button type="button" class="song-share-sleeve" aria-label="Play ${esc(m.song.title)}${m.song.artist ? ` by ${esc(m.song.artist)}` : ""}">
        ${m.song.art ? `<img class="song-share-cover" src="${esc(m.song.art)}" alt="">` : `<span class="song-share-cover song-share-cover-fallback">${MUSIC_ICON}</span>`}
        <span class="song-share-badge" aria-hidden="true">${PLAY_ICON}</span>
        <span class="song-share-meta"><b>${esc(m.song.title)}</b><small>${esc(m.song.artist)}</small></span>
        <span class="song-share-progress" aria-hidden="true"><i style="width:0%"></i></span>
      </button><div class="song-share-engine" aria-hidden="true"></div></div>` : "";
    // A photo is the chat's photo frame (ChatPhoto, shown and finished loading) in a photo bubble.
    const photo = m.image ? `<button type="button" class="chat-photo-open chat-photo-revealed" aria-label="Open photo"><div class="refine-frame" role="img" aria-label="Sent" data-status="complete" style="--rf-w:260px;--rf-aspect:${m.image.aspect} / 1;--rf-radius:18px;--rf-stage:380ms;--rf-blur:0px;--rf-sat:1;--rf-scale:1;--rf-opacity:1"><div class="refine-frame__media" aria-hidden="true"><div class="refine-frame__print"><img src="${esc(m.image.src)}" alt="Photo sent in this chat" draggable="false"></div><canvas class="refine-frame__mosaic"></canvas></div><div class="refine-frame__sweep" aria-hidden="true"></div></div></button>` : "";
    // A reply shows the line and the quoted message above the bubble, as MessageRow does.
    const replyLabel = m.replyTo ? (m.mine ? (m.replyTo.mine ? "You replied to yourself" : "You replied") : (m.replyTo.mine ? `${esc(s.pName || "Anonymous Isko")} replied` : `${esc(s.pName || "Anonymous Isko")} replied to themselves`)) : "";
    const reply = m.replyTo ? `<i class="reply-thread-rail" aria-hidden="true"></i><div class="reply-thread"><span class="reply-thread-label">${replyLabel}</span><button type="button" class="reply-thread-quote">${esc(m.replyTo.text)}</button></div>` : "";
    const body = photo ? `<div class="bubble bubble-photo">${photo}</div>` : song ? `<div class="bubble bubble-song">${song}</div>` : emoji
      ? `<div class="emoji-message-hitbox"><span class="imessage-emoji-only ${m.mine ? "mine" : "theirs"}">${esc(m.text)}</span></div>`
      : `<div class="bubble ${look.bubble}"${look.css ? ` style="${look.css}"` : ""}><div class="imessage-content"><span class="imessage-text"><span class="mk-p"><span>${esc(m.text)}</span></span></span></div>${look.art || ""}</div>`;
    rows.push(`<div class="message-row ${m.mine ? "mine" : "theirs"} ${song || photo ? "" : look.row} ${groupedBefore ? "grouped-before" : ""} ${groupedAfter ? "grouped-after" : ""} ${reactions.length ? "has-reactions" : ""} is-settled">
      <div class="bubble-wrap"><div class="bubble-cluster${reply ? " has-reply-thread" : ""}">${reply}<div class="message-surface">${body}
        ${reactions.length ? `<div class="reaction-summary"><div class="reaction-pill">${reactions.slice(0, 3).map(([e]) => `<i class="reaction-emoji">${e}</i>`).join("")}${total > reactions.length ? `<b class="reaction-count">${total}</b>` : ""}</div></div>` : ""}
      </div>
      ${!groupedAfter ? `<div class="message-meta"><span>${fmtTime(times[i])}</span>${m.mine ? `<small class="message-status is-seen">Seen</small>` : ""}</div>` : ""}
      ${i % WATERMARK_EVERY === 0 && s.watermark ? `<span class="message-watermark" aria-hidden="true">SintaChat.com</span>` : ""}
      </div></div></div>`);
  });
  if (s.typing && !ended) {
    const skin = s.themStyle.startsWith("skin:") && TYPING_SKINS.includes(s.themStyle.slice(5)) ? s.themStyle.slice(5) : "";
    const extra = skin === "manilabay" ? `<b class="ty-sun" aria-hidden="true"></b>` : skin === "gumamela" ? `<b class="ty-flower" aria-hidden="true"></b>` : skin === "terminal" ? `<b class="ty-prompt" aria-hidden="true">&gt;</b>` : "";
    rows.push(`<div class="typing${skin ? ` is-skin ty-${skin}` : ""}" aria-label="${esc(s.pName || "Your match")} is typing">${skin ? `<b class="typing-glint" aria-hidden="true"></b>` : ""}${extra}<i></i><i></i><i></i><span>typing</span></div>`);
  }

  const plusChip = s.pPlus ? PLUS_BADGE : "";
  // Presence is a dot on the photo now, with the words for screen readers.
  const presence = ended ? "offline" : s.pOnline ? "online" : "idle";
  const meta = [`<span class="partner-campus">${esc(s.pCampus || "Campus hidden")}</span>`,
    s.pVibe ? `<span class="partner-detail">Vibe: ${esc(s.pVibe)}</span>` : "",
    s.pInterests.length ? `<span class="partner-detail">Interests: ${s.pInterests.map(esc).join(" • ")}</span>` : ""].join("");

  // The message bar can be typed in. While it is, the box itself is kept across the redraw -- the
  // text arriving back from the panel is a keystroke behind, and putting it in would eat letters.
  redrawing = true;
  const typing = document.activeElement && document.activeElement.id === "composerInput" ? document.activeElement : null;
  $("room").innerHTML = `
  <section class="conversation-shell ${meColor ? "has-room-tint" : ""} ${ended ? "conversation-is-ended" : ""} ${ended && s.endedShow ? "conversation-history-open" : ""}"${meColor ? ` style="--chat-room-tint:${meColor}"` : ""}>
    <div class="chat-timeline"><div class="chat-timeline-content">
      <header class="partner-bar legacy-partner-bar ${ended ? "has-chat-back" : ""} ${headerOpen && !ended ? "is-actions-open" : ""}">
        ${ended ? `<button type="button" class="chat-home-button" aria-label="Back to Home">${ICON.back}</button>` : ""}
        <span class="partner-avatar-wrap"><div class="legacy-avatar" aria-hidden="true"><img src="assets/user-profile.png" alt=""></div><i class="partner-presence-dot is-${presence}" aria-hidden="true"></i></span>
        <div class="partner-copy legacy-partner-copy">
          <span class="partner-presence-text" role="status">${esc(s.pName || "Your match")} is ${presence === "idle" ? "away" : presence}</span>
          <div class="partner-name-line"><b>${esc(s.pName || "Anonymous Isko")}</b>${plusChip}</div>
          <div class="partner-meta">${meta}</div>
        </div>
        <div class="chat-time">${esc(s.timer || "04:12")}</div>
        ${ended ? HEADER_ENDED : (headerOpen ? HEADER_LIVE.replace(" is-folded", "") : HEADER_LIVE).replaceAll("%NAME%", esc(s.pName || "your match"))}
      </header>
      ${ended || s.lsMode === "hidden" ? "" : s.lsMode === "live"
        ? `<div class="ls-bar is-live" role="status"><span class="ls-bar-icon" aria-hidden="true">${ICON.loudspeaker}</span><p><b>Loudspeaker</b>${esc(s.lsText)}</p></div>`
        : `<div class="ls-bar"><span class="ls-bar-icon" aria-hidden="true">${ICON.loudspeaker}</span><p><b>Loudspeaker</b>Say something to everyone in chat.</p><button type="button">Book</button></div>`}
      <div class="messages">${connected}<div class="message-flow ${ended ? "ended-message-history" : ""}">${rows.join("")}</div>${ended && !s.endedShow ? REVEAL_CTA : ""}</div>
    </div></div>
    <div class="chat-bottom-controls">
      ${ended ? endedDock(s) : `<form class="composer composer-layout" onsubmit="return false">
        <div class="tool-wrap composer-actions ${collapsed ? "is-collapsed" : ""}">
          <button type="button" class="composer-actions-toggle" aria-label="Show more actions" tabindex="${collapsed ? 0 : -1}">${ICON.chevron}</button>
          <div class="composer-actions-row"${collapsed ? " inert" : ""}>
            <button type="button" class="composer-end-button">End</button>
            <i class="composer-actions-divider" aria-hidden="true"></i>
            <button type="button" class="composer-action-icon">${ICON.games}</button>
            <button type="button" class="composer-action-icon">${ICON.photo}</button>
            <button type="button" class="composer-action-icon composer-voice-tool">${ICON.voice}</button>
          </div>
        </div>
        <div class="composer-field">
          <input id="composerInput" value="${esc(s.draft)}" placeholder="Say hi!" autocomplete="off" enterkeyhint="done">
          <div class="tool-wrap composer-plus-wrap"><div class="composer-inline-tools"><button type="button" class="composer-inline-icon">${ICON.emoji}</button></div></div>
        </div>
        ${s.draft.trim() ? `<button type="button" class="composer-send-button">${ICON.send}</button>` : ""}
      </form>`}
    </div>
  </section>`;
  redrawing = false;
  if (typing) { redrawing = true; $("composerInput").replaceWith(typing); typing.focus(); redrawing = false }
  // Like the live room, the newest message is in view. Whichever box scrolls (the timeline on a
  // phone) is taken to its bottom, now and again once fonts and images have settled the layout.
  const toBottom = () => document.querySelectorAll("#room *").forEach((el) => {
    if (el.scrollHeight > el.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(el).overflowY)) el.scrollTop = el.scrollHeight;
  });
  toBottom();
  requestAnimationFrame(toBottom);
  setTimeout(toBottom, 250);
  document.fonts?.ready.then(toBottom);
}


window.addEventListener("message", (event) => { if (event.data && event.data.type === "render") render(event.data.state) });

// These work as they do on the site: the header's arrow unfolds its buttons, and the ended screen
// reveals the conversation and takes a rating. The panel keeps the last two, so the ribbon stays in step.
document.addEventListener("click", (event) => {
  const on = (selector) => event.target.closest && event.target.closest(selector);
  if (on(".header-fold-toggle")) { headerOpen = !headerOpen; lastState && render(lastState) }
  if (on(".ended-reveal-cta")) parent.postMessage({ type: "ended", show: true }, "*");
  if (on(".ended-pill-options")) parent.postMessage({ type: "ended", show: false }, "*");
  const star = on("[data-star]");
  if (star) parent.postMessage({ type: "ended", stars: Number(star.dataset.star) }, "*");
});
parent.postMessage({ type: "room-ready" }, "*");

// Typing in the message bar: write only, nothing is sent. The panel keeps the text (Extras ->
// "Text in the message bar") and redraws, which shows the send button the moment there is text.
document.addEventListener("input", (event) => {
  if (event.target && event.target.id === "composerInput") parent.postMessage({ type: "draft", value: event.target.value }, "*");
});
document.addEventListener("keydown", (event) => { if (event.target && event.target.id === "composerInput" && event.key === "Enter") event.preventDefault() });

const isField = (el) => el && el.id === "composerInput";
document.addEventListener("focusin", (event) => { if (isField(event.target) && !redrawing && !fieldFocused) { fieldFocused = true; actionsPinned = false; lastState && render(lastState) } });
document.addEventListener("focusout", (event) => { if (isField(event.target) && !redrawing) { fieldFocused = false; lastState && render(lastState) } });
document.addEventListener("input", (event) => { if (isField(event.target)) actionsPinned = false });
// The ">" keeps the field focused (like the app) and unfolds the icons.
document.addEventListener("mousedown", (event) => { if (event.target.closest && event.target.closest(".composer-actions-toggle")) event.preventDefault() });
document.addEventListener("click", (event) => { if (event.target.closest && event.target.closest(".composer-actions-toggle")) { actionsPinned = true; lastState && render(lastState) } });
