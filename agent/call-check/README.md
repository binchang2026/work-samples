# call-check: why did this video or voice call drop? (reads a webrtc-internals dump)

Support teams ask people for a "WebRTC dump" when a browser call goes bad. Then someone has to read it. This tool does: how often the call dropped, how long nothing really arrived, whether it healed alone or needed a restart, silent gaps nobody logged, lost packets, delay, the route, and what to look at first. One file, Node 18 or newer, no packages, no network. Nothing leaves your computer, and no network address comes back in the answer.

## The browser's own state hides most of a drop

We cut the network of a real Chrome call for 7.0 seconds. Chrome's log says "disconnected" for 0.4 seconds, because it needed 6.7 seconds to notice. The person heard nothing for 7. This tool counts from the last packet that arrived: 7.1 seconds. A cut of 3 seconds does not show in the state at all; here it is listed as a silent gap.

## Use it

**Claude Code:** one line, then ask "why did this call drop?" and name the file:

```
/plugin install call-check --marketplace binchang2026/work-samples
```

**Command line:**

```
curl -O https://binchang2026.github.io/work-samples/agent/call-check/call-check.js
node call-check.js --call check_call '{"path":"/downloads/webrtc_internals_dump.gz"}'
```

**MCP server**, limited to the folders you name:

```json
{"mcpServers":{"call-check":{"command":"node","args":["/path/to/call-check.js","/path/to/dumps"]}}}
```

Input, output and limits: `https://binchang2026.github.io/work-samples/agent/call-check/tools.json`

## How to save the dump

1. In Chrome or Edge open `chrome://webrtc-internals` in a second tab **before** the call starts.
2. Have the call in the first tab. Leave the second one open.
3. After the trouble, go to the second tab, open "Create a WebRTC-Internals dump" and download it.

The dump holds network addresses and device names. Send it only to people you trust with that.

## How it was checked

Four real calls between two ends in Chromium 159, over a relay where we cut the network, lost packets and added delay on purpose, so the right answer was known. Both ends of each call were read: all eight answers named every cut, within 1.6 seconds of when it began and how long it lasted, and said whether the browser had noticed it. A clean call raised nothing. A stretch with 12% loss and 150 milliseconds of delay each way was found with 10.4% and 302 there and back. 240 damaged dumps gave an answer or a clear refusal, with no crash.

It has not seen a dump from a real Meet, Teams or contact centre call yet. If it reads yours wrong, [say so](https://binchang2026.github.io/work-samples/?s=agent), that is free and it helps.

## Limits

One dump shows one side of the call. Counters come about once a second. Desktop apps do not appear in webrtc-internals. It reads the format current Chrome saves, which begins with `RTCStatsDump`, not the older single JSON object. It cannot see which router, provider or server failed.

中文：開會一直斷線？在 Chrome 先開 chrome://webrtc-internals 再開會，斷了之後把紀錄存下來交給它，會說斷了幾次、真的安靜了幾秒、是自己好的還是要重連、先檢查哪裡。

Free to use. © Bin Chang, industrial engineer.
