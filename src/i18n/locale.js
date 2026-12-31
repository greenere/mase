import { collection } from './collection.js';
import { words, messages } from './words.js';

const key = 'mase-language';
let chinese = false;
try { chinese = localStorage.getItem(key) === 'zh-CN'; } catch { /* Private browsing. */ }
const listeners = new Set();

export const isChinese = () => chinese;
export const t = (en, zh) => chinese ? zh : en;
export const labelById = id => t(...messages[id]);
export const tr = en => chinese && Object.hasOwn(words, en) ? words[en] : en;
export function onLanguage(render) {
  listeners.add(render);
  return () => listeners.delete(render);
}
export function switchLanguage() {
  chinese = !chinese;
  try { localStorage.setItem(key, t('en', 'zh-CN')); } catch { /* Session only. */ }
  for (const render of listeners) render();
}

export const halls = {
  web: ['失落的互联网','互联网','语言与记忆 · 在逐渐熄灯的城市里寻回一页。','','1990 至 2023 年'],
  workers: ['看不见的人','幕后的人','判断与劳动 · 计算、编织、标注，给机器帮过忙的手。','','20 至 21 世纪'],
  cost: ['犯错的代价','犯错的代价','五起真实事故与那些本可被听见的信号。','','1962 至 2012 年'],
  lobby: ['起源中庭', '中庭', '', '抵达', '人类手写代码的年代，1843 年至约 2031 年'],
  corridor: ['环廊', '环廊', '', '沿光带顺时针参观', '十座展厅，一场人和机器的漫长争论'],
  cards: ['卡片与钢铁的年代', '卡片与钢铁', '穿孔卡、跳线与手工编织的记忆', '最早的程序员接线、打孔、穿磁环。程序是一件拿在手里、也可能掉在地上的东西。', '这里保存着第一个机器时代的卡片、电缆和手织存储器。一个错字就可能耗去一整天。'],
  glass: ['发光的玻璃', '终端', '终端、文本编辑器与命令行', '六十年间，工程师们醒着的大部分时间都面对一块发光的长方形，向闪烁的提示符输入命令。', '他们为该用哪款软件打字发动了圣战。有些人甚至从未学会怎样退出它。'],
  tongues: ['万千语言', '编程语言', '编程语言与它们之间的争论', '人类无法直接同机器交谈，便发明了数千种编程语言。每发明一种，都以为这下用不着再发明新的了。', '学者们已编目近九千种。大多数语言的第一课，都是写一个向世界问好的程序。'],
  hunt: ['追虫记', '调试', '程序里的虫子和彻夜追踪它们的人', '据估计，古代工程师有三分之一到一半的工作时间用来寻找代码无法正常运行的原因。', '他们靠耐心、打印语句，以及一件出人意料的黄色沐浴玩具。'],
  branching: ['分支年代', '版本控制', '版本控制、合并与冲突标记', '许多双手同时改写一份文本，带来了混乱。古人的对策是版本控制，记录每次修改、修改者和他们留下的说明。', '这些说明堪称那个时代最诚实的文字。'],
  trials: ['代码的审判', '测试与审查', '自动测试、构建与代码审查的仪式', '每次修改都要受审。裁判有自动化测试、亮红灯或绿灯的构建机，以及在页边写批注的同事。', '数百万份记录中，最常见的判词只有四个字母。'],
  ceremonies: ['冲刺的仪式', '开发流程', '方法论、会议与估算的艺术', '集体开发软件需要仪式。团队每天站在一起复述昨天的工作，再用一种明确不代表时间的单位估算工作量。', '瀑布让位于冲刺。据多数亲历者回忆，冲刺从未结束。'],
  oracles: ['问道之所', '知识', '手册、书籍与问答网站', '没有谁能独自掌握整门手艺。工程师查阅厚书、鲜有人读的手册，还去公共问答网站，那里有陌生人为积分解答问题。', '当时的软件有相当惊人的一部分，来自复制粘贴的答案。'],
  machines: ['随时待命', '运维', '服务器、部署和凌晨三点的寻呼机', '代码运行起来，意图才变成现实。每一种服务背后，都有嗡嗡作响的机房和整夜待命的工程师。', '他们害怕星期五，尤其不信任域名系统。'],
  habitat: ['工程师的栖息地', '栖息地', '工位、面试与写代码的燃料', '他们怎样生活？本厅重建了编程人的自然栖息地，配有书桌、椅子、第二台显示器和凉透的咖啡。', '想加入这个行业，先得在白板前通过一场奇特的考验。'],
  finale: ['最后一行', '核心舱', '', '核心舱 · 第一幕终章', '约 2031 年'],
  ai: ['最后一行之后', '人工智能', '第二幕 · 人工智能 · 核心舱上方的上层甲板', '', '人工智能 · 1950 至 2847 年'],
};
export function zhHall(h) {
  const [title, short, subtitle, first, second] = halls[h.id];
  return h.intro?.length
    ? { title, short, subtitle, era: h.era.replace(' CE',' 年'), intro: [first, second] }
    : { title, short, subtitle, kicker: first, era: second };
}
export const hallText = h => chinese ? zhHall(h) : h;
export function zhRecord(ex) {
  if (ex.sign) {
    const h = zhHall(ex.hall);
    return { title: h.title, date: h.era, long: h.intro, provenance: '展厅导言' };
  }
  const item = collection[ex.id];
  return item ? { ...item, short: item.long[0] } : ex;
}
export const record = ex => chinese ? zhRecord(ex) : ex;
export const hallNumber = roman => t('Hall ' + roman, roman + ' 厅');
export const workName = ex => ex.hall && ex.localBox ? record(ex).title : tr(ex.title);
