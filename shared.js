/* Shared by the control panel (app.js) and the chat room preview (room.js). SintaChat Conversation Generator -- a frontend-only mock of the chat room for social posts.
 *
 * The preview is built from the same class names the real chat room renders (MessageRow,
 * ConversationView), and styled by the real chat stylesheets copied from sintachat.com into
 * vendor/. Nothing here talks to a server: edit the script on the left or press "Generate random",
 * then take a screenshot of the phone frame. */

// ---- data ---------------------------------------------------------------------------------

const VIBES = ["Chill", "Need Advice", "Rant", "Study Talk", "Make Friends", "Random"];
const INTERESTS = ["Gaming", "School", "Relationships", "Music", "Movies", "Tech", "Sports", "Memes", "Study", "Random"];
const REACTIONS = ["❤️", "😆", "😮", "😢", "😭", "😡", "👍"];
const NAMES = ["isse", "azi", "shang", "Femboy", "jajaa", "candy", "pan", "totga", "yuh", "siken", "l_moa", "Ehed", "Shene",
  "kape", "mochi", "Anonymous Isko", "sleepyhead", "bunso", "ate girl", "kuya", "taho", "matcha", "pancit", "lowkey", "rin", "yel"];
const SCHOOLS = ["PUP Sta. Mesa", "UST", "DLSU", "Ateneo de Manila", "UP Diliman", "FEU", "Mapúa", "PLM", "UE Manila", "NU Manila",
  "TIP QC", "Adamson", "San Beda", "UP Los Baños", "PUP Taguig", "Other school / Rather not say"];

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

// Conversation packs for "Generate random". Clean, friendly, the way students actually chat.
// Each line: [who, text, reactions?]. "me" is the person taking the screenshot.
const PACKS = [
  { vibe: "Chill", interests: ["Music"], lines: [
    ["them", "hiii"], ["me", "hello! anong ginagawa mo ngayon?"], ["them", "nagpapahinga lang after class 😮‍💨"],
    ["me", "same, ang haba ng araw ko"], ["them", "ano pinapakinggan mo lately?"], ["me", "puro OPM, Cup of Joe tsaka Dilaw"],
    ["them", "WAIT same taste tayo 😭", { "😆": 1 }], ["them", "Multo or Tingin?"], ["me", "Tingin syempre 🫶", { "❤️": 1 }] ] },
  { vibe: "Study Talk", interests: ["Study", "School"], lines: [
    ["me", "uy may exam ka rin ba bukas?"], ["them", "oo 😭 calculus pa"], ["me", "hala parehas tayo ng pasakit"],
    ["them", "sana all nakakaintindi ng limits", { "😆": 1 }], ["me", "tara sabay tayo mag review dito"],
    ["them", "sige! ikaw sa derivatives, ako sa moral support"], ["me", "deal 🤝", { "👍": 1 }], ["them", "kaya natin 'to"] ] },
  { vibe: "Rant", interests: ["School"], lines: [
    ["them", "pwede ako mag rant saglit?"], ["me", "go lang, nakikinig ako"], ["them", "group mate ko di nag reply for 3 days"],
    ["them", "tapos biglang 'guys ano na progress?' 🙂"], ["me", "HAHAHA classic", { "😆": 1 }], ["me", "ilagay mo na lang sa peer eval"],
    ["them", "yan na nga plano ko 😤"], ["them", "thank you sa pakikinig ha, gumaan loob ko", { "❤️": 1 }], ["me", "anytime! 🫶"] ] },
  { vibe: "Need Advice", interests: ["Relationships"], lines: [
    ["them", "need ko advice 😭"], ["me", "sige ano yun?"], ["them", "may crush ako sa org namin pero ang shy ko"],
    ["me", "kausapin mo muna about org stuff"], ["me", "para natural lang"], ["them", "omg oo nga no", { "😮": 1 }],
    ["them", "bakit di ko naisip yun"], ["me", "update mo ko ha 👀"], ["them", "promise! thank youuu", { "❤️": 1 }] ] },
  { vibe: "Make Friends", interests: ["Gaming"], lines: [
    ["me", "hello! anong games mo?"], ["them", "ML tsaka Valorant"], ["me", "uy ML din ako, anong rank mo?"],
    ["them", "epic 3 forever 😭", { "😭": 1 }], ["me", "HAHAHA same struggle"], ["them", "duo tayo minsan"],
    ["me", "sige! tara UNO muna dito habang wala pa"], ["them", "game 🃏", { "👍": 1 }] ] },
  { vibe: "Random", interests: ["Memes"], lines: [
    ["them", "random question"], ["me", "go"], ["them", "pancit canton or lucky me beef na lang?"],
    ["me", "pancit canton kalamansi, walang tatalo"], ["them", "RESPECT", { "👍": 1 }], ["me", "ikaw?"],
    ["them", "chilimansi tapos may itlog 🍳"], ["me", "ay level up ka pala", { "😆": 1 }], ["them", "😌"] ] },
  { vibe: "Chill", interests: ["Movies"], lines: [
    ["me", "may napanood ka bang maganda lately?"], ["them", "kakatapos ko lang ng Hello, Love, Again"], ["me", "umiyak ka?"],
    ["them", "sobra 😭", { "😢": 1 }], ["me", "ako rin grabe"], ["them", "next naman natin comedy please"],
    ["me", "HAHAHA sige ikaw pumili"], ["them", "deal! 🍿", { "❤️": 1 }] ] },
  { vibe: "Make Friends", interests: ["Sports"], lines: [
    ["them", "hello! taga saan ka?"], ["me", "Manila lang, ikaw?"], ["them", "QC! sports fan ka ba?"],
    ["me", "volleyball! nanood ka ng UAAP?"], ["them", "OO grabe yung last set", { "😮": 1 }], ["me", "ang lakas ng sigaw ko non 😭"],
    ["them", "HAHAHA sabay tayo manood next game", { "😆": 1 }], ["me", "game!"] ] },
];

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
  dices: '<rect width="12" height="12" x="2" y="10" rx="2" ry="2"/><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"/><path d="M6 18h.01"/><path d="M10 14h.01"/><path d="M15 6h.01"/><path d="M18 9h.01"/>',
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
const pick = (list) => list[Math.floor(Math.random() * list.length)];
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

