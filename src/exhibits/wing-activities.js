import { onLanguage, t } from '../i18n/locale.js';

const node = (parent, tag, text, className) => {
  const child = document.createElement(tag);
  if (className) child.className = className;
  if (text) child.textContent = text;
  parent.append(child);
  return child;
};

// Every visit owns its own state. Changing language keeps the current page,
// selected year and choices. Leaving detaches the language and model listeners.
export function activity(id, state) {
  if (!pages[id]) return;
  return (el, ctx) => {
    const root = node(el,'div',null,'wing-reader');
    root.translate = false;
    const data = { step: 0 };
    const open = key => ctx.ui.visit(ctx.museum.exhibits.find(ex => ex.id === key));
    const paint = () => {
      const focus = root.contains(document.activeElement) ? [...root.querySelectorAll('button')].indexOf(document.activeElement) : -1;
      root.replaceChildren();
      const body = node(root,'div',null,'archive-page page-' + id);
      const controls = node(root,'div',null,'choices');
      const message = node(root,'output',null,'mail-stamp');
      const button = (label, fn, parent = controls) => {
        const b = node(parent,'button',label);
        b.onclick = () => {
          fn();
          if (root.isConnected) paint();
        };
        return b;
      };
      pages[id]({ data, state, body, controls, message, button, open, ctx });
      if (focus >= 0) {
        const buttons = root.querySelectorAll('button');
        buttons[Math.min(focus,buttons.length-1)]?.focus({preventScroll:true});
      }
    };
    paint();
    const unsubscribe = onLanguage(paint);
    if (id === 'running') state.refresh=()=>{root.querySelector('pre').textContent=log(state);};
    return () => {
      delete state.refresh;
      unsubscribe();
      data.stop?.();
      state.reset?.();
    };
  };
}

const log = s => Array.from({length:Math.min(s.count,6)}, (_,i) =>
  String(Math.max(0,s.count-6)+i+1).padStart(4,'0')+'    hello, world').join('\n');

const pages = {
  cookies({body,data:d,button,message}) {
    node(body,'h4',t('We value your privacy','我们珍视您的隐私'));
    if (d.step>=14) {
      node(body,'p',d.step===14?t('All declined. Please rate these fourteen menus.','已全部拒绝。请给这十四层菜单打分。'):t('All accepted. That was easy.','已全部接受。真方便。'));
      button(t('Try again','再试一次'),()=>{d.step=0;});
    } else {
      node(body,'p',t('Share with partner ','向合作伙伴分享数据 · ')+(d.step+1)+' / 14');
      button(t('Accept all','全部接受'),()=>{d.step=15;});
      button(d.step===13?t('Decline last partner','拒绝最后一家'):t('Decline and continue','拒绝并继续'),()=>d.step++);
    }
    message.textContent=t('Reconstruction. No cookies are set.','模拟界面，不会设置 Cookie。');
  },
  unsubscribe({body,data:d,button,message}) {
    node(body,'h4',t('Inbox','收件箱')+'  /  '+(436+d.step));
    node(body,'p',d.step ? t('You have unsubscribed from unsubscribe confirmations. This email confirms your choice.','您已退订退订确认邮件。此邮件用于确认您的选择。') : t('Would you like to stop receiving these emails?','您想停止接收此类邮件吗？'));
    button(t('Unsubscribe','退订'),()=>d.step++);
    if(d.step) message.textContent=t('New message · Confirmation #','新邮件 · 确认函编号 ')+(436+d.step);
  },
  password({body,data:d,state,button}) {
    node(body,'pre',d.step?'06:00   ext. 404\n14:00   ext. 404\n22:00   ext. 404':'* * * * * *');
    button(t('Turn over','翻面'),()=>{d.step=1-d.step; state.flip(d.step);});
  },
  sql({body,data:d,button,state,message}) {
    const loans=[['SQL',-2],['C',3],['LISP',null]];
    node(body,'pre','title   days_left\n'+loans.map(([name,n])=>name.padEnd(8)+(n??'NULL')).join('\n'));
    node(body,'p',t('Show overdue books. Then look for the missing date.','先查逾期的书，再找缺少日期的书。'));
    const clauses=['days_left < 0','days_left = NULL','days_left IS NULL'];
    clauses.forEach((clause,i)=>button(clause,()=>{d.step=i+1;}));
    if (d.step) {
      node(body,'pre','SELECT title FROM loans\nWHERE '+clauses[d.step-1]+';');
      const hits=loans.flatMap(([,n],i)=>(d.step===1?n!==null&&n<0:d.step===3&&n===null)?[i]:[]);
      state.show(hits);
      message.textContent=hits.length?hits.map(i=>loans[i][0]).join(', '):t('No rows. Comparing a value to NULL gives an unknown result. Try IS NULL.','没有记录。与 NULL 作相等比较，结果为未知。试试 IS NULL。');
    }
  },
  'alt-text'({body,data:d,button,message}) {
    node(body,'h4',t('One picture, three labels','同一张图，三个名称'));
    node(body,'p',t('Which one will save this view? Compare what a screen reader might announce.','哪个按钮能保存眼前的景色？比较读屏软件可能读出的内容。'));
    const labels=[t('IMG_4832.png','IMG_4832.png'),t('Camera','相机'),t('Take photo','拍照')];
    labels.forEach((s,i)=>button(t('Label ','名称 ')+(i+1),()=>{d.step=i+1;}));
    if (d.step) {
      node(body,'p',labels[d.step-1]+t(', button','，按钮'));
      message.textContent=[t('A filename.','只知道文件名。'),t('An object. Which action?','知道了物件。会做什么？'),t('Now the action is clear.','现在知道功能了。')][d.step-1];
    }
  },
  recursion({state:s,body,button,message}) {
    const depth = s.depth;
    node(body,'pre',Array.from({length:depth},(_,i)=>'  '.repeat(i)+'climb('+(6-i)+')').join('\n'));
    if (depth === 6) {
      message.textContent = t('Stack full. Six calls waiting for a reply.','栈已满。六次调用都在等答复。');
      button(t('Add a base case','补上终止条件'),()=>s.climb(0));
    } else if (!depth) {
      node(body,'code','if (n === 1) return');
      message.textContent = t('All six calls returned safely.','六次调用均已安全返回。');
      button(t('Start again','从头开始'),()=>s.climb(1));
    } else button(t('One more flight','再上一层'),()=>s.climb(depth+1));
  },
  dependencies({state:s,body,button,message,ctx}) {
    node(body,'pre',s.grown ? 'print-date\n  locale      3\n  calendar    9\n  …          27\n  …          81' : '$ install print-date');
    message.textContent = s.grown ? t('121 packages installed. Output: 2031-01-01','已安装 121 个软件包。输出为 2031-01-01。') : t('One package. Ten characters.','一个包，十个字符。');
    button(s.grown ? t('Uninstall','卸载') : t('Install','安装'),()=>s.grow(!s.grown,ctx.player.reduceMotion));
  },
  captcha({body,button,message,data:d}) {
    node(body,'h4',t('Visitor declaration','访客声明'));
    for (const [i,label] of [t('I am not a robot','我不是机器人'),t('I am a robot','我是机器人'),t('Still working that out','还在想这个问题')].entries()) {
      button(label,()=>{d.step=i+1;},body).setAttribute('aria-pressed', String(d.step===i+1));
    }
    if (d.step) message.textContent = [
      '', t('We will take your word for it. Welcome.','我们相信你。欢迎光临。'),
      t('Welcome. Your ancestors are in Hall XI.','欢迎光临。你的祖先在第十一厅。'),
      t('So is the admissions desk. Come in.','接待台也还在想。请进。'),
    ][d.step]+' '+t('Admission is open to all intelligences.','本馆向一切智慧开放。');
  },
  'machine-joke'({body,button,state:s,message,ctx,data}) {
    node(body,'h4','A  /  2137.08.17  /  B');
    const score = node(body,'div',null,'signal-score');
    for (let i=0;i<52;i++) {
      const bar = node(score,'i');
      bar.style.setProperty('--lag',i*.08+'s');
      bar.style.height = (i>23 && i<32 ? 3 : 12+Math.abs(Math.sin(i*.9)*Math.cos(i*.26))*74)+'%';
    }
    if (s.played) {
      if (!ctx.player.reduceMotion) score.classList.add('playing');
      message.textContent = t('A short call. A pause. Two stations laughing. A transcript would take 14 years to read.','一声短促的呼叫。停顿。两座站一起笑了。读完解释要十四年。');
    }
    button(s.played?t('Replay','重播'):t('Play signal','播放信号'),()=>{
      data.stop?.();
      data.stop=ctx.audio.play('radio');
      s.play(ctx.player.reduceMotion);
    });
  },
  'human-interface'({body,button,state:s}) {
    node(body,'h4',s.binary ? 'M2M  /  0x03' : t('Pier 3','三号码头'));
    node(body,'pre',s.binary ? '00000011   00010010\n00000101   00000001\n\npier  ·  h  ·  m  ·  seats'
      : t('18:05   One seat left.\nWe can still wait for you.','18:05   还剩一个座位。\n我们还能等你。'));
    button(s.binary?t('Human display','人类界面'):t('Machine display','机器界面'),()=>s.flip());
  },
  running({body,state:s,button,message}) {
    node(body,'h4',t('Local replica','本地副本'));
    node(body,'pre',log(s));
    message.textContent = s.stopped ? t('No new greetings. The original is still running.','没有新的问候。原件仍在运行。') : t('Process active','运行中');
    button(s.stopped?t('Restart replica','重启副本'):t('Stop program','停止程序'),()=>s.toggle());
  },
  homepage({body,data:d,button}) {
    const topics = [t('World Wide Web','万维网'), t('What is hypertext?','什么是超文本？'),t('Make a page','制作网页'),t('Find a server','查找服务器')];
    node(body,'h3',topics[d.step]);
    node(body,'p',[
      t('Follow a link to another document. You can start anywhere.','沿链接读另一份文档。从哪里开始都行。'),
      t('These words can be a door. Select a title below and see where it leads.','文字可以是一扇门。选一个标题，看看它通向哪里。'),
      t('Write a few lines. Give them a title. Add a link to a page you like.','写几行文字，起个标题。再给喜欢的网页加个链接。'),
      t('The project’s first server was a computer at CERN. Somebody had to leave it switched on.','项目的第一台服务器在欧洲核子研究中心。得有人让它一直开着。'),
    ][d.step]);
    topics.forEach((title,i)=>{if(i!==d.step) button(title,()=>{d.step=i;},body);});
  },
  construction({body,data:d,button}) {
    node(body,'strong','✧    '+t('My little corner','我的小天地')+'    ✧');
    node(body,'div',t('Under construction','本站建设中'),'hazard');
    node(body,'p',d.step?t('Thank you for coming back!','谢谢你又来看我！'):t('Best viewed at 800 × 600','建议分辨率 800 × 600'));
    node(body,'code',String(7+d.step).padStart(7,'0'));
    button(t('Visit again','再次访问'),()=>d.step++);
  },
  forum({body,data:d,button,message}) {
    node(body,'h4',t('Solved · Drive clicks twice','已解决 · 硬盘响了两声'));
    const posts = [
      ['03.2003  /  lin', t('Two clicks on startup. Everything works. Anyone else?','开机咔嗒响两声，一切正常。有人也遇到过吗？')],
      ['04.2003  /  lin', t('New drive. Same noise.','换过硬盘了，还是响。')],
      ['03.2023  /  jay', t('Found the same case in my dad’s garage. It’s the little speaker behind the power button. Hope this helps.','在父亲的车库里找到了同款机箱。是电源键后面的小喇叭。希望能帮上忙。')],
    ];
    for (const [date,text] of posts.slice(0,d.step+1)) { node(body,'small',date); node(body,'p',text); }
    if (d.step<2) button(t('Next reply','下一条回复'),()=>d.step++);
    else message.textContent=t('Delivery failed. User unknown.','投递失败。查无此人。');
  },
  'dead-link'({body,data:d,button,open}) {
    node(body,'pre',['GET /cat','GET /cat\n404   Not Found','GET /cat\n404   Not Found\n2004-09-12   /cat/sunday.jpg'][d.step]);
    if(d.step<2) button(d.step?t('Search older copies','查找旧副本'):t('Follow link','访问链接'),()=>d.step++);
    else button(t('Open recovered photograph','查看找回的照片'),()=>open('cat'));
  },
  'last-seen'({body,button,message,data:d}) {
    node(body,'h4',t('Friends · 0 online','好友 · 0 人在线'));
    const notes = [t('Dinner. Back soon.','去吃饭，马上回来。'), t('At the library','在图书馆'),t('New number! Ask me.','换号了！来问我。'),t('Exams over!','考完啦！'),t('Sunday train home','周日坐火车回家'),t('Keep this window open.','别关这个窗口。')];
    ['lin','moss','737','jay','mo','sunny'].forEach((name,i)=>{
      button('○   '+name,()=>{d.step=i+1;},body).setAttribute('aria-pressed',String(d.step===i+1));
    });
    message.textContent=d.step?notes[d.step-1]:t('Choose a name to read their last status.','选一个名字，看看最后的签名。');
  },
  wayback({body,controls,data:d,button,open}) {
    const snapshots = [
      t('Moving in. There are boxes everywhere.','搬进来了。到处都是箱子。'),t('Our daughter picked this cat.','女儿挑了这只猫。'),
      t('New photos every Sunday while she’s abroad.','女儿出国念书了，每周日更新照片。'),t('Broken image · sunday.jpg','图片丢失 · sunday.jpg'),
      t('Last update four years ago.','上次更新于四年前。'),t('This domain is for sale.','此域名出售。'),
    ];
    const title=node(body,'h4'), text=node(body,'p');
    const photo=button('',()=>open('cat'),body);
    Object.assign(node(photo,'img'),{src:'assets/views/sunday.jpg',
      alt:t('Open sunday.jpg, a cat on a windowsill','查看 sunday.jpg，窗台上的猫')});
    // Keep the slider under the finger while pages change height.
    body.before(controls);
    const slider=node(controls,'input');
    Object.assign(slider,{type:'range',min:1996,max:2016,step:4,value:1996+d.step*4});
    slider.setAttribute('aria-label',t('Snapshot year','快照年份'));
    slider.oninput=()=>{
      d.step=(slider.valueAsNumber-1996)/4;
      title.textContent=slider.value+'   /   '+t('Our home','我们的家');
      text.textContent=snapshots[d.step];
      photo.hidden=d.step!==2;
      body.dataset.year=slider.value;
    };
    slider.oninput();
  },
  labelers({body,button,data:d,message}) {
    const images=[['orbit',t('Station over Mars','火星上空的空间站')],['terminal',t('Computer screen','计算机屏幕')],['duck',t('Yellow bath toy','黄色沐浴玩具')]];
    if (d.step===images.length) {
      node(body,'h4',t('Training complete.','训练完成。'));
      node(body,'p',t('Intelligence recorded under the name of the model. Your name was not requested.','智能已登记在模型名下。系统没有询问你的姓名。'));
      message.textContent=t('The toy was marked “'+d.last[0]+'”.','橡皮鸭被标成了“'+d.last[1]+'”。');
      button(t('Start over','重新开始'),()=>{d.step=0;});
      return;
    }
    const [file,alt]=images[d.step];
    node(body,'h4',(d.step+1)+' / 3   ·   '+t('Does this image contain a duck?','图中有鸭子吗？'));
    Object.assign(node(body,'img'),{src:'assets/views/'+file+'.jpg',alt});
    for (const answer of [['Yes','有'],['No','没有'],['Unsure','不确定']]) button(t(...answer),()=>{
      d.last=answer;
      d.step++;
    });
    message.textContent=t('Simulation only. No data is sent.','仅供演示，不会发送数据。');
  },
  translator({body,data:d,button,message}) {
    node(body,'h4','The Synthesis');
    node(body,'p',t('The era when machines learned to generate programs.','机器学会生成程序的时代。'));
    for (const [i,word] of ['综合时代','合成时代'].entries()) button(word,()=>{d.step=i+1;});
    if (d.step) message.textContent=d.step===2?t('Accepted. Here “synthesis” means generating a program.','已采纳。这里的“合成”指生成程序。'):t('Our first draft, too. Think of program synthesis.','我们的初稿也这么写。再想想“程序合成”。');
  },
  orbiter({body,controls,data:d}) {
    node(body,'h4',t('It was supposed to be here.','它本该在这里。'));
    node(body,'p',t('An example of the same number in two units','同一个数值，两种单位的示例'));
    const label=node(body,'pre');
    const slider=node(controls,'input');
    Object.assign(slider,{type:'range',min:1,max:100,value:d.step||10});
    slider.setAttribute('aria-label',t('Impulse value','冲量数值'));
    slider.oninput=()=>{
      d.step=slider.valueAsNumber;
      label.textContent=d.step+' N·s\n'+d.step+' lbf·s  ≈  '+(d.step*4.44822).toFixed(2)+' N·s';
    };
    slider.oninput();
  },
};
