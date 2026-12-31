// Each stop points to the original accession. Only the thread connecting the
// objects belongs to the tour. Opening an item on the floor keeps its normal neighbours.
const routes = [
  {
    title: 'What we kept', image: 'lounge', color: '#ffcd95', firstVisit: true, lounge: true,
    summary: 'From a fifteen-minute meeting to two seats overlooking Mars.',
    stops: [
      ['standup', 'The sculptor left out the chairs. We checked. There really were none.'],
      ['duck', 'One member of the team never interrupted. Tell it about a problem.'],
      ['maintainer', 'A day off leaves a gap in the record. Open the mail that arrived that day.'],
      ['last-line', 'A human hand touched this line for the last time on a Friday night. Look at what it took away.'],
      ['last-review', 'That same evening, another engineer signed off on a machine’s work. A ferry was about to leave.'],
      ['legacy-human', 'Fifty-six years later, the ferry still needed someone at the pier.'],
      ['ticket-for-two', 'Two visitors stopped at the same laptop you did. They left us this ticket. We’ve saved you a seat by the window.'],
    ],
  },
  {
    title: 'Someone was here', image: 'internet', color: '#91d6ff', north: true,
    summary: 'Follow five traces of people through the three north galleries.',
    stops: [
      ['construction', 'You just became visitor number seven. How long do you suppose they waited for you?'],
      ['forum', 'Read to the end. How late can a reply arrive and still be useful?'],
      ['handoff', 'One person offered to help. Find out what that gave back to a stranger.'],
      ['computers', 'Before trusting the machine, a passenger asked for a particular person.'],
      ['orbiter', 'Two teams read the same number. Look out of the window behind the spacecraft.'],
    ],
  },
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
    ...route, id: route.image, stops: route.stops.map(([id, note]) => ({ work: collection.get(id), note })),
  }));
}

// In the galleries a single clue can connect two objects without starting
// a tour or changing the order of the catalogue.
export const related = {
  pipeline: ['dead-link', 'One missing address kept appearing in this log.', '有个失效的地址，在日志里出现了一次又一次。'],
  cat: ['pipeline', 'Look for this address in the server log.', '在服务器日志里找找这个地址。'],
  'hamilton-stack': ['weavers', 'How did these pages get to the Moon?', '这些纸上的程序怎样上了月球？'],
  handoff: ['xz', 'Both conversations began with an offer to help.', '两段对话，都从一句「我能帮忙吗」开始。'],
  xz: ['handoff', 'Both conversations began with an offer to help.', '两段对话，都从一句「我能帮忙吗」开始。'],
  password: ['xz', 'Whose name was on the package?', '软件包上签的是谁的名字？'],
  cookies: ['unsubscribe', 'One more preference to manage.', '还有一项偏好需要设置。'],
  'alt-text': ['labelers', 'Who decides which words describe an image?', '由谁决定用哪些字来描述一张图？'],
  sql: ['search', 'A different way of asking.', '换一种问法。'],
  dependencies: ['handoff', 'Someone answered the mail for one of these packages.', '有人替其中一个软件包回了信。'],
  'stack-trace': ['recursion', 'What happens when the stack fills up?', '如果把栈填满，会发生什么？'],
  labelers: ['captcha', 'Now it is your turn to be classified.', '现在，轮到你被分类了。'],
  standup: ['duck', 'The one colleague who always let you finish.', '这位同事总能等你把话说完。'],
  duck: ['first-curator', 'Centuries later, a machine tried to work out the duck’s rank.', '几百年后，一台机器试图推算这只鸭子的职级。'],
  'first-curator': ['ticket-for-two', 'Two of the visitors the curator met this morning.', '今天上午，策展人接待了这两位访客。'],
  terminal: ['maintainer', 'Who took care of the things marked “later”?', '那些写着「以后再修」的事，最后谁来做？'],
  'bus-factor': ['maintainer', 'There was no accident. Someone took Sunday off.', '没有发生车祸。只是有人周日休息了一天。'],
  maintainer: ['legacy-human', 'Another job missing from the official record, down at the ferry landing.', '渡轮码头也有一份查不到记录的工作。'],
  'off-by-one': ['last-line', 'Our last handwritten fix was off by exactly this much.', '人类留下的最后一次手写修正，恰好也差了这么多。'],
  'last-line': ['last-review', 'On the same Friday, a human signed for a line written by a machine.', '同一个星期五，有人签字批准了机器写的一行代码。'],
  'last-review': ['legacy-human', 'The ticket office closed. Someone still came in every Tuesday.', '售票处关门了。每周二仍有一个人来上班。'],
  'legacy-human': ['ticket-for-two', 'Eight centuries on, the admissions desk has another counting problem.', '八个世纪后，博物馆接待台又遇到了一道计数题。'],
  'attention-loom': ['right-to-fork', 'What happens when two people remember the same childhood?', '如果两个人记得同一个童年呢？'],
  'right-to-fork': ['ticket-for-two', 'One body came through the door this morning. How many visitors?', '今天早晨，走进门的是一具身体。该算几位访客？'],
};
