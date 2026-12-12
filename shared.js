/* Shared by the control panel (app.js) and the chat room preview (room.js). SintaChat Conversation Generator -- a frontend-only mock of the chat room for social posts.
 *
 * The preview is built from the same class names the real chat room renders (MessageRow,
 * ConversationView), and styled by the real chat stylesheets copied from sintachat.com into
 * vendor/. Nothing here talks to a server: edit the script on the left or press "Generate random",
 * then take a screenshot of the phone frame. */

// ---- data ---------------------------------------------------------------------------------

const VIBES = ["Chill", "Need Advice", "Rant", "Study Talk", "Make Friends", "Random"];
const REACTIONS = ["❤️", "😆", "😮", "😢", "😭", "😡", "👍"];

// value -> what it means for a row. "skin:" is a bubble skin, "color:" a chat color (shown to the
// sender only, like the real app). The skins are the site's whole list (lib/session.ts on
// 2026-12-12): [value, label, group]; cat is the default Plus look.
const SKINS = [["cat","Cat · Light red","Plus mascots"],
  ["dino","Dino · Green","Plus mascots"],
  ["ghost","Ghost · White","Plus mascots"],
  ["capybara","Capybara · Brown","Plus mascots"],
  ["chick","Chick · Yellow","Plus mascots"],
  ["ubeocti","Ube Octi · Purple","Plus mascots"],
  ["owl","Owl · Dark brown","Plus mascots"],
  ["macaw","Macaw · Blue","Plus mascots"],
  ["pig","Piggy · Pink","Plus mascots"],
  ["notebook","Notebook · Ruled paper and washi tape","Designs"],
  ["sampaguita","Sampaguita · Jasmine garland","Designs"],
  ["comic","Comic Pop · Bold ink and halftone","Designs"],
  ["starry","Starry Night · Stars and a crescent moon","Designs"],
  ["coquette","Coquette · Soft pink with hand-drawn flowers","Designs"],
  ["chrome","Chrome Plate · Polished metal","Designs"],
  ["goldfoil","Gold Foil · Foil-stamped gold","Designs"],
  ["gel","Gel Button · Glossy blue","Designs"],
  ["riso","Risograph · Two inks, slightly off","Designs"],
  ["halftone","Halftone Pop · Sunset with print dots","Designs"],
  ["pixel","8-Bit · Pixel corners","Designs"],
  ["denim","Denim · Gold stitching","Designs"],
  ["patch","Iron-On Patch · Embroidered badge","Designs"],
  ["kraft","Kraft Paper · Brown paper bag","Designs"],
  ["ticket","Ticket Stub · Notched cinema ticket","Designs"],
  ["milktea","Milk Tea · Brown sugar and pearls","Designs"],
  ["mangofloat","Mango Float · Graham, cream and mango","Designs"],
  ["sorbetes","Sorbetes · Ice cream cart colors","Designs"],
  ["graph","Graph Paper · Math notebook grid","Designs"],
  ["bunny","Bunny Ears · One ear flopped over","Designs"],
  ["manilabay","Manila Bay Sunset · Orange to violet","Pro designs"],
  ["rainy","Rainy Window · Drops on cool glass","Pro designs"],
  ["gumamela","Gumamela · A hibiscus on the corner","Pro designs"],
  ["chalkboard","Chalkboard · Green board, wood frame","Pro designs"],
  ["blueprint","Blueprint · Engineer blue","Pro designs"],
  ["marble","Marble · White stone, grey veins","Pro designs"],
  ["terminal","Terminal · Green type on black","Pro designs"],
  ["velvet","Velvet · Deep maroon sheen","Pro designs"],
  ["pearl","Pearl · Shifts color","Pro designs"],
  ["holo","Holo Sticker · Admins and moderators","Team designs"],
  ["neon","Neon Sign · Admins and moderators","Team designs"],
  ["kilig","Kaye · Blushing, hearts everywhere","Characters"],
  ["puyat","Pia · Eye bags and coffee","Characters"],
  ["marites","Marites · Mare, ano'ng latest?","Characters"],
  ["gigil","Gino · Squeezing the bubble","Characters"],
  ["lodi","Lance · Shades on, thumbs up","Characters"],
  ["petmalu","Pao · Star eyes, flexing","Characters"],
  ["sanaall","Sally · Big hopeful eyes","Characters"],
  ["hugot","Hugo · A tear and a broken heart","Characters"],
  ["charot","Charlie · Wink and a peace sign","Characters"],
  ["beshie","Bea · Waving with a bracelet","Characters"],
  ["coder","Cody · Glasses, laptop, one bug","Characters"],
  ["santa","Santa · Red suit, white fur trim","Christmas"],
  ["candycane","Candy Cane · Peppermint stripes","Christmas"],
  ["reindeer","Reindeer · Antlers and a red nose","Christmas"],
  ["parol","Parol · Lantern glow and a star","Christmas"],
  ["watercolor","Watercolor · Soft pink and peach washes","Streak Perks"],
  ["roseblossom","Rose Blossom · A rose blossom on the corner","Streak Perks"],
  ["rosevine","Rose Vine · Roses and leaves along the top","Streak Perks"],
  ["twilight","Twilight · Deep violet with tiny stars","Streak Perks"],
  ["morningsky","Morning Sky · Blue fading to pink, with a sun","Streak Perks"],
  ["eternal","Eternal · A gold frame and a laurel","Streak Perks"]];
// Pro skins that also dress the typing bubble, as the chat does.
const TYPING_SKINS = ["manilabay", "rainy", "gumamela", "chalkboard", "blueprint", "marble", "terminal", "velvet", "pearl"];
const COLORS = [["#e11d48", "Rose"], ["#f97316", "Amber"], ["#ca8a04", "Gold"], ["#16a34a", "Green"], ["#0d9488", "Teal"],
  ["#2563eb", "Blue"], ["#7c3aed", "Violet"], ["#db2777", "Pink"], ["#474747", "Aky's Charcoal"]];
const COLOR_FILL = { "#474747": "linear-gradient(135deg, #474747, #323232)" };


const ICONS = {
  userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  gem: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
  ellipsis: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  imagePlus: '<path d="M16 5h6"/><path d="M19 2v6"/><path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/><circle cx="9" cy="9" r="2"/>',
  send: '<path d="M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z"/><path d="M6 12h16"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  // The generator's own buttons and tabs.
  smilePlus: '<path d="M22 11v1a10 10 0 1 1-9-10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/><path d="M16 5h6"/><path d="M19 2v6"/>',
  reply: '<polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  keyboard: '<path d="M10 8h.01"/><path d="M12 12h.01"/><path d="M14 8h.01"/><path d="M16 12h.01"/><path d="M18 8h.01"/><path d="M6 8h.01"/><path d="M7 16h10"/><path d="M8 12h.01"/><rect width="20" height="16" x="2" y="4" rx="2"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  eyeOff: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  arrowUp: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  arrowDown: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  messagesSquare: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  messageCircle: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  palette: '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>',
};
const lucide = (name, size = 18, stroke = 2.2) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
// The chat room's own drawn icons (ConversationView / MessageRow).
const GAME_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.4 8h9.2c2 0 3.4 1.2 4 3.2l1 4.4c.5 2.2-1.9 3.8-3.5 2.3l-2.1-2H8l-2.1 2c-1.6 1.5-4-.1-3.5-2.3l1-4.4C4 9.2 5.4 8 7.4 8Z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M7.3 11.1v3.4M5.6 12.8H9M16.3 11.8h.01M18.2 14h.01" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
const VOICE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6.8 11.5a5.2 5.2 0 0 0 10.4 0M12 16.8V21M9 21h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const EMOJI_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.5 14.2c.8 1.5 2 2.2 3.5 2.2s2.7-.7 3.5-2.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/></svg>';

// ---- helpers ------------------------------------------------------------------------------

const $ = (id) => document.getElementById(id);
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const EMOJI_ONLY = /^(?:\p{Extended_Pictographic}|\p{Emoji_Component}|‍|️|\s)+$/u;
const isEmojiOnly = (text) => !!text.trim() && EMOJI_ONLY.test(text.trim()) && !/^[\d#*\s]+$/.test(text.trim());

/** "them: text {😆2❤️}" -> { mine, text, reactions } */
function parseScript(source) {
  return source.split(/\r?\n/).map((raw) => raw.trim()).filter(Boolean).map((line) => {
    const who = line.match(/^(me|you|ako|them|they|sila|partner)\s*:\s*/i);
    const mine = who ? /^(me|you|ako)/i.test(who[1]) : false;
    let text = who ? line.slice(who[0].length) : line;
    const reactions = {};
    const tail = text.match(/\{([^}]*)\}\s*$/);
    if (tail) {
      text = text.slice(0, tail.index).trim();
      for (const part of tail[1].matchAll(/(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic})*)(\d*)/gu)) {
        reactions[part[1]] = (reactions[part[1]] || 0) + (Number(part[2]) || 1);
      }
    }
    return { mine, text, reactions };
  });
}
function toScript(lines) {
  return lines.map(([who, text, reactions]) => {
    const r = reactions ? ` {${Object.entries(reactions).map(([e, n]) => e + (n > 1 ? n : "")).join("")}}` : "";
    return `${who}: ${text}${r}`;
  }).join("\n");
}
const fmtTime = (minutes) => {
  const h24 = Math.floor(minutes / 60) % 24, m = minutes % 60;
  const h = h24 % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${h24 < 12 ? "AM" : "PM"}`;
};


// The chat's song card icons: Solar Play and Music, the same paths as the site.
const PLAY_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke-width="1.5" aria-hidden="true" class="si"><path d="M21.4086 9.35258C23.5305 10.5065 23.5305 13.4935 21.4086 14.6474L8.59662 21.6145C6.53435 22.736 4 21.2763 4 18.9671L4 5.0329C4 2.72368 6.53435 1.26402 8.59661 2.38548L21.4086 9.35258Z" fill="currentColor" stroke="none"/></svg>';
const MUSIC_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke-width="1.5" aria-hidden="true" class="si"><path d="M10.0909 11.9629L19.3636 8.63087V14.1707C18.8126 13.8538 18.1574 13.67 17.4545 13.67C15.4964 13.67 13.9091 15.096 13.9091 16.855C13.9091 18.614 15.4964 20.04 17.4545 20.04C19.4126 20.04 21 18.614 21 16.855L21 7.49236C21 6.37238 21 5.4331 20.9123 4.68472C20.8999 4.57895 20.8852 4.4738 20.869 4.37569C20.7845 3.86441 20.6352 3.38745 20.347 2.98917C20.2028 2.79002 20.024 2.61055 19.8012 2.45628C19.7594 2.42736 19.716 2.39932 19.6711 2.3722L19.6621 2.36679C18.8906 1.90553 18.0233 1.93852 17.1298 2.14305C16.2657 2.34086 15.1944 2.74368 13.8808 3.23763L11.5963 4.09656C10.9806 4.32806 10.4589 4.52419 10.0494 4.72734C9.61376 4.94348 9.23849 5.1984 8.95707 5.57828C8.67564 5.95817 8.55876 6.36756 8.50501 6.81203C8.4545 7.22978 8.45452 7.7378 8.45455 8.33743V16.1307C7.90347 15.8138 7.24835 15.63 6.54545 15.63C4.58735 15.63 3 17.056 3 18.815C3 20.574 4.58735 22 6.54545 22C8.50355 22 10.0909 20.574 10.0909 18.815L10.0909 11.9629Z" fill="currentColor" stroke="none"/></svg>';
