"""Holt einmal täglich Streamplan und meistgesehenen Clip von Twitch (läuft als GitHub Action).
Braucht die Repo-Secrets TWITCH_CLIENT_ID und TWITCH_CLIENT_SECRET. Ohne Secrets passiert nichts."""
import json, os, sys, urllib.request, urllib.parse, urllib.error

LOGIN = "janeli301"
CID, SEC = os.environ.get("TWITCH_CLIENT_ID", ""), os.environ.get("TWITCH_CLIENT_SECRET", "")
if not CID or not SEC:
    print("Keine Twitch-Secrets gesetzt, nichts zu tun."); sys.exit(0)

def post(url, daten):
    req = urllib.request.Request(url, data=urllib.parse.urlencode(daten).encode(), method="POST")
    return json.load(urllib.request.urlopen(req, timeout=30))

token = post("https://id.twitch.tv/oauth2/token", {"client_id": CID, "client_secret": SEC, "grant_type": "client_credentials"})["access_token"]

def get(pfad, **p):
    req = urllib.request.Request("https://api.twitch.tv/helix/" + pfad + "?" + urllib.parse.urlencode(p),
                                 headers={"Client-Id": CID, "Authorization": "Bearer " + token})
    try:
        return json.load(urllib.request.urlopen(req, timeout=30))
    except urllib.error.HTTPError as e:
        if e.code == 404:  # z.B. kein Streamplan angelegt
            return {}
        raise

uid = get("users", login=LOGIN)["data"][0]["id"]
aus = {"plan": [], "pause": None, "clip": None}

sch = (get("schedule", broadcaster_id=uid, first=20).get("data") or {})
for s in sch.get("segments") or []:
    aus["plan"].append({"start": s["start_time"], "titel": s.get("title") or "",
                        "kategorie": (s.get("category") or {}).get("name") or "",
                        "faellt_aus": bool(s.get("canceled_until"))})
if sch.get("vacation"):
    aus["pause"] = sch["vacation"].get("end_time")

clips = get("clips", broadcaster_id=uid, first=1).get("data") or []
if clips:
    c = clips[0]
    os.makedirs("data", exist_ok=True)
    urllib.request.urlretrieve(c["thumbnail_url"], "data/clip.jpg")
    aus["clip"] = {"id": c["id"], "titel": c["title"], "aufrufe": c["view_count"], "bild": "/data/clip.jpg"}

alt = open("data/twitch.json", encoding="utf-8").read() if os.path.exists("data/twitch.json") else ""
neu = json.dumps(aus, ensure_ascii=False, indent=1) + "\n"
if neu != alt:
    open("data/twitch.json", "w", encoding="utf-8").write(neu)
print("Streams:", len(aus["plan"]), "| Clip:", aus["clip"]["titel"] if aus["clip"] else "-")
