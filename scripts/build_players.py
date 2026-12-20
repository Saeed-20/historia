#!/usr/bin/env python3
"""Build the all-players dataset for Historia.

Source: Joshua C. Fjelstul's World Cup Database (github.com/jfjelstul/worldcup),
men's tournaments 1930-2022. CSVs are read from the directory given as argv[1]:
players.csv, squads.csv, player_appearances.csv, goals.csv, bookings.csv,
tournaments.csv. Match appearances/bookings in that dataset start in 1970,
so `matches` is null for players whose World Cups were all before 1970.
Assists/notes for famous players are overlaid from frontend/src/players.json.
"""
import csv, json, sys, unicodedata, collections, pathlib

src = pathlib.Path(sys.argv[1])
root = pathlib.Path(__file__).resolve().parent.parent

def rows(name):
    return list(csv.DictReader(open(src / f"{name}.csv", encoding="utf-8")))

def norm(s):
    return "".join(c for c in unicodedata.normalize("NFKD", s.lower()) if not unicodedata.combining(c))

players = {r["player_id"]: r for r in rows("players") if r["female"] == "0"}
winners = {int(r["year"]): r["winner"] for r in rows("tournaments") if "Men's" in r["tournament_name"]}

squads = collections.defaultdict(list)
for r in rows("squads"):
    if "Men's" in r["tournament_name"]:
        squads[r["player_id"]].append(r)

apps = collections.defaultdict(list)
for r in rows("player_appearances"):
    if "Men's" in r["tournament_name"]:
        apps[r["player_id"]].append(r)

goals = collections.defaultdict(list)
for r in rows("goals"):
    if "Men's" in r["tournament_name"]:
        goals[r["player_id"]].append(r)

cards = collections.defaultdict(lambda: [0, 0])
for r in rows("bookings"):
    if "Men's" in r["tournament_name"]:
        cards[r["player_id"]][0] += int(r["yellow_card"]) + int(r["second_yellow_card"])
        cards[r["player_id"]][1] += int(r["red_card"]) + int(r["second_yellow_card"])

def display_name(p):
    given = "" if p["given_name"] == "not applicable" else p["given_name"]
    return f"{given} {p['family_name']}".strip()

famous = {norm(p["name"]): p for p in json.load(open(root / "frontend/src/players.json"))}
aliases = {"pele": "pele", "ronaldo nazario": "ronaldo", "son heung-min": "heung-min son"}
by_norm = {}
for pid, p in players.items():
    by_norm.setdefault(norm(display_name(p)), pid)
overlay = {}
for name, p in famous.items():
    pid = by_norm.get(name) or by_norm.get(aliases.get(name, ""))
    if pid:
        overlay[pid] = p
    else:
        print("no match for famous player:", p["name"])

POS = [("goal_keeper", "Goalkeeper"), ("defender", "Defender"),
       ("midfielder", "Midfielder"), ("forward", "Forward")]

out = []
for pid, p in players.items():
    sq = sorted(squads.get(pid, []), key=lambda r: r["tournament_id"])
    if not sq:
        continue
    years = sorted({int(r["tournament_id"].split("-")[1]) for r in sq})
    teams = []
    for r in sq:
        if r["team_name"] not in teams:
            teams.append(r["team_name"])
    ap = apps.get(pid, [])
    gl = [g for g in goals.get(pid, []) if g["own_goal"] == "0"]
    titles = sum(1 for r in sq
                 if winners.get(int(r["tournament_id"].split("-")[1])) == r["team_name"])
    rec = {
        "name": display_name(p),
        "team": " / ".join(teams),
        "position": " / ".join(label for key, label in POS if p[key] == "1") or "Player",
        "birthDate": p["birth_date"] or None,
        "worldCups": len(years),
        "years": years,
        "matches": len(ap) if ap else None,
        "starts": sum(int(r["starter"]) for r in ap) if ap else None,
        "subApps": sum(int(r["substitute"]) for r in ap) if ap else None,
        "goals": len(gl),
        "penaltyGoals": sum(int(g["penalty"]) for g in gl),
        "yellowCards": cards[pid][0] if ap else None,
        "redCards": cards[pid][1] if ap else None,
        "titles": titles,
    }
    if years[0] < 1970:
        # Appearance/card records start in 1970, so partial counts would mislead.
        rec["matches"] = rec["starts"] = rec["subApps"] = None
        rec["yellowCards"] = rec["redCards"] = None
    if pid in overlay:
        rec["assists"] = overlay[pid].get("assists")
        rec["note"] = overlay[pid].get("note")
        if rec["matches"] is None:
            rec["matches"] = overlay[pid].get("matches")
    out.append(rec)

out.sort(key=lambda r: (-r["goals"], -r["worldCups"], r["name"]))
for dest in [root / "frontend/src/allPlayers.json", root / "backend/allPlayers.json"]:
    dest.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(dest, len(out), "players,", dest.stat().st_size // 1024, "KB")
messi = next(r for r in out if r["name"] == "Lionel Messi")
print("Messi check:", messi)
