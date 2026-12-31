export default [
  {
    id: "racks",
    title: ["Server Racks","服务器机架"],
    date: ["Data centre cabinets, c. 2012 CE","数据中心机柜，约 2012 年"],
    provenance: ["Two of an estimated ten million racks of the period","当时约千万座机架中的两座"],
    short: "Where the code actually ran. Each slot held a computer; each blinking light was a disk or a network port at work.",
    long: [
      [
        "By the 2010s, most software ran not on the computer in front of you but on <em>servers</em> in vast data centres: warehouses of identical cabinets, chilled, humming, guarded. Each cabinet held dozens of computers stacked like trays, and each building tens of thousands of them.",
        "Engineers called this \"the cloud\", a phrase that made it sound weightless. It was in fact some of the heaviest, hottest, loudest infrastructure humanity had built, consuming a noticeable share of the world's electricity.",
        "Most engineers never saw one in person. They knew their servers only as names and numbers, and treated them, in a phrase of the time, as \"cattle, not pets\".",
      ],
      [
        "代码真正运行的地方。每个槽位容纳一台计算机，闪亮的灯表示磁盘或网络端口正在工作。",
        "后来人们把这些资源叫作「云」。从机柜后面看，云有电源线、风扇、网线，还有相当可观的重量。",
      ],
    ],
  },
  {
    id: "pager",
    title: ["The Pager","寻呼机"],
    date: ["On-call pager, c. 2003 CE","值班寻呼机，约 2003 年"],
    provenance: ["Recovered from a bedside table","出土于床头柜"],
    short: "Software could break at any hour, so someone was always on call. This device woke them.",
    long: [
      [
        "Systems that served the public ran around the clock, so engineers took turns being <em>on call</em>: responsible, for a week at a time, for answering any alarm. The alarm arrived on a pager, a small radio receiver clipped to the belt, which beeped until acknowledged.",
        "The message on this one is typical: at 3:14 in the morning, a production database has run out of disk space. Its owner would have got up, logged in, found the cause, and fixed it before customers woke, then gone to work at nine.",
        "Pagers gave way to phone apps that were louder and harder to ignore, but engineers called the duty \"carrying the pager\" until the end. Being paged at 3 a.m. was so universal that the hour itself became a joke in the trade. Examine the case to hear it.",
      ],
      [
        "软件随时可能出故障，因此总得有人待命。这台设备负责把那个人叫醒。",
        "凌晨三点十四分，线上数据库的磁盘满了。几行短短的告警把工程师从睡梦带回工位。轮班表上的名字决定了今夜是谁。",
      ],
    ],
  },
  {
    id: "dns",
    title: ["It Was DNS","果然是 DNS"],
    date: ["Rock garden with haiku, after an anonymous poem of the 2010s","枯山水与俳句，取材自 2010 年代匿名诗作"],
    provenance: ["The poem circulated among system administrators for two decades","这首诗在系统管理员中流传了二十年"],
    short: "A meditation garden for the profession's most reliable source of outages.",
    long: [
      [
        "The <em>Domain Name System</em>, designed in 1983, translated names like <code>example.com</code> into the numeric addresses machines actually used. It was distributed, cached, layered and old, and when it misbehaved, everything built on top of it failed in confusing ways that looked like anything except a naming problem.",
        "Engineers learned to suspect it last and find it first. The haiku inscribed here, author unknown, was printed on mugs, stickers and T-shirts, and recited in incident channels as a kind of liturgy.",
        "The museum has rendered it as a rock garden, a place for calm reflection. The three stones represent the three stages of an outage investigation. The raked sand represents the caches, which take a while to clear.",
      ],
      [
        "这座冥想花园献给运维工程师最可靠的故障来源。",
        "域名系统把人读得懂的名字译成网络地址。一条旧记录能在缓存里停留很久，于是同一时刻，有人能抵达服务，有人却找不到路。",
      ],
    ],
  },
  {
    id: "friday",
    title: ["No Deploys on Friday","周五禁止部署"],
    date: ["Folk regulation, c. 2010 – 2031 CE","民间规约，约 2010 至 2031 年"],
    provenance: ["Sign stolen from an engineering floor (repatriated)","失窃于某工程部门的告示，后已归还"],
    short: "Never release changes on a Friday, or you will spend the weekend fixing them.",
    long: [
      [
        "Releasing new code to production, <em>deploying</em>, was the moment of maximum risk. Bugs that hid through every test appeared within minutes of real users arriving. Engineers learned that a deploy on Friday afternoon tended to fail on Friday evening, and be fixed on Saturday.",
        "The rule against Friday deploys was never written into any standard, yet it was observed across the industry with near-religious consistency. Some argued it was a symptom of fragile systems, and that a healthy team should be able to deploy any day. They mostly made this argument on Mondays.",
        "The sign faces the doorway. It is the last thing visitors see as they leave Hall IX. This is deliberate.",
      ],
      [
        "别在星期五发布修改，除非你准备把周末用来修它。",
        "所谓部署，就是把新代码交付给真正的用户。有些错误躲过所有测试，一遇到真人便在几分钟内现身。工程师渐渐摸清了规律。周五下午发布，周五晚上出错，周六修好。",
        "这条禁令从未写进正式标准。有人认为这恰好暴露了系统的脆弱，健康的团队每天都能部署。他们通常在周一提出这一观点。",
        "本馆把告示正对着门口，让它成为访客离开第 IX 厅前看到的最后一件东西。用意在此。",
      ],
    ],
  },
  {
    id: "helm",
    title: ["The Helm","舵轮"],
    date: ["Container orchestration, 2014 – 2031 CE","容器编排，2014 至 2031 年"],
    provenance: ["Wheel of seven spokes, with configuration scroll","七辐舵轮，附配置长卷"],
    short: "Software to steer fleets of other software. It was configured in long scrolls of indented text, where a single wrong space could sink the ship.",
    long: [
      [
        "As systems grew to thousands of programs on thousands of machines, engineers built software to manage the rest: <em>orchestrators</em> that started programs, restarted them when they died, and moved them between machines. The dominant one, released in 2014, took its name from the Greek for \"helmsman\", and its emblem was a ship's wheel.",
        "It was steered by writing configuration files in a format called YAML, in which meaning depended on indentation. Engineers of the late period spent a startling share of their time editing these files, and some described their job title, without much irony, as \"YAML engineer\".",
        "The scroll ends with a comment the curators have chosen to preserve: <code># TODO: why does this only work with 2 spaces</code>.",
      ],
      [
        "用软件驾驭一整支软件舰队。指令写在层层缩进的长卷上，一个位置不对的空格就可能让船沉没。",
        "Kubernetes 接收一份期望状态，调度容器，为失效的实例寻找替身。希腊语中，它的名字意为舵手。",
      ],
    ],
  },
  {
    id: "container",
    title: ["Then We'll Ship Your Machine","那就把你的机器也运走"],
    date: ["Software containers, 2013 CE onward","软件容器，始于 2013 年"],
    provenance: ["Scale model. Visitors from Hall IV will recognise the passenger.","比例模型，去过第 IV 厅的访客会认得乘客"],
    short: "A developer said, \"It works on my machine.\" The reply came: \"Then we'll ship your machine.\" So they did.",
    long: [
      [
        "The \"works on my machine\" problem (Hall IV) was finally addressed by packaging a program together with everything it needed, libraries, settings, even parts of an operating system, into a sealed, standard <em>container</em> that would run the same way anywhere.",
        "The metaphor was the shipping container, which had transformed world trade in the 1950s by giving every kind of cargo the same box. From 2013 software containers spread through the industry in a few years. Engineers no longer installed programs on servers; they shipped sealed boxes and let the orchestrators (see the helm) stack them.",
        "Inside the museum's model, if you look closely, is the very machine it worked on.",
      ],
      [
        "开发者说「在我机器上没问题」。同事回答「那就把你的机器也运走」。于是他们照办了。",
        "容器把程序、依赖和运行所需的文件封装在一起，让不同环境之间少一些意外。它与宿主共享内核，比搬走整台机器轻便得多。",
      ],
    ],
  },
  {
    id: "dashboard",
    title: ["The Dashboard","监控大屏"],
    date: ["Monitoring display, 03:14 local time, c. 2021 CE","当地时间 03:14，约 2021 年"],
    provenance: ["Screen recovered from an operations centre","恢复自运维中心的屏幕"],
    short: "Graphs of a live system. At 03:14 the errors climb, the latency climbs, and the status banner still says everything is fine.",
    long: [
      [
        "Engineers watched their systems through <em>dashboards</em>: walls of live graphs showing traffic, errors, response times and resources. An operations room of the period glowed with them, day and night.",
        "This dashboard records the moment the database disk filled (bottom right, steadily rising all night). Requests collapse, errors spike, latency soars. In the corner, the public status indicator continues to report that all systems are operational, because updating it was somebody's manual job, and that somebody had just been paged.",
        "After each outage the team wrote a <em>postmortem</em>, ideally \"blameless\", recording what happened, why, and what would prevent it next time. The most common root cause in the archive is a change made by a human. The second most common is a certificate that expired.",
      ],
      [
        "凌晨三点十四分，错误率上升，延迟也在上升。顶部的状态栏依旧宣布一切正常。",
        "各条曲线来自不同的观测点，刷新速度也不同。值班者要从中分辨，哪些是故障的原因，哪些只是随之而来的后果。",
      ],
    ],
  },
  {
    id: "nines",
    title: ["The Nines","几个九"],
    date: ["Availability table, after a service-level agreement, c. 2005 – 2031 CE","服务可用性表，取材自服务级别协议，约 2005 至 2031 年"],
    provenance: ["Engraved for an operations team that had promised five","为一支承诺了五个九的运维团队刻制"],
    short: "Reliability was counted in nines. Each extra nine cut the downtime a service was allowed by a factor of ten, and multiplied the cost of keeping the promise.",
    long: [
      [
        "Online services promised their customers a level of <em>availability</em>: the share of time they would be working. Engineers spoke in nines. \"Three nines\", 99.9 per cent, allowed almost nine hours of downtime a year. \"Five nines\" allowed about five minutes.",
        "Each nine was roughly ten times harder than the last. Five nines meant no maintenance windows, machines in several places at once, and people on call to respond within minutes, at any hour. Companies advertised nines they had never measured.",
        "In the 2010s, engineers began to treat the gap between perfect and promised as an <em>error budget</em>: downtime that could be spent on risky changes. A team that had spent its budget stopped shipping features until reliability recovered. It was one of the few rules of the period that people actually followed, some of the time.",
      ],
      [
        "工程师数着「九」来衡量服务的可用性。每增加一个九，容许的停机时间便缩短到十分之一，兑现承诺的代价随之上涨。",
        "「三个九」指服务有 99.9% 的时间可用，一年可以停机将近九小时。「五个九」只剩约五分钟。试着选定一个目标，看看一次十分钟的中断会耗掉多少停机额度。",
      ],
    ],
  },
  {
    id: "cables",
    title: ["The Patch Panel","网络配线架"],
    date: ["Network cabling from a server room, c. 2008 CE","服务器机房布线，约 2008 年"],
    provenance: ["Removed intact. Nobody dared to unplug anything.","整体搬迁，无人敢拔掉任何一根线"],
    short: "Every cable was plugged in for a reason. Nobody remembered what the reason was.",
    long: [
      [
        "Before networks were configured almost entirely in software, every connection between machines was a physical cable. Server rooms held patch panels of hundreds of ports, joined by short cables in colours that were supposed to follow a scheme.",
        "Schemes eroded. Urgent changes made at night added cables that were never labelled or removed, until the panel became a woven mass engineers called <em>spaghetti</em>. Unplugging the wrong strand could take down a service on another continent.",
        "Tidy cabling was a point of pride, and photographs of immaculate racks circulated among engineers the way pictures of gardens circulate among gardeners. This is not one of those racks.",
      ],
      [
        "每根线插在这里都有理由。已经没人记得理由是什么了。",
        "一端接着端口，另一端湮没在线束中。当唯一可靠的线路图就是线缆本身时，清理机房就成了一场真正的考古发掘。",
      ],
    ],
  },
];
