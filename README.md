# UCL-HACK — GetSetGo

**A Move-track website for planning a journey and finding people walking or cycling the same way.**

## Run the website with group chat

Start the included Python server:

```powershell
python server.py
```

Then open `http://localhost:8000`. The chat is grouped by trip and syncs between browsers connected to this same running server. Messages are held in server memory and disappear when the server restarts.

To let other people use the chat, they must open the same server URL. For a remote audience, deploy `server.py` to a public host and serve the HTML from that same origin. GitHub Pages by itself hosts only the static page and cannot relay chat messages.

## Standalone HTML

Open `index.html` directly to use the route planner and sample groups without installing anything. Chat switches to local-preview mode; messages stay in that browser and are not delivered to other devices.

## Prototype limits

- Group profiles, memberships, and departures are sample data.
- Chat rooms do not authenticate or verify group membership. Use nicknames and do not share private contact details.
- Distance and journey times are rough estimates, not turn-by-turn directions.

## Source credit

The initial commute-advisor project was adapted from [hus1643/GetSetGo](https://github.com/hus1643/GetSetGo) with the author's permission. The current responsive page and group chat are the UCL-HACK prototype.
