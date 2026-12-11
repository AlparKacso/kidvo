// The people who build kidvo: everyone with at least one merged pull request, in the order they first helped.
// The "Who builds kidvo" window shows one row each: a small pixel buddy drawn from the name, the name, and one
// line on how they help. Game makers need no line here: every app's manifest author joins the list by itself, as
// a game maker, after the people below (shell.js, crewPeople). Everyone else (translations, fixes, access) gets a
// line when their pull request is merged. Nothing here is fetched, so the site still makes no requests to GitHub.
// A name is shown as written, as plain text with no link, like the game credits. Anyone can ask to be left out
// (hello@kidvo.eu or on the pull request): remove their line, or for a game maker add { name, hidden: true }.
//
// help: how they help, one or more of
//   'game'    creates games
//   'lang'    translates kidvo
//   'access'  makes games easier for every child (motion, screen readers, ...)
//   'fix'     fixes bugs
// face: 'vo' shows Vo as hatched instead of a buddy (Alpár's).
window.KIDVO_CONTRIBUTORS = [
  { name: 'Alpár', face: 'vo', help: ['game', 'lang'] },
  { name: 'Alvaro', help: ['access'] },
  { name: 'Makar Dudnik', help: ['lang'] },
  { name: 'Matyas Szabo', help: ['game'] },
  { name: 'Attila', help: ['game'] }
];
