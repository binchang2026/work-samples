---
name: why-did-the-call-drop
description: Read a webrtc-internals dump from Chrome or Edge and say why a video or voice call in the browser dropped, froze or broke up - number of drops, seconds without sound, whether it reconnected by itself, packet loss, delay, relay or direct route, processor or bandwidth limits. Use when someone has a file such as webrtc_internals_dump.gz or .txt, reports that Google Meet, Teams, Webex or contact centre calls in the browser keep disconnecting, or debugs reconnects in their own WebRTC app.
---

# Why did the call drop?

One file, Node 18 or newer, no network.

1. No dump yet? Tell the user: open `chrome://webrtc-internals` in a second tab before the next call, leave it open, and after the trouble choose "Create a WebRTC-Internals dump" there. Without it there is nothing to read. Desktop apps do not appear in it.
2. Read it:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/call-check.js" --call check_call '{"path":"/full/path/webrtc_internals_dump.gz"}'
   ```

## How to report it

- First `seconds_without_anything` and the number of drops. Then `look_at_first`, in its order.
- `state_says_seconds` is what the browser logged; `nothing_arrived_seconds` is what the person went through. Report the second one, and explain the difference when it is large.
- `came_back`: "by itself" points to the network, "after a restart" and "no" point to the app, which should restart ICE sooner.
- When `receives_media` is false, this connection only sent. Look at the other connections in `calls` for what the user heard.
- Say what one dump cannot show: which router, provider or server failed.
- The dump holds network addresses. Do not paste it anywhere.
