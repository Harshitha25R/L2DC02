/* Guide lines (Tracker the fox). Keys match the clip names recorded with VO Studio: vo/<key>.mp3.
   Short, action-led, never repeated, never the same words as the task line. */
window.NARRATION = {
  rotate:   "Turn your device sideways to follow the trail.",
  intro1:   "Hi, I'm Tracker the fox. I follow trails, and today we are following yours.",
  intro2:   "Every time you go online, you leave footprints. Unlike footprints in sand, these ones do not wash away.",
  intro3:   "You will keep an online activity diary for one day in an explorer's life.",
  intro4:   "Log each activity, work out how long it lasted, add up the minutes and spot the habits.",
  intro5:   "Then you will plan a better week and test your plan. Ready to follow the trail?",
  n_brief:  "Every explorer leaves a different trail. Whose diary will you keep?",
  n_setup:  "A good diary starts with a good page. Some things belong on it, and some do not.",
  n_log:    "The device remembers everything. Use its history to fill in your diary.",
  n_measure: "Every activity has a start and an end. The minutes are hiding in between.",
  n_total:  "Footprints need sorting. Then weigh each pile to see where the time went.",
  n_reflect: "Now step back and look at the whole trail. What does it say about this day?",
  n_goal:   "A diary only helps if it changes something. Plan a better week, then test your plan.",
  n_done:   "Mission complete. You used the diary method like a real tracker. Keep your own diary this week and upload it on Ulipsu."
};

/* Heading clips: the screen title plus the task line, read aloud after Tracker's narration (clip names: vo/<key>.mp3).
   "match" is the exact task line shown on screen; "say" is the text to record. Edit both together if you change the wording. */
window.HEADINGS = [
  { key: 'h_brief',    match: 'Choose an explorer and a day, then follow the trail.',        say: 'Choose an explorer and a day, then follow the trail.' },
  { key: 'h_setup',    match: 'Rule your diary page: give each picture its header.',         say: 'Set up your diary. Rule your diary page: give each picture its header.' },
  { key: 'h_log',      match: 'Match each activity to its entry in the device history.',     say: 'Log the day. Match each activity to its entry in the device history.' },
  { key: 'h_measure',  match: 'Work out how long each activity lasted, then stamp it.',      say: 'Measure the minutes. Work out how long each activity lasted, then stamp it.' },
  { key: 'h_total1',   match: 'Sort every footprint into the basket it belongs to.',         say: 'Sort and total. Sort every footprint into the basket it belongs to.' },
  { key: 'h_total2',   match: 'Weigh each basket: add up its minutes.',                      say: 'Weigh each basket: add up its minutes.' },
  { key: 'h_reflect1', match: 'Find the habit that left the biggest trail.',                 say: 'Read your trail. Find the habit that left the biggest trail.' },
  { key: 'h_reflect2', match: 'Pick the sentence that is true about your day.',              say: 'Pick the sentence that is true about your day.' },
  { key: 'h_goal1',    match: 'Set a goal: move time from fun to homework.',                 say: 'Plan a better week. Set a goal: move time from fun to homework.' },
  { key: 'h_goal2',    match: 'Week 2: add up the fun minutes.',                             say: 'Week 2: add up the fun minutes.' }
];
