// Hall catalogue: one entry per gallery. Halls I–X plug into the ring's facets 1–10, clockwise.
import { UPPER } from '../world/decks.js';
import { PLAN } from '../world/museum.js';
import { phi } from '../world/geom.js';
import * as lobby from './lobby.js';
import * as cards from './h01-cards.js';
import * as glass from './h02-terminals.js';
import * as tongues from './h03-languages.js';
import * as hunt from './h04-debugging.js';
import * as branching from './h05-version-control.js';
import * as trials from './h06-testing.js';
import * as ceremonies from './h07-process.js';
import * as oracles from './h08-knowledge.js';
import * as machines from './h09-operations.js';
import * as habitat from './h10-habitat.js';
import * as learning from './h11-ai.js';
import * as finale from './finale.js';
import * as ring from './ring.js';
import { northHalls, archive, stack, dependencyTree, annex } from './north-collection.js';


export const HALLS = [
  {
    id: 'lobby', custom: true, cx: 0, cz: PLAN.atrium.cz, ceilingH: PLAN.atrium.h, builder: lobby,
    title: 'The Atrium of Origins', short: 'Atrium', kicker: 'ARRIVALS', era: 'The Human Era of Code, 1843 – c. 2031 CE', accent: '#8fd8ff',
  },
  {
    id: 'corridor', custom: true, ceilingH: PLAN.ringH, quiet: true, builder: ring,
    title: 'The Ring', short: 'The Ring', kicker: 'FOLLOW THE LIGHT CLOCKWISE', era: 'Ten halls, one long argument with machines', accent: '#7fe3ff',
  },
  {
    id: 'cards', num: 1, side: -1, index: 0, builder: cards, accent: '#c98b4a',
    title: 'The Age of Cards & Iron', short: 'Cards & Iron', era: '1890 – 1975 CE', subtitle: 'Punched cards, patch cables and memory woven by hand',
    quote: ['… the Analytical Engine weaves algebraical patterns just as the Jacquard loom weaves flowers and leaves.', 'Ada Lovelace, 1843'],
    quoteZh: ['分析机编织代数图案，正如雅卡尔织机编织花朵和叶片。', '阿达·洛夫莱斯，1843 年'],
    intro: [
      'The earliest programmers did not type. They wired, punched and threaded. A program was a physical object you could drop on the floor.',
      'Here lie the cards, cables and hand-woven memories of the first machine age, when a single typo cost a day.',
    ],
  },
  {
    id: 'glass', num: 2, side: 1, index: 0, builder: glass, accent: '#4dbb78',
    title: 'The Glowing Glass', short: 'Terminals', era: '1965 – 2030 CE', subtitle: 'Terminals, text editors and the command line',
    quote: ['Unix is simple. It just takes a genius\nto understand its simplicity.', 'Attributed to Dennis Ritchie'],
    quoteZh: ['Unix 很简单。只不过，\n要理解它的简单，得是个天才。', '相传出自丹尼斯·里奇'],
    intro: [
      'For six decades engineers spent their waking lives facing a rectangle of light, typing commands into a blinking prompt.',
      'They fought holy wars over which program to type in, and some of them never learned how to leave it.',
    ],
  },
  {
    id: 'tongues', num: 3, side: -1, index: 1, builder: tongues, accent: '#8f7fd6',
    title: 'The Tongues', short: 'Languages', era: '1957 – 2030 CE', subtitle: 'Programming languages and their quarrels',
    quote: ['There are only two kinds of languages: the ones people complain about and the ones nobody uses.', 'Bjarne Stroustrup'],
    quoteZh: ['编程语言只有两种，一种人人抱怨，一种没人使用。', '比雅尼·斯特劳斯特鲁普'],
    intro: [
      'Humans could not speak to machines directly, so they invented thousands of in-between languages, each one meant to be the last.',
      'Scholars have catalogued nearly 9,000 of them. Most began with a program that said hello to the world.',
    ],
  },
  {
    id: 'hunt', num: 4, side: 1, index: 1, builder: hunt, accent: '#d4574a',
    title: 'The Hunt', short: 'Debugging', era: '1947 – 2030 CE', subtitle: 'Bugs, and the people who chased them through the night',
    quote: ['Everyone knows that debugging is twice as hard as writing a program in the first place.', 'Brian Kernighan and P. J. Plauger, 1978'],
    quoteZh: ['大家都知道，调试程序的难度是当初写它的两倍。', '布赖恩·克尼汉、P. J. 普劳格，1978 年'],
    intro: [
      'Researchers estimate that ancient engineers spent between a third and a half of their working lives not writing code, but finding out why it did not work.',
      'Their tools were patience, print statements and, remarkably, a yellow bath toy.',
    ],
  },
  {
    id: 'branching', num: 5, side: -1, index: 2, builder: branching, accent: '#e07b39',
    title: 'The Branching Ages', short: 'Version Control', era: '1972 – 2030 CE', subtitle: 'Version control, merges and the conflict markers',
    quote: ['Talk is cheap. Show me the code.', 'Linus Torvalds, 2000'],
    quoteZh: ['空谈容易。把代码给我看。', '林纳斯·托瓦兹，2000 年'],
    intro: [
      'Many hands touching one text produced chaos. The ancients answered with version control: a record of every change, who made it, and the message they left behind.',
      'The messages are among the most honest writing of the period.',
    ],
  },
  {
    id: 'trials', num: 6, side: 1, index: 2, builder: trials, accent: '#3fa7a0',
    title: 'The Trials', short: 'Testing & Review', era: '1979 – 2030 CE', subtitle: 'Tests, builds and the ritual of code review',
    quote: ['Program testing can be used to show the presence of bugs, but never to show their absence!', 'Edsger W. Dijkstra, 1970'],
    quoteZh: ['测试可以证明程序里有错误，却永远无法证明其中没有错误！', '艾兹格·迪杰斯特拉，1970 年'],
    intro: [
      'No change went out unjudged. Code was tried by automated tests, by build machines that glowed red or green, and by colleagues who left comments in the margins.',
      'The most common verdict, preserved in millions of records, was four letters long.',
    ],
  },
  {
    id: 'ceremonies', num: 7, side: -1, index: 3, builder: ceremonies, accent: '#d9a72e',
    title: 'Ceremonies of the Sprint', short: 'Process', era: '1970 – 2030 CE', subtitle: 'Methodologies, meetings and the art of estimation',
    quote: ['Adding manpower to a late software project makes it later.', 'Fred Brooks, 1975'],
    quoteZh: ['给已经延期的软件项目增派人手，只会让它更晚交付。', '弗雷德·布鲁克斯，1975 年'],
    intro: [
      'Building software in groups required ritual. Teams gathered daily, standing, to recite what they had done. They estimated work in units that were explicitly not time.',
      'Waterfalls gave way to sprints. Sprints, by most accounts, never ended.',
    ],
  },
  {
    id: 'oracles', num: 8, side: 1, index: 3, builder: oracles, accent: '#5b8fd9',
    title: 'The Oracles', short: 'Knowledge', era: '1960 – 2030 CE', subtitle: 'Manuals, books and the question-and-answer sites',
    quote: ['The best way to get the right answer on the internet is not to ask a question; it\'s to post the wrong answer.', 'Cunningham\'s Law'],
    quoteZh: ['在网上要想得到正确答案，最好的办法是贴出一个错误答案。', '坎宁安定律'],
    intro: [
      'No single mind held the whole craft. Engineers consulted thick books, unread manuals and the great public oracles, where strangers answered each other\'s questions for points.',
      'A surprising share of the world\'s software was assembled from copied answers.',
    ],
  },
  {
    id: 'machines', num: 9, side: -1, index: 4, builder: machines, accent: '#c0504d',
    title: 'On Call', short: 'Operations', era: '1990 – 2030 CE', subtitle: 'Servers, deployments and the pager at 3 a.m.',
    quote: ['Everything fails, all the time.', 'Werner Vogels'],
    quoteZh: ['什么都会坏，随时都会坏。', '沃纳·沃格尔斯'],
    intro: [
      'Code is only an intention until it runs. Behind every service stood humming rooms of machines and the engineers who kept them alive, on call, through the night.',
      'They feared Fridays, and they distrusted the name system above all else.',
    ],
  },
  {
    id: 'habitat', num: 10, side: 1, index: 4, builder: habitat, accent: '#9a8c6f',
    title: 'Habitat of the Engineer', short: 'Habitat', era: '1980 – 2031 CE', subtitle: 'Desks, interviews and the fuel of code',
    quote: ['The first 90 percent of the code accounts for the first 90 percent of the development time. The remaining 10 percent of the code accounts for the other 90 percent of the development time.', 'Tom Cargill, Bell Labs'],
    quoteZh: ['前 90% 的代码用掉了开发时间的 90%。剩下的 10% 用掉了另一个 90%。', '汤姆·卡吉尔，贝尔实验室'],
    intro: [
      'How did they live? This hall reconstructs the natural habitat of Homo programmans: the desk, the chair, the second monitor, the cold coffee.',
      'Admission to the profession required a strange trial at a whiteboard.',
    ],
  },
  {
    id: 'finale', custom: true, cx: 0, cz: 0, rotY: phi(PLAN.bridgeFacet), ceilingH: PLAN.coreH, builder: finale,
    title: 'The Last Line', short: 'The Core', kicker: 'THE CORE · END OF ACT I', era: 'c. 2031 CE', accent: '#f0d9a8',
  },
  {
    id: 'ai', num: 11, custom: true, level: UPPER, ceilingH: 12, builder: learning,
    title: 'After the Last Line', short: 'AI', era: 'Artificial intelligence · 1950 – 2847 CE', accent: '#bc9bff',
    subtitle: 'Act II · Artificial intelligence · Upper deck above the Core',
  },
  ...northHalls,
];

// Halls take the ring's facets in order, clockwise from the Atrium gate.
for (const h of HALLS) if (!h.custom) h.slot = h.num;

export function buildHall(hall, ctx) {
  hall.builder?.build(hall, ctx);
  // Append later acquisitions so existing catalogue numbers never change.
  if (hall.id === 'hunt') stack(hall);
  if (hall.id === 'branching') dependencyTree(hall);
  if (hall.id === 'ai') annex(hall);
  archive(hall);
}
