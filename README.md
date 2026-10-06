# SintaChat Conversation Generator

A frontend-only tool for making chat screenshots for SintaChat's social media posts. It looks
like the real chat room because it uses the real chat room's styles, copied from sintachat.com.
There is no backend: nothing is sent anywhere.

## Use it

1. Open `index.html` in Chrome or Edge (double-click it).
2. Press **🎲 Generate random** for a new conversation, or edit it with the ribbon at the top. Pick a
   tab (Conversation, Partner, Bubbles, Extras, Look) and type straight into its fields:
   - **Look**: dark or light theme, frame size (phone, story 9:16, post 4:5, square), and zoom.
     "Fit to screen" (the default) shrinks the phone to fit the window.
   - **Partner (header)**: nickname, school, vibe, interests, chat timer, Plus badge, online dot.
   - **Bubbles**: your bubble (plain, a premium skin, or a chat color) and the partner's
     (plain or a premium skin). As in the app, a chat color shows on your own bubbles only and tints
     the room.
   - **Extras**: "connected" note, time divider, SintaChat.com watermark, typing dots, Loudspeaker,
     the same-vibe line, and text sitting in the message bar.
   - **Conversation**: one row per message. **＋ Add partner** and **＋ Add you** add a row; tap
     the Partner / You label to switch who sends it; pick a reaction and how many (×1–×3); ↑ ↓ to
     reorder, ✕ to remove.
3. Press **Hide for screenshot**, then take the screenshot. Press **Esc** (or "Show tools") to get the
   ribbon back.

**⬇ Download image** saves the phone frame as a PNG. Chrome or Edge asks once to share this tab;
choose "Allow" (or "Share"). The image comes out at your screen's resolution, so for a sharper one,
zoom the browser in first (Ctrl and +) and set Zoom to "Fit to screen".

For a manual screenshot instead, set **Zoom** to 150% or 200% for a sharper image.

## Files

- `index.html`, `app.js`, `generator.css`: the ribbon and the page around the phone.
- `room.html`, `room.js`, `room.css`: the chat room preview, shown in an iframe the size of the
  phone frame (the chat styles lay themselves out by screen width, so the frame has to be its own
  little screen).
- `shared.js`: the conversation packs, names, schools, skins and colors used by both.
- `vendor/`: the chat room's stylesheets and fonts from sintachat.com. `assets/`: the images they use.

## Keeping it in step with the site

`vendor/` is a copy taken on 2026-10-06. If the chat room's look changes on sintachat.com, the
stylesheets here need copying again from the site's latest build.

---

Made with ☕ & ❤️ by **@akiakyo**
