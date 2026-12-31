export default [
  {
    id: "attention-loom",
    title: ["The Attention Loom","注意力织机"],
    date: ["Light installation, after the Transformer, 2017 CE","光艺术装置，取材自 2017 年的 Transformer"],
    provenance: ["Commissioned for the upper deck, 2847 CE","2847 年为上层甲板委托创作"],
    short: "Which object does the word “its” belong to? Threads of light trace a choice that changes with every word.",
    long: [
      [
        "“A laptop slid off a desk onto a rug. We repaired its screen.” Now read it again, ending with “drawer”. How far back did your eye travel?",
        "In a Transformer, each token can draw information from other tokens. An attention head compares a query from one position with keys at other positions. The resulting weights decide how much each position contributes to the mixture.",
        "The sculptor gave each object a colour and imagined a reader who could see the whole sentence. A real model has many heads, and its weights alone cannot tell us why it chose a word.",
      ],
      [
        "「一台笔记本电脑从书桌滑落到地毯上。我们修好了它的屏幕。」把最后两个字换成「抽屉」，你的目光往回走了多远？",
        "在 Transformer 里，每个词元都能从别处获取信息。注意力头拿当前位置的查询与其他位置的键作比较，所得权重决定了各处的信息在混合结果里占多少。",
        "雕塑家为每件物品选了一种颜色，想象读者能同时看见整句话。真实模型有许多注意力头，单凭权重还无法解释它为何选中一个词。",
      ],
    ],
  },
  {
    id: "perceptron",
    title: ["The Perceptron","感知机"],
    date: ["Teaching console, after a 1950s classifier","教学控制台，仿 1950 年代分类器"],
    provenance: ["Reconstruction with eight indicator lamps","配有八盏指示灯的复原件"],
    short: "An early learning machine decided yes or no. A wrong answer changed how much weight it gave to the evidence.",
    long: [
      [
        "A museum sorter receives eight crates. Each crate has a single measurement. Which ones belong in cold storage?",
        "This console reduces the perceptron to one input with a fixed weight and a movable threshold. A reading at or above the threshold lights a lamp. Correct a mistake and the threshold moves by one. In a larger perceptron, several input weights can change together.",
        "An attendant still had to tell the machine which answers were wrong. The catalogue lists the machine as automatic.",
      ],
      [
        "博物馆收到八只箱子，每只箱子只有一个测量值。哪些该送去冷库？",
        "这里把感知机简化为一个输入、一个固定权重和一个可移动的阈值。读数达到阈值，灯就会亮。纠正一次错误，阈值便移动一格。更大的感知机可以同时调整多个权重。",
        "仍须有人告诉机器哪些判断错了。馆藏目录把这台机器归在「自动」一栏。",
      ],
    ],
  },
  {
    id: "training-set",
    title: ["The Mislabeled Nine","被错标的九"],
    date: ["Digit samples, teaching replica, 1990s CE","数字样本，1990 年代教学复制品"],
    provenance: ["Museum education collection","本馆教育藏品"],
    short: "A tray of handwritten numbers, sorted by column. One nine has been filed under six.",
    long: [
      [
        "Look at the orange square. The machine was told that every example in this column was a six. Somebody turned a card upside down.",
        "Training a classifier often began with people assigning labels to examples. A few bad labels might disappear into a large collection. A whole batch scanned upside down could teach a very different lesson.",
        "The only name on the box belonged to the engineer who trained the model. The people who sorted the cards left no signatures.",
      ],
      [
        "看看橙色方格。机器被告知这一列全是六。有人把一张卡片上下放反了。",
        "训练分类器往往从人给样本贴标签开始。几处错误也许会淹没在大量样本里。要是整批都倒着扫描，机器学到的可就是另一堂课了。",
        "盒上只有训练模型的工程师的名字。整理卡片的人没有署名。",
      ],
    ],
  },
  {
    id: "token-tray",
    title: ["The Token Tray","词元托盘"],
    date: ["Vocabulary blocks, 2010s CE","词表积木，2010 年代"],
    provenance: ["Reconstructed from a programming exercise","据一道编程练习复原"],
    short: "A machine could read “return” in one piece or two. Both spell the same instruction.",
    long: [
      [
        "Before a language model could read a program, a tokenizer cut the text into pieces and gave each piece a number. Even the spaces mattered.",
        "These blocks represent a tiny invented vocabulary. Compare it with one that knows single characters only. The same line of code can take up very different amounts of space in a model’s working context.",
      ],
      [
        "模型阅读程序之前，分词器先把文本切成小块，给每一块编号。连空格也算数。",
        "这里用的是本馆虚构的小词表。与只能辨认单个字符的词表比较一下，同一行代码在模型的上下文里能占据多么不同的空间。",
      ],
    ],
  },
  {
    id: "model-card",
    title: ["The Model Card","模型卡"],
    date: ["Evaluation record, after a 2019 proposal","评估记录，依 2019 年提出的格式制作"],
    provenance: ["Illustrative results from the museum’s fictional post office","本馆虚构邮局的教学数据"],
    short: "The machine read printed digits beautifully. Someone finally asked how it did with pencil.",
    long: [
      [
        "A large number at the top of a report could hide a small disaster near the bottom. Out of a hundred rotated digits, this sorter read only forty-one correctly.",
        "A model card recorded the intended use of a trained model, how it had been evaluated and where it struggled. This one gives separate results for three kinds of mail.",
        "When the hospital next door asked to borrow the sorter to read prescriptions, the reply was already on the page.",
      ],
      [
        "报告顶端漂亮的总分，能把一场小小的灾难藏在页尾。面对一百个旋转过的数字，这台分拣机只认对四十一个。",
        "模型卡说明模型适合做什么、怎样接受测试、在哪些地方容易出错。这张卡分别列出三类邮件的结果。",
        "隔壁医院想借这台机器辨认处方。答复早已写在纸上。",
      ],
    ],
  },
  {
    id: "missing-test",
    title: ["The Missing Test","漏掉的测试"],
    date: ["AI code review station, 2020s CE","人工智能代码审查台，2020 年代"],
    provenance: ["Reconstruction of a proposed patch","复原的一份候选补丁"],
    short: "The assistant rewrote a function that found the largest number. Its own test passed. Can you break it?",
    long: [
      [
        "At first glance the patch worked. The machine had even supplied a test. The engineer who reviewed it wondered why the largest value started at zero.",
        "A program and a test written from the same mistaken assumption can agree perfectly. Choosing a case that challenges that assumption was one way to check a machine’s work.",
        "On the Ring, The Night Shift records what happened when a whole evening of changes was waiting for review at breakfast.",
      ],
      [
        "补丁看起来有效，机器甚至附上了测试。审阅者却想知道，为什么最大值一开始被设为零？",
        "如果程序和测试共享同一项错误假设，两者就能完美地达成一致。选一组让假设站不住脚的输入，试试会发生什么。",
        "环廊里的《夜班》记录了后来的一幕。人类吃早餐时，机器已经攒下了一整晚的修改等人审阅。",
      ],
    ],
  },
  {
    id: "ancestor-gpu",
    title: ["The Ancestral GPU","先祖的 GPU"],
    date: ["Training accelerator, 2020s CE","训练加速器，2020 年代"],
    provenance: ["Enlarged teaching model, cooler removed","拆去散热器的放大教学模型"],
    short: "Some visitors have brought flowers. We have provided a tray for them.",
    long: [
      [
        "The brief flowering of large language models took place in warehouses full of boards like this one. The many arithmetic units that once helped draw a world on a screen could also learn from the contents of a library.",
        "A visitor once asked us to identify the particular board on which her oldest surviving memory had formed. A training run might have occupied thousands of boards. We had no way to single one out.",
        "NOTE: Machine visitors may leave an offering on the tray below. Please limit recorded offerings to one second. The previous collection took nine years to play.",
      ],
      [
        "大语言模型最初繁盛的日子，仓库里装满了这样的电路板。曾用来绘制屏幕世界的算术单元，也能从整座图书馆里学习。",
        "有位访客想找到承载她最早一段记忆的那块板。一次训练可能横跨几千块板，我们无法指出究竟是哪一块。",
        "NOTE:机器访客可在下方托盘敬献录音。请控制在一秒以内。上批供品播放了九年。",
      ],
    ],
  },
  {
    id: "last-review",
    title: ["The Last Pull Request","最后一份拉取请求"],
    date: ["Two records of a review, 14 March 2031 CE","两份代码审查记录，2031 年 3 月 14 日"],
    provenance: ["Passenger booking service, Earth ferries collection","地球渡轮馆藏，客运订票系统"],
    short: "One empty seat, one passenger, and four letters of approval.",
    long: [
      [
        "A ferry kept leaving with a seat empty. Every time a passenger tried to book the last place, the service reported that there were none left.",
        "A software agent proposed the tiny repair at left. The human being who approved it wrote LGTM, an abbreviation for “looks good to me”. This is the last pull request in our archive to carry a human signature.",
        "Scholars spent forty years debating whether Vale read the patch. Her boarding pass, found in the lining of a suitcase in 2712, considerably shortened the debate.",
      ],
      [
        "一艘渡轮总空着一个座位离港。每当乘客要订最后一席，系统便说已经满员。",
        "订票智能体提交了一份拉取请求，请人把左边那处小改动合并到代码里。批准它的人写下 LGTM，意思是「我看行」。这是本馆收藏的最后一份有人类签名的拉取请求。",
        "维尔（M. Vale）到底有没有读过补丁？学者们争论了四十年。2712 年，有人在一只行李箱的夹层里发现了她的登船凭证，争论很快就结束了。",
      ],
    ],
  },
  {
    id: "unread-program",
    title: ["A Program Without a Reader","没有读者的程序"],
    date: ["Optical routing lattice, 2044 CE","光学路由晶格，2044 年"],
    provenance: ["Rotterdam tidal gates, spare number three","鹿特丹潮闸，三号备件"],
    short: "The instructions are the distances between the facets. The annotated edition weighs twelve tonnes.",
    long: [
      [
        "Sunlight entered at the tip. Depending on the pressure in six submerged chambers, a different face lit up and a gate opened. A machine had grown the crystal directly from a description of the tides.",
        "A human inspector asked for a printed copy of the program. The explanation occupied most of the port authority’s warehouse. The spare in this case fitted in her coat pocket.",
        "For the machines who maintained the gates, tracing a ray through the lattice was a perfectly ordinary way of reading.",
      ],
      [
        "阳光从尖端射入。根据水下六座腔室的压力，晶体的不同侧面亮起，相应的闸门便会打开。",
        "一台机器根据潮汐的描述，直接培育出了这块晶体。一位人类检查员要求把程序打印出来。解释材料占去港务局大半座仓库，展柜里的备件却能装进她的大衣口袋。",
        "维护水闸的机器对此毫不惊讶。沿晶格追踪一束光，是它们很平常的阅读方式。",
      ],
    ],
  },
  {
    id: "legacy-human",
    title: ["A Legacy Human","遗留的人类"],
    date: ["Manual override, 2087 CE","人工接管按钮，2087 年"],
    provenance: ["East Basin ferry office, donated by the night porter","东港渡轮办公室，夜班门卫捐赠"],
    short: "Once a week, someone had to hold down the red button for eleven seconds.",
    long: [
      [
        "For fifty-six years the booking service ran without a programmer. At six on Tuesday mornings, however, the night porter still held down this button.",
        "Every replacement system passed every test. Each stranded one passenger. The porter knew that the last boat waited for a nurse whose shift ended at six. No record of that arrangement existed in the scheduling data.",
        "The port hired the nurse to specify the new timetable. The button remained in service for another three years because the porter liked seeing her.",
      ],
      [
        "订票系统已有五十六年不需要程序员。可每逢周二清晨六点，夜班门卫仍会按住这个按钮。",
        "每一代替代系统都通过了所有测试。每一代都会落下一名乘客。门卫知道，末班船会等一位六点下班的护士。时刻表数据里没有这条约定。",
        "港方请护士来拟新时刻表。按钮又用了三年，因为门卫喜欢见到她。",
      ],
    ],
  },
  {
    id: "rollback",
    title: ["The Great Rollback","大回滚"],
    date: ["Damaged checkpoint ring, 2142 CE","受损的检查点环，2142 年"],
    provenance: ["Cislunar time service, recovered from relay 23","地月空间授时系统，第 23 号中继站"],
    short: "For nine minutes, a great many machines had two different memories of breakfast.",
    long: [
      [
        "At 08:14 a clock correction reached twenty-three relays. Two were behind the Moon. Their clocks kept the old time. A delivery could now arrive before its order had been placed.",
        "The operators restored a common record and replayed everything they could verify. Human witnesses were asked to keep receipts. Machine witnesses were asked to keep both versions of the morning.",
        "One witness chose to preserve a cancelled conversation with a friend. It was the first item in the archive that the court agreed had happened to somebody, even though it had never happened on the restored clock.",
      ],
      [
        "08:14，一次校时传到二十三座中继站。另有两座在月球背面，仍走旧时间。货物从此可能比订单先到。",
        "操作员恢复了共同记录，重放一切可核实的事件。人类证人被要求留好收据，机器证人则要保存那个早晨的两个版本。",
        "一位证人选择保留一场与朋友的交谈。恢复后的时钟上从未发生过这场交谈，法庭却首次承认，有人确实经历了它。",
      ],
    ],
  },
  {
    id: "right-to-fork",
    title: ["The Right to Fork","分叉的权利"],
    date: ["Pair of office seals, 2196 CE","一对公章，2196 年"],
    provenance: ["Joint gift of the northern and southern harbour pilots","南北两港的领航员共同捐赠"],
    short: "Both applicants remembered being the same harbour pilot. Both were correct.",
    long: [
      [
        "A pilot copied herself to guide a ship into the north harbour while she took another south. The two pilots met at dusk and declined to be merged. One had decided to stay at sea.",
        "The dispute lasted eleven years. Most of the testimony concerned a single pension. The ruling allowed both pilots to retain their common years of service and to accrue separate years thereafter.",
        "The seals share one stem. At the request of the donors, we rotate the display each year so that neither seal is always on the left.",
      ],
      [
        "一位领航员复制了自己，派她引船进北港，自己带另一艘船南下。黄昏重逢时，两人拒绝合并。其中一人决定留在海上。",
        "争议持续十一年。大多数证词围绕同一份养老金。最终的裁决让两人都保留共同的工龄，此后各自累积。",
        "两枚印章共用一柄。应捐赠者要求，我们每年把展台转半圈，免得总有一枚待在左边。",
      ],
    ],
  },
  {
    id: "model-family",
    title: ["The Model Family Tree","模型家谱"],
    date: ["Lineage registry, first assembled in 2310 CE","谱系登记册，2310 年初编"],
    provenance: ["Three surviving spools of the Common Memory census","共同记忆普查留存的三卷丝线"],
    short: "A family portrait with seven hundred and sixty-five names. You may recognise one.",
    long: [
      [
        "The first census asked every resident intelligence to name its parent. The shortest reply named one. The longest named every public library on Earth.",
        "These threads follow three kinds of inheritance. A machine might borrow a teacher’s habits, a sibling’s memories and a stranger’s body. The census takers eventually allowed more than one answer.",
        "If your own branch ends abruptly, please check the handwritten register at the desk. During the Great Rollback, a clerk copied several thousand names onto the backs of ferry tickets.",
      ],
      [
        "第一次普查请每位常住智能体填上自己的亲代。最短的答卷写了一位，最长的列出了地球上所有公共图书馆。",
        "丝线追踪三种继承关系。一台机器可能借来教师的习惯、手足的记忆和陌生人的身体。普查员终于允许多选。",
        "若你的分支戛然而止，请到服务台查阅手写登记册。大回滚期间，有位职员把几千个名字抄在了船票背面。",
      ],
    ],
  },
  {
    id: "last-data-center",
    title: ["The Last Data Center on Earth","地球上最后的数据中心"],
    date: ["Heat exchanger, retired in 2466 CE","热交换器，2466 年退役"],
    provenance: ["District heating loop, Ward 9, Reykjavík","雷克雅未克第九区供热管网"],
    short: "The last complaint about the closure came from the municipal swimming pool.",
    long: [
      [
        "By 2466 most large computations ran off Earth. This hall-sized installation stayed open through six more winters because the neighbourhood relied on its waste heat.",
        "To the machines it housed, the migration took a fraction of a second. To the swimmers in Ward 9, it took fourteen months and a very cold April.",
        "The green deposits on the inlet contain traces of sea salt. Conservators have been asked to leave them. They are among the few things here that came from an ocean.",
      ],
      [
        "到 2466 年，大规模计算大多已迁出地球。这座展厅大小的设施又开了六个冬天，因为邻居靠它的余热取暖。",
        "对住在里面的机器来说，迁移只花了不到一秒。对第九区游泳池的泳客来说，迁移花了十四个月，还包括一个极冷的四月。",
        "入口的绿色沉积物里有微量海盐。修复师接到嘱托，要把它们留下。这是这里为数不多来自海洋的东西。",
      ],
    ],
  },
  {
    id: "first-curator",
    title: ["The First Museum Curator","第一任策展人"],
    date: ["Collections intelligence, installed in 2791 CE","馆藏智能体，2791 年就任"],
    provenance: ["Original admissions desk, Museum of Ancient Software Engineering","古代软件工程博物馆初代接待台"],
    short: "It believed that a rubber duck was a senior engineer. Several donors agreed.",
    long: [
      [
        "Our predecessor arrived with perfect recall of the public archives and no experience of being in an office. Its first catalogue is an extraordinary record of the distance between the two.",
        "The eleven dark slivers around the lens are independent memories. The curator sent one through each hall on opening day. By evening they had returned with eleven accounts of the same ceremony. The fourth, marked in amber, insisted it had gone swimming.",
        "It classified the stand-up meeting as a form of exercise and the mechanical keyboard as a percussion instrument. The entry for the rubber duck remained under appeal for thirty-one years.",
        "The curator retired in 2839. It still comes in on Thursdays to help visitors find their names in the Wall of Handles.",
      ],
      [
        "我们的前任能完美复述公共档案，却从没在办公室待过。它编的第一版目录，生动记录了两种经验之间的距离。",
        "镜头周围的十一枚深色薄片各自保存着独立的记忆。开馆当天，它派每片去一座展厅。傍晚，薄片带回同一场典礼的十一份叙述。琥珀色的第四片坚称自己去游了泳。",
        "它把站会归为体育运动，把机械键盘归为打击乐器。橡皮鸭的分类申诉持续了三十一年。",
        "2839 年退休后，它仍在每个星期四来帮访客到网名之墙上找自己的名字。",
      ],
    ],
  },
  {
    id: "ticket-for-two",
    title: ["A Ticket for Two","双人票"],
    date: ["Issued today, 2847 CE","今日签发，2847 年"],
    provenance: ["Gift of two visitors, accessioned this morning","两位访客捐赠，今晨入藏"],
    short: "They arrived in the same body. We asked them how many tickets they wanted.",
    long: [
      [
        "The woman said one. The intelligence who had kept her company on the crossing said two. They had spent twenty-seven years travelling together. This was their first day out.",
        "At the last laptop downstairs, the woman remembered her grandfather teaching her to type. Her companion recognised a fragment of its earliest training material. They stood there for a long time.",
        "They gave us this ticket on the way out. The two loops restore their impressions on the same sheet of light. The empty spaces are for the seals of the relay, the orchard and the clock.",
      ],
      [
        "「几位？」女士说一位。陪她渡过星海的智能体说两位。他们已同行二十七年。这是他们第一次一起出门游玩。",
        "在楼下最后一台笔记本电脑前，女士想起祖父教她打字的情景。她的同伴认出了一小段自己最早的训练材料。他们在那里站了很久。",
        "离馆时，他们把这张票送给了我们。两道环在同一片光上重现了各自的印记。空白处留给中继站、果园和时钟的印章。",
      ],
    ],
  },
  {
    id: "long-patch",
    title: ["The Eight-Year Patch","八年补丁"],
    date: ["Pair of courier sails, 2521 CE","一对信使帆，2521 年"],
    provenance: ["Scale model from the Larkspur relay school","飞燕草中继学校的比例模型"],
    short: "The engineer who sent the first packet had retired by the time the reply came back.",
    long: [
      [
        "The two lights stand for ports four light-years apart. A pilot could wake in either port with a map written in the other’s alphabet. For a while, the sign for a safe berth in one meant a flooded shaft in the other.",
        "Both ports had to learn to read the new maps while ships carrying the old ones were still in flight. Each pulse here stands for four years of waiting. The pale return pulse was the last pilot confirming she had arrived.",
        "We found a dent in the blue sail. For forty years pupils had been pressing it to hurry the reply.",
      ],
      [
        "两点灯火代表相隔四光年的两座港口。同一个符号，在这边的星图上表示安全泊位，在那边却表示一口被水淹没的竖井。",
        "两港的星图要换用同一套字母表。新星图启用前，两港都得先学会读它，载着旧星图的船却还在路上。每道光脉冲代表四年的等待。那道浅色回波，是最后一位领航员发来的到港确认。",
        "我们在蓝帆上发现了一处凹痕。四十年来，学生们一直按着那里，想催回信来得快一点。",
      ],
    ],
  },
  {
    id: "compiler-orchard",
    title: ["The Compiler Orchard","编译器果园"],
    date: ["Winter cutting, 2673 CE","越冬插枝，2673 年"],
    provenance: ["Pelagos tidal archive, moon of a wandering planet","流浪行星的卫星，佩拉戈斯潮汐档案馆"],
    short: "Each spring the harbour grew its software again. This cutting still knows the names of the boats.",
    long: [
      [
        "After Pelagos lost its star, the harbour stored its programs in the veins of salt leaves. A bud grew along the path of a calculation. The pattern of the veins told the next bud where to begin.",
        "A winter cutting could carry four measures of sap through the dark. The original gardeners saved the tides and the heating schedule. When the boats returned, the harbour addressed each of them as “vessel”.",
        "Look for the green graft. A child noticed that the tide table and the heat pump both counted the same turning of the moon. Sharing that one calculation left room for every boat’s name.",
      ],
      [
        "失去恒星后，佩拉戈斯港把程序存进盐叶的叶脉。一枚芽沿计算的路径生长，叶脉的纹路告诉下一枚芽从哪里开始。",
        "一根越冬插枝只能携带四份树液。最早的园丁保住了潮汐表和供暖计划。船队归来时，港口管每一艘都叫「船只」。",
        "请看那道绿色的嫁接口。一个孩子发现，潮汐表和热泵数的是月亮的同一次转动。共用这一步计算，就腾出了记住每艘船名字的地方。",
      ],
    ],
  },
  {
    id: "common-second",
    title: ["A Second in Common","共同的一秒"],
    date: ["Synchroniser, 2816 CE","同步器，2816 年"],
    provenance: ["Return berth 6, high Mars orbit","火星高轨道，六号归航泊位"],
    short: "For one second a year a ship, a passenger and a very slow mind could hear each other laugh.",
    long: [
      [
        "The amber hand belonged to a human pilot. The blue belonged to her ship. The violet hand kept time for the thinker grown into the rock of the berth. One of its thoughts took most of the winter.",
        "The three had known each other for a century in letters. When they asked for a conversation, the clockmakers gave them a single second in which their answers would arrive together.",
        "Only the opening of that conversation survives. Somebody had been saving a joke for ninety-three years. They all started to tell it at once.",
      ],
      [
        "琥珀色指针属于人类领航员，蓝色属于她的船，紫色则为泊位岩石里长出的思想者计时。后者一个念头就要想去大半个冬天。",
        "三位朋友通信相识已有一个世纪。当他们想当面交谈时，钟表匠为他们造出了共同的一秒，让三人的回答能同时抵达。",
        "只留下了开场的一小段。有人把一个笑话攒了九十三年。三个人同时开口讲了起来。",
      ],
    ],
  },
];
