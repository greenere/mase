export default [
  {
    id: "first-bug",
    title: ["The First Bug","第一只真正的虫"],
    date: ["Harvard Mark II logbook, 9 September 1947 CE (facsimile)","哈佛 Mark II 工作日志摹本，1947 年 9 月 9 日"],
    provenance: ["Original preserved in a national museum of the period","原件藏于当时的一座国家博物馆"],
    short: "\"First actual case of bug being found.\" A moth, taped into the logbook of a relay computer.",
    long: [
      [
        "On 9 September 1947, operators of the Harvard Mark II, an electromechanical computer, traced a malfunction to Relay #70 in Panel F. Wedged inside was a moth. They removed it, taped it into the logbook, and wrote: \"First actual case of bug being found.\"",
        "The joke depended on the word already being in use. Engineers had called defects \"bugs\" since at least the 1870s; Thomas Edison used it in his letters. What the moth gave the profession was its founding story, and Grace Hopper, who worked on the Mark II team, told it for the rest of her life.",
        "From then on, every error in every program was a bug, and removing them was <em>debugging</em>. By most estimates it consumed more of an engineer's working life than writing code did.",
      ],
      [
        "一只飞蛾被胶带贴在继电器计算机的工作日志里。旁边写着「第一次真的找到了虫子」。",
        "飞蛾卡在继电器触点之间。在它闯入之前，工程师早已用 bug 称呼故障。日志作者知道这个双关，所以特意留下了物证。",
        "后来的程序里也有数不清的虫子。能用镊子取出来的，只有很少几只。",
      ],
    ],
  },
  {
    id: "duck",
    title: ["Rubber Duck","橡皮鸭"],
    date: ["Debugging companion, popularised 1999 CE","调试伙伴，1999 年起广为人知"],
    provenance: ["Found on approximately one desk in five","大约每五张书桌便出土一只"],
    short: "Explain your code to the duck, line by line, and the bug will reveal itself. The duck never needed to answer.",
    long: [
      [
        "<em>Rubber duck debugging</em> was described in a 1999 book on programming practice: an engineer carried a rubber duck and, when stuck, explained the code to it, line by line. Somewhere in the explanation, the error became obvious.",
        "It worked. Forcing yourself to say out loud what each line does exposes the gap between what you meant and what you wrote. Colleagues were often used for the same purpose, and frequently said nothing either.",
        "The museum's duck is available for consultation. It is an excellent listener.",
        "NOTE: Some scholars argue that the duck was the first non-human member of a software team. The museum takes no position.",
      ],
      [
        "逐行向鸭子解释代码，错误就可能浮现。鸭子从来不必回答。",
        "《程序员修炼之道》记载了一位随身携带橡皮鸭的工程师。向它讲述代码实际做了什么，往往就能发现这与自己的设想有何不同。",
        "同事也能起到相似作用。一些人收到过这样的道谢，虽然他们全程一句话也没说。",
        "NOTE:有学者主张橡皮鸭是软件团队最早的非人类成员。本馆暂不表态。",
      ],
    ],
  },
  {
    id: "stack-trace",
    title: ["The Stack Trace","调用栈追踪"],
    date: ["Printed in full, c. 2019 CE","全文打印，约 2019 年"],
    provenance: ["One exception from one request on one afternoon","某天下午，一次请求中的一个异常"],
    short: "When a program crashed it listed every function it had been inside. The useful line was usually the first. Or the forty-third.",
    long: [
      [
        "When a program failed, it often printed a <em>stack trace</em>: the chain of function calls it had been in at the moment of death, innermost first. Engineers learned to read them the way trackers read footprints.",
        "Modern systems were built from so many layers of frameworks that a single error produced a scroll like this one, two metres of machinery the engineer had never written. The art was finding the two or three lines, here printed in blue, that belonged to your own code.",
        "Note the final line: <code>... 147 more</code>. The scroll is abridged. The full text, the curators estimate, would reach the floor of the hall below.",
      ],
      [
        "程序崩溃时，会列出当时层层调用的函数。有用的那一行通常在第一行。也可能在第四十三行。",
        "每一层记录着函数名、文件和行号。沿着清单往回找，越过库和框架，终于会遇到一行自己认识的代码。",
      ],
    ],
  },
  {
    id: "y2k",
    title: ["The Millennium Bug","千年虫"],
    date: ["Y2K, 1 January 2000 CE","Y2K，2000 年 1 月 1 日"],
    provenance: ["Split-flap display, reconstructed","翻页式时钟复原件"],
    short: "Programs stored years as two digits to save memory. At midnight on 31 December 1999, the year \"99\" would become \"00\": 1900.",
    long: [
      [
        "In the 1960s and 70s memory was expensive, so programs recorded years as two digits: <code>99</code> for 1999. Engineers assumed their code would be replaced long before the century turned. It was not. By the late 1990s, banks, power grids, airlines and governments were running on software that would believe, at midnight, that it was the year 1900.",
        "The repair effort, called Y2K remediation, was one of the largest coordinated engineering projects in history. Retired COBOL programmers were brought back to read code they had written thirty years earlier. Estimates of the worldwide cost run to hundreds of billions of dollars.",
        "Midnight came, and almost nothing happened. The public concluded the danger had been exaggerated. The engineers concluded that this was what success looked like. It was a lesson the profession would learn repeatedly: when maintenance works, nobody notices.",
        "NOTE: A similar problem awaits clocks that count seconds from 1970 in 32 bits. They overflow on 19 January 2038. The museum's records of that date are incomplete.",
      ],
      [
        "为节省空间，程序只保存年份的末两位。1999 年的最后一秒过去，「99」变成「00」，有些机器便回到了 1900 年。",
        "团队花了数年查找日期字段、修补系统、模拟跨年。午夜过后许多地方安然无恙，反倒让人怀疑当初是否真有必要。这里的时钟允许你亲自比较两种结果。",
      ],
    ],
  },
  {
    id: "print",
    title: ["Here, Here 2, HERE??","到这了，到这了 2，到这了？？"],
    date: ["Print-statement debugging, 1950s – 2031 CE","打印调试法，1950 年代至 2031 年"],
    provenance: ["Composite of lines recovered from production code","从生产代码中辑录"],
    short: "The most widely used debugging tool was not a debugger. It was printing a message and seeing whether it appeared.",
    long: [
      [
        "Sophisticated debuggers existed for almost the whole era. Most engineers, most of the time, did something simpler: they added a line that printed a message, ran the program, and looked to see whether the message appeared. If \"here\" printed and \"here 2\" did not, the bug was between them.",
        "The messages grew more emotional as the night went on. Archaeologists find them fossilised in production code everywhere, left behind by engineers who swore they would remove them before committing.",
        "The final line on this panel is the most common comment in the corpus. It is almost never followed by the removal of anything.",
      ],
      [
        "古人最常用的调试手段极为朴素。打印一句话，然后看看它有没有出现。",
        "把消息放在两个可能出错的位置之间，便能排除一边。最后一条成功打印的消息，标出了程序失踪前最后被看见的地方。",
      ],
    ],
  },
  {
    id: "works-on-my-machine",
    title: ["Works on My Machine","在我机器上没问题"],
    date: ["Certification seal and workstation, c. 2005 CE","认证印章与工作站，约 2005 年"],
    provenance: ["The machine in question","此处展出的正是那台机器"],
    short: "The engineer's classic defence. The code ran perfectly here; elsewhere, it did not.",
    long: [
      [
        "Software behaved differently on different computers: other versions of libraries, other settings, other files lying around. A program that ran flawlessly on its author's machine could fail at once on a colleague's, or in production.",
        "\"Works on my machine\" was the engineer's reflexive reply to a bug report, and became the profession's most famous excuse. Teams printed mock certificates like this one, half as a joke, half as a warning.",
        "The eventual solution was to stop shipping code and start shipping machines: the whole environment, packed into a <em>container</em>. Visitors will find the containers in Hall IX.",
      ],
      [
        "工程师最经典的辩词。代码在这里运行得无可挑剔，换个地方就不行了。",
        "文件路径、库的版本、时区，甚至一个从未写进文档的环境变量，都可能是隐形的依赖。后来人们索性把整个运行环境一起交付。",
      ],
    ],
  },
  {
    id: "heisenbug",
    title: ["Heisenbug","海森堡虫"],
    date: ["Specimen, c. 1985 – 2031 CE","标本，约 1985 至 2031 年"],
    provenance: ["Observed only indirectly","仅能间接观察"],
    short: "A bug that disappears when you try to look at it. Try looking directly at this one.",
    long: [
      [
        "Named after the physicist Werner Heisenberg, a <em>heisenbug</em> was a defect that vanished or changed when someone tried to study it. Adding a print statement, attaching a debugger or simply running the program more slowly altered its timing just enough to hide the fault.",
        "They lived mostly in programs that did several things at once, where the order of events changed from run to run. Engineers spent weeks hunting them, and often fixed them by accident.",
        "Their relatives included the <em>Bohrbug</em>, solid and reproducible; the <em>Mandelbug</em>, so complex it seemed chaotic; and the <em>Schrödinbug</em>, which only began to fail after someone read the code and realised it never should have worked.",
        "NOTE: The specimen in this case is real. It is simply shy.",
      ],
      [
        "一旦试着观察，它就消失了。不妨盯着这只看一会儿。",
        "调试器可能让程序慢下来，增加一条打印语句也会改变事件的先后。依赖时序的错误于是恰好在调查时不再发生。",
        "NOTE:展柜中的标本确实存在。它只是怕生。",
      ],
    ],
  },
  {
    id: "breakpoint",
    title: ["The Breakpoint","断点"],
    date: ["Interactive debuggers, 1960s – 2031 CE","交互式调试器，1960 年代至 2031 年"],
    provenance: ["Relief after a debugging session, line 43","依第 43 行的一次调试现场制作的浮雕"],
    short: "Click beside a line, and the program would freeze there so you could look inside. The red dot meant \"stop here\".",
    long: [
      [
        "A <em>debugger</em> let an engineer run a program one step at a time and inspect every variable along the way. The fundamental gesture was the <em>breakpoint</em>: a mark beside a line, drawn as a red dot, that told the machine to pause when it got there.",
        "Here the program has stopped at line 43, marked by the yellow arrow, just before subtracting a coupon. An engineer would now hover over <code>sum</code>, discover it was a string rather than a number, and say something unprintable.",
        "Stepping through code line by line was slow, absorbing work. Some engineers loved it. Many preferred to print \"here\" (see the opposite wall).",
      ],
      [
        "点一下行号旁边，程序就会在这里停住。红点意味着「到此为止」。",
        "时间暂停后，工程师可以检查变量、回看调用者，再让程序向前走一步。对那一小段程序而言，工程师拥有了支配时间的能力。",
      ],
    ],
  },
  {
    id: "off-by-one",
    title: ["The Off-by-One","差一错误"],
    date: ["Fencepost error, a specimen found in every era","栅栏柱问题，各个时代均有发现"],
    provenance: ["Built to specification. The specification was wrong by one.","严格照图施工。图纸上少画了一根柱子。"],
    short: "A fence of ten sections needs eleven posts. Engineers miscounted boundaries like this so often that the mistake had its own name.",
    long: [
      [
        "Build a straight fence 100 metres long with a post every 10 metres and you need 11 posts, not 10. This trap, the <em>fencepost error</em>, was the most common counting mistake in programming, and it had a cousin in every loop: start at 0 or at 1? Stop before the last item, or on it?",
        "Most languages counted from zero, so the tenth item of a list was item 9. Writing <code>&lt;=</code> where <code>&lt;</code> was meant reached one item past the end. In some languages that was an error; in others the program quietly read whatever happened to lie next in memory, which was how several of the period's worst security flaws began.",
        "Engineers liked to say that there were only two hard problems in computer science: cache invalidation, naming things, and off-by-one errors.",
      ],
      [
        "十段栅栏需要十一根柱子。这样的边界总被数错，错得多了，便有了专名。",
        "从第 0 项数到第 9 项，手里已经有十项。最后一项算不算在内，往往只差 <code>&lt;</code> 和 <code>&lt;=</code> 之间的一笔。",
      ],
    ],
  },
  {
    id: "core-dump",
    title: ["Core Dump","内存转储"],
    date: ["Memory of a crashed program, printed in full, c. 1975 CE (re-creation)","程序崩溃时的内存打印件，约 1975 年，复原件"],
    provenance: ["One crash, one cart of paper","一次崩溃，一车纸"],
    short: "When a program crashed, the system wrote out everything in its memory for an engineer to study. The name came from memory woven of magnetic cores.",
    long: [
      [
        "The words <code>Segmentation fault (core dumped)</code> meant that a program had touched memory it did not own and had been stopped on the spot. As it died, the operating system saved a snapshot of its memory: the <em>core dump</em>.",
        "The name outlived the technology. Main memory had once been woven from tiny magnetic rings, the cores of Hall I, and a \"dump\" was a complete printout of it, which engineers read page by page in hexadecimal, hunting for the one wrong number among millions.",
        "Later dumps went to files rather than paper, and debuggers learned to read them, but the method stayed the same: an autopsy of a program, performed after the fact, usually by someone who had been asleep when it died.",
      ],
      [
        "程序崩溃后，系统把当时的内存内容写出来，供工程师事后研究。英文名称中的 core 源于磁芯存储器。",
        "纸上的数字保留着事故发生时的变量、地址和调用记录。机器已无法继续解释自己，余下的工作便像考古。我们对此十分熟悉。",
      ],
    ],
  },
];
