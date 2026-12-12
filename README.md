# SintaChat Conversation Generator

A frontend-only tool for making chat screenshots for SintaChat's social media posts. It looks
like the real chat room because it uses the real chat room's styles, copied from sintachat.com.
There is no backend: nothing is sent anywhere.

## Use it

1. Open `index.html` in Chrome or Edge (double-click it).
2. Everything starts empty, with placeholders. Fill it in from the panel on the left. Pick a
   tab (Conversation, Partner, Bubbles, Extras, Look) and type straight into its fields:
   - **Conversation**: the messages as a chat thread. Pick Partner or You in the bar at the bottom,
     type, and press Enter or +. Type straight into any bubble to change it; tap it for its tools
     (switch who sends it, reaction and how many, reply to an earlier message, move up or down,
     remove). The picture button adds a photo: paste a direct link to an image. The music button adds a
     song: paste a Spotify song link, the title and cover come from it, type the artist. The preview
     shows the chat's song card, never the link.
   - **Keyboard shortcuts**: press Ctrl+/ (or the Shortcuts button at the bottom right) for the list.
     Every shortcut is Ctrl+key or Ctrl+Shift+key, so they work even while typing: Ctrl+Shift+1 to 5
     switch tabs, Ctrl+K writes a message, Ctrl+Up/Down picks one, Ctrl+Shift+Up/Down moves it,
     Ctrl+S downloads. On a Mac, Cmd works for Ctrl.
   - **Look**: dark or light theme, frame size (phone, story 9:16, post 4:5, square), and zoom.
     "Fit to screen" (the default) shrinks the phone to fit the window.
   - **Partner (header)**: nickname, school, vibe, interests, chat timer, Plus mark, and Online or Away.
   - **Bubbles**: your bubble (plain, any skin from the site, grouped as in its picker, or a chat color)
     and the partner's (plain or a skin). A partner wearing a Pro design types in that design too. As in the app, a chat color shows on your own bubbles only and tints
     the room.
   - **Extras**: "connected" note, time divider, SintaChat.com watermark, typing dots, the same-vibe
     line, the Loudspeaker bar (empty, an announcement, or hidden) and text sitting in the message bar.
     **Conversation Ended** turns the room into the real ended screen: choose who ended it, your star
     rating, and whether the conversation stays blurred. "You talked for" comes from the chat timer.
     In the preview you can also tap the stars and "Tap to see the conversation", as on the site.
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
- `captured.js`: the real room's Solar icons, header buttons, online and offline pills and Conversation
  Ended panel, copied from sintachat.com.
- `vendor/`: the chat room's stylesheets and fonts from sintachat.com. `assets/`: the images they use.

## Keeping it in step with the site

`vendor/`, `assets/` and `captured.js` are a copy taken on 2026-12-12 from a real chat on a local copy of
the site (same code as sintachat.com), including its ended sheet. The stylesheets are the four the chat room
loads, minified, in the order `room.html` lists them; fonts are in `vendor/media/`. `captured.js` also holds
the drawn bubble designs (`ART`), rendered from the site's own `SkinArt` component, and `shared.js` the site's
whole skin list. If the chat room's look changes on sintachat.com, copy all of them again, along with the
fonts' class names on `<html>` in `room.html` and `index.html`, which change with each build.

---

Made with ☕ & ❤️ by **@akiakyo**
