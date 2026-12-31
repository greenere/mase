export default [
  {
    id: "lgtm",
    title: ["LGTM","LGTM"],
    date: ["Code review approval, c. 2008 – 2031 CE","代码审查通过章，约 2008 至 2031 年"],
    provenance: ["Stamp and pull request #4812","印章与第 4812 号拉取请求（PR）"],
    short: "\"Looks good to me.\" The most common verdict of code review, often applied to changes too large for anyone to read.",
    long: [
      [
        "In the code review ritual, no change entered the main codebase until a colleague had read it and approved. Approval was usually written as four letters: <em>LGTM</em>, \"looks good to me\".",
        "The custom had a well-known paradox. A ten-line change received forty comments. A ten-thousand-line change, like the one under the stamp, received \"LGTM\" within minutes, because nobody could hold it in their head and everybody had their own work to do.",
        "Reviews nonetheless caught real bugs, spread knowledge through teams, and taught juniors the house style. They also slowed everything down, which is why engineers argued about them as fiercely as about tabs.",
      ],
      [
        "「Looks good to me」，我看行。代码审查中最常见的判词，常用于长到没人能读完的改动。",
        "四个字母的分量取决于盖章前发生了什么。审阅者可能逐行核对过边界条件，也可能只是看见了绿色的测试结果。",
      ],
    ],
  },
  {
    id: "test-pyramid",
    title: ["The Test Pyramid","测试金字塔"],
    date: ["Testing doctrine, popularised c. 2009 CE","测试理念，约 2009 年流行"],
    provenance: ["Model built to the canonical proportions","依经典比例制作的模型"],
    short: "Many small, fast tests at the bottom; a few slow, whole-system tests at the top. Most real projects were shaped like an ice cream cone.",
    long: [
      [
        "Engineers wrote programs to test their programs. A <em>unit test</em> checked one small piece in isolation and ran in milliseconds; an <em>integration test</em> checked pieces working together; an <em>end-to-end test</em> drove the whole system as a user would, slowly and fragilely.",
        "The pyramid was the recommended shape for a test suite: thousands of unit tests forming a broad base, fewer integration tests, and only a handful at the expensive tip. In practice many teams had the inverse, an \"ice cream cone\" of manual and end-to-end tests that took hours to run and failed for reasons unrelated to the code.",
        "A dedicated school, <em>test-driven development</em>, held that the test should be written before the code. Its adherents were numerous in conference talks and scarce in excavated repositories.",
      ],
      [
        "底部是大量快速的小测试，顶部是少数缓慢的全系统测试。许多真实项目的形状更像一支冰淇淋甜筒。",
        "单元测试能迅速指出局部错误，集成测试检查部件如何配合，端到端测试模拟完整旅程。越靠近顶端，一次失败背后可能藏着的原因就越多。",
      ],
    ],
  },
  {
    id: "lava-lamps",
    title: ["Build Status Lamps","构建状态灯"],
    date: ["Continuous integration indicators, c. 2004 CE","持续集成指示灯，约 2004 年"],
    provenance: ["Recovered from a team area, still plugged in","出土于团队办公区，插头仍接着电源"],
    short: "A green lamp when the automated build passed, a red one when someone had broken it. The red lamp took a while to heat up, which gave you a few minutes to fix it.",
    long: [
      [
        "In <em>continuous integration</em>, a server rebuilt and retested the entire codebase every time anyone changed it. If the build failed, the change that broke it was obvious, and so was its author.",
        "Teams made the build status visible to everyone. Some used traffic lights, dashboards or sirens; a celebrated early practice used a pair of lava lamps, green for passing and red for broken. Because lava lamps take several minutes to warm up, the engineer responsible had a short grace period to fix things before the red wax began, publicly, to rise.",
        "The principle, \"don't break the build\", became one of the profession's strongest taboos. The museum's lamps alternate. Neither the curators nor the lamps know why.",
      ],
      [
        "自动构建通过，绿灯亮。有人改坏了代码，红灯亮。幸好红灯需要预热，还来得及抢修几分钟。",
        "团队把构建结果放在人人看得见的地方。熔岩灯里的蜡团缓缓升起，整间办公室都知道该放下新功能，先修好共同的版本了。",
      ],
    ],
  },
  {
    id: "flaky",
    title: ["The Flaky Test","时灵时不灵的测试"],
    date: ["Specimen, c. 2018 CE","标本，约 2018 年"],
    provenance: ["It passed when we catalogued it. Then it failed.","编目时通过了。后来又失败了。"],
    short: "A test that sometimes passes and sometimes fails, without any change to the code. Watch it for a while.",
    long: [
      [
        "A <em>flaky</em> test gave different results on different runs: green, then red, then green, with nothing changed. The causes were timing, ordering, shared state, the network, the clock, or forces unknown.",
        "Flaky tests were corrosive. Once engineers learned a red result might be meaningless, they began to ignore red results, including the real ones. The standard remedy was to run the test again, a ritual so common that build systems offered an automatic \"retry\" button.",
        "Large organisations maintained quarantines for flaky tests, where they were kept, unrun, for years.",
      ],
      [
        "代码一字未改，同一项测试有时通过，有时失败。请多试几次，留意烧瓶的颜色。",
        "如果按钮要 620 毫秒才出现，等半秒就点击自然会失败。与其猜页面要加载多久，不如等按钮真的出现，同时给等待设个上限。",
      ],
    ],
  },
  {
    id: "review-wall",
    title: ["Marginalia","页边批注"],
    date: ["Code review comments, c. 2008 – 2031 CE","代码审查意见，约 2008 至 2031 年"],
    provenance: ["Twelve comments; each attested hundreds of thousands of times","十二条批注，每条都出现过数十万次"],
    short: "The comments reviewers left on proposed changes. Some saved projects. Some started feuds.",
    long: [
      [
        "Reviews took place on web pages where colleagues could attach comments to individual lines of a proposed change. Over decades a distinct dialect emerged. \"nit:\" marked an objection too trivial to block approval, though engineers argued about nits for hours. \"Let's discuss offline\" meant the disagreement had become personal.",
        "\"Will fix in a follow-up\" is the most frequently broken promise in the archive. The follow-ups were tracked in tickets, which were tracked in backlogs, which are displayed in Hall VII.",
        "NOTE: Linguists have identified at least nine distinct meanings of \"+1\", ranging from enthusiastic support to \"I have not read this.\"",
      ],
      [
        "审查代码时，同事可以把批注直接写在改动的那一行旁边。有些挽救了项目，有些开启了世仇。",
        "一行字里既有技术判断，也有同事关系。开头的「小问题」有时指一个空格，有时指整套设计。",
      ],
    ],
  },
  {
    id: "diff",
    title: ["The Diff","差异对照"],
    date: ["Unified diff format, 1990 CE onward","统一差异格式（unified diff），始于 1990 年"],
    provenance: ["A one-character fix, enlarged","放大展示的一次单字符修复"],
    short: "Changes were read as red and green lines: what was removed, what was added. This one adds a single \"=\".",
    long: [
      [
        "Engineers rarely read whole programs. They read <em>diffs</em>: the lines removed, in red with a minus sign, and the lines added, in green with a plus. The <code>diff</code> program dates to 1974; the unified format shown here to 1990.",
        "This change fixes an <em>off-by-one error</em>, the most common species of bug. The code meant \"eighteen or older\" but said \"older than eighteen\", so everyone on their eighteenth birthday was wrongly turned away.",
        "A one-character change like this could take a day to find and a minute to fix. In review it would receive \"LGTM\" in seconds, and deservedly.",
      ],
      [
        "旧行标红，新行标绿。这两行几乎完全相同，只多了一个等号。",
        "读者不必重看整个文件。删除和添加的行夹在未变的上下文之间，迫使审阅者仔细想想，恰巧等于边界值时会怎样。",
      ],
    ],
  },
  {
    id: "coverage",
    title: ["Coverage Gauge","覆盖率表"],
    date: ["Test coverage metric, c. 1990 – 2031 CE","测试覆盖率指标，约 1990 至 2031 年"],
    provenance: ["The needle stops at exactly the required threshold","指针恰好停在规定的门槛上"],
    short: "The share of code lines that tests had touched. Many teams required 80 percent. The needle tends to stop there.",
    long: [
      [
        "Tools measured <em>code coverage</em>: the percentage of lines executed at least once while the tests ran. Managers liked it because it was a number. Many organisations set a mandatory threshold, commonly 80 percent, below which changes could not be merged.",
        "Engineers learned that coverage measured whether code had been run, not whether it had been checked. Tests could execute every line and assert nothing. As Goodhart's law has it: when a measure becomes a target, it ceases to be a good measure.",
        "The museum's gauge has been calibrated to oscillate around the threshold, for authenticity.",
      ],
      [
        "测试运行时走过的代码行占总行数多少？许多团队要求达到 80%。指针也往往就停在这里。",
        "执行过一行代码，并不保证有人检查过它的结果。即使指针走到尽头，程序也可能把每道题都答错。",
      ],
    ],
  },
  {
    id: "suite",
    title: ["The Suite","测试套件"],
    date: ["Monument to an automated test suite, c. 2019 CE","自动化测试纪念装置，约 2019 年"],
    provenance: ["Built from a recovered test run: 3,360 tests, one failure","据一次真实运行重建，3360 项测试，一项失败"],
    short: "Every light is one automated test. All of them pass but one, and the one is all anyone will talk about.",
    long: [
      [
        "By the 2010s a mature codebase carried thousands of automated tests, each a small program checking that some other part still behaved. Together they were the <em>test suite</em>, and it ran on every proposed change, often for longer than the change had taken to write.",
        "A single failure blocked the change. Engineers learned to scan a wall of green for one red mark, and then to ask the essential question of their age: is it my fault, or is it flaky? (See the specimen in this hall.)",
        "The curators rebuilt this monument from a recovered log. The failing test was named <code>test_handles_empty_input</code>. The records show that it was later marked to be skipped \"temporarily\". It was never switched back on.",
      ],
      [
        "每盏灯代表一项自动测试。只有一项没通过，所有人谈论的也只有那一项。",
        "整套检查会随修改反复运行。三千多盏绿灯记录着一切照旧的地方，剩下一盏指出今天的工作从哪里开始。",
      ],
    ],
  },
  {
    id: "tdd",
    title: ["Red, Green, Refactor","红灯、绿灯、重构"],
    date: ["Test-driven development, after Kent Beck, 2002 CE","仿肯特·贝克的测试驱动开发法，2002 年"],
    provenance: ["Kinetic sculpture. The light goes round at the pace its devotees recommended.","动态雕塑，依倡导者建议的节奏运行"],
    short: "Write a test that fails. Make it pass. Tidy up. Repeat. The cycle of test-driven development, turning forever.",
    long: [
      [
        "<em>Test-driven development</em>, set out by Kent Beck in a book of 2002, reversed the usual order of work. First you wrote a test for behaviour that did not exist yet and watched it fail: red. Then you wrote just enough code to make it pass: green. Then you cleaned up the code while the test kept you honest: refactor.",
        "Its practitioners described the rhythm as calming, a loop measured in minutes. Its critics said it produced code shaped to its tests rather than to its users. Both camps wrote books about it, and both books had tests.",
        "Surveys of the period suggest that far more engineers believed in test-driven development than practised it. The curators note that the same was true of flossing.",
      ],
      [
        "先写一个会失败的测试。让它通过。整理代码。再来一遍。",
        "红灯证明测试确实能发现缺失的行为。绿灯亮起后，工程师便可以在测试的保护下重写实现，让外界看到的结果保持原样。",
      ],
    ],
  },
  {
    id: "long-build",
    title: ["The Long Build","漫长的构建"],
    date: ["Hourglass, after the wait for a compiler, all eras","模拟等待编译的沙漏，各个年代"],
    provenance: ["Calibrated to one full rebuild of a large C++ project","按大型 C++ 项目完整重建一次的时间校准"],
    short: "Before a change could be tried, the program had to be built. For large programs that took minutes or hours, and engineers learned to fill the time.",
    long: [
      [
        "Source code had to be compiled into a runnable program before it could be tested. For a small project this took seconds. For a large one, a web browser, an operating system or a game engine, a full build could take hours, and a whole team waited on it.",
        "Engineers became connoisseurs of the wait: coffee, a walk, a colleague's code to review, or simply announcing \"it's compiling\" to anyone who asked what they were doing.",
        "Much of the period's tooling, from incremental builds to shared build caches to remote farms of build machines, existed to shorten this hourglass. Codebases grew to fill whatever it saved.",
      ],
      [
        "修改写好了，还得把程序构建出来才能试。大型项目需要数分钟，有时要数小时。",
        "工程师设法只重建受影响的部分，也学会用等待的时间煮咖啡。若改到一个到处被引用的头文件，第二种办法就显得格外实用。",
      ],
    ],
  },
];
