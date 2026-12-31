export default [
  {
    id: "tongues",
    title: ["The Wall of Tongues","语言之墙"],
    date: ["15 of nearly 9,000 recorded languages, 1957 – 2015 CE","1957 至 2015 年，近九千种已知语言中的十五种"],
    provenance: ["Inscriptions chosen by the curators; selection hotly disputed","由策展人选录，名单引发激烈争论"],
    short: "Each tablet bears a language, its year of birth, its makers, and a line in its own dialect.",
    long: [
      [
        "Humans never agreed on how to talk to machines. Over seventy years they designed close to nine thousand programming languages, each meant to fix what the last got wrong. Fifteen of the most influential are carved here.",
        "Languages had cultures. FORTRAN belonged to physicists, COBOL to banks, C to the builders of operating systems, Perl to system administrators who wanted to finish before lunch. JavaScript, written in ten days in 1995, ran in every web browser and so became, by accident, the most used language on Earth.",
        "Engineers identified with their languages, and argued about them with a passion historians struggle to explain. Choosing the wrong one for a project could doom it; choosing the fashionable one could doom it faster.",
        "NOTE: Visitors frequently ask the museum to add their own ancestor's favourite language. The curators keep a list. It is very long.",
      ],
      [
        "每块铭板刻着一种编程语言、诞生年份、创造者，以及用这种语言写成的一行文字。",
        "试着辨认相同的操作。有些语言把动词放在前面，有些把它放在对象之后。今天读起来像风格之别的细节，当时足以让一个团队争论数周。",
      ],
    ],
  },
  {
    id: "semicolon",
    title: ["The Semicolon","分号"],
    date: ["Black marble, after the statement terminator, 1958 – 2031 CE","黑色大理石，仿语句终止符，1958 至 2031 年"],
    provenance: ["Commissioned for this hall","为本厅委托创作"],
    short: "The most consequential punctuation mark in history. Omitting one could stop an entire program from being built.",
    long: [
      [
        "In the dominant family of languages descended from ALGOL and C, every statement ended with a semicolon. Forgetting one produced an error, and because compilers often noticed only on the following line, the error message pointed at the wrong place.",
        "<code>error: expected ';' before '}' token</code> may be the most frequently displayed sentence in the history of software. Generations of students lost their first hours of programming to it.",
        "Later languages fought back. Python abolished the semicolon. JavaScript made it optional and inserted it automatically, by rules so subtle that engineers argued about them for twenty-five years. Pranksters replaced semicolons in colleagues' code with the Greek question mark, which looks identical and is not.",
      ],
      [
        "历史上后果最重大的标点之一。少写一个，整套程序就可能无法构建。",
        "在许多语言里，换行只是为了让人读得舒服。机器等到分号才知道一句话说完了。真正令人恼火的是，它往往读到下一行才开始抱怨。",
      ],
    ],
  },
  {
    id: "tabs-spaces",
    title: ["Tabs versus Spaces","制表符与空格"],
    date: ["Balance, c. 1970 – 2031 CE","天平，约 1970 至 2031 年"],
    provenance: ["The scale has never settled","天平至今未能稳定"],
    short: "One Tab key against four presses of the space bar. The debate over how to indent code was never resolved.",
    long: [
      [
        "Code was indented to show its structure, and engineers could not agree on how: with the Tab character, or with spaces, usually four, sometimes two, occasionally eight.",
        "The two sides fought for half a century. Python's style guide favoured spaces; the Go language's formatter enforced tabs. A 2017 analysis of a large developer survey found that those who used spaces reported higher salaries than those who used tabs, which settled nothing and enraged everyone.",
        "Some teams resolved the matter by installing tools that reformatted every file automatically, so nobody had to decide. This is widely regarded as the first case of engineers delegating a decision to a machine because they could not bear to make it themselves.",
      ],
      [
        "一边是按一次 Tab，另一边是按四次空格。关于代码应如何缩进的争论，始终没有定论。",
        "制表符会跳到下一个制表位，宽度由编辑器决定。四个空格则始终是四个。调整显示宽度，让两行代码对齐，再想想文件本身有没有变化。",
      ],
    ],
  },
  {
    id: "null",
    title: ["The Null Reference","空引用"],
    date: ["ALGOL W, 1965 CE","ALGOL W，1965 年"],
    provenance: ["Case intentionally empty","展柜有意留空"],
    short: "This case contains nothing. Programs that touched it crashed. Its inventor called it his billion-dollar mistake.",
    long: [
      [
        "The case is not empty by accident. It holds <code>null</code>: a reference that points to nothing at all.",
        "Tony Hoare introduced the null reference into the ALGOL W language in 1965 \"simply because it was so easy to implement\". In 2009 he apologised for it publicly, calling it his billion-dollar mistake, a figure most engineers considered an underestimate.",
        "Any program that tried to use what a null reference pointed at would crash, with an error that became the most familiar in the trade: <code>NullPointerException</code>, <code>segmentation fault</code>, <code>undefined is not a function</code>. Later languages added elaborate systems to make null impossible, which engineers circumvented immediately.",
        "NOTE: Please do not tap the glass. The last visitor who reached inside is said to have been dereferenced.",
      ],
      [
        "柜中空无一物。程序试图使用它时却会崩溃。发明者称之为自己「价值十亿美元的错误」。",
        "<code>null</code> 表示一个没有指向对象的引用。托尼·霍尔在 2009 年为这个设计公开致歉。后来许多语言发明了更安全的方式来表示缺失。",
        "NOTE:请勿敲击玻璃。上一位把手伸进去的访客已被解引用。",
      ],
    ],
  },
  {
    id: "parens",
    title: ["Jar of Closing Parentheses","一罐右括号"],
    date: ["Lisp, 1958 CE onward","Lisp，始于 1958 年"],
    provenance: ["Collected from the ends of Lisp programs","采集自 Lisp 程序末尾"],
    short: "Lisp wrote everything in nested brackets. Programs commonly ended in long runs of closing parentheses, collected here.",
    long: [
      [
        "Lisp, created by John McCarthy in 1958, is the second-oldest high-level language still in use. Its programs and its data were written in the same form: lists in parentheses, nested inside other lists. Code could therefore write and rewrite code, an idea decades ahead of its time.",
        "The cost was punctuation. A Lisp function frequently ended in a run like <code>)))))))</code>, and detractors expanded its name to \"Lots of Irritating Superfluous Parentheses\". Devotees replied that their editors balanced the brackets for them, and that the rest of the world simply had not understood yet.",
        "Lisp ideas, such as garbage collection and functions as values, quietly entered almost every later language. The parentheses, mostly, did not.",
      ],
      [
        "Lisp 把表达式一层层嵌套起来。程序结束时，常有一长串右括号接连落下。这里收集了一罐。",
        "每个右括号都关上一层尚未完成的计算。经验丰富的人凭缩进辨认层次，剩下的清点工作交给编辑器。",
      ],
    ],
  },
  {
    id: "regex",
    title: ["The Undeciphered Inscription","尚未破译的铭文"],
    date: ["Regular expression, c. 2000 – 2031 CE","正则表达式，约 2000 至 2031 年"],
    provenance: ["Found, in variants, in millions of programs","在数百万份程序中发现过变体"],
    short: "A pattern for recognising an email address. Most engineers who used it could not read it.",
    long: [
      [
        "<em>Regular expressions</em> were a tiny language for describing patterns in text, embedded inside almost every other language. Simple ones were elegant: <code>\\d+</code> means \"one or more digits\".",
        "Complex ones were not. This frieze reproduces part of a widely circulated expression for validating email addresses, copied from program to program for decades. Few who pasted it understood it, and it still did not match every valid address.",
        "\"Some people, when confronted with a problem, think: I know, I'll use regular expressions. Now they have two problems.\" The remark, made by Jamie Zawinski in 1997, was quoted by engineers for the rest of the era, usually while writing a regular expression.",
      ],
      [
        "这串符号用来识别电子邮件地址。使用它的许多工程师自己也读不懂。",
        "正则表达式能把「允许哪些字符、重复几次、哪些部分可省略」压缩进一行。处理的例外越多，铭文就越长。复制它只需几秒钟，修改它则需要勇气。",
      ],
    ],
  },
  {
    id: "esoteric",
    title: ["Esoteric Tongues","另类编程语言"],
    date: ["Brainfuck (1993), LOLCODE (2007), Whitespace (2003)","Brainfuck、LOLCODE、Whitespace，1993 至 2007 年"],
    provenance: ["Stele of jokes, taken seriously by their authors","由作者严肃对待的笑话碑"],
    short: "Languages designed to be absurd. All three inscriptions print a greeting. The last is written entirely in invisible characters.",
    long: [
      [
        "Not every language was meant to be useful. Engineers also built <em>esoteric</em> languages, as jokes, puzzles and art. Their existence suggests that programming was, for many of its practitioners, a form of play.",
        "The first inscription is in Brainfuck, which has only eight commands, each a single symbol. The second is LOLCODE, modelled on the captions of internet cat pictures. The third is in Whitespace, whose programs consist only of spaces, tabs and line breaks; the curators assure visitors that the blank space in brackets is a complete, working program.",
        "The most extreme, Malbolge (1998), was designed to be nearly impossible to write in. Its first working program was not written by a human at all: it was found two years later by a search program. Historians now regard this as an omen.",
      ],
      [
        "三段铭文都会发出问候。最后一段完全由不可见字符写成。",
        "一种语言只留八条指令，一种模仿网络猫咪的口吻，另一种让空格、制表符和换行承担一切工作。能让机器明白的东西，未必方便人读。",
      ],
    ],
  },
  {
    id: "family-tree",
    title: ["The Family Tree of Tongues","编程语言家谱"],
    date: ["Lineage sculpture, 28 languages, 1957 – 2016 CE","谱系雕塑，28 种语言，1957 至 2016 年"],
    provenance: ["Assembled from the languages' own accounts of their ancestry","依据各语言对自身源流的记述编纂"],
    short: "Height is time. Every line is an influence: a language borrowing the ideas, the syntax or the mistakes of an older one.",
    long: [
      [
        "Programming languages were not invented from nothing. Each borrowed from its predecessors, and engineers traced their lineages as carefully as any royal house. This sculpture follows twenty-eight of the most influential, rising from 1957 at the base to 2016 at the crown.",
        "Two great roots carry most of the weight. ALGOL, designed by an international committee around 1960, passed its block structure to Pascal, C and, through them, to nearly every mainstream language that followed. LISP, from 1958, seeded the functional family: Scheme, ML, Haskell and, by marriage, JavaScript.",
        "The branches cross constantly. Java took its syntax from C++ and its manners from Smalltalk. JavaScript borrowed the look of Java and the soul of Scheme. TypeScript, a later graft, added the type system its parent had refused for seventeen years.",
        "NOTE: The tree turns slowly so that every name passes the visitor in turn. Several factions have petitioned the museum to place their language higher. Height is time, and time is not negotiable.",
      ],
      [
        "高度代表时间。每根线代表一次借鉴，后来者继承了前辈的想法、语法，有时也继承了错误。",
        "ALGOL 的块结构经由 Pascal 和 C 传给许多后代。1958 年诞生的 LISP 则影响了 Scheme 等语言。两支之间的往来从未停止。",
        "JavaScript 借了 Java 的外貌和 Scheme 的灵魂。十七年后，TypeScript 又替它接上了类型系统。选一个名字，沿金线追溯它的来处。",
        "NOTE:已有多个阵营要求本馆把自己的语言挂得高些。高度代表时间，时间不接受协商。",
      ],
    ],
  },
  {
    id: "goto",
    title: ["Go To Statement Considered Harmful","《Go To 语句有害》"],
    date: ["Street sign, after a letter by Edsger W. Dijkstra, March 1968 CE","路牌，取材自迪杰斯特拉 1968 年 3 月的来信"],
    provenance: ["Origin unknown; the curators suspect a student union","来历不明，疑与学生会有关"],
    short: "One statement let a program jump to any line it liked. Dijkstra argued that it turned code into a maze, and a generation of languages took the sign to heart.",
    long: [
      [
        "Early languages had a statement called <code>GOTO</code>, which sent the program to any other line. It was simple and powerful, and programs built from it grew into tangles their own authors could not follow. Engineers called the result <em>spaghetti code</em>.",
        "In March 1968 the <em>Communications of the ACM</em> printed a letter from Edsger W. Dijkstra arguing that \"the quality of programmers is a decreasing function of the density of go to statements in the programs they produce.\" The editor, Niklaus Wirth, gave it the headline on this sign.",
        "The letter helped launch <em>structured programming</em>: loops, conditions and functions instead of jumps. \"Considered harmful\" became a genre of its own, attached to hundreds of later essays on everything from global variables to meetings, and eventually to an essay titled \"'Considered Harmful' Essays Considered Harmful\".",
        "GOTO never quite died. It lived on in C and in the operating systems written in it, where engineers used it, a little sheepishly, to clean up after errors.",
      ],
      [
        "一条语句就能让程序跳到另一处。迪杰斯特拉认为，随意跳转会把代码变成迷宫。",
        "如果任何地方都能跳到这里，读者怎样知道程序刚才做过什么？古人把这样的程序叫作「意大利面条式代码」。1968 年 3 月，《ACM 通讯》刊出了迪杰斯特拉的来信。编辑尼克劳斯·维尔特替他起了路牌上的标题。",
        "这封信推动了结构化程序设计。条件、循环和函数让控制流更容易追踪。标题也自成一派，从全局变量到开会，什么都被写成过「有害论」，最后甚至有了《「有害论」文章有害论》。",
        "<code>GOTO</code> 也活了下来。后来用 C 语言写操作系统的工程师，仍会在出错后跳到一处，统一清理现场。",
      ],
    ],
  },
  {
    id: "hello-world",
    title: ["hello, world","hello, world"],
    date: ["Opening pages of a 1978 programming manual (facsimile)","1978 年编程手册开篇数页的摹本"],
    provenance: ["Lent by the Atrium, which keeps the stone version","中庭借展，石刻版本仍在原处"],
    short: "The first program almost every engineer wrote: two words printed to the screen, to prove that everything worked.",
    long: [
      [
        "The tradition began in Bell Labs tutorials written by Brian Kernighan in the early 1970s. It was fixed in place by the 1978 book <em>The C Programming Language</em>, by Kernighan and Dennis Ritchie, whose first example printed <code>hello, world</code>: lower case, with a comma.",
        "For half a century, learning any new language began the same way. If the greeting appeared, the tools were installed, the files were in the right place and the machine was listening. Engineers with thirty years of experience still wrote it first, out of habit and out of caution.",
        "Collections of the program in hundreds of languages were among the first comparative studies of the field. The Atrium holds the museum's own, carved in stone.",
      ],
      [
        "许多工程师的第一份程序只向屏幕打印两个词，证明从键盘到机器的一切都已就绪。",
        "这道练习随《C 程序设计语言》广泛流传。它很短，却要求人先写好文件、编译、运行，再找到输出。任何一环出错，世界就收不到这句问候。",
      ],
    ],
  },
];
