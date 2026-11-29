// The people who build kidvo: everyone with at least one merged pull request, in the order they first helped.
// The "Who builds kidvo" window draws each one a pixel buddy from their name, and a title from what they did.
// The maintainer adds a line when a pull request is merged; nothing here is fetched, so the site still makes
// no requests to GitHub. A name is shown as written here, as plain text with no link, like the game credits.
// Anyone can ask to be left out (hello@kidvo.eu or on the pull request); then their line is removed.
//
// did: what they did, one entry per kind:
//   { kind: 'game', apps: [<app id>, ...] }    made a game
//   { kind: 'lang', langs: [<language code>] } translated kidvo
//   { kind: 'access', apps: [<app id>] }       made a game easier for every child (motion, screen readers, ...)
//   { kind: 'fix', apps: [<app id>] }          fixed bugs
window.KIDVO_CONTRIBUTORS = [
  { name: 'Alpár', did: [{ kind: 'game', apps: ['maze', 'secret-keeper', 'sorter', 'nonsense', 'pet'] }, { kind: 'lang', langs: ['hu', 'ro'] }] },
  { name: 'Alvaro', did: [{ kind: 'access', apps: ['maze'] }] },
  { name: 'Makar Dudnik', did: [{ kind: 'lang', langs: ['ru'] }] },
  { name: 'Matyas Szabo', did: [{ kind: 'game', apps: ['workshop-of-why'] }] }
];
