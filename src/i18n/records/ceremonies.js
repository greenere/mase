export default [
  {
    id: "kanban",
    title: ["The Board","看板"],
    date: ["Kanban board, sprint 47, c. 2017 CE","第 47 次冲刺，约 2017 年"],
    provenance: ["Recovered intact; the sticky notes had to be re-glued","整板出土，便签已重新上胶"],
    short: "Work as paper squares moving left to right. The middle column, as on almost every surviving board, is full.",
    long: [
      [
        "Teams tracked their work on boards divided into columns: things to do, things in progress, things in review, things done. Each task was a sticky note, later a virtual card in a <em>ticketing system</em>, and moving a card to \"DONE\" was one of the small pleasures of the job.",
        "The method came from Toyota's factory floors, where <em>kanban</em> cards limited how much work was in flight. Software teams adopted the board and frequently ignored the limit: note \"WIP LIMIT: 3\" written above a column containing nine cards, including \"Dark mode\" twice.",
        "The \"DONE\" column on boards of this period is consistently the emptiest. Archaeologists debate whether work was rarely finished, or rarely moved once finished.",
      ],
      [
        "工作化作小纸片，从左向右移动。和几乎所有幸存的看板一样，中间那一列已经满了。",
        "每张便签代表一项任务。给进行中的工作设定上限，团队就得先帮助已有任务向前走，才能开始新的任务。",
      ],
    ],
  },
  {
    id: "standup",
    title: ["The Daily Standup","每日站会"],
    date: ["Marble group, after a scene repeated every weekday, 2001 – 2031 CE","大理石群像，2001 至 2031 年的工作日常景"],
    provenance: ["Commissioned for this hall","为本厅委托创作"],
    short: "Every morning, the team stood in a circle so the meeting would stay short. It did not stay short.",
    long: [
      [
        "Scrum gave developers fifteen minutes each working day to check their progress and adjust their plans. Many teams stood in a circle and took turns answering three questions. What did I do yesterday? What will I do today? What is blocking me?",
        "On the calendar entry at their feet, somebody has crossed out fifteen and written forty. Status reports became problem-solving sessions and problem-solving sessions became debates. “Let’s take that offline” was the ritual phrase for ending a digression. It was said several times per meeting.",
        "The sculptor has shown half of the team holding coffee. Our research suggests this is an underestimate.",
      ],
      [
        "每天早晨，团队站成一圈，盼望这样能让会议短些。会议依然很长。",
        "按照 Scrum 的规定，开发者每个工作日有十五分钟检查进展、调整计划。许多团队站成一圈，轮流回答三个问题。昨天做了什么？今天打算做什么？遇到了什么阻碍？",
        "看看他们脚下的日程卡。有人划掉了十五，改成了四十。汇报进度逐渐变成解决问题，解决问题又变成辩论。每场仪式都得念好几遍同一句咒语，「这个咱们会后再聊」。",
        "雕塑家让一半的人手里拿着咖啡。据本馆考证，这个比例偏低。",
      ],
    ],
  },
  {
    id: "waterfall",
    title: ["The Waterfall","瀑布"],
    date: ["Sequential development model, 1970 – c. 2005 CE","顺序开发模型，1970 至约 2005 年"],
    provenance: ["Fountain built to the classic diagram","依经典图示修建的喷泉"],
    short: "Requirements, then design, then code, then testing, each phase flowing down into the next, never back up.",
    long: [
      [
        "For decades large software projects were run like construction projects: first gather every requirement, then design the whole system, then write all the code, then test it, then maintain it. Each phase finished before the next began, like water falling down a staircase.",
        "The diagram is usually traced to a 1970 paper by Winston Royce. Royce in fact presented it as an example of what not to do, warning that it was \"risky and invites failure\", and recommended iteration. Generations of managers read the diagram and skipped the text.",
        "Waterfall projects routinely discovered at the testing stage, years in, that the requirements had been wrong. Its failures produced the rebellion displayed on the twin tablets across the hall.",
      ],
      [
        "需求流向设计，设计流向编码，编码流向测试。每一阶段向下流入下一阶段，水从不往回走。",
        "现实中的客户常在见到成品后才知道自己要什么。此时，工程师需要做一件在这座喷泉里很难做到的事。",
      ],
    ],
  },
  {
    id: "manifesto",
    title: ["The Agile Manifesto","敏捷宣言"],
    date: ["Snowbird, Utah, February 2001 CE","美国犹他州雪鸟度假村，2001 年 2 月"],
    provenance: ["Text as published; tablets after a later, reverent tradition","原文照录，石板仿后世礼敬传统"],
    short: "Seventeen engineers at a ski lodge wrote four sentences that reorganised how the world built software.",
    long: [
      [
        "In February 2001, seventeen software practitioners met at a ski resort in Utah to find common ground among their \"lightweight\" methods. They produced a one-page <em>Manifesto for Agile Software Development</em>: four values, each preferring something over something else, and twelve principles.",
        "Its central idea was to build software in short cycles, showing working results to customers early and changing course as you learned, rather than following a plan drawn up years before. Within two decades it was the official method of most of the industry.",
        "Success brought its own irony. \"Agile\" became a certification business, with consultants, frameworks, ceremonies and tools: an elaborate process, built on a document whose first line valued individuals over processes and tools. Several of the original signatories said so, loudly.",
      ],
      [
        "十七位工程师在滑雪山庄写下四句话，改变了世界组织软件开发的方式。",
        "他们更看重人与人之间的交流、能运行的软件、与客户合作，以及随时应对变化。后来，为了实践这些主张，行业又造出了成套流程和厚厚的手册。",
      ],
    ],
  },
  {
    id: "planning-poker",
    title: ["Planning Poker","计划扑克"],
    date: ["Estimation deck, c. 2002 – 2031 CE","工作量估算牌，约 2002 至 2031 年"],
    provenance: ["Deck of thirteen, including the coffee card","一副十三张，含咖啡牌"],
    short: "Each engineer secretly chose a card estimating a task's difficulty. The numbers grew further apart as they grew larger.",
    long: [
      [
        "Estimating how long software would take was the profession's great unsolved problem. One ritual for it was <em>planning poker</em>: each team member chose a card in secret, all revealed together, and the highest and lowest explained themselves.",
        "Estimates were in <em>story points</em>, a deliberately abstract unit of effort that was, officially, not time. Everyone converted them into time anyway. The values follow a rough Fibonacci sequence, because uncertainty grows with size; the difference between 1 and 2 matters, the difference between 40 and 41 is fiction.",
        "The \"?\" card meant \"I have no idea.\" The coffee cup meant \"I need a break.\" Field reports suggest the coffee card was played more often than 13.",
      ],
      [
        "工程师各自暗选一张牌，用「故事点」估算任务的工作量。牌面数字越大，彼此的间隔也越大。",
        "故事点不代表工时。所有人都会把它换算成工时。大家同时亮牌，免得第一个开口的人左右全桌。估得最高和最低的人各自解释理由，往往才发现，原来想的是两件不同的事。",
      ],
    ],
  },
  {
    id: "gantt",
    title: ["The Master Plan","总计划"],
    date: ["Gantt chart, version 14, c. 1998 CE","甘特图，第 14 版，约 1998 年"],
    provenance: ["Pinned to a project room wall for nineteen months","在项目室墙上悬挂了十九个月"],
    short: "A twelve-month plan, with a red line marking today: month nineteen.",
    long: [
      [
        "Project managers drew schedules as <em>Gantt charts</em>: horizontal bars for each task across a calendar. The charts were clear, persuasive and almost always wrong.",
        "Software was notoriously hard to schedule. In 1975 Fred Brooks set down what became <em>Brooks's law</em>: \"adding manpower to a late software project makes it later\", because newcomers must be taught by the very people who are already behind. He also observed that the bearing of a child takes nine months, no matter how many women are assigned.",
        "Engineers had their own rule, attributed to Tom Cargill of Bell Labs: the first 90 percent of the code accounts for the first 90 percent of the development time; the remaining 10 percent accounts for the other 90 percent.",
      ],
      [
        "一份为期十二个月的计划。红线代表今天，已经到了第十九个月。",
        "横条表示工作持续的时间，连线说明谁在等谁。把图上的一条横线向右挪动，才会发现后面有多少工作跟着它一起走。",
      ],
    ],
  },
  {
    id: "burndown",
    title: ["Burndown","燃尽图"],
    date: ["Sprint 47, c. 2017 CE","第 47 次冲刺，约 2017 年"],
    provenance: ["Printed for a retrospective meeting","为回顾会打印"],
    short: "The work remaining in a two-week sprint, day by day. It was supposed to slope gently down. It did not.",
    long: [
      [
        "Agile teams worked in <em>sprints</em>, typically two weeks long, and tracked remaining work on a <em>burndown chart</em>. The ideal line descends steadily to zero on the final day.",
        "The real line here is characteristic of the corpus: flat for days, rising as new work is discovered, then plunging vertically on the last afternoon as unfinished tasks are moved to the next sprint, an act the period called \"descoping\".",
        "Each sprint ended with a <em>retrospective</em>, in which the team discussed what had gone wrong and agreed to improve. The next chart, in most surviving archives, looks the same.",
      ],
      [
        "图上逐日记录两周冲刺还剩多少工作。理想的线会平缓下降。实际的线另有想法。",
        "有人发现了额外的工作，曲线便会上升。有人等到最后一天才更新任务，几天的成果就会在纸上化成一道悬崖。",
      ],
    ],
  },
  {
    id: "backlog",
    title: ["The Backlog","待办清单"],
    date: ["Every unfinished request of one team, c. 2018 CE","某团队所有未完成的请求，约 2018 年"],
    provenance: ["Exported from the team's tracker in full and printed one ticket to a card","由跟踪系统完整导出，每项印成一卡"],
    short: "Every idea, request and bug report a team had promised to get to. It only ever grew.",
    long: [
      [
        "Teams kept a <em>backlog</em>: an ordered list of everything they might build, fix or investigate. Each sprint they took a few items from the top. Everyone else, all day, added new ones.",
        "Items near the bottom were rarely read again. Some backlogs held thousands of tickets older than the engineers assigned to them. Now and then a manager declared \"backlog bankruptcy\", closed everything more than a year old, and felt lighter for about a week.",
        "This column holds a single team's backlog, as recovered. The older tickets, at the bottom, have yellowed. The curators stopped printing when the column reached the height of the hall's lights.",
      ],
      [
        "这里有团队答应以后处理的每个点子、请求和故障报告。它只会越积越高。",
        "排列顺序决定哪些卡片有机会进入下一轮工作。最底层保存着一个项目最早的愿望，有些愿望比提出它们的部门活得还长。",
      ],
    ],
  },
  {
    id: "speakerphone",
    title: ["The Conference Call","电话会议"],
    date: ["Three-legged speakerphone, c. 1995 – 2020 CE","三足会议电话，约 1995 至 2020 年"],
    provenance: ["Recovered from the middle of a meeting-room table, still muted","出土于会议桌中央，仍在静音"],
    short: "Teams spread across cities met through this device several times a day. Its most-used phrase was \"Sorry, you go ahead.\"",
    long: [
      [
        "This triangular speakerphone sat at the centre of meeting-room tables for a quarter of a century, so that colleagues in other offices could join by telephone. Its three microphones heard every corner of the room equally badly.",
        "The calls had a liturgy of their own: \"Who just joined?\", \"Can everyone see my screen?\", \"I think you're on mute\", \"Sorry, you go ahead\", \"Let's take this offline\". Researchers have catalogued dozens of such formulae, most of them still in use when the devices were retired.",
        "Many meetings recurred chiefly because they were already in the calendar. A saying of the period held that most of them could have been an email. The museum has recovered the email. It could have been nothing.",
      ],
      [
        "散布在各个城市的团队每天经由这台设备会面好几次。最常说的一句话是「抱歉，你先说」。",
        "线路让声音远行，却没有把举手、点头和吸气一起送过去。两个人同时打破沉默，又同时把发言权让给对方。",
      ],
    ],
  },
];
