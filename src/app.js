'use strict';
const $=id=>document.getElementById(id), root=$('app'),dialog=$('dialog'),art=$('buddy').innerHTML;
const esc=s=>String(s).replace(/[<>&"']/g,x=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[x]));
const D=R.d,tests=R.tests,N=Q.length+tests.length+6,skills=[...new Set(J.flatMap(j=>j.skill))],cities=['北京','上海','深圳','广州','杭州','南京','厦门','长沙','宁波','远程'];
const degrees=['本科','硕士','博士','专科','高中 / 尚未入学','其他'];
const schools=['暂不填写','双非（非 985、211）','211（不含 985）','985','其他 / 海外'];
const fresh=()=>({school:'',focus:[],avoid:[],cities:[],ai:'都想看',exp:'',stage:'',prior:[],serial:0,duels:[],subjects:[],degree:'本科',field:'',major:'',subject:'',days:'',months:'',year:'',skills:[],answers:[]});
let p=fresh(),view='home',qIndex=0,prev='home',tab='jobs',term='',industry='',filter='',mode='all',locked=false,scrollY0=0;
const codes=Object.keys(R),gs=()=>['硕士','博士'].includes(p.degree),majors=()=>gs()?G.filter(m=>!(p.degree==='博士'&&m.masterOnly)):M;
const major=()=>majors().find(m=>m.field===p.field&&m.code===p.major);
const act=(a,s,cl='',v='')=>'<button class="'+cl+'" data-act="'+a+'" data-v="'+esc(v)+'">'+s+'</button>';
const link=(href,label)=>'<a class="plainlink" href="'+esc(href)+'" rel="noopener noreferrer" target="_blank">'+esc(label)+'</a>';
const select=(id,items,value,hint)=>'<select id="'+id+'" aria-label="'+esc(hint)+'">'+[[ '',hint],...items.map(x=>Array.isArray(x)?x:[x,x])].map(([k,s])=>'<option value="'+esc(k)+'"'+(value===k?' selected':'')+'>'+esc(s)+'</option>').join('')+'</select>';
const field=(id,title,items,value,hint)=>'<div><label for="'+id+'">'+title+'</label>'+select(id,items,value,hint)+'</div>';
function fill(name,html){view=name;root.innerHTML=html;window.scrollTo(0,0);root.focus({preventScroll:true});document.querySelector('header .map').textContent=name==='atlas'?'返回':'岗位库'}
function popup(label,html){$('dialogTitle').textContent=label;$('dialogBody').innerHTML=html;if(!dialog.open){if(dialog.showModal)dialog.showModal();else dialog.setAttribute('open','')}dialog.scrollTop=0;document.body.style.overflow='hidden'}
function closePop(){if(dialog.close)dialog.close();dialog.removeAttribute('open');$('dialogBody').innerHTML='';document.body.style.overflow=''}
dialog.addEventListener('close',()=>{document.body.style.overflow=''});
dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)closePop()});
function home(){
fill('home','<div class="hero"><div class="kicker">INTERN MATCH　 /　 大学生实习小测</div><h1>互联网实习，<br>你适合哪个工位？</h1><div class="heroArt" aria-hidden="true">'+art+'</div><div class="herofoot"><span>'+N+' 题　约 6–9 分钟</span><span>'+J.length+' 条岗位样本</span></div></div><p class="intro">你会更喜欢拆一份财报，还是给 AI 挑错？从<b>真实实习岗位</b>出发，看看工作内容、申请条件和你能拿出的作品。</p>'+act(p.answers.length===N?'result':p.answers.length?'resume':'profile',p.answers.length===N?'查看我的结果':p.answers.length?'继续上次答题':'开始找工位','primary')+'<div class="fine">'+act('jobs','查具体岗位')+act('ai','看 AI 机会')+act('firms','查 '+C.length+' 家企业')+act('help','怎么推荐？')+'</div><div class="center tiny">无需登录 · 答案只在当前页面计算</div>'+(p.answers.length?'<div class="center">'+act('reset','重新开始','link')+'</div>':''))
}
function chips(id,arr,val){return '<div class="chips">'+arr.map(x=>'<button class="chip" data-act="'+id+'" data-v="'+esc(x)+'" aria-pressed="'+(Array.isArray(val)?val.includes(x):x===val)+'">'+x+'</button>').join('')+'</div>'}
function majorFields(){
const all=majors(),ms=all.filter(x=>x.field===p.field),m=major();
return field('field',gs()?'研究生学科门类':'本科专业门类'+(p.degree!=='本科'?'（选相近方向）':''),[...new Set(all.map(m=>m.field))],p.field,'请选择或暂不确定')+
(p.field?field('major',gs()?'一级学科或专业学位类别':'专业类',ms.map(x=>[x.code,x.name+(gs()?' · '+x.kind:'')]),p.major,'只选门类也可以'):'')+
(m&&!gs()?field('subject','所学专业（选填）',m.subjects,p.subject,'选择具体专业'):'')+
'<p class="tiny more">'+(gs()?'按研究生教育学科专业目录（2022 年）列示，新增方向可选相近门类。':'按 2026 年本科专业目录列示。如市场营销在管理学的工商管理类下。')+'</p>'
}
const groups=EXPERIENCE_CATALOG, catalog=groups.flatMap(g=>g.items);
for(const j of J.filter(j=>j.rx)) for(const it of catalog)if(new RegExp(j.rx).test(it.name))it.ids.push(j.id);
const chosenDirection=j=>D[j.tags[0]][0];
const directionList=Object.values(D).map(d=>d[0]);
const sourceOptions=['课程作业','社团或学生工作','比赛或大创','科研或论文','社会实践或志愿','个人作品或自学','创业或独立接单','兼职或勤工助学','公司实习','机关或事业单位实习','公益机构实习','正式工作','其他'];
const depthOptions=['旁听或跟学','协助执行','独立完成一部分','独立完成全程','组织团队并交付'];
const outputs=['还没有成果','过程记录或草稿','调研或分析报告','方案、文案或课件','表格、数据或看板','设计、音视频或账号','原型、代码或工作流','活动或项目交付','有可复核的指标变化','有反馈和迭代记录','其他可展示成果'];
const tracks={'全部':'全部','校园':'校园与实践','内容':'内容创作','产品':'产品与数据','市场':'营销与客户','交易':'电商与出海','经管':'经管与职能','AI':'AI 与技术'};
const normalize=s=>s.toLowerCase().replace(/[\s、，。/·与和及]+/g,'');
const selected=id=>p.prior.find(x=>x.id===id);
let branch='全部',searchExp='',opened=new Set(),lastY=0;
function resetSearch(){branch='全部';searchExp='';opened.clear();lastY=0}
function nextAction(){return p.answers.length===N?'result':p.answers.length?'resume':'start'}
function nextText(){return p.answers.length===N?'更新结果':p.answers.length===q0?'重新匹配试岗题':p.answers.length?'继续答题':'进入情境题'}
function experience(restore=false){
if(!restore)resetSearch();
fill('experience','<div class="kicker">STEP 2　/　项目与实习 · 选填</div><h1>你亲手做过哪些事？</h1><p class="sm">作业、社团、兼职、实习都算。选做过的具体任务，可以跨类多选。没有经历也能继续。</p><div class="xpsearch"><input id="xpq" type="search" placeholder="试试 家教、正大杯、财务、智能体" aria-label="搜索所有经历" value="'+esc(searchExp)+'"><div id="branches"></div></div><div class="between"><span class="tiny" id="xpCount"></span>'+act('writeExp','＋ 自填经历','link')+'</div><div id="xpList"></div><div class="center more">'+act('writeExp','没找到？自己补充一项','link')+'</div><div class="xpbar" id="xpbar"></div>');
drawExp();if(restore)window.scrollTo(0,lastY)
}
function xpBar(){
const n=p.prior.length;
$('xpbar').innerHTML=act('profile','上一步','back')+act('toTop','回顶部','back')+(n?act('review','已选 '+n+' 项 · 补充详情 →','primary'):act(nextAction(),p.answers.length?nextText():'跳过经历 →','primary'));
}
function drawExp(){
const words=searchExp.trim().replace(/实习生?$/,'').replace(/学术科研/,'科研').replace(/新媒体运营/,'新媒体').replace(/视频剪辑/,'剪辑').replace(/市场调查/,'市调').replace(/电商平台/,'电商').replace(/人工智能/,'AI').replace(/学生干部/,'学生会').replace(/产品设计/,'产品').replace(/财务分析/,'财务').replace(/行政助理/,'行政').replace(/文案策划/,'文案').replace(/人力资源/,'人力').replace(/商业分析/,'商分').toLowerCase().split(/\s+/).map(normalize).filter(Boolean);
$('branches').innerHTML=Object.entries(tracks).map(([key,title])=>'<button data-act="branch" data-v="'+key+'" aria-pressed="'+(branch===key)+'">'+title+'</button>').join('');
let count=0;
$('xpList').innerHTML=groups.map((g,i)=>{
if(branch!=='全部'&&g.type!==branch)return '';
const items=g.items.filter(it=>words.every(w=>normalize([g.type,g.name,g.alias,it.name,it.alias,...it.ids.map(id=>J.find(j=>j.id===id).track)].join(' ')).includes(w)));
if(!items.length)return '';
count+=items.length;
const n=items.filter(it=>selected(it.id)).length;
return '<details data-group="'+i+'" '+(opened.has(i)||words.length?'open':'')+'><summary><span>'+g.name+'</span><small>'+(n?'已选 '+n+' / ':'')+items.length+'</small></summary><div>'+items.map(it=>'<button data-act="task" data-v="'+it.id+'" aria-pressed="'+!!selected(it.id)+'">'+it.name+'</button>').join('')+'</div></details>'
}).join('')||'<p class="prompt">没搜到这项经历。换个短词试试，或自填你做过的事，再选对应方向。</p>';
$('xpCount').textContent=(words.length?'全库搜索 · ':branch==='全部'?groups.length+' 类 · ':tracks[branch]+' · ')+count+' 项任务';xpBar()
}
function writeExp(){
popup('补充一项经历','<label for="newExp">你具体做了什么？</label><input type="search" id="newExp" maxlength="50" placeholder="例如，给校史馆做双语讲解" value="'+esc(searchExp.slice(0,50))+'"><p class="tiny more">请勿填写姓名、电话或内部信息。内容仅在本页使用，不放进分享卡。</p>'+field('newDirection','最接近的工作方向',Object.entries(D).map(([k,v])=>[k,v[0]]),'','不确定，仅记录')+'<p class="tiny more">自填按你选的方向匹配，不会自动判断文字含义。</p><p class="warn" id="customError"></p>'+act('addExp','加入已选经历','primary more'))
}
function addExp(){
const name=$('newExp').value.trim(),dir=$('newDirection').value;
if(!name||p.prior.some(x=>x.name===name)){$('customError').textContent=name?'该经历已选。':'请先填写一件做过的事。';return}
const known=catalog.find(x=>x.name===name);
p.prior.push(known?{...known}:{id:'own'+(++p.serial),name,dir,ids:[]});closePop();invalidate();searchExp='';$('xpq').value='';drawExp();review()
}
function review(){
if(!p.prior.length)return experience(true);
if(view==='experience')lastY=window.scrollY;
fill('review','<div class="kicker">STEP 2　/　已选 '+p.prior.length+' 项</div><h1>哪部分是你做的？</h1><p class="sm">可以只补最有代表性的一项。按真实分工填写，团队成绩和个人贡献分开讲。每个岗位只计最相关的一项。</p><div id="xpCards">'+p.prior.map((it,i)=>'<details class="xpCard" '+(!i?'open':'')+'><summary>'+esc(it.name)+'<span class="tiny" id="brief'+i+'">'+brief(it)+'</span></summary><div class="two">'+field('source'+i,'经历来源',sourceOptions,it.source,'未填写')+field('depth'+i,'个人分工',depthOptions,it.depth,'未填写')+'</div>'+field('output'+i,'最能说明能力的成果',outputs,it.output,'未填写')+'<p class="tiny more">'+(it.ids.length?'对应任务参考 · '+it.ids.map(id=>J.find(j=>j.id===id).track).join('、'):it.dir?'按「'+D[it.dir][0]+'」方向匹配':'仅记录，未参与排序')+'</p>'+act('removeExp','移除这项','link',it.id)+'</details>').join('')+'</div><div class="xpbar">'+act('editExp','继续添加','back')+act(nextAction(),nextText(),'primary')+'</div>')
}
function brief(it){return [it.source,it.depth,it.output].filter(Boolean).join(' · ')||'补充来源、分工和成果（选填）'}
function evidence(j){
let best=null;
for(const it of p.prior){
const direct=it.ids.includes(j.id);
if(!direct&&it.dir!==j.tags[0])continue;
const level=depthOptions.indexOf(it.depth),out=outputs.indexOf(it.output);
const value=level===0?0:(direct?5:2)+(level>=2?2:level===1?1:0)+(out>=2?2:out===1?1:0);
if(value&&(!best||value>best.value))best={it,value,direct};
}return best
}
function why(j){
const match=evidence(j);if(!match)return '';
return (match.direct?'能用上的经历':'相近方向的自填经历')+'「'+esc(match.it.name)+'」。'
}
function bridge(j){
const m=evidence(j);
if(!m)return '';
const it=m.it,level=depthOptions.indexOf(it.depth),out=outputs.indexOf(it.output);
return '<div class="prompt xpBridge"><b>'+why(j)+'</b><p class="sm">'+esc([it.source,it.depth,it.output].filter(Boolean).join(' · '))+'</p><p>'+(level===4?'先说明自己做的关键决定，再交代团队分工。':level>=2?'挑一处自己改过的细节，解释为什么这样改。':'把你负责的步骤讲清楚，区分自己和他人完成的部分。')+(out===8?'说明数据口径、对比周期和影响因素。':out>=2?'展示脱敏成果，说明谁用过、收到什么反馈。':'把过程整理成一页前后对比，练习数据请标明模拟。')+'</p><p class="tiny more">面试可追问 · '+D[j.tags[0]][2]+'</p></div>'
}
const gateInfo={
v4_4:['大模型产品或运营实习',['搭建能调用工具的智能体','模型评测、标注与语料'],true],
v4_0:['剪辑及作品集',['独立完成拍摄与剪辑','制作微电影、短剧或纪录片']],
v4_5:['用户、内容或产品运营经历',['运营个人账号','运营社群']],
u2:['数据分析实习',['数据、商业分析与增长策略'],true],
n2:['数据或平台产品实习',['设计后台、权限或平台功能','设计指标看板或数据产品','设计模型平台配置与评测功能'],true],
b22:['增长或流量运营实习',['广告投放、流量与获客','拆解渠道转化漏斗','分析用户留存与流失'],true],
aa1:['电商运营',['电商、直播带货与平台商家','做三创赛店铺实战','做跨境选品、刊登与库存管理']],
n0:['智能体搭建',['搭建能调用工具的智能体','搭建客服机器人并配置转人工','制作 AI 培训或答疑助手']],
j0:['独立制作视频并附作品',['独立完成拍摄与剪辑','制作微电影、短剧或纪录片','用 AI 做分镜、角色和视频']]
};
function checkGate(j,no,ask){
const rule=gateInfo[j.id];if(!rule)return;
const [label,names,intern]=rule;
const candidates=p.prior.filter(it=>it.depth!==depthOptions[0]&&(names.includes(it.name)||names.includes(it.group)));
if(intern&&p.exp==='0'&&p.prior.some(it=>it.source==='公司实习'))ask.push('实习段数与来源不一致，请检查');const found=candidates.some(it=>!intern||/实习/.test(it.source||''));
if(intern&&p.exp==='0'&&!found&&!p.prior.some(it=>/实习/.test(it.source||'')))no.push('样本要求'+label+'，未填对应实习');
else ask.push(found?'请对照原文核实'+label:'需确认是否具备'+label);
}
function pathList(rows){
if(!p.prior.length)return '<div class="prompt"><b>暂时没有项目也可以开始</b><p>试做下方的小任务。记下用过的材料、做决定的依据和一次修改，把它作为个人练习展示。</p></div>';
return '<h2>从你的经历反查岗位</h2><p class="sm">点公司看原岗位要求。这里只看相近任务，与你的综合排序分开列。条件有冲突的仅供了解。</p><div class="pathList">'+p.prior.map((it,i)=>{
const hits=rows.filter(x=>x.response!==3&&(it.ids.includes(x.j.id)||it.dir===x.j.tags[0]));
return '<details '+(i===0?'open':'')+'><summary>'+esc(it.name)+'</summary><p class="tiny">'+(it.depth===depthOptions[0]?'仅跟学，未计入推荐分。':'')+(!it.ids.length&&!it.dir?'自填时未选方向，仅记录。':hits.length?it.dir?'根据自选方向，列出最多三条。':'按你做过的具体任务匹配。':'当前筛选和试岗选择下没有对应样本。')+'</p>'+hits.slice(0,3).map(x=>act('jd','<span>'+esc(x.j.company)+' · '+esc(x.j.track)+(x.no.length?'<small class="warn">条件有冲突 · '+esc(x.no[0])+'</small>':'')+'</span><b>›</b>','pathButton',x.j.id)).join('')+'</details>'
}).join('')+'</div>'
}

function profile(){
fill('profile','<div class="kicker">STEP 1　/　了解你的背景</div><h1>你现在读什么？</h1><p class="sm">选相近的方向就行。学校类型只用于渠道提示，选填，不计分。</p><div class="label">当前学段</div>'+chips('degree',degrees,p.degree)+field('school','学校类型（选填）',schools.slice(1),p.school,'暂不填写')+'<section id="majorFields">'+majorFields()+'</section><div class="two">'+field('year','预计毕业年份',['2026','2027','2028','2029','2030','2031','2032 及以后'],p.year,'暂不确定')+field('days','每周能到岗',[1,2,3,4,5].map(n=>[String(n),n+' 天'+(n===5?'及以上':'')]),p.days,'暂不确定')+'</div>'+field('months','能连续实习多久？',[1,2,3,4,5,6].map(n=>[String(n),n+' 个月'+(n===6?'及以上':'')]),p.months,'暂不确定')+field('stage','在读年级',['大一','大二','大三','大四及以上','研一','研二','研三及以上','其他'],p.stage,'暂不填写')+field('exp','已有公司实习经历',[['0','还没有'],['1','一段'],['2','两段及以上']],p.exp,'暂不填写')+'<p class="tiny more">下一步可从 '+groups.length+' 类、'+catalog.length+' 项任务里勾选或自填经历，课程作业也算。</p>'+'<div class="label">可接受地点（多选，留空不限）</div>'+chips('cities',cities,p.cities)+'<div class="label">AI 岗位偏好</div>'+chips('aiPref',['都想看','优先 AI','只看 AI 相关','偏传统业务'],p.ai)+'<details><summary>想做和不想做的工作（选填）</summary><p class="sm">每个方向点一次表示优先，再点一次表示尽量避开，第三次清除。只影响排序，不影响资格。</p><div class="chips">'+directionList.map(x=>act('direction',(p.focus.includes(x)?'优先 · ':p.avoid.includes(x)?'避开 · ':'')+x,'chip',x)).join('')+'</div></details><div class="label">能当场展示或讲清的技能（多选）</div><div id="skills">'+chips('skill',skills,p.skills)+'</div><p class="tiny">Excel 指能清洗和汇总数据，工作流指能把多步任务串起来并处理异常。课程作业也算。</p><div class="nav">'+act('home','回首页','back')+act('experience',p.prior.length?'查看已选经历 · '+p.prior.length:'下一步，选经历','primary')+'</div>')
}
async function copyUrl(i){
const url=C[Number(i)].url;
try{await navigator.clipboard.writeText(url);const t=document.createElement('div');t.textContent='招聘网址已复制';t.className='toast';(dialog.open?dialog:document.body).appendChild(t);setTimeout(()=>t.remove(),1500)}
catch{popup('长按复制招聘网址','<p style="word-break:break-all;user-select:all">'+esc(url)+'</p>')}
}
async function save(){
const a=pick()[0],r={nick:D[a.j.tags[0]][0],name:a.j.track,blurb:a.j.task,sample:a.j.proof};
const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1410;
const ctx=canvas.getContext('2d');
const draw=(s,x,y,size,bold=600,color='#132e32')=>{ctx.fillStyle=color;ctx.font=bold+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';ctx.fillText(s,x,y)};
const wrap=(s,y,w,size)=>{let t='';ctx.font='550 '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';for(let x of s){if(ctx.measureText(t+x).width>w){draw(t,60,y,size,550);y+=size*1.47;t=''}t+=x}draw(t,60,y,size,550)};
ctx.fillStyle='#f8f9f2';ctx.fillRect(0,0,900,1260);ctx.fillStyle='#d5fa58';ctx.fillRect(0,0,900,475);
draw('实习对号入座    /    我的互联网工位',60,85,32,750);draw(r.nick,54,223,Math.min(78,540/r.nick.length),900);draw(r.name,60,313,44,780,'#234ccf');wrap(r.blurb,386,768,30);
draw('我想试试的工作',60,558,30,700,'#234ccf');wrap(a.j.company+' · '+a.j.title,628,768,36);
draw('第一件作品',60,785,30,700,'#234ccf');wrap(r.sample,852,778,33);
ctx.fillStyle='#132e32';ctx.fillRect(0,974,900,286);
draw('你适合哪个工位？',60,1075,46,800,'#d5fa58');draw('长按识别，测测你的实习方向',60,1142,32,550,'#fff');draw('历史岗位示例，不代表正在招聘',60,1205,24,500,'#c4d6cf');
const img=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src});
const qr=await img('data:image/png;base64,@@qr');ctx.drawImage(qr,626,1000,234,234);
try{const svg=art.trim().replace('<svg ','<svg width="400" height="300" ');const buddy=await img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));ctx.drawImage(buddy,626,88,243,182)}catch{}
// The QR stays with the test invitation. The creator credit has a separate strip.
ctx.fillStyle='#d5fa58';ctx.fillRect(0,1260,900,150);
const creator=$('creator').content;
const face=await img(creator.querySelector('img').src);
ctx.save();ctx.beginPath();ctx.arc(105,1335,49,0,Math.PI*2);ctx.clip();
ctx.drawImage(face,56,1286,98,98);ctx.restore();
draw('关注 B 站 UP 主',181,1320,26,600);
draw(creator.querySelector('strong').textContent,180,1371,39,850);
draw('《采访100个大学生》',535,1347,30,700);
const url=canvas.toDataURL('image/png');
popup('我的工位分享卡','<p class="sm">在微信里长按图片保存或分享，二维码打开全新测评。</p><p class="sm">若不支持长按，可截图保存。</p><div class="more"><img alt="实习岗位画像分享卡" src="'+url+'"></div><a class="primary more" download="我的互联网工位.png" href="'+url+'">保存图片</a>')
}
const findFirm=j=>C.find(c=>c.name===j.company)||C.find(c=>({'蚂蚁国际':'蚂蚁集团','京东物流':'京东','小米汽车':'小米','网易云音乐':'网易'})[j.company]===c.name);
const cn=j=>({核心:'AI 产品与应用',生态:'AI 内容生态',辅助:'业务用 AI',常规:'常规业务'})[j.ai];
const subject=()=>p.subject||major()?.name||p.field||'';
function discipline(){
const s=subject();if(/国际经济与贸易|贸易经济|国际商务/.test(s))return '国际';
if(/心理|社会工作|社会学|民族学|人类学/.test(s))return '社会研究';
if(/教育|师范|学前| pedagog/.test(s))return '教育';
if(/日语|韩语|朝鲜语|阿拉伯语|俄语|法语|西班牙语|德语|意大利语|葡萄牙语|泰语|越南语/.test(s))return '国际';
if(/公共关系/.test(s))return '传播';
if(/政治学|国际政治|行政管理|公共政策/.test(s))return '公共事务';
for(const [re,t] of [[/市场营销|广告|营销/,'营销'],[/财务|会计|审计/,'财会'],[/金融|经济|财政|税收|统计/,'经济金融'],[/物流|供应链|工业工程/,'供应链'],[/人力|劳动关系|组织/,'人力'],[/国际|贸易|翻译|外国语|英语/,'国际'],[/电子商务|电商/,'电商'],[/管理|商务|旅游/,'管理'],[/法律|法学/,'法学'],[/计算机|软件|电子信息|人工智能|数据科学/,'理工'],[/文学|中文|传播|新闻|艺术|历史/,'传播'],[/医学|护理|药学/,'医学']])if(re.test(s))return t;
return ''
}
const portfolio={'社会研究':'给五次匿名访谈做编码，区分原话、推断和需要补问的内容。','教育':'把一次试讲改造成新用户教程，记录学习者在哪一步卡住。','公共事务':'把一份公开政策拆成涉及对象、执行流程和待核实的问题。','营销':'把营销大赛的方案补成一页实验记录。谁看到了、谁点了、谁真的下单？','财会':'用模拟账单搭一张核对表，给异常项写处理建议。','经济金融':'把计量或金融课的结论变成业务建议，列出数据、假设和反例。','供应链':'拿物流作业做一张补货表，标出交期和缺货成本。','人力':'把社团招新改写为匿名招聘漏斗，记录各环节流失。','国际':'用两个市场的同类商品写一页双语竞品比较。','电商':'给课程店铺补上退款、优惠和单笔毛利，别只写成交额。','管理':'用一段社团经历，讲清分工、资源约束和你的取舍。','法学':'用公开案例写规则、证据和争议项。','理工':'用一份小工具的说明书，讲清解决了谁的问题。','传播':'保留脚本的两个版本，说明反馈改变了哪个决定。','医学':'用公开资料做信息溯源，标明哪些判断要由专业人员复核。'};
const programs={b16:['2027'],b18:['2026','2027'],b23:['2027'],o1:['2027'],ae2:['2027'],af3:['2027','2028'],j1:['2027','2028'],j3:['2027','2028'],b8:['2025','2026'],b1:['2026','2027']};
const restrictions={ab2:['理工'],x4:['理工'],j16:['理工'],j1:['传播'],j3:['经济金融','理工'],j10:['财会','经济金融'],ae2:['财会','经济金融','理工'],ae1:['财会','经济金融','管理'],b2:['财会'],j11:['传播','法学','管理','国际']};
function barriers(j){
const no=[],ask=[],g=discipline();
if(p.degree==='高中 / 尚未入学')no.push('尚未进入大学，先做探索');
if(j.de==='硕'&&['本科','专科'].includes(p.degree))no.push('要求研究生在读');
if(j.de==='本'&&p.degree==='专科')no.push('要求本科阶段或以上');
if(p.degree==='博士'&&['ae0','j1','j3','j16','ac4','y4','x4','b2','b8','b3'].includes(j.id))ask.push('原文点名本硕或硕士，请确认博士资格');
if(p.year&&programs[j.id]&&!programs[j.id].includes(p.year))no.push('不在该样本的毕业批次');
if(j.id==='b1')ask.push('毕业时间还需按月份核对');
if(j.id==='b14'&&p.year==='2026')no.push('该批次面向2027年起毕业者');
if(j.id==='j2'&&p.exp!==''&&+p.exp<2)no.push('要求至少两段公司实习');
if(j.id==='c3'&&p.stage&&!['大三','大四及以上'].includes(p.stage))no.push('要求大三或大四');
if(j.id==='b4'&&p.stage&&!['大三','研二','研三及以上'].includes(p.stage))no.push('年级与样本要求不同');
if(j.id==='b16'&&p.stage&&p.stage!=='大三')no.push('该样本要求大三');
if(j.id==='b23')ask.push('需核验日语或德语资格');
if(j.id==='b18'||j.id==='b16')ask.push('核对毕业月份');
if(['b6','b24'].includes(j.id)&&['大一','大二'].includes(p.stage))no.push('要求大三及以上');
if(j.days&&+p.days&&j.days>+p.days)no.push('每周需约'+j.days+'天');
if(j.months&&+p.months&&j.months>+p.months)(j.id==='v4_2'?ask:no).push(j.id==='v4_2'?'偏好三个月以上，可问能否缩短':'样本时长'+j.months+'个月');
if(j.id==='t3'&&p.months&&+p.months<3)ask.push('三个月以上优先，可问能否缩短');
if(j.id==='v4_4'&&!p.skills.includes('英语'))ask.push('需用英语工作');
if(j.id==='aa0'&&p.degree==='本科')ask.push('研究生优先，核实本科机会');
if(j.id==='j2'&&p.exp==='')ask.push('需两段公司实习');
if(!p.year&&programs[j.id])ask.push('限'+programs[j.id].join('或')+'届');
if(!p.stage&&['c3','b4','b16','b6','b24'].includes(j.id))ask.push('需确认在读年级');
if(j.id==='j7'&&p.days&&+p.days<5)ask.push('需确认每周40小时');
if(['b13','j16'].includes(j.id)&&p.days&&+p.days<5)ask.push('要求全职');
if(p.cities.length&&!p.cities.some(c=>j.city.includes(c))){
if(/待核|未注明|等|远程|全国|浙江省/.test(j.city)||j.id==='c3')ask.push('地点或远程安排待核');else no.push('与意向城市不符')}
if(restrictions[j.id]&&!restrictions[j.id].includes(g))ask.push('需核对专业限制');
checkGate(j,no,ask);
if(['ab2','x4','j16'].includes(j.id)&&g&&g!=='理工')no.push('样本明确要求技术相关专业');
if(!j.days||!j.months)ask.push('出勤或期限待核');

if(j.de==='?')ask.push('学历待核');
if(p.ai==='只看 AI 相关'&&j.ai==='常规')no.push('不在 AI 筛选范围');
return {no,ask}
}
const groupScore=()=>{const v=Object.fromEntries(Object.keys(D).map(k=>[k,0]));Q.forEach((q,i)=>{const a=q[1+p.answers[i]];if(a)v[a[0]]++});return v};
const q0=Q.length+tests.length;
function rank(withFollow=true,raw=false){
const dim=groupScore(),g=discipline();
return J.filter(j=>p.ai!=='只看 AI 相关'||j.ai!=='常规').map(j=>{
const {no,ask}=barriers(j),[a,b,c]=j.tags,interest=dim[a]*5+dim[b]*3+dim[c]*2;
const have=j.skill.filter(v=>p.skills.includes(v)),gap=j.skill.filter(v=>!p.skills.includes(v));
const quiz=tests.map((q,i)=>({q,i})).filter(x=>x.q[0].includes(a));
const done=quiz.filter(x=>p.answers[x.i+Q.length]===+x.q[5]);
const majorFit=!!g&&(j.maj===g||({'社会研究':['o5','b21','j12','b4','b12','v4_3'],'教育':['m6','ac0','v4_1','b4'],'公共事务':['j11','b12','j13']}[g]||[]).includes(j.id));
let boost=majorFit?3:0;
if(p.focus.includes(chosenDirection(j)))boost+=7;
if(p.avoid.includes(chosenDirection(j)))boost-=24;
if(j.ai!=='常规'&&p.ai==='优先 AI')boost+=j.ai==='核心'?8:5;
if(j.ai!=='常规'&&p.ai==='偏传统业务')boost-=7;
boost+=evidence(j)?.value||0;
if(p.cities.some(c=>j.city.includes(c)))boost+=2;
const idx=p.duels.indexOf(j.id),response=withFollow&&idx!==-1?p.answers[idx+q0]:undefined;
const follow=[10,4,-6,-24][response]||0;
const points=interest+Math.round(10*have.length/j.skill.length)+Math.round(4*done.length/Math.max(1,quiz.length))+boost+follow;
return {j,majorFit,no,ask,have,gap,points,interest,response,done:done.length}
}).sort((x,y)=>(raw?0:Number(!!x.no.length)-Number(!!y.no.length))||y.points-x.points||x.ask.length-y.ask.length||y.interest-x.interest||x.j.id.localeCompare(y.j.id))
}
function shortlist(rows,n){const res=[];if(n<=0)return res;for(let cap of [1,2,100])for(const x of rows){if(res.length>=n)return res;if(!res.includes(x)&&res.filter(y=>y.j.tags[0]===x.j.tags[0]).length<cap&&res.filter(y=>y.j.company===x.j.company).length<cap)res.push(x)}return res}
function prepare(){
const ranked=rank(false),possible=ranked.filter(x=>!x.no.length);
const chosen=shortlist(possible,6);
if(chosen.length<6)chosen.push(...shortlist(ranked.filter(x=>x.no.length),6-chosen.length));
p.duels=chosen.map(x=>x.j.id)
}
function pick(){let s=rank(),pool=s.filter(x=>!x.no.length&&x.response!==3);if(!pool.length)pool=s.filter(x=>x.response!==3);return shortlist(pool,3)}
function question(i){
qIndex=i;let title,opt,sub,tip,cat;
if(i<Q.length){cat='任务偏好';title=Q[i][0];opt=Q[i].slice(1).map(x=>x.slice(1));sub='选最愿意长期做的事，先不用考虑熟练度。'}
else if(i<q0){cat='工作小样';let q=tests[i-Q.length];title=q[1];opt=[...q.slice(2,5),'暂时不会，想看解析'];sub='试做一道入门题。解析在最后，答错不会排除岗位。'}
else{cat='试岗选择';if(p.duels.length!==6)prepare();let j=J.find(x=>x.id===p.duels[i-q0]);title=j.task;tip='如果下周要交一份这样的作业，你怎么选？';sub=j.proof;opt=['很想做，也能拿出类似成果','愿意接，先学缺的工具','能做，但不想每天重复','我想避开这类工作']}
fill('question','<div class="progress">'+Array.from({length:N},(_,k)=>'<span class="'+(i>k?'on':i===k?'current':'')+'"></span>').join('')+'</div><div class="line"><div class="kicker">'+cat+'　'+(i+1)+' / '+N+'</div>'+act('profile','修改背景','link')+'</div><h1 class="question">'+esc(title)+'</h1><p class="sm">'+esc(sub)+'</p>'+(tip?'<h3>'+tip+'</h3>':'')+'<div class="options">'+opt.map((txt,k)=>'<button class="option" data-act="answer" data-v="'+k+'" aria-pressed="'+(p.answers[i]===k)+'"><span>'+('ABCD'[k])+'</span>'+esc(txt)+'</button>').join('')+'</div><div class="line">'+act(i?'back':'experience',i?'上一题':'返回经历','back')+'<span class="sm">'+(i===N-1?'点选后查看结果':'点选后自动下一题')+'</span></div>'+(p.answers.length===N?act('result','返回结果','link'):''))
}
function measure(j){
return [j.city,({本:'本科起',硕:'研究生',专:'专科起','?':'学历待核'})[j.de],j.days?'每周'+j.days+'天':'天数待核',j.months?j.months+'个月'+(j.id==='v4_2'?'优先':''):'期限待核'].join(' · ')
}
function sample(j){
const c=findFirm(j),{no,ask}=barriers(j),g=j.skill.filter(x=>!p.skills.includes(x));
return '<p class="tinyTitle">'+esc(j.company)+'　'+esc(j.period)+'　'+cn(j)+'</p><h2>'+esc(j.title)+'</h2><div class="note">'+measure(j)+'</div><p>'+esc(j.task)+'</p><div class="prompt"><b>原岗位条件</b><p>'+esc(j.conditions)+'</p></div>'+(no.length?'<p class="warn">与你的选择有冲突　'+no.join('、')+'</p>':'')+(ask.length?'<p class="sm">投前确认　'+ask.join('、')+'</p>':'') +bridge(j)+'<h3>拿什么证明你能做？</h3><p>'+j.proof+'</p><p class="note">建议展示 '+j.skill.join('、')+'。'+(g.length?'你还没勾选 '+g.join('、')+'，可先补一份作品。':'你已勾选这些技能，面试时要能现场演示。')+'</p><h3>试回答</h3><p>'+D[j.tags[0]][2]+'</p><details><summary>看思路</summary>'+D[j.tags[0]][3]+'</details><h3>去哪找同类职位</h3><p>搜索「'+esc(j.company)+' '+j.track+' 实习」，也试试 '+D[j.tags[0]][4]+'。</p><div class="stack">'+(c?link(c.url,'查看'+esc(c.name)+'当期招聘')+'<br>':'')+link(j.url,'查看这条岗位的原始出处')+'</div><p class="tiny">时间取公告正文或职位页标注，优先条件见原文。往期链接可能已下线，作品为自拟练习。</p>'
}
function row(j,extra=''){
const {no}=barriers(j);
return act('jd','<span><span class="tinyTitle">'+esc(j.company)+'　'+cn(j)+'</span><strong>'+esc(j.track)+'</strong><span class="sm">'+measure(j)+'</span><span class="sm">'+esc(j.task)+'</span>'+(extra||'')+(no.length?'<span class="warn">'+no.join('、')+'</span>':'')+'</span><span class="plus">＋</span>','rbutton',j.id)
}
function explain(x){
const j=x.j,sel=Q.map((q,i)=>q[p.answers[i]+1]).filter(a=>a&&j.tags.includes(a[0])).sort((a,b)=>j.tags.indexOf(a[0])-j.tags.indexOf(b[0]));
return why(j)+(sel.length?'你选了“'+sel[0].slice(1)+'”。':'')+(x.have.length?'可用 '+x.have.join('、')+' 做作品。':'')+(p.focus.includes(chosenDirection(j))?'属于你优先考虑的方向。':p.avoid.includes(chosenDirection(j))?'你想少做这类工作，已降低排序。':'')+(x.majorFit?'能用上你的专业课程。':'')+(x.response===0?'你也愿意直接试做这项任务。':'')+(x.gap.length?'可补 '+x.gap.join('、')+'。':'')
}
function compareSamples(rows,possible){
return '<h2>'+(possible?'先查这几家公司的岗位':'哪些条件挡住了当前投递？')+'</h2><p class="sm">'+(possible?'按你选的方向、技能和经历排序。点开可看原招聘及练习。':'以下仅作练习参考，修改地点或可实习时长后可以重测。')+'</p>'+rows.map(x=>{
const j=x.j,c=findFirm(j),match=evidence(j);
return '<div class="prompt cmp">'+act('jd','<b>'+esc(j.company)+' · '+esc(j.track)+'</b><br><span class="tiny">'+measure(j)+'　›</span>','compareBtn',j.id)+'<p class="sm">'+explain(x)+'</p><p><b>作品</b>　'+esc(j.proof)+'</p>'+(x.no.length?'<p class="warn">冲突　'+esc(x.no.join('、'))+'</p>':'')+'<p class="sm">核对　'+esc(x.ask.length?x.ask.join('、'):j.conditions)+'</p>'+link(j.url,'查样本原文')+(c?'　'+link(c.url,'查当期招聘'):'')+'</div>'
}).join('')
}
function result(){
if(p.answers.length<N)return question(p.answers.length);
const rows=rank(),fits=rows.filter(x=>!x.no.length&&x.response!==3),best=pick(),a=best[0],j=a.j,conflicts=rank(true,true).filter(x=>x.no.length),ais=rows.filter(x=>x.j.ai!=='常规'&&!x.no.length&&!best.includes(x)&&!best.some(y=>y.j===x.j)&&x.response!==3);
const summary=[p.degree,subject(),p.cities.join(' / '),p.days?'每周'+p.days+'天':'',p.months?p.months+'个月':''].filter(Boolean).join(' · ');
const wt=tests.filter((q,i)=>+q[5]===p.answers[Q.length+i]).length;
fill('result','<div class="ticket"><div class="kicker">'+(fits.length?'优先了解的岗位':'未来可以探索')+'</div>'+art+'<h1>'+esc(j.track)+'</h1><div class="tagline">'+esc(j.company)+' · '+D[j.tags[0]][0]+'</div><p>'+j.task+'</p><div class="stamp">'+explain(a)+'</div></div><p class="tinyTitle">'+esc(summary)+'</p><p class="note">'+(fits.length?'所选范围内有 '+fits.length+' 条样本暂未发现已填条件冲突。未填写、未披露的资格仍要逐项确认。':'所选范围内没有可直接对照的样本，以下只作未来方向参考。先检查城市、时长与在校要求。')+' 历史样本不代表正在招聘。</p><div class="tools">'+act('save','生成分享卡','primary')+act('profile','修改条件','secondary')+'</div><div class="tiny center">分享卡隐藏个人背景、经历和答案</div>'+compareSamples(best,fits.length)+bridge(j)+pathList(rows)+act('experience',p.prior.length?'修改项目与实习经历':'补充项目与实习经历','link')+'<h2>从你的专业作业开始</h2><div class="prompt">'+(portfolio[discipline()]||'选一件课程作业，保留原稿、反馈和改动理由。')+'</div>'+act('matched','按匹配顺序查全部岗位','link')+(ais.length?'<h2>还能试试哪些 AI 方向？</h2>'+shortlist(ais,2).map(x=>row(x.j)).join(''):'')+(conflicts.length?'<h2>喜欢，但目前的条件有冲突</h2>'+conflicts.slice(0,2).map(x=>row(x.j)).join(''):'')+'<h2>你的任务偏好</h2>'+Object.entries(groupScore()).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>'<div class="meter"><span>'+D[k][0]+'</span><i style="--v:'+v*25+'%"></i><b>'+v+'/4</b></div>').join('')+'<p class="tiny">每类任务在偏好题中出现 4 次，条形表示你选择它的次数。</p><details><summary>工作小样解析 · 答对 '+wt+' / '+tests.length+'</summary>'+tests.map((q,i)=>'<h3>'+q[1]+'</h3><p class="sm">你选了'+(q[p.answers[Q.length+i]+2]&&p.answers[Q.length+i]<3?'“'+q[p.answers[Q.length+i]+2]+'”':'“暂时不会”')+'</p><p>参考答案为'+q[+q[5]+2]+'。'+q[6]+'</p>').join('')+'</details><details><summary>找到岗位以后怎么投？</summary><p>'+(p.school?(p.school.includes('双非')?'可以优先查面向各高校的公开项目、地方团队和企业招聘官网。':p.school.includes('海外')?'先确认学籍证明和毕业时间的换算口径。':'可同时看学校宣讲、跨校活动和企业公开岗位。'):'在学校就业网和公司官网交叉核实。')+'简历写清毕业年月、到岗日、周天数、持续时间和相关作品。不要购买内推。</p><p>面试把一个决策讲透，说明“我看到了什么、做了哪一段、怎么判断有效”。入职前确认签约主体、出勤、报酬与带教。第一周先问交付标准，遇到风险及时反馈，复盘时保护公司信息。</p></details><div class="stack">'+act('help','推荐逻辑与研究来源','link')+act('revise','回看答案','secondary')+act('reset','重新测试','primary')+'</div>')
root.appendChild($('creator').content.cloneNode(true));
}
const aliases={'哔哩哔哩':'B站 bilibili','字节跳动':'抖音 飞书 今日头条 TikTok 豆包 火山方舟','腾讯':'微信 QQ 王者荣耀 WeChat','阿里巴巴':'阿里云 淘宝 天猫 饿了么 闲鱼','小红书':'rednote','百度':'文心','拼多多':'Temu','月之暗面':'Kimi','新浪微博':'微博','金山办公':'WPS','快手':'可灵','网易':'网易云音乐','蚂蚁集团':'支付宝'};
function company(c){
const ids=J.filter(j=>findFirm(j)===c);
return '<div class="company"><div class="line"><h3>'+c.name+'</h3><span class="tinyTitle">'+c.sector+'</span></div><p class="sm">'+c.teams.join(' / ')+'</p><p class="more">可搜　'+c.query+'</p><details><summary>业务练习'+(ids.length?'与 '+ids.length+' 条岗位样本':'')+'</summary><p>'+c.tip+'</p><div class="tags">'+ids.map(j=>act('jd',j.track,'tag',j.id)).join('')+'</div></details><div class="action">'+link(c.url,'招聘入口')+act('copyurl','复制网址','',String(C.indexOf(c)))+'</div></div>'
}
function atlas(t='jobs'){
if(view!=='atlas'){prev=view;scrollY0=window.scrollY}
tab=t;term='';filter='';industry='';mode='';
fill('atlas','<div class="kicker">FIELD GUIDE　/　大学生实习</div><h1>按实际工作找岗位</h1><p class="sm">覆盖互联网平台和相关科技、服务企业。样本按具体岗位逐条整理，不能据此判断实时在招。可从企业入口查新职位。</p><div class="bar">'+[['jobs','岗位 '+J.length],['ai','AI 相关 '+J.filter(j=>j.ai!=='常规').length],['firms','企业 '+C.length]].map(([k,v])=>'<button data-act="tab" data-v="'+k+'" aria-pressed="'+(tab===k||tab==='matched'&&k==='jobs')+'">'+v+'</button>').join('')+'</div>'+(t==='ai'?'<div class="prompt"><b>AI 也有不同的工作方式</b><p>“产品与应用”要做产品、数据或交付。“内容生态”面向 AI 作者和读者。“业务用 AI”用工具改进财务、广告和电商等工作。</p>'+act('help','看市场数据与资料说明','link')+'</div>':'')+'<input id="term" class="filterline" type="search" placeholder="搜公司、技能、城市或岗位词" aria-label="搜索">'+(t==='firms'?select('industry',[...new Set(C.map(c=>c.sector))],industry,'全部业务'):'<div class="two">'+select('filter',Object.keys(D).map(k=>[k,D[k][0]]),filter,'全部工作方向')+select('industry',t==='ai'?[['核心','AI 产品与应用'],['辅助','业务用 AI'],['生态','AI 内容生态']]:[...new Set(J.map(j=>j.maj))].map(k=>[k,k]),industry,t==='ai'?'全部 AI 关系':'相关专业方向')+'</div><div class="more">'+select('mode',[['pass','排除已知冲突'],['hard','查看有冲突的样本']],mode,'所有条件（使用已填背景）')+'</div>')+'<div class="between"><span id="count" class="sm"></span>'+act('clear','清空筛选','link')+'</div><div id="list"></div>'+act('return','返回','secondary'));list()
}
function list(){
const test=s=>s.toLowerCase().includes(term.trim().toLowerCase());
const xs=tab==='firms'?C.filter(c=>(!industry||c.sector===industry)&&test([c.name,aliases[c.name]||'',...c.teams,c.query,c.sector].join(' '))).map(company):
(tab==='matched'?rank().map(x=>x.j):J).filter(j=>(tab!=='ai'||j.ai!=='常规')&&(!filter||j.tags[0]===filter)&&(!industry||(tab==='ai'?j.ai===industry:j.maj===industry))&&(!mode||(mode==='pass'?!barriers(j).no.length:!!barriers(j).no.length))&&test([j.company,aliases[j.company]||'',j.city,j.task,j.title,j.conditions,j.maj,j.track,...j.skill].join(' '))).map(j=>row(j));
$('count').textContent=(tab==='matched'?'按推荐顺序 · ':'')+xs.length+' 条';$('list').innerHTML=xs.join('')||'<p class="prompt">没有找到对应样本，请放宽条件或换个关键词。</p>'
}
function help(){
popup('推荐方法与资料来源','<h2>AI 招聘在增长，哪些岗位值得看？</h2><p>智联招聘 2026 年上半年数据显示，人工智能行业职位数同比增加 10.6%，AI 产品经理职位数同比增加 87.7%。前者按行业，后者按岗位统计，覆盖全职等需求，不能换算成文科生的实习机会或录用率。</p>'+link('https://static.nfnews.com/content/202607/20/c12643908.html?enterColumnId=38','南方+ · 产业报告')+'　'+link('https://www.cnfin.com/gs-lb/detail/20260718/4442499_1.html','中国金融信息网 · 核心岗位')+'<h3>读懂三个常见差别</h3><p>评测编辑试用产品写文章，机器人运营修知识库，评测工程师要写工具。AI 战略重视财务测算，AI 营销产品要理解客户与实验。商业团队也会使用智能体做周报，这类岗位在“业务用 AI”下。</p><h3>如何得到结果</h3><p>13 道情境选择中，每类任务各出现 4 次。每条招聘样本标记三个相关任务，按选择次数分别乘 5、3、2 后相加。技能覆盖最多加 10 分，8 道小样中相关题的正确率折算最多 4 分。自选优先方向加 7 分，尽量避开的方向减 24 分。相近专业加 3 分，地点相符加 2 分。具体经历按任务对应岗位加 5 分，自填按所选工作方向加 2 分。协助执行加 1 分，独立承担或带队加 2 分。过程记录加 1 分，可展示成果加 2 分。仅旁听不计分。每个岗位只取最高的一项，最多 9 分。来源只用于区分项目与实习，岗位有实习要求时请核对原文。偏好 AI 加 5 至 8 分，偏传统业务对 AI 样本减 7 分。</p><p>先排查部分已知冲突，再从不同公司与任务中选 6 条具体工作追问。按意愿依次加 10、4 分或减 6、24 分。明确避开的样本不进首选。若找不到合适样本，转为未来探索。选择“只看 AI”时仅从 AI 样本中匹配。专业方向与技能是准备建议，非统一门槛。</p><p>这是自编探索工具，未做心理测量或招聘预测验证。未填条件不会自动视为满足，部分专业、届别和技能仍需自行核对。学校类型不参与打分。</p><h3>招聘样本的边界</h3><p>截至 2026 年 12 月，按任务整理 '+J.length+' 条企业招聘、学校就业网和实习僧样本。包括少量品牌方、技术岗、数据服务商与金融机构，便于识别跨专业门槛。每条附岗位名称和出处，部分标题已简写。公司入口另行收录，和样本并非一一对应。实习天数和时长优先参考正文，缺失时参考页面摘要，冲突处看条件说明。签约主体以实际协议为准。</p><p>页面不请求姓名和联系方式，答案只在本页内存计算，刷新会清空。外部招聘链接由相应平台运营。</p>'+link('https://www.moe.gov.cn/srcsite/A08/moe_1034/s3882/202604/W020260427440749576927.pdf','本科专业目录（2026）')+'<br>'+link('https://www.moe.gov.cn/srcsite/A22/moe_833/202209/W020220914572994461110.pdf','研究生教育学科专业目录（2022）'))
}
function invalidate(){
if(p.answers.length>q0){p.answers.length=q0;p.duels=[]}
if(p.answers.length===q0)p.duels=[];const next=$('app').querySelector('.xpbar .primary');if(view==='review'&&next&&p.answers.length===q0){next.dataset.act='resume';next.textContent='重新匹配 6 道试岗题'}
}
function goBack(){let y=scrollY0;if(prev==='result')result();else if(prev==='experience')experience(true);else if(prev==='review')review();else if(prev==='profile')profile();else if(prev==='question')question(qIndex);else home();window.scrollTo(0,y)}
document.addEventListener('toggle',e=>{if(e.target.matches('details[data-group]')&&e.target.isConnected){const id=+e.target.dataset.group;e.target.open?opened.add(id):opened.delete(id)}},true);
document.addEventListener('change',e=>{
const x=e.target,id=x.id,v=x.value;
const match=id.match(/^(source|depth|output)([0-9]+)$/);
if(match){const [,key,i]=match,it=p.prior[i];it[key]=v;$('brief'+i).textContent=brief(it);invalidate();return}
if(['field','major','subject','year','school','days','months','exp','stage'].includes(id)){
p[id]=v;if(id!=='school')invalidate();
if(id==='field')p.major='';
if(id==='field'||id==='major'){p.subject='';$('majorFields').innerHTML=majorFields()}
}
if(id==='filter'){filter=v;list()}if(id==='industry'){industry=v;list()}if(id==='mode'){mode=v;list()}
});
document.addEventListener('input',e=>{if(e.target.id==='xpq'){branch='全部';searchExp=e.target.value;window.scrollTo(0,0);opened.clear();drawExp()}if(e.target.id==='term'){term=e.target.value;list()}});
document.addEventListener('click',e=>{
const btn=e.target.closest('[data-act]');if(!btn||locked)return;
const a=btn.dataset.act,v=btn.dataset.v;
if(a==='answer'){
locked=true;
if(qIndex<q0&&p.answers[qIndex]!==+v)invalidate();
p.answers[qIndex]=+v;
document.querySelectorAll('.option').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));
setTimeout(()=>{locked=false;if(view!=='question')return;qIndex===N-1?result():question(qIndex+1)},140);return}
switch(a){
case 'toTop':window.scrollTo(0,0);break;case 'experience':experience();break;
case 'review':review();break;
case 'editExp':experience(true);break;
case 'writeExp':writeExp();break;
case 'addExp':addExp();break;
case 'branch':window.scrollTo(0,0);branch=v;searchExp='';$('xpq').value='';opened.clear();drawExp();break;
case 'removeExp':p.prior=p.prior.filter(it=>it.id!==v);invalidate();review();break;
case 'task':{
if(selected(v))p.prior=p.prior.filter(it=>it.id!==v);else p.prior.push({...catalog.find(it=>it.id===v)});
btn.setAttribute('aria-pressed',String(!!selected(v)));const g=btn.closest('details'),n=g.querySelectorAll('[aria-pressed=true]').length;
g.querySelector('small').textContent=(n?'已选 '+n+' / ':'')+g.querySelectorAll('button').length;invalidate();xpBar();break}

case 'home':home();break;case 'profile':profile();break;case 'start':question(0);break;case 'resume':question(Math.min(p.answers.length,N-1));break;
case 'back':question(Math.max(qIndex-1,0));break;case 'revise':question(0);break;case 'result':result();break;case 'help':help();break;case 'reset':p=fresh();profile();break;
case 'close':closePop();break;case 'return':goBack();break;case 'atlas':view==='atlas'?goBack():atlas();break;
case 'jobs':case 'firms':case 'ai':case 'matched':atlas(a);break;case 'tab':atlas(v);break;case 'clear':atlas(tab);break;
case 'jd':popup('岗位样本 · 仅作投递参考',sample(J.find(j=>j.id===v)));break;
case 'degree':case 'aiPref':{
const k=a==='degree'?'degree':'ai';if(p[k]!==v){p[k]=v;invalidate();Array.from(btn.parentNode.children).forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));if(k==='degree'){p.field=p.major=p.subject=p.stage='';$('majorFields').innerHTML=majorFields();$('stage').value=''}}break}
case 'direction':{
if(p.focus.includes(v)){p.focus=p.focus.filter(x=>x!==v);p.avoid.push(v)}
else if(p.avoid.includes(v))p.avoid=p.avoid.filter(x=>x!==v);
else p.focus.push(v);
btn.textContent=(p.focus.includes(v)?'优先 · ':p.avoid.includes(v)?'避开 · ':'')+v;
btn.style.background=p.focus.includes(v)?'#d5fa58':p.avoid.includes(v)?'#ffddcc':'';
invalidate();break}
case 'skill':case 'cities':{
const k=a==='skill'?'skills':a;p[k]=p[k].includes(v)?p[k].filter(s=>s!==v):[...p[k],v];btn.setAttribute('aria-pressed',String(p[k].includes(v)));invalidate();break}
case 'copyurl':copyUrl(v);break;case 'save':save().catch(()=>popup('保存结果','当前浏览器不支持生成图片，可截图保存。'));break
}
});
home();
