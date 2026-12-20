// Famous World Cup players and their World Cup career stats
const players = [
  {"name": "Lionel Messi", "team": "Argentina", "worldCups": 6, "years": "2006-2026", "matches": 34, "goals": 21, "assists": 12, "titles": 1, "note": "Champion in 2022, runner-up in 2026; 21 World Cup goals in a record 34 matches."},
  {"name": "Cristiano Ronaldo", "team": "Portugal", "worldCups": 6, "years": "2006-2026", "matches": 27, "goals": 11, "assists": 2, "titles": 0, "note": "Scored at six different World Cups, from 2006 to 2026."},
  {"name": "Kylian Mbappe", "team": "France", "worldCups": 3, "years": "2018-2026", "matches": 22, "goals": 22, "assists": 3, "titles": 1, "note": "All-time World Cup top scorer with 22 goals. Golden Boot in 2022 and 2026."},
  {"name": "Pele", "team": "Brazil", "worldCups": 4, "years": "1958-1970", "matches": 14, "goals": 12, "assists": 10, "titles": 3, "note": "Only player to win three World Cups."},
  {"name": "Diego Maradona", "team": "Argentina", "worldCups": 4, "years": "1982-1994", "matches": 21, "goals": 8, "assists": 8, "titles": 1, "note": "Single-handedly inspired Argentina to the 1986 title."},
  {"name": "Miroslav Klose", "team": "Germany", "worldCups": 4, "years": "2002-2014", "matches": 24, "goals": 16, "assists": 5, "titles": 1, "note": "16 World Cup goals, the record until Kylian Mbappe passed it in 2026."},
  {"name": "Ronaldo Nazario", "team": "Brazil", "worldCups": 4, "years": "1994-2006", "matches": 19, "goals": 15, "assists": 4, "titles": 2, "note": "Golden Boot and champion in 2002 with both final goals."},
  {"name": "Gerd Muller", "team": "West Germany", "worldCups": 2, "years": "1970-1974", "matches": 13, "goals": 14, "assists": 5, "titles": 1, "note": "Scored the winning goal in the 1974 final."},
  {"name": "Just Fontaine", "team": "France", "worldCups": 1, "years": "1958", "matches": 6, "goals": 13, "assists": 2, "titles": 0, "note": "Most goals in a single World Cup: 13 in 1958."},
  {"name": "Harry Kane", "team": "England", "worldCups": 3, "years": "2018-2026", "matches": 18, "goals": 14, "assists": 3, "titles": 0, "note": "England's all-time World Cup top scorer with 14 goals."},
  {"name": "Neymar", "team": "Brazil", "worldCups": 4, "years": "2014-2026", "matches": 15, "goals": 9, "assists": 4, "titles": 0, "note": "Brazil's star of the 2014 home World Cup."},
  {"name": "Luka Modric", "team": "Croatia", "worldCups": 5, "years": "2006-2026", "matches": 23, "goals": 2, "assists": 2, "titles": 0, "note": "Golden Ball in 2018 as Croatia reached their first final."},
  {"name": "Zinedine Zidane", "team": "France", "worldCups": 3, "years": "1998-2006", "matches": 12, "goals": 5, "assists": 3, "titles": 1, "note": "Two headers won the 1998 final; sent off in the 2006 final."},
  {"name": "Thomas Muller", "team": "Germany", "worldCups": 4, "years": "2010-2022", "matches": 19, "goals": 10, "assists": 6, "titles": 1, "note": "Golden Boot in 2010, champion in 2014."},
  {"name": "Antoine Griezmann", "team": "France", "worldCups": 3, "years": "2014-2022", "matches": 19, "goals": 7, "assists": 5, "titles": 1, "note": "Key player in France's 2018 title and 2022 final run."},
  {"name": "Luis Suarez", "team": "Uruguay", "worldCups": 4, "years": "2010-2022", "matches": 16, "goals": 7, "assists": 4, "titles": 0, "note": "Famous handball saved Uruguay in the 2010 quarter-final."},
  {"name": "James Rodriguez", "team": "Colombia", "worldCups": 3, "years": "2014-2026", "matches": 13, "goals": 6, "assists": 4, "titles": 0, "note": "Golden Boot in 2014 with a stunning volley vs Uruguay."},
  {"name": "Ronaldinho", "team": "Brazil", "worldCups": 2, "years": "2002-2006", "matches": 10, "goals": 2, "assists": 3, "titles": 1, "note": "Champion in 2002, famous free-kick vs England."},
  {"name": "Mohamed Salah", "team": "Egypt", "worldCups": 2, "years": "2018-2026", "matches": 7, "goals": 3, "assists": 0, "titles": 0, "note": "Scored both of Egypt's goals at Russia 2018."},
  {"name": "Son Heung-min", "team": "South Korea", "worldCups": 4, "years": "2014-2026", "matches": 13, "goals": 3, "assists": 1, "titles": 0, "note": "South Korea's record World Cup scorer and appearance maker: 13 matches across four tournaments."},
];
module.exports = players;
