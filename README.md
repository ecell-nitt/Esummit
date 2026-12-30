# ALTERITY — Dare to be different

**Live website:** [E-Summit ’27, NIT Trichy](https://esummit.e-cellnitt.org/)

The ALTERITY-themed landing page for E-Summit ’27, run by E-Cell NIT Trichy on 5–6 February 2027. The site features charcoal, electric lime and ivory styling, animated launch scenes, a countdown and an interactive gallery. Plain HTML, CSS and JavaScript require no build step.

## Run it
Double-click `index.html`. Or, for a local server: `python -m http.server 8000`, then open http://localhost:8000

## Edit the content
Almost everything is in **`js/content.js`**: dates, registration link, numbers, speakers, sponsors, photos and social counts. Change it, save, refresh. The About, Why attend and contact texts are in `index.html`.

When you change a file in `js/` or `css/`, also change every `?v=30dec4` in `index.html` to a new value (today’s date works). Otherwise people who visited recently can get old and new files mixed for about 10 minutes.

## ALTERITY theme

The charcoal, lime and ivory visual layer lives in `css/alterity.css`. It loads after the original styles so the existing scroll, WebGL, countdown, gallery and reduced-motion behavior remains available. The original animation hooks and content are retained in `index.html` and the JavaScript files.

The page follows Hero & Registration, About & Theme, Flagship Events, 2027 Speaker Lineup, Past Speakers, Why Attend, Impact, Sponsors, Highlights, and FAQ & Contact. The existing dates, location, social links and footer follow the FAQ.

To open registration, paste the full HTTPS Unstop event URL into `event.registerUrl` in `js/content.js`. The hero and dates buttons then open that URL in a new tab. Until then, they show a coming-soon dialog with an Instagram updates link.

Before the summit:
- [ ] Add confirmed 2027 speakers to `guests` and confirmed events to `events` in `js/content.js` (each has an example line). The ’26 competitions and the hall of pillars disappear by themselves. Update the FAQ in `index.html` to match. To hide the 2027 lineup until then, set `showLineup: false`.
- [ ] Set the exact opening time in `event` (it assumes 9 am on 5 February)
- [ ] Add `registerUrl` when registration opens (every main button switches over by itself)
- [ ] Put event photos in `assets/photos/`, update each `src`, set `photosAreReal: true`
- [ ] Confirm E-Cell may use the speaker photos and sponsor logos
- [ ] Add the missing sponsor logos to `assets/sponsors/` and fill in `logo`
- [ ] Check speakers, sponsors and follower counts with E-Cell
- [ ] If the site moves to its own domain, update `og:url` and `og:image` in `index.html`

## Deployment
Vercel publishes every push to `main` at https://esummit.e-cellnitt.org/ within a minute or so.

## What is where
| Path | What it does |
| --- | --- |
| `js/content.js` | All editable content |
| `js/main.js` | Countdown, scroll motion, menu |
| `js/launch.js` | The 3D rocket and smoke |
| `js/scenes.js` | Orbits, exploded model, and globe |
| `js/voyage.js`, `css/voyage.css` | The 3D flight after the launch: ALTERITY letters, the field of bulbs and ’27 |
| `js/craft.js` | The 3D rocket, flame and studio lights used by the hero and the flight |
| `assets/events/` | The 3D pictures on the event cards (`pic` in `js/content.js`) |
| `js/arcade.js` | The 2027 lineup until there are names: pillars whose gaps turn into talking faces |
| `js/tracks.js` | Event timeline, 2027 lineup (pinned, move sideways) and the past speakers row with arrows |
| `js/studio.js` | Navigation, progress bar and gallery |
| `css/studio.css` | Matte palette, responsive layout and motion styles |
| `css/style.css` | Base styling |
| `css/alterity.css` | ALTERITY palette and visual styling |
| `css/tracks.css` | Styling for the three sideways sections |
| `css/about.css` | About, Why attend, the last footer line, text selection colour and the mouse pointer (its block can be deleted to get the normal pointer back) |
| `js/alterity.js` | The big ALTERITY in About, where one letter is always different |
| `js/otherside.js`, `css/crazy.css` | “The other side”: the striped world the site opens in, and the liquid hole that follows the mouse. Press and hold on the title to cross over. If you change the title’s words or font, its letter outlines at the top of this file must be made again |
| `js/gravity.js` | The “Don’t press this” button: gravity goes off and everything on screen can be thrown. Remove `<div id="dare">` in `index.html` and this script to take it out |
| `js/details.js` | The pop-up with an event’s team size, rounds and prize (`team`, `where`, `what`, `rounds` in `js/content.js`) |
| `js/plan.js`, `css/visit.css` | Plan your visit: the map made of lights, the calendar buttons, the FAQ layout and the event pop-up’s styling |
| `assets/` | Logo (redrawn as SVG), photos, share image |
| `vendor/` | GSAP 3.15, ScrollTrigger, Lenis 1.3, Three.js r159, Matter.js 0.20 (loads only when “Don’t press this” is pressed) |

People who ask their device for less motion get a still version, and so does any browser without WebGL.
Fonts: Anybody and Hanken Grotesk, both under the SIL Open Font License.

## Credits
Website by **[Rajbir Singh](https://github.com/RAJBIR-SINGH-NITT)**: 3D launch and flight, event timeline, speaker lineup, countdown and event artwork.
With [Mithun Sai](https://github.com/Mithun-Sai-007) (ALTERITY theme, 3D globe, gallery) and Pranav Dewangan (design refresh), for E-Cell NIT Trichy.
