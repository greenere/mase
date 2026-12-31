export default [
  {
    id: "teletype",
    title: ["Teletype","电传打字机"],
    date: ["Teleprinter terminal, after the ASR-33, 1963 CE","仿 ASR-33 电传终端，1963 年"],
    provenance: ["Recovered with 40 metres of unread paper tape","出土时附有 40 米未读纸带"],
    short: "A typewriter wired to a computer. Its abbreviation, TTY, outlived it by seventy years.",
    long: [
      [
        "The first interactive terminals had no screens at all. A teleprinter typed the computer's replies onto a roll of paper at ten characters per second, with a racket that filled the room. Programs could also be saved by punching them onto the paper tape at its side.",
        "Commands from this era were short because typing them was slow: <code>ls</code>, <code>cp</code>, <code>rm</code>. Error messages were terse for the same reason. Later systems kept the brevity long after the paper was gone.",
        "Unix, born on such machines, called every terminal a <code>tty</code>. Engineers in the 2030s, typing into glowing windows on silent glass, were still opening \"ttys\", and few knew why.",
      ],
      [
        "这是一台接上计算机的打字机。机器退役后，它的缩写 TTY 还活跃了七十年。",
        "按键把字符发到远处，回信逐字敲在纸卷上。后来纸卷换成屏幕，操作系统里连接人与程序的那扇门仍叫 tty。",
      ],
    ],
  },
  {
    id: "terminal",
    title: ["The Video Terminal","视频终端"],
    date: ["Green-phosphor display terminal, c. 1978 CE","绿色荧光屏终端，约 1978 年"],
    provenance: ["Telephone company research lab, upper strata","电话公司研究实验室上层遗址"],
    short: "A screen and a keyboard, and nothing else. The real computer was elsewhere, down a wire.",
    long: [
      [
        "The video terminal replaced paper with a glowing screen of 80 columns by 24 rows. It was not itself a computer: every keystroke travelled down a cable to a shared machine in another room, which sent characters back to be drawn in green or amber phosphor.",
        "The interface that grew up on these screens, the <em>command line</em>, proved astonishingly durable. A visitor from 1978 would have recognised the terminal windows open on almost every engineer's screen in 2030: a prompt, a blinking cursor, terse commands, terse replies.",
        "The screen shows the oldest ritual of the craft: write a file, compile it, run it, and see <code>hello, world</code>. It is, after eight centuries, still connected to something.",
      ],
      [
        "一块屏幕，一副键盘。真正执行程序的计算机在电缆另一端。",
        "提示符闪动，说明机器正在等人。输入命令，结果几乎立刻出现在下方。习惯了整夜等待一摞卡片的人，第一次觉得自己在与机器交谈。",
        "可以在旁边试试 <code>ls</code>，看看这个账户里留下了什么。",
      ],
    ],
  },
  {
    id: "ide",
    title: ["The Integrated Development Environment","集成开发环境"],
    date: ["Workstation, c. 2015 CE","工作站，约 2015 年"],
    provenance: ["Recovered from an office tower, 31st floor","办公楼第 31 层"],
    short: "Editor, compiler, debugger and file browser in one window. It underlined your mistakes in red and guessed the rest of your words.",
    long: [
      [
        "By the late twentieth century, the separate tools of the trade had been merged into a single program: the <em>integrated development environment</em>. It coloured code by meaning, listed files at the side, ran tests at the touch of a key, and underlined errors as you typed.",
        "Note the popup beneath the red wavy line. The engineer has typed <code>getCustmer</code>; the IDE has offered <code>getCustomer()</code>. This feature, called autocomplete, was the first time a machine finished a programmer's sentences. It could only suggest names that already existed. Within a few years its descendants would suggest entire programs.",
        "Every developer chose a colour scheme. A large majority chose dark backgrounds, citing eye strain, focus, or the simple fact that they worked at night.",
      ],
      [
        "编辑器、编译器、调试器和文件浏览器挤进了同一个窗口。它用红线标出错误，还会猜接下来要写的词。",
        "看看红色波浪线下面的建议。工程师漏写了一个字母，编辑器找到了最相近的函数名。再过几年，它就能猜出整个函数。",
        "许多人选择深色背景。有人说这样护眼，也有人只是因为经常工作到深夜。",
      ],
    ],
  },
  {
    id: "vi",
    title: ["vi","vi"],
    date: ["Modal text editor, 1976 CE · descendants to 2031","模态文本编辑器，1976 年，后继版本沿用至 2031 年"],
    provenance: ["Faction relic; one of a pair","编辑器之争遗物，一对中的一件"],
    short: "You could not type in it until you pressed \"i\". Many entered. Not all left.",
    long: [
      [
        "Choosing a text editor was, for many ancient engineers, closer to a religious affiliation than a tool preference. The two great faiths were <em>vi</em> and <em>Emacs</em>, both born in 1976, and the <em>Editor Wars</em> between their followers ran, mostly good-naturedly, for fifty years.",
        "vi, written by Bill Joy, was <em>modal</em>: keys issued commands by default, and you pressed <code>i</code> to insert text and <code>Esc</code> to stop. Its improved successor Vim could be found on almost every server on Earth. Its devotees edited text at bewildering speed without touching a mouse.",
        "Newcomers were famous for being unable to leave it. A single question on a popular programming site, asking how to exit the Vim editor, was viewed more than a million times. The answer is <code>:q</code>.",
      ],
      [
        "按下 <code>i</code> 才能输入文字。许多人进来过，有些人一直没能出去。",
        "比尔·乔伊设计的 vi 把命令和文字输入分成不同模式。按 Esc 回到普通模式，手指不必离开字母键就能移动、删除和复制。",
        "后继者 Vim 几乎遍布服务器。有关怎样退出它的问题被浏览了上百万次。未修改文件时，答案只有两个字符，<code>:q</code>。",
      ],
    ],
  },
  {
    id: "emacs",
    title: ["Emacs","Emacs"],
    date: ["Extensible text editor, 1976 CE · GNU Emacs from 1984","可扩展编辑器，1976 年，GNU Emacs 始于 1984 年"],
    provenance: ["Faction relic; one of a pair","编辑器之争遗物，一对中的另一件"],
    short: "An editor you could reprogram from inside itself. Its users read mail, played games and managed their lives within it.",
    long: [
      [
        "Emacs, created by Richard Stallman and others at MIT, took the opposite path from vi. It had no modes; instead, commands were chords of modifier keys, such as <code>Ctrl-x Ctrl-s</code> to save. Rivals joked that its name stood for \"Escape Meta Alt Control Shift\".",
        "Its true power was that it was written largely in its own dialect of Lisp, and users could rewrite any part of it while it ran. Devotees extended it to read email, browse the web, organise their schedules and play Tetris. Opponents described it as a great operating system lacking only a decent text editor.",
        "The two plinths face each other. The museum has received complaints from members of both factions about the arrangement.",
      ],
      [
        "这款编辑器允许人一边使用它，一边重写它。用户在里面收信、上网、玩游戏，也偶尔写点代码。",
        "理查德·斯托曼等人在麻省理工学院开发了 Emacs。要保存文件，得依次按下 <code>Ctrl-x Ctrl-s</code>。对手戏称它的名字代表「Escape、Meta、Alt、Control、Shift」。",
        "它的大部分功能用自身的 Lisp 方言编写。批评者说这是一套出色的操作系统，只欠一个好用的编辑器。",
        "NOTE:两派的展台正面相对。本馆已收到双方对这一安排的投诉。",
      ],
    ],
  },
  {
    id: "keyboard",
    title: ["The Clicking Slab","咔嗒作响的石板"],
    date: ["Buckling-spring keyboard, after the IBM Model M, 1985 CE","屈曲弹簧键盘，仿 IBM Model M，1985 年"],
    provenance: ["Still functional. It will outlive the museum.","仍可使用，预计比本馆更长寿"],
    short: "The engineer's only instrument. Each key had a spring that buckled with a loud, satisfying click.",
    long: [
      [
        "For the whole of the human era, code entered the world through fingers on keys. Engineers typed for eight, ten, fourteen hours a day, and many grew devoted to particular keyboards.",
        "This type used a buckling spring under each key that snapped with an audible click, giving unmistakable feedback. The originals weighed over two kilograms and were nearly indestructible; enthusiasts were still using forty-year-old specimens in the 2020s, to the dismay of everyone sharing their office.",
        "A whole culture of <em>mechanical keyboards</em> followed, with collectors debating switch types and the sound of their keystrokes. Repetitive strain injury of the wrists was the profession's characteristic ailment.",
      ],
      [
        "这是工程师的乐器。按键下的弹簧弯折时，会发出一声响亮而令人满意的咔嗒声。",
        "触感告诉手指，字符已被机器接收。声音则把同样的消息传给了整间办公室。许多工程师钟爱机械键盘，邻座通常另有看法。",
      ],
    ],
  },
  {
    id: "pipeline",
    title: ["The Pipeline","管道"],
    date: ["Unix pipes, 1973 CE","Unix 管道，1973 年"],
    provenance: ["Sculpture after a command typed in an estimated billion variations","据流传着无数变体的一行命令制作"],
    short: "Small programs, each doing one thing, joined end to end with a vertical bar. Text flows left to right.",
    long: [
      [
        "In 1973, at Doug McIlroy's urging, Ken Thompson added <em>pipes</em> to Unix overnight. The output of one program could now flow directly into the input of the next, joined by the <code>|</code> character.",
        "This sculpture renders one such pipeline in copper. It reads a web server's log, keeps the lines for pages not found, cuts out the address, sorts, counts duplicates, sorts by count and keeps the top five. Seven tiny programs, none of which knew about the others, answering a question none of them was built for.",
        "The idea became a philosophy: write programs that do one thing well, and that work together, and that handle text, because text is a universal interface. Engineers composed such one-line spells daily for sixty years. The top result in the output basin was, as it so often was, a missing icon.",
      ],
      [
        "让小程序各做一件事，再用竖线把它们首尾相连。文本便从左向右流动。",
        "一个程序的输出会成为下一个的输入。逐段运行这条管道，看一份嘈杂的服务器日志怎样变成最常被请求的缺失网页清单。",
      ],
    ],
  },
  {
    id: "floppies",
    title: ["The Save Icon's Ancestors","保存图标的祖先"],
    date: ["Floppy disks, 1971 – c. 2010 CE","软盘，1971 至约 2010 年"],
    provenance: ["Shoebox deposit, suburban attic","郊区阁楼鞋盒内出土"],
    short: "Removable magnetic disks. The smallest held 1.44 megabytes. Its silhouette meant \"save\" for decades after it vanished.",
    long: [
      [
        "Floppy disks carried software and documents between machines for nearly forty years. The 8-inch disk held about 80 kilobytes at first; the hard-cased 3½-inch disk of the 1980s held 1.44 megabytes, less than a single photograph from a later telephone.",
        "Programs were sold on stacks of them. Installing a large one meant feeding in disk after disk on request, and if disk 14 of 23 was bad, starting over.",
        "The 3½-inch disk became the universal icon for <em>save</em> in software interfaces, and remained so for decades after the object itself had disappeared. Children of the 2020s, shown a real one, reportedly asked why someone had 3D-printed the save icon.",
      ],
      [
        "这些可携带的磁盘中，尺寸最小的那款能存 1.44 MB。它消失后，轮廓又代表了几十年的「保存」。",
        "塑料外壳里是一片柔软的磁性圆盘。把它从一台机器带到另一台机器，就能带走程序，也可能顺便带走病毒。",
      ],
    ],
  },
  {
    id: "man-page",
    title: ["The Manual Page","手册页"],
    date: ["man ls, first edition 1971 CE; this text c. 2020","man ls，初版于 1971 年，本版约 2020 年"],
    provenance: ["Printed in full; abridged by the curators at option 58","原拟全文展出，策展人读到第 58 个选项时作了删节"],
    short: "Every command came with a manual, reached by typing \"man\". The page for listing files runs to some sixty options.",
    long: [
      [
        "Unix shipped with its own documentation, divided into numbered sections and read at the terminal by typing <code>man</code> followed by a command's name. The format barely changed in fifty years: NAME, SYNOPSIS, DESCRIPTION, OPTIONS, BUGS, SEE ALSO.",
        "The page shown here documents <code>ls</code>, which lists the files in a directory. It is one of the simplest programs in existence, and accumulated about sixty options. Most engineers used three of them.",
        "Manual pages were precise, complete and widely avoided. The museum's collection of unread manuals continues in Hall VIII.",
      ],
      [
        "输入 <code>man ls</code>，就能调出 <code>ls</code> 的手册。仅仅列出文件这件事，便有约六十个选项。",
        "按时间排，按大小排，列出隐藏文件，把目录本身当作一个条目。每一种小小的例外，最终都在这张长卷上找到了一席之地。",
      ],
    ],
  },
];
