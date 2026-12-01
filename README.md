# 📚 Study WhatsApp Bot (multi-user)

## Run
```bash
npm install
cp .env.example .env     # ADMIN_PASS eka wenas karanna!
npm start                # http://localhost:3000
```
- Bot connect karanna: `http://localhost:3000`  (Pair code / QR)
- Admin panel: `http://localhost:3000/admin`  (login: .env eke ADMIN_USER / ADMIN_PASS)
- Node 18+ oni.

## Commands (prefix `.`)
| Command | Wada |
|---|---|
| `.add 5` | ada padam karapu hours add (15h+ = ⭐) |
| `.today` `.undo` | ada gana / last add eka ayin |
| `.growth` | pase dawas 7 chart + hodaid kiyala |
| `.exam 2027-03-15` `.exam` | exam date / dawas kiyd |
| `.daily 10` `.goal 2500` | daily min hours / total goal |
| `.todo add ..` `.todo` `.done 2` `.deltodo 2` `.cleartodo` | to-do list |
| `.level` `.levels` `.rank` | level, level list, rank list |
| `.menu` `.ping` | menu / ping |

Channels: **admin panel** eken witharai add/remove karanne (WhatsApp command nehe). Bots follow karanne nehe, aluth post ekakata react witharai.

Hamadama **6:00 AM (Sri Lanka)** exam ekata dawas message ekak enawa.

## Aluth command ekak
`commands/_template.js` copy karala `commands/` ekata danna (nama "_" walin patan nogannna). Save karama auto load wenawa — menu ekatath enawa.

## Files
```
index.js            server (port 3000) + API + admin routes
lib/manager.js      multi-user WhatsApp sessions (pair code / QR)
lib/handler.js      message -> command router + channel auto-react
lib/channels.js     channel follow / react
lib/scheduler.js    6 AM exam reminder
commands/*.js       okkoma commands
public/index.html   connect page      admin/admin.html  admin panel
data/               users + channels (JSON)   sessions/  WhatsApp auth
```
