export default [
  {
    id: "handover",
    title: ["The Long Handover","漫长的交接"],
    date: ["Ten artifacts along the inner ring, 1952 – c. 2031 CE","内环十件藏品，1952 至约 2031 年"],
    provenance: ["Curatorial introduction","策展人序言"],
    short: "While the engineers in these halls worked, their tools were slowly learning to do the work. Ten artifacts, clockwise, one facing each hall.",
    long: [
      [
        "Each hall on this ring shows how people made software by hand. Along the inner glass, opposite each hall, stands an artifact from the parallel story: how the work passed to the machines, one task at a time.",
        "It did not happen all at once. The first compiler ran in 1952, and the last line written by hand, c. 2031, lies in the Core. Between those dates, each generation of engineers built tools to save themselves some drudgery. Each tool took over a little more of the job.",
        "Walk clockwise. The artifacts are in date order, and each is placed opposite the hall from its own era. After Hall X, take the bridge opposite the Atrium to the Core.",
      ],
      [
        "外侧十座展厅讲述人如何制作软件。内环的每件藏品都与同时代的展厅相对，记录机器又学会了哪一项工作。",
        "从 1952 年早期的编译器，到约 2031 年最后一行手写代码，交接经历了几代人。每一代工程师都造出新工具，好少做一点重复劳动。",
        "请顺时针沿内环走。最后一件藏品在通往核心舱的桥头。",
      ],
    ],
  },
  {
    id: "first-handover",
    title: ["The First Handover","第一次交接"],
    date: ["Metal tape reel and call sheet, after the A-0 system, 1952 CE","金属带盘与调用单，仿 A-0 系统，1952 年"],
    provenance: ["Reconstruction of a period reel; call sheet is a specimen","带盘复原件，调用单样本"],
    short: "Among the first programs that wrote programs. Until then, people translated every instruction into machine code by hand.",
    long: [
      [
        "In 1952 Grace Hopper and her team at Remington Rand built the A-0 system for the UNIVAC I. It took a list of calls to routines that had already been written, fetched them from a library on tape, and assembled them into a complete machine-code program. It was among the first tools anyone called a compiler.",
        "Hopper later recalled being told that computers could do arithmetic but could not write programs. The compiler was the first time engineers handed part of their own work to the machine. Every artifact further round this ring repeats that move on a larger scale.",
        "The reel is a reconstruction. The UNIVAC I read its tapes from metal rather than plastic: heavy, durable and loud.",
      ],
      [
        "这是最早被称为「编译器」的工具之一。它能把一张调用清单变成一份程序。",
        "格蕾丝·霍珀和团队为 UNIVAC I 开发了 A-0。它按清单从磁带上的程序库里找出写好的例程，组装成可以直接运行的机器码。",
        "当时有人坚持计算机只会算术。这卷沉重、耐用、转起来很响的金属磁带，就是霍珀的回答。",
      ],
    ],
  },
  {
    id: "first-conversation",
    title: ["The First Conversation","第一次对话"],
    date: ["Teleprinter transcript, in the manner of ELIZA, 1966 CE","仿 ELIZA 的电传对话记录，1966 年"],
    provenance: ["Reconstruction; the dialogue is illustrative","复原件，对话为示例"],
    short: "A program that imitated a therapist by turning your words back into questions. People confided in it anyway.",
    long: [
      [
        "In 1966 Joseph Weizenbaum at MIT published ELIZA, a program that held typed conversations by spotting keywords and turning the user's own sentences back into questions. Its best-known script played a psychotherapist.",
        "Weizenbaum meant it to show how shallow such conversation was, and was dismayed when people grew attached to it. Some asked to be left alone with the terminal.",
        "For more than fifty years afterwards, talking to a computer in plain language stayed a parlour trick. The engineers in the hall across from you typed in languages the machine already understood. Machines learning the engineers' language took much longer.",
      ],
      [
        "程序把来访者的话改成问句，模仿心理治疗师。人们明知如此，仍向它倾诉。",
        "约瑟夫·魏岑鲍姆编写的 ELIZA 会寻找关键词，调换人称，再套用句式。它只需问一句「为什么这样想」，谈话的另一方就会主动补全意义。",
        "许多年后，机器能给出更长的回答。我们仍在研究最早的倾听者究竟听见了什么。",
      ],
    ],
  },
  {
    id: "last-one",
    title: ["The Last Program","最后一个程序"],
    date: ["Program generator, boxed, after The Last One, 1981 CE","盒装程序生成器，仿 The Last One，1981 年"],
    provenance: ["Box reconstructed from period descriptions","依当时描述复原包装"],
    short: "Sold under the name The Last One: you described what you wanted and it wrote the code. Programmers kept their jobs for another fifty years.",
    long: [
      [
        "In 1981 a program generator went on sale under the name The Last One. You described what you wanted step by step, through menus and a kind of flowchart, and it wrote the BASIC program for you. The name said this was the last program you would ever need to buy.",
        "It was one of many. Report generators, fourth-generation languages, CASE tools and diagram-to-code systems each promised in turn that people would soon just describe what they wanted, and the code would write itself. Each found a niche, and none of them ended programming.",
        "The engineers in the hall across from you heard this promise so often that they stopped believing it. They were right every time but the last.",
      ],
      [
        "包装上写着「最后一个」。买家只需描述需求，软件就会替他编程。程序员又工作了五十年。",
        "在结构明确的业务里，表单、字段和报表确实可以由机器生成。困难在于，说清业务究竟遵循什么规则，本身已经很像编程了。",
      ],
    ],
  },
  {
    id: "suggestion",
    title: ["The Suggestion","代码补全"],
    date: ["Code-completion list on a period monitor, c. 1997 CE","显示器上的代码补全列表，约 1997 年"],
    provenance: ["Screen reconstructed from period recordings","屏幕依据同期录像复原"],
    short: "Type a dot and the editor offered a list of everything that could come next. For the first time, the machine suggested the next word of a program.",
    long: [
      [
        "By the late 1990s, programmers' editors had begun to read code while it was being written. After an object's name and a dot, a small list appeared showing every property and method it offered. Pressing one key accepted the highlighted choice.",
        "Engineers came to depend on it, and many stopped memorising the libraries they used. Nobody thought of this as giving away part of the job. It only saved typing and caught misspellings.",
        "The list held only words that already existed. Over the next thirty years the suggestions grew from a word to a line, then to a function, and finally to the whole program.",
      ],
      [
        "在对象名后敲下一个点，编辑器便列出它的属性和方法。机器开始建议接下来该写什么。",
        "清单里只有已经存在的名字。人还得知道自己要做什么，却终于可以忘记某个函数名的最后几个字母。",
      ],
    ],
  },
  {
    id: "vault-reel",
    title: ["The Vault Reel","北极档案库里的胶卷"],
    date: ["Archival film from a deep-storage code archive, 2020 CE","源代码存档胶片，2020 年"],
    provenance: ["Recovered from a former mine vault, Svalbard","出土于斯瓦尔巴群岛旧矿井"],
    short: "A copy of the world's public source code, written to film in 2020 and stored inside an Arctic mountain for a thousand years. The machines had learned from that same code long before anyone opened the vault.",
    long: [
      [
        "In 2020 a snapshot of the public code on the largest hosting service of the day was written to archival film and stored in a decommissioned coal mine in Svalbard. It held millions of projects and was designed to last a thousand years.",
        "It was a time capsule for future historians, and this museum is one of them. Its makers could not have known what the same public code, copied online rather than buried, was becoming: the textbook the machines learned from, including every commit message, every patient fix and every argument in a comment.",
        "Everything further round this ring learned from what the engineers in these ten halls wrote and gave away.",
      ],
      [
        "人类把大批公开源代码写上胶片，藏进北极山体，准备保存一千年。开库之前，机器早已读过其中许多作品。",
        "胶片上的方块保存了一个时代共享的程序。封存是为了给遥远的后人留一份副本，在线的另一份却成了下一代编程工具的教材。",
        "站在 2847 年回望，两种保存方式留下了截然不同的遗产。",
      ],
    ],
  },
  {
    id: "tab-to-accept",
    title: ["Tab to Accept","按 Tab 采纳"],
    date: ["Editor with a machine pair programmer, c. 2021 CE","配有 AI 结对编程助手的编辑器，约 2021 年"],
    provenance: ["Screen preserved from a personal laptop","屏幕留存于一台私人笔记本电脑"],
    short: "Faint grey text appeared ahead of the cursor: a whole function, guessed from its name. One key made it real. Engineers called it a pair programmer.",
    long: [
      [
        "From 2021, editors gained a new kind of suggestion. An engineer typed a function name or a comment, and the body appeared after the cursor in pale grey: the loop, the edge cases, the return value. Pressing Tab accepted it.",
        "Opinions split. Some engineers said they could never go back. Others found the guesses plausible and subtly wrong. Most pressed Tab, then read what they had accepted, at least at first.",
        "The grey text is the artifact. Code was now appearing on engineers' screens that no person had typed, and the engineer was still answerable for it.",
      ],
      [
        "光标后浮现出淡灰色的字。只凭函数名，机器便猜出整段实现。按一次 Tab，猜测就成了代码。",
        "早期补全列出已经存在的名字，这一代助手能写出从未在文件里出现过的句子。工程师把手指悬在键上，开始练习判断一段看似合理的代码是否值得留下。",
      ],
    ],
  },
  {
    id: "ask",
    title: ["Ask, Don't Search","别搜了，问它"],
    date: ["Chat transcript on a flat panel, c. 2023 CE","平板显示器上的聊天记录，约 2023 年"],
    provenance: ["Recovered browser tab (one of forty open)","从四十个同时打开的浏览器标签页之一恢复"],
    short: "Engineers stopped searching for answers and started asking for them. They pasted in the error and got back a fix and an explanation.",
    long: [
      [
        "At the end of 2022 conversational models became widely available. Engineers found they could paste an error message, a stack trace or a whole file into a chat window and ask what was wrong.",
        "The answers were fluent, fast and usually right. When they were wrong, they sounded exactly as sure. Engineers had to learn a new skill: telling a convincing answer from a correct one.",
        "Within a few years the question-and-answer sites in Hall VIII went quiet. Engineers had not stopped asking questions. They were asking them somewhere else.",
      ],
      [
        "工程师开始直接提问。把错误信息贴进对话框，便能得到一份修复方案和一段解释。",
        "搜索结果曾把提问者带往许多陌生人的争论。聊天助手把这些声音合成一个流畅的回答。答案偶尔会错，语气却很少泄露这一点。",
      ],
    ],
  },
  {
    id: "exam",
    title: ["The Exam","考试"],
    date: ["Benchmark results board, 2023 – 2025 CE","基准测试成绩板，2023 至 2025 年"],
    provenance: ["Printed for a conference poster session","学术会议海报展区印件"],
    short: "Machines were tested on real bug reports from real projects and graded by those projects' own tests. In about two years they went from solving almost none to solving most.",
    long: [
      [
        "To measure the machines, researchers gathered real issues from public projects: bug reports that a human had already fixed, together with the tests that checked the fix. A machine passed a problem only if the project's own tests passed.",
        "In 2023 the best systems solved a few problems in a hundred. By the end of 2025, on a carefully checked subset, they solved most of them. The chart had to be redrawn every few months, and its axis kept running out.",
        "Without knowing it, the engineers wrote this exam themselves. Every test they had written to protect their own work became part of the answer key.",
      ],
      [
        "考题来自真实项目的故障报告，评分用的是项目自己的测试。约两年间，机器从几乎交白卷进步到能解出大多数题。",
        "要得分，机器得找到相关文件、修改代码，并让原有功能继续工作。分数让人们能比较不同系统，也留下一个难题，考试之外的工作该怎么衡量？",
      ],
    ],
  },
  {
    id: "night-shift",
    title: ["The Night Shift","夜班"],
    date: ["Coding agent session log, c. 2025 CE","编程智能体工作日志，约 2025 年"],
    provenance: ["Printed from a build server, unedited","构建服务器原样打印"],
    short: "An agent was given a task at night. It read the code, ran the tests, changed the code and ran the tests again, then asked for review. The engineer read it over breakfast.",
    long: [
      [
        "By the mid-2020s the models did more than suggest. Given a task, a copy of the code and a terminal, they worked in a loop: read the files, make a change, run the tests, read the failures, try again. Engineers called them agents.",
        "Agents worked while their owners slept. In the morning, engineers reviewed changes they had not written. The job began to move from typing the solution to describing the problem and judging the result.",
        "Watch the log. It is the same loop the engineers in these halls ran for eighty years, done by something else at two in the morning.",
      ],
      [
        "夜里接到任务，智能体读代码、跑测试、改代码，再跑一遍测试，最后请人审查。工程师吃早餐时才看到了这份改动。",
        "日志里有许多失败的尝试。把错误读回来，再决定下一步，让机器第一次能在人离开书桌之后继续工作。",
      ],
    ],
  },
  {
    id: "intent",
    title: ["The Intent","意图书"],
    date: ["Plain-language specification, c. 2031 CE","自然语言规格说明，约 2031 年"],
    provenance: ["Found pinned above a desk in Hall X's period","发现于第 X 厅所复原年代的一张书桌上方"],
    short: "One page saying what a program must do, and for whom, without a line of code. In the end this was the part of the work that people kept.",
    long: [
      [
        "Toward the end of the period engineers wrote less code and more pages like this one: plain statements of what a program must do, who it is for, and what must never happen. The machines did the rest, and the engineers checked the result against the page.",
        "Follow the Ring back to the Atrium, then cross the Glass Bridge to the Core. There you will find the last line of code a person wrote by hand. Writing code was handed over. Deciding what was worth building stayed with people.",
        "In 2847 this is the only kind of program anyone writes. We call them intents, and we teach children to write them clearly, because the machines will do exactly what they say.",
      ],
      [
        "一页纸写明程序要做什么、为谁服务、绝不能发生什么。上面一行代码也没有。",
        "人们把实现交给机器，再拿着这张纸验收结果。穿过玻璃桥，就能在核心舱看到最后一行手写代码。决定什么值得建造，仍是人的工作。",
        "到了 2847 年，我们把这样的程序叫作「意图」。孩子们要学会把意图写清楚，因为机器会一字不差地照办。",
      ],
    ],
  },
];
