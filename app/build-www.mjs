/* Builds the game from ../game/work and copies it into www/, ready for the phone. */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const at = p => fileURLToPath(new URL(p, import.meta.url));
mkdirSync(at('../game/outputs'), { recursive: true });
execFileSync('python3', ['build.py'], { cwd: at('../game/work'), stdio: 'inherit' });
let html = readFileSync(at('../game/outputs/Bobs_Air_Force.html'), 'utf8');
/* The menu bar already leaves room for the home indicator, so the page must not leave it twice.
   A phone app also must not zoom or show the text-selection callout.
   This version has no purchases, so the buttons to the empty store page are hidden. */
const swap = (a, b) => { if (!html.includes(a)) throw new Error('Not found in the game page: ' + a); html = html.replace(a, () => b); };
swap('viewport-fit=cover', 'maximum-scale=1,user-scalable=no,viewport-fit=cover');
swap('</head><body>', '<style>:root{padding-bottom:0}html,body{background:#0d1a26;overscroll-behavior:none}body{-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}[data-a="store"]:not(.coins){display:none!important}.coins[data-a="store"]{pointer-events:none}</style></head><body>');
/* Google Play asks for the privacy policy inside the app too: a short text and the link, at the end of Settings. The link opens in the phone's browser. */
const PRIVACY = 'https://psarrisalexandros.github.io/bobs-air-force/privacy.html';
const RESET = '<button data-a="reset">Start from the beginning</button>`);SCR=\'settings\'}';
if (html.split(RESET).length !== 2) throw new Error('The end of the settings screen was expected exactly once');
swap(RESET, RESET.replace('`);', `<h2 style="font-size:15px">Privacy</h2><p class="note">We do not collect any of your data. Your progress stays on this device. <a href="${PRIVACY}" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">Privacy policy</a></p>\`);`));
/* Older Android web views report no safe area: Capacitor gives it in variables instead. */
html = html.replace(/env\(safe-area-inset-(top|bottom|left|right)(?:, *0(?:px)?)?\)/g, 'var(--safe-area-inset-$1,env(safe-area-inset-$1,0px))');
const outside = html.replace(/<!--[\s\S]*?-->/g, '').replaceAll(`href="${PRIVACY}"`, '').match(/(?:src|href)=["']https?:[^"']*/g);
if (outside) throw new Error('The app must work offline, but it loads ' + outside.join(', '));
mkdirSync(at('www'), { recursive: true });
writeFileSync(at('www/index.html'), html);
console.log('www/index.html', Math.round(html.length / 1024), 'KB');
