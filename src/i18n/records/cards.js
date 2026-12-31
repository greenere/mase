export default [
  {
    id: "mainframe",
    title: ["The Mainframe","大型主机"],
    date: ["Processor cabinets and operator console, c. 1965 CE","处理器机柜与操作台，约 1965 年"],
    provenance: ["Insurance company basement, sealed c. 1979","保险公司地下室，约 1979 年封存"],
    short: "A whole organisation's computing, in one air-conditioned room. Its lamps showed the bits as they changed.",
    long: [
      [
        "In the mainframe era, a company or a university owned one computer. It filled a room with raised floors and its own air-conditioning, cost millions, and was tended by operators in a priesthood of shifts. Programmers rarely touched it. They submitted jobs, and waited.",
        "The console's lamps displayed the machine's registers in binary as it ran. Experienced operators could tell from the flicker whether a program was working or stuck in a loop, and some could debug by flipping the switches beneath the lamps, one bit at a time.",
        "The idea of a computer for one person was, at the time, absurd. The idea that a person might carry one in a pocket was not yet even a joke.",
      ],
      [
        "整家机构的计算能力都在一间空调房里。操作台上的灯显示着正在变化的位。",
        "许多人的作业排队等待同一台机器。程序员把卡片交给操作员，几小时后拿回打印结果。有时整张纸只告诉他第一行拼错了。",
      ],
    ],
  },
  {
    id: "punched-card",
    title: ["The Punched Card","穿孔卡"],
    date: ["80-column format, 1928 – c. 1985 CE","80 列制式，1928 至约 1985 年"],
    provenance: ["Enlarged facsimile; a FORTRAN statement, column-accurate","依列位放大的 FORTRAN 语句摹本"],
    short: "One line of code per card. A program was a stack of these, carried in a box and handed to an operator.",
    long: [
      [
        "Before screens, programs were written on stiff paper cards, one line per card, each character encoded as a pattern of rectangular holes in one of 80 columns. The format was standardised by IBM in 1928 and outlived almost everything around it: many later text terminals were 80 characters wide because the cards had been.",
        "This card holds a single FORTRAN statement: <code>DO 10 I = 1, 100</code>, the start of a loop. FORTRAN reserved columns 1 to 5 for a label, column 6 to mark a continuation, 7 to 72 for the statement, and 73 to 80 for a sequence number, so that a dropped deck could be put back in order.",
        "An engineer would punch the deck, hand it to an operator, and come back hours later, sometimes the next morning, for a printout. A single misplaced comma meant doing it all again. The phrase \"Do not fold, spindle or mutilate\", printed on cards mailed to the public, became one of the first catchphrases of the computer age.",
      ],
      [
        "一张卡写一行代码。一整套程序装在盒子里，由人抱去交给操作员。",
        "每一列的孔位组合代表一个字符。FORTRAN 还给列位分配了不同用途，标签、续行记号和语句各有位置。少打一孔可能改变整行意思。",
        "打错的孔补不回去。程序员得重打一张，找到原来的位置，再把它插回去。",
      ],
    ],
  },
  {
    id: "card-deck",
    title: ["A Program, in a Box","盒装程序"],
    date: ["Card deck and tray, c. 1965 CE","卡片组与托盘，约 1965 年"],
    provenance: ["University computing centre, sub-basement deposit","大学计算中心地下二层"],
    short: "About 2,000 lines of code. Note the felt-pen stripe drawn diagonally across the top edge.",
    long: [
      [
        "A substantial program in the card era was a physical load: a box of two thousand cards weighed about five kilograms. Engineers carried their software across campus in trays like this one and queued to submit it.",
        "The coloured diagonal stripes across the top edge are a folk technique of the period. If the deck was dropped, and decks were dropped, the stripe let its owner restore the order by eye. Sequence numbers in columns 73 to 80 were the formal backup.",
        "Two cards stand slightly proud of the rest. We believe these are corrections, punched later and slipped in by hand: the ancestor of the \"patch\".",
      ],
      [
        "盒里约有两千行代码。请看卡片上缘那道用毡笔画的斜线。",
        "读卡机按顺序读取卡片。整盒掉在地上，程序便成了谜题。将卡片排到斜线重新连贯，就能大致恢复顺序。",
        "还有人把序号打进最后几列，让机器帮忙收拾残局。",
      ],
    ],
  },
  {
    id: "hamilton-stack",
    title: ["The Stack of Hamilton","汉密尔顿的纸堆"],
    date: ["Apollo guidance software listings, 1969 CE (reconstruction)","阿波罗制导软件清单，1969 年，复原件"],
    provenance: ["Reconstructed from a widely reproduced photograph","依据一张广为流传的照片复原"],
    short: "Printed source code for the Apollo guidance computer, stacked as tall as the engineer who led its writing.",
    long: [
      [
        "A famous photograph from 1969 shows Margaret Hamilton, director of the software engineering division at the MIT Instrumentation Laboratory, standing beside a stack of printed program listings as tall as herself. This reconstruction reproduces the stack at that scale.",
        "The software flew to the Moon. During Apollo 11's descent the guidance computer became overloaded and raised alarms 1201 and 1202; because the software had been designed to shed low-priority tasks and keep the critical ones running, the landing continued.",
        "Hamilton is often credited with popularising the term <em>software engineering</em>, insisting that building software deserved the same rigour as any other engineering discipline. In the 1960s that was a radical claim.",
      ],
      [
        "阿波罗制导计算机的源代码打印出来，堆得与带队编写它的工程师一样高。",
        "玛格丽特·汉密尔顿和同事必须让计算机在任务过多时仍能分清轻重。登月时，制导系统发出过载警报，关键任务仍得以继续。",
        "这座纸塔让一项看不见的集体劳动有了可供人站在旁边的尺度。",
      ],
    ],
  },
  {
    id: "core-memory",
    title: ["Magnetic Core Memory","磁芯存储器"],
    date: ["Woven plane, c. 1960 – 1975 CE","手工穿线磁芯平面，约 1960 至 1975 年"],
    provenance: ["Mainframe salvage, Midwestern strata","美国中西部大型机残件"],
    short: "Each tiny ring holds one bit. Every one was threaded onto its wires by hand.",
    long: [
      [
        "For two decades, the working memory of computers was literally woven. Tiny ferrite rings, or <em>cores</em>, were threaded onto a grid of fine copper wires; magnetising a ring clockwise or anticlockwise stored a 1 or a 0. This plane holds 576 bits, less than a single line of this text.",
        "The threading was done by hand, largely by women in factories, under magnifying glasses. For the Apollo missions a related technique, <em>core rope memory</em>, wove the software itself into the hardware: a wire passing through a core meant 1, a wire passing around it meant 0. A program, once woven, could not be patched.",
        "Core memory kept its contents with the power off. Engineers of the period still said \"core dump\" for a snapshot of a crashed program's memory, decades after the cores themselves had gone.",
      ],
      [
        "每枚小磁环能记住一位二进制数。那些穿过磁环的细线，曾由工人一根根穿入。",
        "电流改变磁化方向，用两个方向表示 0 和 1。读出内容会改变原来的状态，机器还得把刚刚读到的值写回去。",
        "八枚磁环可以拼成一个字节。试试用它们存下一个字母。",
      ],
    ],
  },
  {
    id: "flowchart",
    title: ["Flowcharting Template","流程图模板"],
    date: ["Green acrylic stencil, 1960s – 1980s CE","绿色亚克力镂空板，1960 至 1980 年代"],
    provenance: ["Found in a desk drawer with three pencils and a slide rule","与三支铅笔和一把计算尺同出于书桌抽屉"],
    short: "Programs were designed on paper first, as boxes and diamonds, before a single card was punched.",
    long: [
      [
        "Machine time was precious and human time was cheap, so programs were planned on paper. Engineers drew <em>flowcharts</em>: rectangles for steps, diamonds for decisions, ovals for start and stop, connected by arrows. Plastic stencils like this one, given away by computer manufacturers, kept the shapes standard.",
        "The drawing beneath reads a card, doubles a number until it passes 100, and prints it. It loops. It is, in its small way, an algorithm.",
        "Later generations abandoned flowcharts for being too slow to change, then reinvented them many times under other names.",
      ],
      [
        "给第一张卡片打孔之前，程序已经以方框和菱形的形式出现在纸上。",
        "沿模板画出处理步骤和判断条件，再用线把它们连接起来。铅笔可以擦掉；在当时，这是一项颇具竞争力的功能。",
      ],
    ],
  },
  {
    id: "patch-panel",
    title: ["Programming by Cable","用电缆编程"],
    date: ["Plugboard after ENIAC, 1945 CE (reconstruction)","仿 ENIAC 接线板，1945 年，复原件"],
    provenance: ["Reconstruction from photographs of the Moore School","依据摩尔学院旧照复原"],
    short: "The first electronic computers were programmed by rewiring them. Changing the program took days.",
    long: [
      [
        "ENIAC, switched on in 1945, had no stored program at all. To make it solve a new problem, its operators set thousands of switches and plugged hundreds of cables between its panels, a process that could take days and was planned on paper for weeks before.",
        "Six mathematicians programmed ENIAC. Their names were Kathleen McNulty, Jean Jennings, Betty Snyder, Marlyn Wescoff, Frances Bilas and Ruth Lichterman.",
        "Forty years after the public unveiling, a student named Kathy Kleiman noticed a curious omission in a photograph. The men were named. The women were not. When she asked who they were, somebody told her they were models. She spent fifteen years piecing together their work.",
        "Within a few years the stored-program idea moved instructions into memory, and programming moved from cables to symbols. One word survived the move: a <em>patch</em>, once a cord re-plugged on a board like this or a piece of tape over a wrongly punched hole, came to mean any small fix to a program.",
      ],
      [
        "早期电子计算机要靠重新接线来编程。换一道题，可能要花上好几天。",
        "1945 年投入运行的 ENIAC 起初不能在内存里存放程序。换一道题，往往得先在纸上计划好几个星期，再设定数千个开关，用数百根电缆决定脉冲走哪条路。",
        "为 ENIAC 编程的六位数学家，名叫凯瑟琳·麦克纳尔蒂、珍·詹宁斯、贝蒂·斯奈德、玛琳·韦斯科夫、弗朗西丝·比拉斯和露丝·利希特曼。",
        "在 ENIAC 公开亮相四十周年的纪念活动上，大学生凯西·克莱曼发现一张照片的说明有些奇怪。男人都有名字，女人却没有。她打听这些女人是谁，有人告诉她，她们是模特。此后十五年，她一点点拼出了她们的工作经历。",
        "几年后，指令搬进存储器，程序员开始书写符号。电缆却留下了一个词。古人管重新插接的线、盖住卡片错孔的纸条叫 <em>patch</em>。后来，改正几行代码也叫打补丁。",
      ],
    ],
  },
  {
    id: "tape-drive",
    title: ["Reel-to-Reel Tape Drive","开盘磁带机"],
    date: ["Nine-track magnetic tape unit, c. 1964 – 1985 CE","九轨磁带设备，约 1964 至 1985 年"],
    provenance: ["Data centre decommissioning, Atlantic coast","大西洋沿岸数据中心退役设备"],
    short: "Where the data lived. Its reels jerking back and forth became the period's visual shorthand for \"computer\".",
    long: [
      [
        "Half-inch magnetic tape stored the bulk of the world's data for three decades. A reel held tens of megabytes; reading a record meant spooling to it, so programs were written to process data in one sequential pass, like a song played from start to finish.",
        "Tape drives had vacuum columns, the two dark slots below the reels, which held loops of slack tape so the reels could start and stop violently without snapping it. In films, the twitching reels became shorthand for a thinking machine.",
        "Tape outlived its era. Large organisations kept archival backups on tape cartridges well into the 2020s, which is why this museum holds so much of what it does.",
      ],
      [
        "数据住在磁带上。两个带盘时转时停，成了那个年代影像中「计算机」的标志。",
        "磁带能容纳大量记录，读取却有先后顺序。要找到末尾的一项，机器得让前面漫长的磁带先经过磁头。",
      ],
    ],
  },
  {
    id: "keypunch",
    title: ["The Keypunch","卡片穿孔机"],
    date: ["Card punch station, after the IBM 029, 1964 CE","仿 IBM 029 穿孔工作台，1964 年"],
    provenance: ["Reconstruction; keyboard layout as attested","按史料复原键位布局"],
    short: "The first \"editor\". Each keystroke punched a column of holes, permanently. There was no backspace.",
    long: [
      [
        "Code was written at a keypunch: a desk with a keyboard that fed blank cards from a hopper, punched one column per keystroke, and stacked the finished cards on the other side.",
        "There was no undo. A wrong key ruined the card, which was thrown away and retyped. Keypunch rooms were loud, hot and, at university computing centres, open all night, because machine time was rationed and students took the slots nobody else wanted.",
        "The drum in the window held a program card that controlled tab stops and field skips: a program for writing programs. It is among the earliest editor configurations on record.",
      ],
      [
        "这是早期的「编辑器」。每次按键都会在卡片的一列留下永久的孔。没有退格键。",
        "人们先在纸上写程序，再逐字转录。为了发现打错的孔，同一份程序有时还要交给另一人重新键入核对。",
      ],
    ],
  },
  {
    id: "tabulator",
    title: ["The Tabulator","电动制表机"],
    date: ["Hollerith electric tabulating machine, 1890 CE (reconstruction)","霍列瑞斯制表机，1890 年，复原件"],
    provenance: ["Reconstruction after the machines of the U.S. Census Office","仿美国人口普查局设备"],
    short: "The first punched-card machine counted a nation. Every card was a person; every dial, a running total.",
    long: [
      [
        "The 1880 United States census took most of a decade to tabulate by hand. For 1890 the Census Office used a machine designed by Herman Hollerith, a former census clerk. Each resident became one punched card, the position of every hole recording a fact: sex, age, birthplace, occupation.",
        "A clerk laid each card in the press and pulled the handle. Spring-loaded pins passed through the holes into small cups of mercury, closing circuits; the matching dials advanced by one, a bell rang to confirm the count, and a lid on the sorting box sprang open to show where the card should go. A skilled clerk handled thousands of cards a day.",
        "Hollerith's company became part of a 1911 merger that renamed itself International Business Machines in 1924. The punched card stayed the medium of computing for most of the century that followed: every other card in this hall descends from these.",
      ],
      [
        "早期穿孔卡机器用来清点一个国家的人口。每张卡代表一个人，每个表盘累计一项统计。",
        "1880 年美国人口普查的数据靠人手制表，耗去了将近十年。到 1890 年，普查局用上了前普查员赫尔曼·霍列瑞斯设计的机器。年龄、出生地和职业等信息，都用孔的位置来记录。",
        "办事员放好卡片，压下手柄。弹簧探针穿过卡孔，探入装着水银的小杯。电路接通，表盘走动一格，铃响一声，分拣箱上相应的盖子也弹开了。熟手每天能处理几千张卡片。",
        "1911 年，霍列瑞斯的公司参与合并。合并后的企业在 1924 年更名为国际商业机器公司，也就是 IBM。后来用来装载程序的卡片，和这些人口普查卡一脉相承。",
      ],
    ],
  },
];
