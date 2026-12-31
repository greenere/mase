export default [
  {
    id: "commit-graph",
    title: ["The Commit Graph","提交图谱"],
    date: ["Sculpture after a repository history, c. 2016 CE","依据约 2016 年的代码仓库历史制作的雕塑"],
    provenance: ["Rendered in steel and resin from a real (anonymised) project","真实项目匿名记录，钢与树脂"],
    short: "Every sphere is a saved change. Lines of work split off as branches and flow back as merges. One never returned.",
    long: [
      [
        "From the 1970s onward, engineers recorded every change to their code in <em>version control</em> systems. By the 2010s the dominant one was Git, written by Linus Torvalds in about two weeks in 2005 to manage the Linux kernel.",
        "In Git, each saved change, a <em>commit</em>, points back to its parent, so a project's history forms a graph. Work proceeds on <em>branches</em>: here a blue main line, a green feature, a red emergency fix that jumped the queue. Branches end in <em>merges</em>, where two histories become one.",
        "The orange branch, labelled DO-NOT-MERGE, was never merged. Archaeologists find such branches in almost every repository: experiments, abandoned rewrites, Friday-afternoon ideas. Many remained on servers for decades after their authors had moved on, preserved in perfect, purposeless detail.",
      ],
      [
        "每颗球都是一次保存下来的修改。工作沿分支分开，又在合并处汇流。有一支再也没有回来。",
        "两个人可以从同一版本出发，各做各的实验。沿着连接线回溯，就能知道哪一次修改继承了哪些成果。留意那条走近路的红色紧急修复分支。",
      ],
    ],
  },
  {
    id: "merge-conflict",
    title: ["Merge Conflict","合并冲突"],
    date: ["Inscribed tablet, c. 2012 CE","刻字石板，约 2012 年"],
    provenance: ["Split in transit. The curators decline to choose a side.","运输途中裂开，策展人拒绝选边"],
    short: "Two people changed the same line differently. The machine could not decide, so it carved both versions into the file and stopped.",
    long: [
      [
        "When two branches changed the same line in different ways, the version control system could not merge them automatically. Instead it wrote both versions into the file, fenced by the infamous markers <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>, and left a human to decide.",
        "Resolving conflicts was tedious and occasionally dangerous: a careless resolution could silently delete a colleague's work. Teams developed customs to avoid them, from merging often to asking loudly across the office who was \"in\" a file.",
        "Here, one engineer set a timeout of 30 seconds and another changed it to 60 \"per Dave\". Who Dave was, and why he wanted 60, is lost to history. The conflict markers themselves were occasionally committed by mistake, and survive in production code to this day.",
      ],
      [
        "两个人把同一行改成了不同的样子。机器拿不定主意，便把两个版本都写进文件，停下来等人。",
        "冲突标记划出双方的边界。人必须理解两位作者各自想完成什么，再决定留下哪几行。这里的顾客结账需要 45 秒，请据此裁决。",
      ],
    ],
  },
  {
    id: "final-folder",
    title: ["report_FINAL_v2.doc","report_FINAL_v2.doc"],
    date: ["Manual version control, all eras","手工版本管理，各个年代"],
    provenance: ["Office filing system, reconstructed","办公室归档系统复原件"],
    short: "Before version control, and long after it among non-engineers, versions were tracked by renaming the file.",
    long: [
      [
        "The natural human method of version control was to copy the file and change its name. <code>report.doc</code> became <code>report_v2.doc</code>, then <code>report_FINAL.doc</code>, then, inevitably, <code>report_FINAL_v2.doc</code>.",
        "The naming scheme had no rules and therefore no end. Archaeologists have catalogued folders containing over forty \"final\" versions of a single document, the last one rarely the one actually used.",
        "Software engineers mocked this habit, and then went home and did exactly the same thing with their tax returns.",
      ],
      [
        "在版本控制系统出现之前，以及出现后的很长时间里，人们靠修改文件名来追踪版本。",
        "「最终版」是一种愿望。第二天收到一封邮件，就会出现「最终版 2」。要找真正的终稿，通常还得比较时间戳和收件人的回忆。",
      ],
    ],
  },
  {
    id: "force-push",
    title: ["git push --force","git push --force"],
    date: ["Command, 2005 – 2031 CE","命令，2005 至 2031 年"],
    provenance: ["Button installed by the museum. It is not connected. We checked twice.","按钮由本馆安装，没有接线。我们检查了两遍。"],
    short: "The command that overwrote the shared history with your own. Used correctly, harmless. Used on Friday afternoon, legendary.",
    long: [
      [
        "Ordinarily Git refused to let you upload changes that would overwrite what colleagues had already shared. The <code>--force</code> flag removed that protection: the server's history was replaced with yours, and anything your teammates had pushed in the meantime vanished from the branch.",
        "Teams protected their main branches against it with server rules. Folklore records countless incidents anyway, typically followed by a long night of digging lost commits out of someone's laptop.",
        "Cautious engineers used <code>--force-with-lease</code>, which refused to overwrite work they had not seen. Few could remember the spelling.",
      ],
      [
        "这条命令能用自己的历史覆盖大家共享的历史。用得恰当，十分平常。用在周五下午，往往能留下传说。",
        "远端分支可能包含同事刚提交的工作。强制推送允许指针越过那些提交，迫使同事寻找旧记录，重新拼起自己的那一段。",
      ],
    ],
  },
  {
    id: "commit-log",
    title: ["The Commit Log","提交日志"],
    date: ["Messages recovered from public repositories, 2005 – 2031 CE","公共代码仓库中的提交说明，2005 至 2031 年"],
    provenance: ["Twenty messages, each attested thousands of times","二十条提交说明，每条都出现过数千次"],
    short: "Every saved change carried a short message explaining it. Many explained very little.",
    long: [
      [
        "Each commit required a message describing the change. Guides of the period recommended a concise summary in the imperative mood: \"Add retry to payment client\". Practice diverged.",
        "This stele reproduces twenty of the most frequent messages found in surviving repositories. Read top to bottom, they tell a story every engineer of the era would recognise: confidence, then doubt, then pleading, then reverting.",
        "The commit log is among historians' richest sources on the emotional life of ancient engineers. Researchers have measured a sharp rise in profanity after 23:00 and on Fridays.",
      ],
      [
        "每次提交改动，都得附上简短的说明。许多说明几乎什么也没说明。",
        "「修复」「再试一次」「这次真的好了」。把这些字句按时间排好，就能看见一个人的信心如何在夜里起伏。",
      ],
    ],
  },
  {
    id: "lock",
    title: ["The Exclusive Lock","独占锁"],
    date: ["Pessimistic version control, 1972 – c. 2005 CE","悲观式版本控制，1972 至约 2005 年"],
    provenance: ["Recovered still locked. The key was never found.","出土时仍上着锁，钥匙至今未寻获"],
    short: "Older systems let only one person edit a file at a time. If they forgot to unlock it, everyone waited.",
    long: [
      [
        "Early version control systems, from SCCS (1972) and RCS (1982) to several commercial products of the 1990s, often worked like a library: to edit a file you <em>checked it out</em>, and while it was out, nobody else could change it.",
        "This avoided merge conflicts by avoiding collaboration. Its characteristic failure is recorded on the tag: a crucial file locked by an engineer who had then left for two weeks on holiday. Administrators were summoned to break locks; feuds followed.",
        "Distributed systems such as Git abolished the lock. Everybody could change everything at once, and resolve the consequences later (see the tablet across the hall).",
      ],
      [
        "早期系统一次只允许一个人编辑同一份文件。那个人若忘了解锁，其他人就得等。",
        "锁提前消除了合并冲突，也把文件的可用时间绑在持锁人的作息上。星期五下班前忘记的一件小事，有时能锁住整个周末。",
      ],
    ],
  },
  {
    id: "blame",
    title: ["git blame","git blame"],
    date: ["Line-by-line authorship, all eras","逐行追溯作者，各个年代"],
    provenance: ["Output reproduced from a typical investigation","典型调查结果复刻"],
    short: "A command that showed who last changed every line. Engineers ran it to find the culprit, and usually found themselves.",
    long: [
      [
        "Version control remembered who wrote every line. The command that displayed this was, with brutal honesty, called <code>blame</code>. When something broke, an engineer would run it on the offending line to see who had written it and when.",
        "The bug here is a single missing character: <code>total = 0</code> assigns zero instead of comparing, so every order is charged nothing. The author, highlighted in red, is \"you\", two years earlier.",
        "This was by far the most common outcome. An earlier system, Subversion, offered the same command under the gentler alias <code>praise</code>.",
      ],
      [
        "这条命令显示最后修改每一行的人。工程师用它寻找罪魁祸首，常常找到自己。",
        "提交记录还能告诉人们改动发生在什么时候，为什么如此处理。最后碰过这一行的人，也可能只是替整份文件调整了缩进。",
      ],
    ],
  },
  {
    id: "detached-head",
    title: ["Detached HEAD","分离的 HEAD"],
    date: ["Marble, after a warning printed by git, 2005 – 2031 CE","大理石像，取材自 Git 警告，2005 至 2031 年"],
    provenance: ["Commissioned for this hall. The head has never been reattached.","为本厅定制，头部从未接回"],
    short: "\"You are in 'detached HEAD' state.\" Engineers who saw this message were in no danger at all. Almost none of them believed that.",
    long: [
      [
        "In the git version control system, <code>HEAD</code> pointed to the commit you were working on, normally the tip of a branch. Checking out an older commit directly lifted HEAD off every branch, and git announced it in a sentence that sounded like a medical emergency.",
        "Nothing was broken. You could look around, experiment, even commit. But commits made there belonged to no branch, and once you switched away they drifted out of reach, to be quietly collected as garbage some weeks later.",
        "The cure was a single command that created a branch where you stood. Engineers searched for it every time. The museum's bust shows the state faithfully: the head is intact, merely unattached, and could be restored by anyone who remembered how.",
      ],
      [
        "「您正处于分离头指针状态。」看到警告的工程师通常安然无恙。相信这一点的人却很少。",
        "HEAD 表示当前所在的位置。直接检出某次提交后，它就脱离了分支。若想保留在这里做的新工作，给它建一条分支即可。",
      ],
    ],
  },
  {
    id: "stash",
    title: ["The Stash","贮藏抽屉"],
    date: ["Drawers of set-aside work, after git stash, 2007 – 2031 CE","仿 git stash，2007 至 2031 年"],
    provenance: ["Twenty-four drawers. Three were found open.","共二十四屉，出土时三屉敞开"],
    short: "When interrupted, engineers swept their unfinished changes into a hidden drawer, to deal with later. Later rarely came.",
    long: [
      [
        "Halfway through a change, an engineer would be asked to fix something urgent elsewhere. Rather than commit half-finished work, they could run <code>git stash</code>, which tucked every uncommitted change out of sight and left a clean desk.",
        "Stashes were numbered, newest first: <code>stash@{0}</code>, <code>stash@{1}</code>, and so on. Getting one back was easy. Remembering what was in <code>stash@{17}</code>, and why, was not. Excavated machines routinely hold dozens, labelled only \"WIP on main\".",
        "Archivists treasure them: an archive of good intentions, each preserved at the exact moment its author was called away.",
      ],
      [
        "工作被打断时，工程师把没做完的修改扫入一个隐藏的抽屉，留待以后处理。以后很少到来。",
        "用 <code>git stash</code> 贮藏改动，工程师就能腾出工作区去处理急事，半成品也不必提交。日后打开抽屉，里面的代码仍是原样，外面的世界却可能早已改变。",
      ],
    ],
  },
];
