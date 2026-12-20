// Past FIFA World Cup winners data
const worldCups = [
  { year:1930, host:"Uruguay", winner:"Uruguay", runnerUp:"Argentina", finalScore:"4-2", topScorer:"Guillermo Stabile", topScorerGoals:8, playerOfTournament:null, bestGoalkeeper:null },
  { year:1934, host:"Italy", winner:"Italy", runnerUp:"Czechoslovakia", finalScore:"2-1 (aet)", topScorer:"Oldrich Nejedly", topScorerGoals:5, playerOfTournament:null, bestGoalkeeper:null },
  { year:1938, host:"France", winner:"Italy", runnerUp:"Hungary", finalScore:"4-2", topScorer:"Leonidas", topScorerGoals:7, playerOfTournament:null, bestGoalkeeper:null },
  { year:1950, host:"Brazil", winner:"Uruguay", runnerUp:"Brazil", finalScore:"2-1", topScorer:"Ademir", topScorerGoals:9, playerOfTournament:null, bestGoalkeeper:null },
  { year:1954, host:"Switzerland", winner:"West Germany", runnerUp:"Hungary", finalScore:"3-2", topScorer:"Sandor Kocsis", topScorerGoals:11, playerOfTournament:null, bestGoalkeeper:null },
  { year:1958, host:"Sweden", winner:"Brazil", runnerUp:"Sweden", finalScore:"5-2", topScorer:"Just Fontaine", topScorerGoals:13, playerOfTournament:null, bestGoalkeeper:null },
  { year:1962, host:"Chile", winner:"Brazil", runnerUp:"Czechoslovakia", finalScore:"3-1", topScorer:"Garrincha, Vava, Leonel Sanchez, Florian Albert, Valentin Ivanov, Drazan Jerkovic", topScorerGoals:4, playerOfTournament:null, bestGoalkeeper:null },
  { year:1966, host:"England", winner:"England", runnerUp:"West Germany", finalScore:"4-2 (aet)", topScorer:"Eusebio", topScorerGoals:9, playerOfTournament:null, bestGoalkeeper:null },
  { year:1970, host:"Mexico", winner:"Brazil", runnerUp:"Italy", finalScore:"4-1", topScorer:"Gerd Muller", topScorerGoals:10, playerOfTournament:null, bestGoalkeeper:null },
  { year:1974, host:"West Germany", winner:"West Germany", runnerUp:"Netherlands", finalScore:"2-1", topScorer:"Grzegorz Lato", topScorerGoals:7, playerOfTournament:null, bestGoalkeeper:null },
  { year:1978, host:"Argentina", winner:"Argentina", runnerUp:"Netherlands", finalScore:"3-1 (aet)", topScorer:"Mario Kempes", topScorerGoals:6, playerOfTournament:null, bestGoalkeeper:null },
  { year:1982, host:"Spain", winner:"Italy", runnerUp:"West Germany", finalScore:"3-1", topScorer:"Paolo Rossi", topScorerGoals:6, playerOfTournament:"Paolo Rossi", bestGoalkeeper:null },
  { year:1986, host:"Mexico", winner:"Argentina", runnerUp:"West Germany", finalScore:"3-2", topScorer:"Gary Lineker", topScorerGoals:6, playerOfTournament:"Diego Maradona", bestGoalkeeper:null },
  { year:1990, host:"Italy", winner:"West Germany", runnerUp:"Argentina", finalScore:"1-0", topScorer:"Salvatore Schillaci", topScorerGoals:6, playerOfTournament:"Salvatore Schillaci", bestGoalkeeper:null },
  { year:1994, host:"USA", winner:"Brazil", runnerUp:"Italy", finalScore:"0-0 (3-2 pens)", topScorer:"Oleg Salenko, Hristo Stoichkov", topScorerGoals:6, playerOfTournament:"Romario", bestGoalkeeper:"Michel Preud'homme" },
  { year:1998, host:"France", winner:"France", runnerUp:"Brazil", finalScore:"3-0", topScorer:"Davor Suker", topScorerGoals:6, playerOfTournament:"Ronaldo", bestGoalkeeper:"Fabien Barthez" },
  { year:2002, host:"Korea / Japan", winner:"Brazil", runnerUp:"Germany", finalScore:"2-0", topScorer:"Ronaldo", topScorerGoals:8, playerOfTournament:"Oliver Kahn", bestGoalkeeper:"Oliver Kahn" },
  { year:2006, host:"Germany", winner:"Italy", runnerUp:"France", finalScore:"1-1 (5-3 pens)", topScorer:"Miroslav Klose", topScorerGoals:5, playerOfTournament:"Zinedine Zidane", bestGoalkeeper:"Gianluigi Buffon" },
  { year:2010, host:"South Africa", winner:"Spain", runnerUp:"Netherlands", finalScore:"1-0 (aet)", topScorer:"Thomas Muller, David Villa, Wesley Sneijder, Diego Forlan", topScorerGoals:5, topScorerNote:"5 goals each · Golden Boot: Thomas Muller (more assists)", playerOfTournament:"Diego Forlan", bestGoalkeeper:"Iker Casillas" },
  { year:2014, host:"Brazil", winner:"Germany", runnerUp:"Argentina", finalScore:"1-0 (aet)", topScorer:"James Rodriguez", topScorerGoals:6, playerOfTournament:"Lionel Messi", bestGoalkeeper:"Manuel Neuer" },
  { year:2018, host:"Russia", winner:"France", runnerUp:"Croatia", finalScore:"4-2", topScorer:"Harry Kane", topScorerGoals:6, playerOfTournament:"Luka Modric", bestGoalkeeper:"Thibaut Courtois" },
  { year:2022, host:"Qatar", winner:"Argentina", runnerUp:"France", finalScore:"3-3 (4-2 pens)", topScorer:"Kylian Mbappe", topScorerGoals:8, playerOfTournament:"Lionel Messi", bestGoalkeeper:"Emiliano Martinez" },
  { year:2026, host:"USA / Canada / Mexico", winner:"Spain", runnerUp:"Argentina", finalScore:"1-0 (aet)", topScorer:"Kylian Mbappe", topScorerGoals:10, playerOfTournament:"Rodri", bestGoalkeeper:"Unai Simon", youngPlayer:"Pau Cubarsi", thirdPlace:"England", thirdPlaceScore:"6-4 vs France" },
];
const finalDetails = {
  "1930": {
    "winnerScorers": "Dorado, Cea, Iriarte, Castro",
    "runnerUpScorers": "Peucelle, Stabile",
    "redCards": null,
    "summary": "Uruguay came from 2-1 down at half-time to win the first ever World Cup final at home."
  },
  "1934": {
    "winnerScorers": "Orsi, Schiavio",
    "runnerUpScorers": "Puc",
    "redCards": null,
    "summary": "Italy equalised late and won in extra time to lift the trophy in Rome."
  },
  "1938": {
    "winnerScorers": "Colaussi (2), Piola (2)",
    "runnerUpScorers": "Titkos, Sarosi",
    "redCards": null,
    "summary": "Italy defended their title, the first team to win back-to-back World Cups."
  },
  "1950": {
    "winnerScorers": "Schiaffino, Ghiggia",
    "runnerUpScorers": "Friaca",
    "redCards": null,
    "summary": "The Maracanazo: Uruguay shocked Brazil in front of a huge home crowd to steal the title."
  },
  "1954": {
    "winnerScorers": "Morlock, Rahn (2)",
    "runnerUpScorers": "Puskas, Czibor",
    "redCards": null,
    "summary": "The Miracle of Bern: West Germany came back from 2-0 down against the mighty Hungary."
  },
  "1958": {
    "winnerScorers": "Vava (2), Pele (2), Zagallo",
    "runnerUpScorers": "Liedholm, Simonsson",
    "redCards": null,
    "summary": "17-year-old Pele announced himself to the world as Brazil won their first title."
  },
  "1962": {
    "winnerScorers": "Amarildo, Zito, Vava",
    "runnerUpScorers": "Masopust",
    "redCards": null,
    "summary": "Brazil retained the trophy in Chile even without the injured Pele for most of the tournament."
  },
  "1966": {
    "winnerScorers": "Hurst (3), Peters",
    "runnerUpScorers": "Haller, Weber",
    "redCards": null,
    "summary": "Geoff Hurst scored the only World Cup final hat-trick as England won at Wembley."
  },
  "1970": {
    "winnerScorers": "Pele, Gerson, Jairzinho, Carlos Alberto",
    "runnerUpScorers": "Boninsegna",
    "redCards": null,
    "summary": "Brazil's legendary 1970 team finished with Carlos Alberto's famous team goal."
  },
  "1974": {
    "winnerScorers": "Breitner (pen), Muller",
    "runnerUpScorers": "Neeskens (pen)",
    "redCards": null,
    "summary": "West Germany beat Cruyff's Total Football Netherlands in Munich."
  },
  "1978": {
    "winnerScorers": "Kempes (2), Bertoni",
    "runnerUpScorers": "Nanninga",
    "redCards": null,
    "summary": "Argentina won at home in extra time, Kempes finishing as top scorer."
  },
  "1982": {
    "winnerScorers": "Rossi, Tardelli, Altobelli",
    "runnerUpScorers": "Breitner",
    "redCards": null,
    "summary": "Paolo Rossi completed his redemption story as Italy won their third title."
  },
  "1986": {
    "winnerScorers": "Brown, Valdano, Burruchaga",
    "runnerUpScorers": "Rummenigge, Voller",
    "redCards": null,
    "summary": "Maradona's Argentina survived a German comeback, Burruchaga scoring the late winner."
  },
  "1990": {
    "winnerScorers": "Brehme (pen)",
    "runnerUpScorers": "",
    "redCards": null,
    "summary": "A late Andreas Brehme penalty settled a tight final in Rome."
  },
  "1994": {
    "winnerScorers": "",
    "runnerUpScorers": "",
    "redCards": null,
    "summary": "The first final decided on penalties. Roberto Baggio missed the decisive kick for Italy."
  },
  "1998": {
    "winnerScorers": "Zidane (2), Petit",
    "runnerUpScorers": "",
    "redCards": "Desailly (France)",
    "summary": "Zidane's two headers stunned Brazil as France won their first World Cup at home."
  },
  "2002": {
    "winnerScorers": "Ronaldo (2)",
    "runnerUpScorers": "",
    "redCards": null,
    "summary": "Ronaldo completed his comeback story with both goals in Yokohama."
  },
  "2006": {
    "winnerScorers": "Materazzi",
    "runnerUpScorers": "Zidane (pen)",
    "redCards": "Zidane (France)",
    "summary": "Zidane was sent off for a headbutt in his last match, Italy won on penalties."
  },
  "2010": {
    "winnerScorers": "Iniesta",
    "runnerUpScorers": "",
    "redCards": "Heitinga (Netherlands)",
    "summary": "Iniesta scored in extra time in Johannesburg, Spain's first World Cup. A record 14 yellow cards were shown."
  },
  "2014": {
    "winnerScorers": "Gotze",
    "runnerUpScorers": "",
    "redCards": null,
    "summary": "Substitute Mario Gotze scored a brilliant extra-time winner at the Maracana."
  },
  "2018": {
    "winnerScorers": "Mandzukic (og), Griezmann (pen), Pogba, Mbappe",
    "runnerUpScorers": "Perisic, Mandzukic",
    "redCards": null,
    "summary": "France won a six-goal thriller, 19-year-old Mbappe scoring in the final."
  },
  "2022": {
    "winnerScorers": "Messi (2), Di Maria",
    "runnerUpScorers": "Mbappe (3)",
    "redCards": null,
    "summary": "An all-time classic: Argentina led 2-0, Mbappe dragged France back, Messi won it on penalties."
  },
  "2026": {
    "winnerScorers": "Ferran Torres (106)",
    "runnerUpScorers": "",
    "redCards": null,
    "summary": "Spain won their second World Cup, beating holders Argentina 1-0 after extra time at MetLife Stadium, Ferran Torres scoring in the 106th minute. The first 48-team World Cup, hosted by the United States, Canada and Mexico, saw England beat France 6-4 for third place, Kylian Mbappe win the Golden Boot with 10 goals to become the all-time World Cup top scorer on 22, Rodri take the Golden Ball and Unai Simon the Golden Glove. Spain conceded only one goal in the whole tournament."
  }
};
worldCups.forEach(w => Object.assign(w, finalDetails[w.year] || {}));
module.exports = worldCups;
