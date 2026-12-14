# SintaChat Conversation Generator

A frontend-only tool for making chat screenshots for SintaChat's social media posts. It looks
like the real chat room because it uses the real chat room's styles, copied from sintachat.com.
There is no backend. The only outside requests are Spotify's public song info, when you paste a song link,
and the pictures you paste links to.

Live at **https://conversation.sintachat.com**.

![The generator in dark mode: the conversation as a chat thread on the left, the phone preview on the right](docs/screenshots/conversation-dark.png)

## Use it

1. Open https://conversation.sintachat.com, or `index.html` in Chrome or Edge (double-click it).
2. Everything starts empty, with placeholders. Fill it in from the panel on the left. Pick a
   tab (Conversation, Partner, Bubbles, Extras, Look) and type straight into its fields:
   - **Conversation**: the messages as a chat thread. Pick Partner or You in the bar at the bottom,
     type, and press Enter or +. Type straight into any bubble to change it; tap it for its tools
     (switch who sends it, reaction and how many, reply to an earlier message, move up or down,
     remove).
   - **Photos**: the picture button adds a photo. Paste a direct link to an image (one ending in
     .jpg or .png, not a Facebook or Drive page).
   - **Songs**: the music button adds a song. Paste a Spotify song link; the title and cover come
     from it, and you type the artist. The preview shows the chat's song card, never the link.
   - **Partner (header)**: nickname, school, vibe, interests, chat timer, Plus mark, and Online or Away.
   - **Bubbles**: your bubble (plain, any skin from the site, grouped as in its picker, or a chat color)
     and the partner's (plain or a skin). A partner wearing a Pro design types in that design too. As
     in the app, a chat color shows on your own bubbles only and tints the room.
   - **Extras**: "connected" note, time divider, SintaChat.com watermark, typing dots, the same-vibe
     line, the Loudspeaker bar (empty, an announcement, or hidden) and text sitting in the message bar.
     **Conversation Ended** turns the room into the real ended screen: choose who ended it, your star
     rating, and whether the conversation stays blurred. "You talked for" comes from the chat timer.
     In the preview you can also tap the stars and "Tap to see the conversation", as on the site.
   - **Look**: dark or light theme, frame size (phone, story 9:16, post 4:5, square), and zoom.
     "Fit to screen" (the default) shrinks the phone to fit the window.
3. Press **Hide for screenshot**, then take the screenshot. Press **Esc** (or "Show tools") to get the
   panel back.

| Light mode with a photo | A message's tools |
|---|---|
| ![Light mode with a photo message](docs/screenshots/conversation-light.png) | ![A picked message with its tools: who sends it, reaction, reply, move and remove](docs/screenshots/message-tools.png) |

| Conversation Ended | On a phone |
|---|---|
| ![The Conversation Ended screen](docs/screenshots/conversation-ended.png) | <img src="docs/screenshots/phone.png" alt="The generator on a phone" width="260"> |

**Download image** saves the phone frame as a PNG. Chrome or Edge asks once to share this tab;
choose "Allow" (or "Share"). The image comes out at your screen's resolution, so for a sharper one,
zoom the browser in first (Ctrl and +) and set Zoom to "Fit to screen".

For a manual screenshot instead, set **Zoom** to 150% or 200% for a sharper image.

## Keyboard shortcuts

Press **Ctrl+/** or the **Shortcuts** button at the bottom right for the list. Every shortcut is
Ctrl+key or Ctrl+Shift+key, so they work even while typing. On a Mac, Cmd works for Ctrl.

| Keys | Does |
|---|---|
| Ctrl+Shift+1 to 5 | Switch tabs |
| Ctrl+K | Write a new message |
| Ctrl+Shift+P | Switch Partner / You (the picked message, or new ones) |
| Ctrl+Shift+F / Ctrl+Shift+M | Add a photo / a song |
| Ctrl+Shift+L | Dark or light |
| Ctrl+Shift+H | Hide the tools (Esc brings them back) |
| Ctrl+S | Download image |
| Ctrl+/ | Show the list |
| Ctrl+Up / Down | Pick a message |
| Ctrl+Shift+Up / Down | Move the picked message |
| Ctrl+E | Edit the picked message |
| Ctrl+Shift+E | Reaction |
| Ctrl+' | Reply |
| Ctrl+Shift+Backspace | Remove |
| Esc | Put the tools away |

![The keyboard shortcuts list](docs/screenshots/keyboard-shortcuts.png)

## Files

- `index.html`, `app.js`, `generator.css`: the panel and the page around the phone.
- `room.html`, `room.js`, `room.css`: the chat room preview, shown in an iframe the size of the
  phone frame (the chat styles lay themselves out by screen width, so the frame has to be its own
  little screen).
- `shared.js`: the skins, colors and icons used by both.
- `captured.js`: the real room's Solar icons, header buttons, online and offline pills and Conversation
  Ended panel, copied from sintachat.com.
- `vendor/`: the chat room's stylesheets and fonts from sintachat.com. `assets/`: the images they use.
- `docs/screenshots/`: the pictures in this README (kept off the live site by `.assetsignore`).

## Keeping it in step with the site

`vendor/`, `assets/` and `captured.js` are a copy taken from a real chat on a local copy of the site (same
code as sintachat.com), including its ended sheet: first on 2026-12-12, and the stylesheets, message bar,
replies and photos again on 2026-12-15. The stylesheets are the ones the chat room loads, minified and
joined in the order it loads them: `room-1.css` is the site-wide part (the generator's panel uses it too)
and `room-2.css` the room's own; fonts are in `vendor/media/`. A production build now splits its styles
into many small files, so join them in load order into these two (the site-wide part ends with the
Christmas scene's `.home-ed-col` rule). `captured.js` also holds
the drawn bubble designs (`ART`), rendered from the site's own `SkinArt` component, and `shared.js` the site's
whole skin list. If the chat room's look changes on sintachat.com, copy all of them again, along with the
fonts' class names on `<html>` in `room.html` and `index.html`, which change with each build.

---

Made with ☕ & ❤️ by **@akiakyo**
