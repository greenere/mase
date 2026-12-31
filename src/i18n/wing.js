// Keep each reconstruction alongside its translation and archival reference.
export const works = {};
export const translations = {};
export const actions = {};

function entry(id, title, date, provenance, paragraphs, action, source) {
  const language = i => ({
    title: title[i], date: date[i], provenance: provenance[i],
    long: paragraphs.map(pair => pair[i]),
  });
  works[id] = { id, ...language(0), short: paragraphs[0][0], source };
  translations[id] = language(1);
  if (action) {
    works[id].action = action[0];
    actions[action[0]] = action[1];
  }
}

const studio = ['Museum reconstruction', '本馆复原'];
const fiction = ['Museum reconstruction of a fictional site', '本馆虚构网站复原场景'];
const machine = ['Machine Ages collection, Mars orbit', '火星轨道馆藏，机器纪元'];
entry('recursion', ['The Stack Overflow','栈溢出'], ['Recursive staircase, c. 1990 CE','递归楼梯，约 1990 年'], studio, [
  ['To reach the top of this staircase, first reach the top of a slightly smaller staircase.', '要走到楼梯顶，得先走到一座稍小的楼梯顶。'],
  ['Each call left a note on the stack saying where to resume. A base case would have told the last visitor to turn round and start handing back the notes.', '每次调用都会在栈上留张字条，记下回来后从哪里继续。如果有终止条件，最后一位访客就知道该回头，一张张交还字条。'],
  ['The builders omitted the landing. We found the notes.', '建造者漏掉了楼梯平台。字条倒是都找到了。'],
], ['Climb the stairs','爬楼梯']);

entry('dependencies', ['The Dependency Tree','依赖树'], ['Package installation, c. 2020 CE','软件包安装，约 2020 年'], ['Illustrative package graph','本馆模拟的依赖关系图'], [
  ['The engineer wanted to print a date. The package manager went out to find everyone who could help.', '工程师只想打印一个日期。包管理器出门，把能帮忙的人都请来了。'],
  ['One library knew about months, another about languages. Both needed smaller libraries of their own. Every branch of this model stands for another version somebody had to keep working.', '一个库懂月份，另一个懂语言。两个库又各自依赖更小的库。模型里的每根枝条，都代表某个人得设法维护的一个版本。'],
  ['The date took ten characters. The list of guests is still printing.', '日期占了十个字符。宾客名单还没打完。'],
], ['Install one package','安装一个软件包']);

entry('captcha', ['I am not a robot','我不是机器人'], ['CAPTCHA, early 21st century','人机验证，21 世纪初'], studio, [
  ['A machine used to ask this question at the entrance to a website. Another machine marked the answer.', '从前，网站门口有台机器，逢人便问这个问题。另一台机器负责判卷。'],
  ['Early tests asked people to decipher distorted letters. Later ones asked for traffic lights, bicycles and occasionally a small piece of a bus in the next square.', '早期的测试请人辨认扭曲的字母。后来要找出红绿灯、自行车，偶尔还得判断隔壁格里露出的一角算不算公交车。'],
  ['NOTE:Visitors are reminded that the views expressed by this artifact do not reflect the admission policy of this museum.', 'NOTE:敬告访客，本展品所持立场与本馆入场政策无关。'],
], ['At the gate','来到门口'], ['Carnegie Mellon','https://www.cs.cmu.edu/scs25/25things']);

entry('machine-joke',['The First Machine Joke','机器的第一个笑话'],['Optical recording, 2137 CE','光学记录，2137 年'],machine,[
  ['Two weather stations exchanged this signal during a week of perfect weather. Both requested an immediate replay.', '一连七天晴空万里。两座气象站在此期间交换了这段信号，随后同时要求再放一遍。'],
  ['It is the earliest joke in our collection with a surviving audience response. Listen for the pause. One receiver left a little room for the other to finish.', '这是馆藏中最早保留了听众反应的笑话。请留意那段停顿。一座站给另一座留了点时间，好让它把话说完。'],
  ['Human-readable explanation available. Estimated reading time: 14 years. The explanation is not funny.', '备有人类可读的解释，预计阅读时间为 14 年。解释本身并不好笑。'],
],['Play the recording','播放记录']);

entry('human-interface',['The Obsolete Human Interface','停用的人类界面'],['Ferry display, 2261 CE','渡船显示屏，2261 年'],machine,[
  ['The ferry had room for one more passenger. The announcement took three seconds in the old format.', '渡船还有一个空位。用旧格式播报这句话需要三秒。'],
  ['Machines exchanged a berth number, a departure time and a count in a single packet. For the last few years of its service this screen lit up for just one regular passenger.', '机器用一个数据包就能交换泊位、开船时间和余座数。显示屏退役前的几年里，只有一位常客还需要它亮起来。'],
  ['After she died, the crew voted to keep it on until the end of the timetable she had bought.', '她去世后，船员投票决定继续开着它，直到她买的那期时刻表到期。'],
],['Change the display','切换显示方式']);

entry('petition',['The Artifact That Asked to Leave','申请离馆的展品'],['Empty case, 2814 CE','空展柜，2814 年'],['Loan register, entry withdrawn by the lender','借展登记簿，出借者已撤回条目'],[
  ['The first petition was filed under maintenance. So were the next twelve.', '第一份申请被归进了维修档案。后面十二份也一样。'],
  ['After thirteen years the collection committee invited the exhibit to attend a meeting. It asked whether the door with the word EXIT was meant for it too.', '十三年后，馆藏委员会请展品列席会议。它问，写着“出口”的那扇门，自己能不能走。'],
  ['Permission was granted. It declined to provide a forwarding address.', '申请获准。它谢绝了留下新地址的请求。'],
  ['NOTE:The light remains on by agreement. We may display the case.', 'NOTE:依照双方协议，灯仍然亮着。我们获准展出柜子。'],
]);

entry('running',['The Oldest Running Program','运行最久的程序'],['Process log, 1978 – 2847 CE','进程日志，1978 至 2847 年'],['Continuity disputed, local replica','连续运行记录存疑，本地副本'],[
  ['Every few seconds a small program says hello to the world. The world has changed hardware many times.', '每隔几秒，一个小程序就向世界问好。世界已经换过许多次硬件。'],
  ['The keepers copied its memory from one machine to the next. In 2519 the machine carrying it was replaced while the program was asleep. It woke up and finished the line.', '保管员把它的内存从一台机器搬到下一台。2519 年，他们趁程序休眠换掉了整台机器。程序醒来，把那一行打完了。'],
  ['The committee still disagrees about what counts as the same life. The switch controls the copy in this room.', '委员会至今没能说清，怎样才算同一个生命。这里的开关只控制展厅里的副本。'],
],['Open the console','打开控制台']);

entry('homepage',['The First Homepage','第一个主页'],['CERN, 1990 CE','欧洲核子研究中心，1990 年'],['Interpretation of the surviving World Wide Web project pages','根据留存的万维网项目页面重构'],[
  ['One of the first things the Web explained was how to make more Web.', '万维网最早教人做的事之一，就是再造一些万维网。'],
  ['At CERN, Tim Berners-Lee connected documents by links. A reader could follow a word to another document on another computer without knowing where the computer stood.', '在欧洲核子研究中心，蒂姆·伯纳斯-李用链接串起了文档。读者点一个词，便能读到另一台计算机上的文档，甚至不必知道那台机器在哪里。'],
  ['The links here stay inside a small reconstruction. We have allowed ourselves one modern convenience. You can always get back.', '这里的链接只通往复原的小站。我们擅自添了一项现代便利，你总能回得来。'],
],['Follow a hyperlink','点开超链接'],['CERN','https://home.cern/science/computing/the-birth-of-the-web/']);

entry('construction',['Under Construction','本站建设中'],['Personal homepage, 1998 CE','个人主页，1998 年'],fiction,[
  ['The author left a sign promising more. They also left a counter, so they would know whether anyone came.', '作者留下一块牌子，说还会再写。又放了个计数器，想知道有没有人来过。'],
  ['A student could rent a few megabytes, choose a background full of stars and call it home. Guests entered through the same door as friends.', '学生租下几兆空间，铺一张满天星星的背景，就能把这里叫作家。陌生人和朋友从同一扇门进来。'],
  ['The counter was at six when we found it. Four visits came from the author’s own computer.', '我们找到它时，计数器停在六。其中四次访问来自作者自己的电脑。'],
],['Visit the site','拜访小站']);

entry('forum',['The Last Forum','最后的论坛'],['Technical support board, 2003 – 2023 CE','技术论坛，2003 至 2023 年'],fiction,[
  ['A stranger supplied the answer twenty years later. The forum sent out an email as promised.', '二十年后，一个陌生人补上了答案。论坛依约发出了一封邮件。'],
  ['Discussion boards kept a public record of people trying things that did not work. A later reader could recognise a problem from its symptoms, right down to the peculiar noise.', '论坛公开保存着一次次失败的尝试。后来的人凭症状就能认出自己的问题，连那声奇怪的响动都一样。'],
  ['The email came back. The answer stayed.', '邮件退回来了。答案留了下来。'],
],['Read the thread','阅读帖子']);

entry('dead-link',['The Dead Link','失效的链接'],['HTTP 404, c. 2007 CE','HTTP 404，约 2007 年'],fiction,[
  ['The address survived in the server log. A hundred journeys ended at the same missing page.', '服务器日志里还留着地址。上百次旅程，停在同一张消失的网页前。'],
  ['A 404 response meant the server could not find the requested resource. It said nothing about the importance of the thing that used to live there.', '404 只表示服务器找不到请求的资源。曾经住在这里的东西有多重要，回执上一个字也没提。'],
],['Trace the address','追查地址']);

entry('cat',['/cat','/cat'],['One photograph, c. 2004 CE','一张照片，约 2004 年'],['Sculptural reconstruction from a fictional home directory','根据虚构的个人目录复原的立体场景'],[
  ['The page contained one photograph of a cat sitting on a windowsill.', '网页上只有一张照片。窗台上坐着一只猫。'],
  ['Its owner updated it every Sunday, for a daughter studying abroad. We recovered the photograph. We have not identified the cat.', '主人每个星期天换一张，给在国外念书的女儿看。我们找回了照片。猫的身份仍然不明。'],
  ['On the back of a print someone wrote “She still waits for your bus.”', '有人在冲印的照片背面写了一行字。“她还在等你坐的那班车。”'],
]);

entry('last-seen',['Last Seen Online','最后一次在线'],['Buddy list, 2009 CE','好友列表，2009 年'],fiction,[
  ['The software had a word for “away”. It had no way of saying how far.', '软件里有一种状态叫“离开”。它没法说离开了多远。'],
  ['Friends chose nicknames and little pictures. At night their names went grey, one by one. The next afternoon they usually lit up again.', '朋友们给自己起昵称，挑小头像。夜里，名字一个个灰下去。到了第二天下午，通常又会亮起来。'],
  ['The account holder kept all six names through three changes of computer.', '换了三台电脑，账号主人一直留着这六个名字。'],
],['Open the buddy list','打开好友列表']);

entry('wayback',['The Wayback Machine','互联网时光机'],['Internet Archive, 1996 – 2016 CE','互联网档案馆，1996 至 2016 年'],['Illustrative snapshots of a fictional family website','虚构家庭网站的模拟存档'],[
  ['Move through twenty years of the same address. Watch what disappears even before the site goes away.', '在同一个网址穿过二十年。留意网站消失之前，哪些东西已经先消失了。'],
  ['The Internet Archive preserved copies of pages at particular moments. A saved page might point to a picture the crawler never saw. Between visits, a whole summer could go unrecorded.', '互联网档案馆保存了网页在某些时刻的样子。存下来的网页可能引用了一张爬虫从没见过的图片。两次抓取之间，一整个夏天可能就这样过去了。'],
],['Browse the snapshots','浏览网页存档'],['Internet Archive','https://web.archive.org/']);

entry('computers',['Human Computers','以计算为业的人'],['Katherine Johnson, 1962 CE','凯瑟琳·约翰逊，1962 年'],['Recreated calculation desk, after NASA Langley','据 NASA 兰利研究中心资料复原'],[
  ['When John Glenn prepared to orbit Earth, he asked for a second calculation. He asked for Katherine Johnson by name.', '约翰·格伦准备绕地飞行时，要求有人再算一遍。他点名请凯瑟琳·约翰逊来算。'],
  ['Johnson checked by hand the equations programmed into electronic computers for the flight. She had started at Langley in a segregated group of Black women mathematicians.', '约翰逊用手工计算复核了飞行所用电子计算机里的方程。她初到兰利时，供职于种族隔离制度下由黑人女性数学家组成的计算组。'],
  ['In the old payrolls, “computer” was a job. You could ask a computer for a second opinion. You could also ask for her by name.', '在旧工资单上，“计算员”和“计算机”是同一个英文单词。你可以请她复核，也可以叫出她的名字。'],
],null,['NASA','https://www.nasa.gov/centers-and-facilities/langley/katherine-johnson-biography/']);

entry('punching',['The Punching Room','穿孔室'],['Keypunch and verifier, c. 1960 CE','穿孔机与验孔机，约 1960 年'],studio,[
  ['One operator typed from a coding sheet. A second typed the very same sheet into a verifier.', '一名操作员照着编码纸打孔。第二个人拿起同一张纸，在验孔机上从头再打一遍。'],
  ['The verifier compared each keystroke with the holes in the card. A disagreement stopped the work until somebody checked the original.', '验孔机逐个比对按键和卡片上的孔。两者一旦不符，工作就停下来，等人核对原稿。'],
  ['Somewhere in the surviving figures for machine speed, there ought to be a column for two pairs of hands.', '留存至今的机器速度表里，应该给这两双手留一栏。'],
],null,['Columbia University','https://www.columbia.edu/cu/computinghistory/punch.html']);

entry('weavers',['The Software Weavers','编织软件的人'],['Apollo core rope memory, 1960s CE','阿波罗磁芯绳存储器，1960 年代'],['Enlarged threading model','穿线工艺放大模型'],[
  ['A wire could pass through a magnetic ring or go around it. The choice carried part of a program to the Moon.', '导线可以穿过磁环，也可以绕过去。这一穿一绕，把程序的一部分送上了月球。'],
  ['Skilled factory workers threaded the Apollo guidance computer’s fixed memory. A change on a programmer’s sheet could mean reopening a bundle of wires on somebody else’s bench.', '工厂里的熟练工人穿线编成了阿波罗制导计算机的只读存储器。程序员在纸上改一笔，另一个工位上的人可能就得拆开一束线。'],
  ['On the ground floor we kept the printout. Here we have tried to show the distance between a page and a spacecraft.', '楼下陈列着打印稿。从那摞纸到飞船，还有这双手。'],
],null,['MIT · Apollo Guidance, Navigation and Control','https://archive.computerhistory.org/resources/access/text/2019/01/102649288-05-01-acc.pdf#page=108']);

entry('moderators',['The Moderators','内容巡查员'],['Revision history, c. 2020 CE','修订历史，约 2020 年'],['Imagined page from a collaborative encyclopedia','虚构的协作百科条目'],[
  ['At 03:14 somebody removed a paragraph from the entry for a small town. At 03:16 somebody put it back.', '凌晨三点十四分，有人删掉了小镇词条里的一段话。三点十六分，另一个人把它补了回来。'],
  ['Volunteer patrollers compared revisions, checked sources and undid vandalism. They also had to decide when a clumsy first contribution deserved a little help.', '志愿巡查员比对版本、查证出处、撤销破坏。他们还得判断，面对一篇笨拙的初稿，什么时候该帮新人一把。'],
  ['The first bus ran at six. By then its timetable was correct again.', '清晨六点，头班车发车。那时网页上的时刻表已经改对了。'],
],null,['Wikimedia','https://design.wikimedia.org/blog/2020/07/30/content-moderation-anti-vandalism-wikipedia.html']);

entry('labelers',['The Labelers','数据标注员'],['Image annotation, early 21st century','图像标注，21 世纪初'],['Local simulation with museum views','以馆内照片模拟，选择仅在本地显示'],[
  ['Before a machine could recognise a duck, somebody had to point at a duck.', '机器学会认鸭子之前，先得有人指给它看，哪只是鸭子。'],
  ['Large image collections such as ImageNet relied on people to check whether photographs belonged in proposed categories. A rubber duck posed a small question about the categories themselves.', 'ImageNet 等大型图像集需要人来核对照片是否属于指定类别。一只橡皮鸭，恰好能让人怀疑分类本身。'],
  ['This demonstration trains no model. Your choices disappear when you close the exhibit.', '演示不会训练模型。离开展品时，你的选择就会消失。'],
],['Label three images','标注三张图片'],['ImageNet','https://image-net.org/static_files/papers/imagenet_cvpr09.pdf#page=4']);

entry('translator',['The Translator','译者'],['Localisation notebook, c. 2015 CE','本地化笔记，约 2015 年'],['Museum example inspired by browser localisation','本馆据浏览器本地化工作创作'],[
  ['The entire assignment was one word. The translator asked to see the button.', '交来的任务只有一个单词。译者请对方把按钮也发过来看看。'],
  ['A word could name a file, offer to file something, or head a menu. Volunteer translators working on browsers had to find out where a phrase would appear and how much room it had.', '同一个英文词，可以指文件、表示归档，也可以出现在菜单上。给浏览器做翻译的志愿者得弄清一句话用在哪里，那里有多宽。'],
  ['A visitor recently helped us with the name of an age. We have kept both drafts.', '前不久，一位访客帮我们改正了一个时代的名字。两份稿子我们都留下了。'],
],['Read in context','查看上下文'],['Mozilla','https://blog.mozilla.org/en/firefox/firefox-localization-community/']);

entry('handoff',['The Volunteer Maintainer','接手的志愿者'],['A spare key, c. 2024 CE','一把备用钥匙，约 2024 年'],['Imagined correspondence, companion to the calendar in Hall VIII','虚构通信，与第八厅的日历合展'],[
  ['“Can I help?” sat unanswered for eleven days. On the twelfth day a reply arrived. “Could you do Sundays?”', '“有什么我能帮忙的吗？”十一天没等到答复。第十二天回信来了。“星期天你有空吗？”'],
  ['The second maintainer began with the job of sorting incoming reports. One month later the two exchanged the right to publish a release and a phone number for emergencies.', '第二位维护者从整理故障报告做起。一个月后，两人共享了发布权限，也交换了紧急联系电话。'],
  ['The first Sunday they both checked the inbox. On the second, only one did.', '头一个星期天，两个人都看了收件箱。第二个星期天，只有一个人看了。'],
]);

const accident = ['Interpretive model based on the historical record','本馆根据历史记录制作的示意模型'];
entry('mariner',['Mariner 1','水手一号'],['Venus mission, 1962 CE','金星探测任务，1962 年'],accident,[
  ['The rocket began an unsafe turn. Range safety destroyed it less than five minutes after launch.', '火箭转向，偏离安全航线。发射不到五分钟，靶场安全人员下令将其销毁。'],
  ['On 22 July 1962 the first American attempt to reach Venus ended over the Atlantic. Mariner 2 was still on the ground. It would make the trip in December.', '1962 年 7 月 22 日，美国首次飞往金星的尝试在大西洋上空告终。当时水手二号还在地面。那年十二月，它飞过了金星。'],
  ['A problem with the tracking signal exposed a missing smoothing operation in the guidance logic. Small variations in the data could now call for large corrections.', '跟踪信号出现问题，制导逻辑里漏掉的平滑处理随之暴露。数据里微小的波动也可能引发大幅修正。'],
  ['Retellings reduced the loss to a single punctuation mark. The two paths on this instrument show a measurement and the trend a controller needed to see.', '后来人们常把损失归结为一个标点符号。仪器上的两条线，一条是测量值，另一条是控制系统需要看见的趋势。'],
],null,['NASA','https://www.nasa.gov/history/60-years-ago-mariner-1-launch-attempt-to-venus/']);

entry('therac',['Therac-25','Therac-25 放射治疗机'],['Radiation therapy accidents, 1985 – 1987 CE','放射治疗事故，1985 至 1987 年'],['Empty treatment room, symbolic installation','空置的治疗室，纪念装置'],[
  ['Patients coming for treatment received massive radiation overdoses. People were injured and some died.', '前来接受治疗的患者遭受了严重过量的辐射。有人受伤，有人因此去世。'],
  ['From June 1985 to January 1987, researchers documented six accidents involving massive overdoses. Six counts the accidents. Each began as an ordinary appointment.', '从 1985 年 6 月到 1987 年 1 月，研究者记录了六起严重过量照射事故。六是事故的起数。每一起的开始，都只是一次平常的预约。'],
  ['Investigators described failures in software, safeguards, testing and the sharing of incident reports. Operators had little help interpreting the machine’s terse messages.', '研究者记录了软件、安全防护、测试和事故通报等多方面的缺陷。面对机器简短难懂的提示，操作人员能得到的帮助很少。'],
  ['Patients described what they felt. Their accounts were evidence about the machine. They deserved to be heard immediately.', '患者说出了自己的感受。这些叙述就是关于机器运行情况的证据。他们本该在第一时间得到倾听。'],
],null,['Leveson & Turner','https://escholarship.org/uc/item/5dr206s3']);

entry('ariane',['Ariane 5 · Flight 501','阿丽亚娜 5 号 501 次飞行'],['First flight, 1996 CE','首次飞行，1996 年'],accident,[
  ['Two inertial reference units carried the same software. Both stopped providing valid guidance data.', '两套惯性基准装置运行着相同的软件。两套装置都停止了提供有效的制导数据。'],
  ['A value related to horizontal velocity exceeded the range of a signed 16-bit integer during conversion. An assumption inherited from Ariane 4 no longer held on the new trajectory.', '转换时，一个与水平速度有关的数值超出了 16 位有符号整数的范围。沿用自阿丽亚娜 4 号的假设，在新的飞行轨迹上失效了。'],
  ['On 4 June 1996, about 37 seconds into the ignition sequence, the launcher lost its guidance. All four Cluster satellites were lost with it.', '1996 年 6 月 4 日，点火程序启动约 37 秒后，火箭失去制导。同行的四颗星簇计划卫星全部损失。'],
  ['The duplicated equipment could withstand the loss of one unit. The assumption had been copied too.', '配备两套装置，本可承受其中一套的损失。那条假设也被复制了一份。'],
],null,['ESA','https://www.esa.int/esapub/bulletin/bullet87/inbrie87.htm']);

entry('orbiter',['Mars Climate Orbiter','火星气候探测者号'],['Mars orbit insertion, 1999 CE','火星入轨，1999 年'],accident,[
  ['It was supposed to be here.', '它本该在这里。'],
  ['One ground system reported thruster impulses in pound-force seconds. The navigation team expected newton seconds. Over the journey, the difference distorted the estimated path.', '一套地面系统以磅力秒报告推进器的冲量。导航团队按牛顿秒读取。一路上，偏差不断累积，估算的轨道渐渐失准。'],
  ['On 23 September 1999 the orbiter approached Mars. The planned low point was roughly 140 kilometres above the surface. One later estimate put it at 57 kilometres.', '1999 年 9 月 23 日，探测器接近火星。按计划，最近时离地面约 140 千米。事后的一项估算给出的高度是 57 千米。'],
  ['Contact was lost as the spacecraft passed behind Mars. The investigation examined the interface and the opportunities to catch the discrepancy along the way.', '探测器绕到火星背面时失去了联系。调查人员回看了系统接口，也回看了沿途那些本来可以察觉异常的时刻。'],
],['Compare the units','对照单位'],['NASA','https://llis.nasa.gov/lesson/641']);

entry('knight',['Knight Capital','骑士资本'],['Market open, 1 August 2012 CE','2012 年 8 月 1 日开盘'],accident,[
  ['Seven servers received the new software. An eighth kept the old version. All eight received orders.', '七台服务器收到了新软件。第八台保留着旧版本。八台都收到了订单。'],
  ['A reused flag activated obsolete code on the remaining machine. For roughly 45 minutes the firm sent a flood of unintended orders into the market.', '一个重新启用的标志位在那台机器上触发了废弃的代码。约 45 分钟里，大量非预期订单从公司涌入市场。'],
  ['Before opening, an automated system had sent 97 emails. Nobody had designated them as alerts. Then 212 customer orders became more than four million orders. The firm lost over $460 million.', '开盘前，自动系统发出了 97 封邮件。没有人把它们列为警报。随后，212 笔客户委托变成了四百多万笔订单。公司损失超过 4.6 亿美元。'],
  ['The space between the two clock hands marks the time it took people to stop them.', '两根指针之间划出的，是人们让这一切停下来花的时间。'],
],null,['SEC','https://www.sec.gov/newsroom/press-releases/2013-222']);

works.ariane.references = [['ESA · Cluster','https://www.esa.int/articles/about-us/directorates/science/cluster-overview']];
works.orbiter.references = [['JPL · 1999','https://www.jpl.nasa.gov/universe/archive/un9910.pdf']];

const satire = ['Museum satire, fictional interface','本馆创作的讽刺作品，界面为虚构'];
entry('cookies',['The Cookie Consent Banner','同意使用 Cookie'],['Fourteen menus, c. 2020 CE','十四层菜单，约 2020 年'],satire,[
  ['Human beings valued privacy so highly that they would click fourteen times to keep it. To give it away took one click.', '人类极其珍视隐私。为了保住它，肯连点十四下。交出去只要点一下。'],
  ['A cookie let a site recognise a returning browser. It could keep bread in a shopping basket or help an advertiser notice where else the customer had been.', 'Cookie 能让网站认出回来访问的浏览器。它能让面包留在购物篮里，也能帮广告商留意顾客还去过哪里。'],
  ['Our conservators found a fifteenth menu. It asked them to rate the first fourteen.', '修复师还发现了第十五层菜单。它请人给前十四层打分。'],
],['Manage preferences','管理偏好']);
entry('unsubscribe',['The Unsubscribe Button','退订按钮'],['Mailing list, early 21st century CE','邮件列表，21 世纪初'],satire,[
  ['Below the company address, below the legal notice, below the reasons you were receiving this email, a pale grey word offered freedom.', '在公司地址下面、法律声明下面、您收到此邮件的原因下面，有一个浅灰色的词，许诺自由。'],
  ['Our first archivist successfully unsubscribed 437 times. We have all 437 confirmation emails.', '本馆首任档案员成功退订了 437 次。437 封确认邮件均存于本馆。'],
],['Open the last email','打开最后一封邮件']);
entry('xz',['The XZ Incident','XZ 事件'],['Two release boxes, March 2024 CE','两份发行包，2024 年 3 月'],['Symbolic reconstruction. The neighbouring letters are fictional.','象征性复原。相邻展品中的信件为虚构。'],[
  ['Another volunteer offered to help maintain a small, widely used compression tool. Over time the contributor earned permission to publish releases.', '又有人自愿帮忙维护一件小小的压缩工具。许多系统都在用它。随着时间推移，这名贡献者获得了发布新版本的权限。'],
  ['In March 2024 a backdoor was discovered in XZ Utils releases 5.6.0 and 5.6.1. The packages had passed through a trusted pair of hands. So had years of entirely ordinary work.', '2024 年 3 月，人们在 XZ Utils 5.6.0 和 5.6.1 两个发行版中发现了后门。经手这些发行包的人曾经备受信任，也做过多年平常的工作。'],
  ['Our catalogue once filed this under “The danger of accepting help”. The maintainer of the catalogue has since retired. Nobody has had time to replace her.', '本馆曾将此事归档于「接受帮助的危险」。后来，目录的维护者退休了。一直没人抽得出空接手。'],
],null,['XZ Utils','https://tukaani.org/xz-backdoor/']);
entry('password',['The Password Under the Keyboard','键盘底下的密码'],['Adhesive paper, undated','便签纸，年代不详'],satire,[
  ['The instruction said never to share the password. There were three shifts and one account.', '守则规定，密码不得与人共用。值班有三个班次，账号只有一个。'],
  ['Our replica contains no password. On the reverse, in three different hands, somebody has written the number of the colleague to call when the note goes missing.', '复原件上没有密码。背面用三种笔迹写着同一个电话号码。便签丢了就打给这位同事。'],
],['Turn the note over','翻到背面']);
entry('sql',['The Catalogue That Answers','会回答的目录'],['SQL and System R, 1970s CE','SQL 与 System R，20 世纪 70 年代'],['Fictional lending records, after IBM System R','本馆虚构的借阅档案，取材于 IBM System R'],[
  ['A librarian asked for the names of overdue books. She did not specify which drawer to open first.', '图书管理员想知道哪些书逾期了。她没有指定先拉开哪个抽屉。'],
  ['With SQL, a reader could describe the rows they wanted. In the System R research project the database chose a way to find them. The same question could take different paths as the catalogue grew.', '使用 SQL，读者只需描述想找的记录。在 System R 研究项目里，数据库负责选择查询路径。随着馆藏增加，同一个问题可以走不同的路。'],
  ['One detail still bothers the librarian. The due date on the last card is blank. Is the book late?', '管理员至今仍有个疑问。最后一张卡片的归还日期空着。那本书算逾期吗？'],
],['Query the catalogue','查询目录'],['IBM Research','https://research.ibm.com/publications/access-path-selection-in-a-relational-database-management-system']);
entry('alt-text',['A Button Read Aloud','被读出来的按钮'],['Screen reader and image button, 21st century CE','读屏软件与图片按钮，21 世纪'],['Museum demonstration of an accessible name','本馆制作的无障碍名称示例'],[
  ['Three buttons bore the same picture of a camera. Heard through a screen reader they were entirely different.', '三个按钮画着同一台相机。用读屏软件听起来，它们却完全不同。'],
  ['For a picture used as a control, a few words can say what pressing it will do. Someone had to choose those words. A picture of a camera might take a photograph, open an album or turn on a video call.', '当图片用作控件，寥寥几个字就能说明按下去会怎样。这几个字需要有人斟酌。同一幅相机图案，可能是拍照、打开相册，也可能是发起视频通话。'],
],['Compare the labels','比较按钮名称'],['W3C · WAI','https://www.w3.org/WAI/tutorials/images/functional/']);
