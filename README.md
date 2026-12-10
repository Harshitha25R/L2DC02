# L2DC02 Footprint Trail

Digital project for the ILM **Digital Footprint: Your Online Journey & Its Traces** (L2DC02). It turns the paper project "Digital Footprint Diary" into a simulation where the learner keeps an online activity diary for one explorer's day, then plans and tests a better week.

## Objective and target learner
- **Objective (Apply):** apply the diary method to a day of simulated online activity: record entries, calculate time per category, interpret the pattern and set a realistic goal.
- **Learner:** Level 2 (about grade 5 to 6), Digital Citizenship.
- **Source facts:** the project sample (columns Date, Time, Activity, Duration; totals for class, homework and recreational time; reflection; goal) and storyboard frames Cp_1 to Cp_10.

## Stages, Bloom's level and what each one checks
| # | Stage | Learner does | Bloom's | XP | Application check |
|---|---|---|---|---|---|
| 0 | Brief | Chooses an explorer and a day type | Remember (choice only) | 0 | Personal choice |
| 1 | Set up your diary | Drags four headers to their pictures; two private tiles (password, home address) are rejected | Understand | 120 | Knows what a diary entry needs |
| 2 | Log the day | Drags each activity onto its entry in the device history; the diary fills in | **Apply** | 180 | Records entries from data |
| 3 | Measure the minutes | Sets a dial to the minutes between start and end, then stamps the row | **Apply** | 180 | Calculates durations |
| 4 | Sort and total | Sorts footprints into Class / Homework / Fun baskets, then weighs each basket | **Apply** | 180 | Categorises and adds |
| 5 | Read your trail | Taps the tallest pile, then drags the one true sentence onto the diary note | Analyse, Evaluate | 140 | Draws conclusions from own data |
| 6 | Plan a better week | Sets a realistic goal, then adds up Week 2 fun minutes from new times | Create, **Apply** (transfer) | 200 | Applies the method to new data |

Total 1000 XP, of which **640 XP is at the Apply level** (stages 2, 3, 4 and the Week 2 check).

**Application check (certificate and project page):** per Bloom's level the share of XP earned, an Apply index, and a band:
- 80% or more with no revealed Apply item: "Applies the diary method independently"
- 55% or more: "Applies the diary method with some support"
- below 55%: "Needs more practice applying the diary method"

Hints used per stage are recorded in saved state (not yet shown on the page).

## How each learner's project is unique
- Two choices: one of four explorers (Gamer, Watcher, Learner, Chatter) and a school or weekend day.
- Generated data from a seed saved once per learner: six entries with seeded start times, durations (multiples of 5), activity order and Week 2 entries.
- The goal the learner sets decides the Week 2 data, so each journey is a different chain. Changing the explorer or day on the brief clears earlier results.
- Rules tested on 1000 seeds x 4 explorers x 2 day types (8000 cases, `node tests/seed_test.js`): non-overlapping entries, unique icons per day, homework always the smallest total, class and fun totals at least 10 apart, fun at least 90 minutes, exactly one true reflection sentence, Week 2 totals always equal Week 1 fun minus the cut.

## Mechanics, guidance, hints and feedback
- All interaction is by drag, tap-then-tap, taps and dials. Typing exists only on the certificate (name, class, school).
- Each item allows 3 tries: right first time = 100% of the item's XP, second = 60%, third = 30%. After 3 wrong tries the answer is shown with a reason and the item scores 0 (assumption, see below).
- Feedback names the likely mistake and the tries left. The hint button swaps the footer progress bar for hint text (with X) and the hand shows where to act; it closes when the learner acts.
- Mission Passed shows on every stage; Next unlocks 2 seconds later. Restart needs two taps within 3 seconds.
- Text roles: title, question, task line, CTA, feedback, hint, label, each with its own font and colour. Nothing smaller than 28 px on the 1920 x 1080 stage.

## Voice-over
The guide "Tracker" (AI-generated fox) rises over a dark shade with captions. Lines are in `narration.js` (keys `intro1`-`intro5`, `n_brief`, `n_<stage>`, `n_done`). There are two kinds of clip, 23 in all, listed in `vo/VO_SCRIPT.csv` (type, clip name, text):
- **Narration (13):** Tracker's lines, played over the fox with a caption.
- **Heading (10, keys `h_*`):** the screen title plus the task line, read quietly after the narration finishes, and again when a stage moves to its next phase (for example `h_total1` then `h_total2`). The text to record is `say` in `window.HEADINGS` (`narration.js`); `match` must stay identical to the task line on screen.

All 23 clips are included as **placeholder computer-voice** audio (Windows text-to-speech, Microsoft Zira, slightly slow). To replace one, record it with VO Studio and save it over `vo/<key>.mp3`. Without a narration clip the line shows as a caption for a reading-time delay; without a heading clip nothing plays. Sound off means captions only and no heading audio.

## Technical notes
- Plain HTML, CSS and classic scripts. No network calls, no cookies, no keys, no personal data. Saved state uses `localStorage` inside try/catch with an in-memory fallback.
- Fixed 1920 x 1080 stage scaled to fit; portrait shows a "turn your device sideways" overlay.
- File structure: `index.html`, `narration.js`, `project.json`, `css/` (theme, shell, components, print), `js/` (util, state, assessment, path, ui, hand, guide, shell, navigation, boot, `activities/` one file per stage), `Assets/` (Logo, Fonts, Icons, Images/Characters, Images/Objects), `vo/`, `tests/`.
- Launch: open `index.html`, or serve the folder with any static server.
- Package size is under 1 MB.

## Assets
Art is AI-generated with **AGY** (the `agy` CLI): guide, four explorers, 12 activity icons, six objects and the trail background. Background chroma-keyed with ffmpeg and saved as WebP. The Watcher avatar was regenerated to avoid a brand look-alike. Higgsfield was not used. Fonts are OFL (Bubblegum Sans, Quicksand). See `LICENSES.md`.

## Testing done
- `node tests/seed_test.js`: 8000 cases, 0 failures.
- In-browser play-through that follows only the hint hand: reaches the certificate with 1000/1000 XP.
- Real mouse drag, wrong-drop feedback, 3-wrong reveal (item scores 0), two-click restart and reload-resume.
- Overflow, tiny-text and broken-image audit over 8 explorer/day combinations and every stage phase: no issues.
- Network log: only `localhost`; the only 404s are the missing `vo/*.mp3` clips.
- Viewports: 1280 x 720, 740 x 360 (phone landscape, one third scale).

## Not tested / known limitations
- The skill's own engine, `check_project.js`, `browser_audit.js` and `headless_play.js` were not available. The shell was built from the `SKILL.md` house rules and checked with the tests above instead. It is **not** identical to the earlier skill outputs and has not passed `CHECK PASSED`.
- Not run on real phones or tablets, iOS Safari or Android WebView; touch drag is implemented with Pointer Events but was only tested with a mouse.
- Opening from a `file://` path was not verified in a browser (the project uses relative paths and classic scripts only).
- The Print or save PDF button builds the page and calls `window.print()`; the print dialog output was not inspected.
- Hints used are saved but not shown on the project page.
- The voice-over is a robotic text-to-speech placeholder until real recordings replace it.

## Assumptions
- Reveal after 3 wrong tries scores 0 XP (the skill does not say; the Ask v1.2 gives 10%).
- Scoring follows the skill's house rules (100 / 60 / 30%, XP, Mission Passed, certificate), not the Ask v1.2 (100 / 70 / 10%, SCORE out of 1000, Rank Points, auto-generated PDF, LMS adapter). LMS submission is not implemented.
- The ILM Objective field in the storyboard is blank; the objective above is derived from the project sample.
- Activity and app names are fictional. Names from the storyboard (Jungle Jumper, Quantum Quest) are reused.

## Source conflicts noted
- The sample says to upload a picture of the journal on Ulipsu; this digital version is a practice simulation. The closing guide line (`n_done`) tells the learner to keep a real journal this week and upload it on Ulipsu.
- The sample uses real brand names (YouTube, Netflix); they are replaced with generic activities.
