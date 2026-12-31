export default [
  {
    id: "bookshelf",
    title: ["The Shelf of the Ancients","古人的书架"],
    date: ["Technical library, 1968 – 2025 CE","技术藏书，1968 至 2025 年"],
    provenance: ["Assembled from the shelves of twelve retired engineers","汇集十二位退休工程师的私人藏书"],
    short: "Thick books owned by many and finished by few. The spines alone were a form of professional identity.",
    long: [
      [
        "Before knowledge moved online, and for long after, engineers learned from books, and filled their office shelves with them. Some were foundational: Knuth's <em>The Art of Computer Programming</em>, begun in 1962 and still in progress sixty years later, was revered and very rarely read cover to cover.",
        "Others were practical guides to a single language, obsolete within five years, which is why archaeologists find so many of them in the same strata. Titles promising mastery of a language in 21 days, or 24 hours, were especially common.",
        "A shelf like this one signalled who you were. Visitors to an engineer's desk read the spines the way earlier generations read diplomas on a wall.",
      ],
      [
        "这些厚书拥有者众，读完者寡。单看书脊就能认出主人的专业身份。",
        "有人用封面上的动物称呼一本书，有人用几位作者的合称。遇到难题时，只要记得那段例子大概在书架的哪一层，就够了。",
      ],
    ],
  },
  {
    id: "oracle",
    title: ["The Oracle","神谕"],
    date: ["Question-and-answer site, 2008 – c. 2025 CE","问答网站，2008 至约 2025 年"],
    provenance: ["Screen preserved at one of the most visited pages of its time","屏幕停在当时访问量极高的一个页面"],
    short: "Engineers typed their error into a search box, and an oracle answered. Usually someone had asked before.",
    long: [
      [
        "For a generation, the first step in solving any programming problem was to search for it. The searches led, overwhelmingly, to great public question-and-answer sites, the most famous of which opened in 2008. There, strangers answered each other's questions, and votes pushed the best answers to the top, marked with a green tick.",
        "At their peak these sites were consulted millions of times a day. Entire careers were built on knowing how to phrase a search and which answer to trust. The answers were copied, line for line, into programs everywhere, sometimes including their bugs.",
        "They had their customs. New questions were often closed as duplicates of old ones; answers became outdated while their votes did not; the question shown here, how to centre one box inside another on a web page, was asked, answered and re-asked for twenty years. Traffic to the oracles collapsed in the mid-2020s, when engineers began asking machines instead. The machines had learned from the oracles.",
      ],
      [
        "工程师把错误输入搜索框，神谕便会回答。通常早已有人问过同样的问题。",
        "2008 年，Stack Overflow 开站。陌生人互相答疑，投票把受欢迎的解答推到前面。提问者可以留下一枚绿色对勾，表示自己采纳了哪条答案。",
        "鼎盛时期，每天有数百万人向这些网站求助。有些人靠着会提问、能判断哪条回答可靠，过了整个职业生涯。答案逐行进入世界各地的程序，偶尔连同里面的错误一起。",
        "新问题常因与旧问题重复而关闭。答案会过时，票数却不会。这里展出的问题是怎样让一个方框在另一个方框里居中。人们反复问了二十年。后来，他们改去问机器。机器也读过这里的答案。",
      ],
    ],
  },
  {
    id: "twin-keys",
    title: ["The Twin Keys","双生键"],
    date: ["Copy and paste, 1973 CE onward","复制与粘贴，始于 1973 年"],
    provenance: ["Keycaps enlarged; originals worn smooth","放大的键帽，原件已被磨平"],
    short: "Copy, then paste. Two keystrokes that built a remarkable share of the world's software.",
    long: [
      [
        "Copy and paste was invented for text editing at Xerox PARC in the 1970s by Larry Tesler and colleagues, and by the 1990s the shortcuts Ctrl+C and Ctrl+V were worn smooth on keyboards everywhere.",
        "For programmers they were essential tools. Code was copied from the oracles, from documentation, from colleagues, from the program's own other files. Studies of large codebases routinely found that a substantial fraction of code consisted of near-duplicates.",
        "Copying was efficient and dangerous: a bug copied ten times had to be fixed ten times, and usually was fixed nine. The discipline even had a principle against it, Don't Repeat Yourself, which engineers repeated to each other constantly.",
      ],
      [
        "先复制，再粘贴。世界上相当多的软件都经由这两个动作建成。",
        "这两枚键能把几行文字瞬间带到另一份文件里。原作者的假设、使用条件和未修好的错误，往往也跟着过来了。",
      ],
    ],
  },
  {
    id: "manual",
    title: ["The Manual","使用手册"],
    date: ["Volume 3 of 7, c. 1991 CE","全七卷之第三卷，约 1991 年"],
    provenance: ["Found in its original shrink-wrap","出土时原装塑封完好"],
    short: "Remarkably well preserved. Analysis of the spine suggests it was never opened.",
    long: [
      [
        "Commercial software once shipped with printed manuals, sometimes several thick volumes per product, describing every command and option. They were comprehensive, carefully written and, as this specimen demonstrates, frequently ignored.",
        "Engineers had a blunt acronym for the advice to consult them, <em>RTFM</em>: \"read the manual\", with an intensifier. It was most often directed at others.",
        "The manual is still in its shrink-wrap. The curators considered opening it for display, and decided to respect the wishes of its original owner.",
      ],
      [
        "保存状况极佳。书脊分析表明，它可能从未被翻开过。",
        "商业软件曾随附成套纸质文档，细述每条命令和选项。编写者费尽心血，读者却常常先去问隔壁桌的同事。",
      ],
    ],
  },
  {
    id: "modem",
    title: ["The Modem","调制解调器"],
    date: ["Dial-up modem, 56 kbit/s, c. 1998 CE","拨号上网设备，56 kbit/s，约 1998 年"],
    provenance: ["Recovered with a CD offering \"500 free hours\"","同出土一张赠送 500 小时上网时长的光盘"],
    short: "It connected a computer to the network through a telephone line, by singing to it. Examine it to hear the song.",
    long: [
      [
        "Before permanent connections, computers reached the internet by telephone. A <em>modem</em> (modulator-demodulator) turned data into sound and sent it down the line to another modem, which turned it back. At best it carried 56 kilobits per second, slow enough to watch a picture load line by line.",
        "Each connection began with a handshake: the dial tones of the number, then a sequence of whistles, chirps and hisses as the two machines negotiated speed and error correction. A generation of engineers could recite it from memory.",
        "While the modem was online, the household telephone was engaged. Many an early open-source project was written in the small hours, when nobody needed to make a call.",
      ],
      [
        "它通过电话线连接网络。连接的方法，是先对着电话唱一段。开启声音便能听见。",
        "两端设备用一串音调试探线路、商定传输方式。连接成功后，同一条线通常就不能再接电话了。",
      ],
    ],
  },
  {
    id: "search",
    title: ["The Search","搜索"],
    date: ["Error message pasted into a search engine, c. 2020 CE","粘贴进搜索引擎的错误消息，约 2020 年"],
    provenance: ["Enlarged; the original query was typed at 01:12","放大件，原始查询时间为凌晨 1 点 12 分"],
    short: "Copy the error, paste it into the search box, press Enter. The most common debugging technique of the 21st century.",
    long: [
      [
        "When a program failed with an error message, the practised engineer's first move was to copy the message, paste it into a web search engine, and read what came back. Somebody, somewhere, had almost always seen it before.",
        "The query shown is one of the most frequently searched errors of its age, produced when a JavaScript program tries to use a list that does not yet exist. The answer was nearly always the same, and nearly always searched again the next time.",
        "Being good at searching was an unspoken professional skill. Engineers joked that their real job title was \"professional searcher\", and that the senior ones simply knew which words to leave out.",
      ],
      [
        "复制错误消息，粘贴到搜索框，按回车。这是 21 世纪最常见的调试方法之一。",
        "熟练的人会先删去自己的用户名和文件路径，留下陌生机器也可能吐出的那几个词。搜索结果中，最受欢迎的是多年前一位陌生人留下的解法。",
      ],
    ],
  },
  {
    id: "wiki",
    title: ["The Internal Wiki","内部维基"],
    date: ["Team documentation page, edited 9 years before excavation","团队文档页，最后编辑于出土前九年"],
    provenance: ["Company intranet, recovered from backup tape","公司内网备份磁带恢复件"],
    short: "Every organisation kept internal documentation. Every page of it was out of date.",
    long: [
      [
        "Organisations recorded how their systems worked on internal <em>wikis</em>: editable web pages, written by engineers in rare moments of conscientiousness. The pages were accurate on the day they were written and decayed from then on.",
        "This page, recommending a version that no longer exists and a colleague who no longer works there, is typical. Newcomers followed such instructions on their first day, failed, and learned the real procedure by asking someone. The person they asked usually promised to update the page.",
        "Engineers summarised the situation in a proverb: the only thing worse than no documentation is wrong documentation. Both were plentiful.",
      ],
      [
        "每家机构都有内部文档。每一页都已经过期。",
        "新成员照着说明配置环境，在某一步卡住。老成员过来指出「这一步早就改了」，随后回到自己的工作中。页面依然保持原貌。",
      ],
    ],
  },
  {
    id: "bus-factor",
    title: ["The Bus Factor","巴士系数"],
    date: ["Scale model, after a measure of risk, c. 1998 – 2031 CE","风险指标模型，约 1998 至 2031 年"],
    provenance: ["Bus at 1:24. The figure is not to scale; she was, by every account, larger than life.","巴士按 1 比 24 缩小。人物没按比例缩小。据同事们回忆，她一个人就能顶一支团队。"],
    short: "How many people could be hit by a bus before a project stalled, because nobody left understood it? For a startling number of systems, the answer was one.",
    long: [
      [
        "Engineers measured a team's fragility with a grim question: how many of its members could disappear before no one left understood the system? The answer was its <em>bus factor</em>. A bus factor of one meant that everything rested on a single head.",
        "Low bus factors were everywhere. Billing systems, build scripts and the configuration of whole data centres lived in the memory of one long-serving engineer, who could not take a holiday without leaving a phone number. Much of the open-source software the world depended on was kept alive by one or two volunteers in their spare time.",
        "The remedies were documentation, pairing and review, all of which competed with shipping. A kinder name, the \"lottery factor\", in which the indispensable engineer leaves rich rather than injured, never quite caught on.",
      ],
      [
        "团队里要有几个人被巴士撞倒，项目才会因为再没人懂这个系统而停摆？许多团队的答案是一个。",
        "这个不甚吉利的比喻衡量的是知识集中在少数人手里的程度。结对编程、互相审查代码、写下别人读得懂的文档，都能让团队少依赖某一个人。",
      ],
    ],
  },
  {
    id: "lanyards",
    title: ["Lanyards of the Pilgrimage","朝圣者的挂绳"],
    date: ["Conference badges, c. 2011 – 2019 CE","技术会议胸牌，约 2011 至 2019 年"],
    provenance: ["One engineer's collection, found on a hook behind a door","同一位工程师的收藏，发现于门后挂钩"],
    short: "Engineers travelled to conferences to hear talks, trade knowledge and collect free T-shirts. The badges were kept long after the talks were forgotten.",
    long: [
      [
        "Each year, tens of thousands of engineers gathered at conferences devoted to a language, a tool or a practice. They listened to talks, crowded around speakers afterwards, and carried ideas home to their teams faster than any book could.",
        "Much of the real exchange happened between sessions, in corridors and queues for coffee, which engineers called the <em>hallway track</em>. The talks were filmed and published, and attendees fully intended to watch the ones they had missed.",
        "Pilgrims returned with lanyards, stickers, tote bags and T-shirts printed with company logos. Several excavated households hold more conference T-shirts than any other garment, a finding the Habitat hall does not dispute.",
      ],
      [
        "工程师远行听演讲、交换经验、领取免费 T 恤。演讲早已忘记，胸牌却留了下来。",
        "按年份排开，可以追踪一个人学过哪些工具、去过哪些城市，以及哪些社区曾经短暂地聚在同一个屋檐下。",
      ],
    ],
  },
  {
    id: "maintainer",
    title: ["The Unpaid Maintainer","无偿维护者"],
    date: ["Contribution calendar and three letters, c. 2020s CE","贡献日历与三封来信，约 2020 年代"],
    provenance: ["Museum portrait of open-source work. The correspondence is fictional.","本馆根据开源社区的日常工作创作，信件为虚构"],
    short: "Only one Sunday was blank. We found three letters about that day.",
    long: [
      [
        "Only one Sunday was blank. We found three letters about that day.",
        "A program might borrow a small piece of code from a stranger. A package manager fetched it, along with the pieces it depended on. Several layers down, the person doing the work might never meet anyone using it.",
        "An open-source licence gave people permission to use, change and share code under its terms. Someone still had to read the mail, reproduce the fault and decide whether a fix would break somebody else’s program. Some maintainers were paid. Others waited for their children to fall asleep.",
        "The calendar recorded activity in the repository. It took us eight centuries to think of asking the child.",
      ],
      [
        "这一年里，只有一个星期天是空白的。我们找到三封关于那一天的信。",
        "许多程序会借用其他人发布的一小段代码。软件包管理器顺着这段代码，连它所依赖的程序也一并装好。隔了好几层，写程序的人和使用它的人可能终生不曾谋面。",
        "开源许可证允许别人按约定使用、修改和分享代码。总得有人读来信、复现故障，再判断一次修正会不会弄坏别人的程序。做这些活儿的人，有的领薪水，有的要等自己的孩子睡了才有空。",
        "日历只记下了仓库里的活动。我们迟了八百年才想到，或许也该去问问孩子。",
      ],
    ],
  },
];
