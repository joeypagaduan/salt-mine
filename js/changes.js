// What's new (Phase 6): the newest version's changes in Settings, and every earlier version on its own page.
// Each change is tagged Added, Changed, Fixed or Removed. Add the next version at the top of VERSIONS.
import { esc } from './util.js';
import { APP_VERSION } from './config.js';
import { hasFeedback } from './help.js';

export const VERSIONS = [
  { v: '2.0.6', title: 'Share the app', items: [
    ['Added', 'Settings > Share the app: send the link by text, email or your device\u2019s share menu, or copy it.'],
    ['Added', 'A QR code for the app, to scan in person. Tap it to fill the screen so it scans from across the table.']] },
  { v: '2.0.5', title: 'Commander damage first, a low-life warning and art that works offline', items: [
    ['Changed', 'In Commander, tapping a player opens their commander damage on its own, big and easy to tap. Counters, tax, monarch and initiative, emblems and Mark as out are under More.'],
    ['Added', 'A player\u2019s section pulses red when they\u2019re at a quarter of the starting life or less: 10 in Commander, 5 in a 20-life game. It stays still if your device is set to reduce motion.'],
    ['Added', 'Commander art is saved on your device once it loads, so it still shows when the wifi is spotty or you\u2019re offline.'],
    ['Added', 'Game menu > Reload commander art, for when a picture didn\u2019t load.']] },
  { v: '2.0.4', title: 'A new PASS button, feedback and fresher Rule 0 checks', items: [
    ['Changed', 'Passing the turn is now a big red PASS button where the players\u2019 sections meet, with the round under it. It turns to face whoever\u2019s turn it is, and its notch points at them.'],
    ['Changed', 'Whose turn it is shows as a white border on that player\u2019s section. Their turn time and the game menu (\u2261) sit at the top of their section, facing them, and the menu opens toward them.'],
    ['Added', 'Passed by mistake? For a few seconds, the player who passed can tap Undo to take it back.'],
    ['Changed', 'A new game waits for you to tap Who\u2019s first?, so you can rotate seats or change the layout before anyone goes.'],
    ['Changed', 'The PASS button gently pulses. It stays still if your phone is set to reduce motion.'],
    ['Added', 'Report a problem or send feedback, in Settings > About and account.'],
    ['Changed', 'Rule 0 checks run again every 30 days, and whenever the official Game Changers list changes, even if the deck didn\u2019t.'],
    ['Changed', 'The privacy note explains how long deleted accounts stay in the app\u2019s private backups.']] },
  { v: '2.0.3', title: 'Rule 0 upgrades and your games as a spreadsheet', items: [
    ['Added', 'Rule 0 check now counts mass land denial too (from Commander Spellbook), and always shows every count, even 0. Three-card combos show when Combos to show includes them.'],
    ['Added', 'Each combo in the Rule 0 check links to it on Commander Spellbook.'],
    ['Changed', 'Decks are checked for Rule 0 when they refresh, so the check shows straight away when you start a game. While Rule 0 check is on, decks refresh on their own once a day when you open the app, with a small banner while they update.'],
    ['Added', 'Settings > Data: Download my games (CSV), a spreadsheet of every game you\u2019ve logged.'],
    ['Removed', 'Import from classic, which was only needed to move the owner\u2019s games over.']] },
  { v: '2.0.2', title: 'Rule 0 check', items: [
    ['Added', 'Rule 0 check: when you start a Commander game with an Archidekt deck, a sheet lists its Game Changers and combos (infinite or game-winning), so you can tell the table. Copy for the table copies it as text.'],
    ['Added', 'The check is saved with the deck and only runs again after you edit the deck on Archidekt, or when you tap Check again.'],
    ['Added', 'Settings > During games: turn the Rule 0 check on or off, and choose two-card combos only or two- and three-card combos.'],
    ['Added', 'Tap a game in Recent games to see it: where everyone finished, and for each knockout the round, who did it and how, when noted. Edit game is at the bottom.'],
    ['Added', 'Everyone\u2019s knockouts are saved now, not just yours: from the life counter, or filled in on the results screen (optional). Each game of a best of 3 is kept too.'],
    ['Changed', 'In a 1v1 game, the winner is credited with knocking out the loser unless you choose someone else. Draws and team games aren\u2019t credited.'],
    ['Fixed', 'The screen stays on during a game, in Round counter only too, and after you switch apps and come back.']] },
  { v: '2.0.1', title: 'No more Beta badge', items: [
    ['Removed', 'The Beta badge on the home screen header and the app icon.']] },
  { v: '2.0.0', title: 'The Salt Mine', items: [
    ['Changed', 'The app is now called The Salt Mine, and it lives at a new, shorter address. Old links and home-screen icons forward to it.'],
    ['Changed', 'Out of beta: version 2.0.0.']] },
  { v: '2.0.0-alpha.16', title: 'Support the app', items: [
    ['Added', 'Support the app, in Settings > About and account: optional tips through PayPal. Everything stays free.']] },
  { v: '2.0.0-alpha.15', title: 'Privacy note', items: [
    ['Changed', 'The privacy note says the app\u2019s owner can see account emails and game records, to run and support the app.'],
    ['Added', 'The app notes when you last opened it and which version you have (once a day).']] },
  { v: '2.0.0-alpha.14', title: 'Settings, account', items: [
    ['Added', 'Settings is now a menu of sections. On a tablet, the menu stays on the left with the section beside it.'],
    ['Added', 'Delete my account, in Settings > About and account.'],
    ['Added', 'What\u2019s new, with every earlier version.'],
    ['Changed', 'Bigger buttons and text on phones and tablets, so everything is easy to tap.']] },
  { v: '2.0.0-alpha.13', title: 'Back button, help', items: [
    ['Added', 'The phone\u2019s Back button steps back through screens, closes sheets and menus first, and keeps a game in progress.'],
    ['Added', 'A privacy note, and steps for adding the app to a home screen.']] },
  { v: '2.0.0-alpha.12', title: 'Owner controls', items: [
    ['Added', 'For the app\u2019s owner: a game\u2019s edit history with restore, locking games, and bringing back deleted games.'],
    ['Added', 'Choose your deck in Edit game, including on games someone else logged.'],
    ['Added', 'A \u201CNew version ready\u201D banner.'],
    ['Changed', 'Leaving a game you opened without changing it leaves nothing to resume.'],
    ['Changed', 'Only whoever logged a game can delete it.']] },
  { v: '2.0.0-alpha.11', title: 'Shared game fixes', items: [
    ['Fixed', 'Commanders show on shared games, in Recent games and on the edit screen.'],
    ['Added', 'Edit game lists everyone in the pod with their commander.'],
    ['Changed', 'Typing on a phone scrolls the box up so suggestions show above the keyboard.'],
    ['Changed', 'Six quick picks for players, the people you play with most first.'],
    ['Added', 'Playgroup-mates with the same name show their friend codes.']] },
  { v: '2.0.0-alpha.10', title: 'Shared games', items: [
    ['Added', 'Add playgroup-mates to games; they accept or decline them in their inbox.'],
    ['Added', 'Tag your deck when accepting, edit games you\u2019ve accepted, and \u201CThat wasn\u2019t me\u201D.'],
    ['Added', 'Link games: send your games with a typed-in name to that person.'],
    ['Added', 'Hand a playgroup to a new organizer.'],
    ['Removed', 'Delete on games someone else logged (\u201CThat wasn\u2019t me\u201D replaces it).']] },
  { v: '2.0.0-alpha.9', title: 'Playgroups', items: [
    ['Added', 'Playgroups: invite by link, QR code or invite code, and the organizer approves who joins.']] },
  { v: '2.0.0-alpha.8', title: 'Folders like classic', items: [
    ['Added', 'Import from classic can copy classic\u2019s folder settings.'],
    ['Added', 'Every Archidekt folder is listed with its deck count, and more kinds of folder.']] },
  { v: '2.0.0-alpha.7', title: 'Deck refresh fixes', items: [
    ['Fixed', 'Decks moved between Archidekt folders, and decks Archidekt\u2019s search missed, now show up.'],
    ['Added', 'Reload every deck.']] },
  { v: '2.0.0-alpha.6', title: 'Import from classic', items: [
    ['Added', 'Import your games from a download of your classic Sheet, with a preview first. Importing again only adds what\u2019s new.']] },
  { v: '2.0.0-alpha.5', title: 'Stats', items: [
    ['Added', 'Stats for Commander and other formats, and the home screen summary.']] },
  { v: '2.0.0-alpha.4', title: 'Speed', items: [
    ['Changed', 'Opens faster, and copes better with a weak signal.']] },
  { v: '2.0.0-alpha.3', title: 'Life counter', items: [
    ['Added', 'The full life counter from classic.']] },
  { v: '2.0.0-alpha.2', title: 'Games', items: [
    ['Added', 'Game setup, quick logging, results, Recent games, rematch and share.']] },
  { v: '2.0.0-alpha.1', title: 'The start', items: [
    ['Added', 'Sign in with Google, profiles with friend codes, decks from Archidekt or typed in, settings and themes, and offline use.']] }
];
const CLASSIC = [
  ['Added', 'Your games sync across your devices, and playgroups share games between friends.'],
  ['Changed', 'Full screen only applies during a game.'],
  ['Changed', 'The life history\u2019s Graph tab is easier to read.'],
  ['Removed', 'The Google Sheet: your data lives in your account instead (classic keeps working on its own).']
];
const itemsHtml = items => '<ul class="changes">' + items.map(x => '<li><span class="tag ' + x[0].toLowerCase() + '">' + x[0] + '</span><span>' + esc(x[1]) + '</span></li>').join('') + '</ul>';

export function whatsNewHtml() {
  const cur = VERSIONS.find(x => x.v === APP_VERSION) || VERSIONS[0];
  return '<div class="panel"><p style="margin:0"><b>Version ' + esc(cur.v) + '</b> <span class="muted">' + esc(cur.title) + '</span></p>' + itemsHtml(cur.items) + '</div>' +
    '<button class="btn" data-act="changelog">Earlier versions</button>' +
    '<p class="muted supline">Enjoying the updates? <button class="link" data-act="support">Support the app</button></p>' +
    (hasFeedback() ? '<p class="muted supline">Found a problem or have an idea? <button class="link" data-act="feedback">Send feedback</button></p>' : '');
}
export function viewChangelog() {
  let h = '<header class="top"><button class="link back" data-act="navback">\u2039 Back</button><h3>All versions</h3><span style="width:60px"></span></header>';
  VERSIONS.forEach(x => { h += '<h2>' + esc(x.v.replace('2.0.0-', '')) + ' <small class="muted">' + esc(x.title) + '</small></h2>' + itemsHtml(x.items); });
  h += '<h2>Compared with classic</h2>' + itemsHtml(CLASSIC);
  return h;
}
