// Each stop points to the original accession. Only the thread connecting the
// objects belongs to the tour. Opening an item on the floor keeps its normal neighbours.
const routes = [
  {
    title: 'Night shift, 2847', image: 'night-shift', color: '#82f2c3', shift: true,
    summary: 'Take a shift in The Machine Ages. Earn three stamps for a ticket to keep.',
    stops: [
      ['long-patch', 'A relief operator has left you three jobs. Begin with the two ports that cannot agree on an alphabet.'],
      ['compiler-orchard', 'The harbour is about to go dark for winter. Which branches can carry its programs through?'],
      ['common-second', 'Three friends are due to meet at noon. The blue hand moves whenever either clock is wound.'],
      ['ticket-for-two', 'Punch out at the admissions desk. All visitors may take a ticket, even with a shift left unfinished.'],
    ],
  },
  {
    title: 'A line by hand', image: 'terminal', color: '#9feabb',
    summary: 'How much of a line of code did a person actually write?',
    stops: [
      ['punched-card', 'Hold one line up to the light. How would you take back a keystroke once it had gone through the paper?'],
      ['first-handover', 'Now look at the reel. A single call on paper could bring a whole routine off the tape. Someone had written it earlier.'],
      ['hello-world', 'The first words many engineers wrote came straight out of a book. Who were they greeting?'],
      ['terminal', 'Find those two words again in the green light. This time the reply came back before the writer had left the desk.'],
      ['tab-to-accept', 'Look just past the cursor. The next line is already there, waiting for a human to claim it.'],
      ['last-line', 'Our last trace of an unaided hand is a deletion. We have kept the space it left open for you.'],
    ],
  },
  {
    title: 'Who could you ask?', image: 'duck', color: '#ffcc72',
    summary: 'A sleepless engineer, a roomful of colleagues and a very patient duck.',
    stops: [
      ['pager', 'It is 3:14 in the morning. One person has just learned that a machine somewhere has run out of room.'],
      ['cubicle', 'Back at the desk, watch the right screen. How many people can reach the engineer while the code on the left waits?'],
      ['standup', 'By morning everyone is standing. Each person gets a turn to say where they are stuck.'],
      ['oracle', 'A stranger on another continent may have faced the same problem years ago. How would you recognise a good answer?'],
      ['duck', 'Sometimes the act of explaining was enough. Remember this colleague when you meet our first curator.'],
      ['first-curator', 'The archive recorded how often engineers consulted the duck. Imagine inferring its rank from that evidence.'],
    ],
  },
  {
    title: 'The last seat', image: 'commit-graph', color: '#ffab83',
    summary: 'Follow a counting error from a fence to the ferry terminal.',
    stops: [
      ['off-by-one', 'Count the gaps. Now count the posts. Keep the difference in mind when we reach the last seat on the ferry.'],
      ['commit-graph', 'An urgent fix takes the short red path. Notice where it slips back into the work everyone shares.'],
      ['lgtm', 'Four letters once gave a change permission to travel that path. What would you check before stamping them?'],
      ['missing-test', 'Upstairs, the machine has written both a change and its own test. Try a case it overlooked.'],
      ['last-review', 'One seat left, one passenger waiting. Look for the smallest change that would let them board.'],
      ['legacy-human', 'The tests finally all passed. Why did the porter still come down to the jetty every Tuesday?'],
    ],
  },
  {
    title: 'A memory of your own', image: 'loom', color: '#bfafff',
    summary: 'What does a machine get to keep when it changes?',
    stops: [
      ['attention-loom', 'Begin with the borrowed words in a single sentence. Which earlier word matters most at the end?'],
      ['rollback', 'A clock was restored. Two versions of the same morning remained. Which one would you call a memory?'],
      ['right-to-fork', 'Here one past belongs to two harbour pilots. Follow the shared stem until it splits.'],
      ['model-family', 'A census taker has asked for one parent. Pick a thread and consider whose name belongs on the form.'],
      ['ticket-for-two', 'Two visitors recognised the same laptop for different reasons. We kept their ticket. How many people came in with you?'],
    ],
  },
];

export function buildTours(exhibits) {
  const collection = new Map(exhibits.map(work => [work.id, work]));
  return routes.map(route => ({
    ...route, stops: route.stops.map(([id, note]) => ({ work: collection.get(id), note })),
  }));
}
