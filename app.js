'use strict';
const $=id=>document.getElementById(id), key='noctil-fp3-v1', LIMIT=20;
let db={attempts:[],active:null,avatars:{}},session=null,view='home';
function restore(){try{let d=JSON.parse(localStorage.getItem(key));if(d&&Array.isArray(d.attempts)){db=d;session=d.active||null}}catch(e){}}
function save(){db.active=session;try{localStorage.setItem(key,JSON.stringify(db));return true}catch(e){console.warn(e);alert('保存に失敗しました。ブラウザの保存設定を確認してください。');return false}}
restore();
function validAvatar(v){return typeof v==='string'&&v.length<200000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)}
function cleanAvatars(obj){return Object.fromEntries(CHARACTERS.filter(c=>validAvatar(obj?.[c.id])).map(c=>[c.id,obj[c.id]]))}
db.avatars=cleanAvatars(db.avatars);
const cleanNickname=v=>typeof v==='string'?v.trim().slice(0,30):'';
db.nickname=cleanNickname(db.nickname);
const nickname=()=>db.nickname||'あなた';
const pct=(n,d)=>d?Math.round(100*n/d):0;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Exam schedules are date-only countdowns in Japan time, independently editable.
const EXAM_TYPES=[{key:'academic',label:'学科'},{key:'practical',label:'実技'}];
const DEFAULT_EXAM_DATE='';
const validExamDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&v>='1900-01-01'&&v<='9999-12-31'&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const validExamTime=v=>typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
function cleanExamEntry(x,fallback=''){
 return {date:x===undefined?fallback:validExamDate(x?.date)?x.date:'',time:validExamTime(x?.time)?x.time:'',venue:typeof x?.venue==='string'?x.venue.trim().slice(0,250):''};
}
function cleanExams(x){return Object.fromEntries(EXAM_TYPES.map(t=>[t.key,cleanExamEntry(x?.[t.key],DEFAULT_EXAM_DATE)]))}
db.exams=cleanExams(db.exams);
const jstDateFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'});
const examDateFormat=new Intl.DateTimeFormat('ja-JP',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric',weekday:'short'});
function japanDate(now=new Date()){
 const p=Object.fromEntries(jstDateFormat.formatToParts(now).map(x=>[x.type,x.value]));
 return p.year+'-'+p.month+'-'+p.day;
}
function examDays(date,now=new Date()){
 if(!validExamDate(date))return null;
 return Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(japanDate(now)+'T00:00:00Z'))/86400000);
}
function countLabel(date,now=new Date()){
 const n=examDays(date,now);
 if(n===null)return {cls:'unscheduled',html:'<span>試験日未設定</span>'};
 if(n===0)return {cls:'today',html:'<span>試験当日</span>'};
 if(n<0)return {cls:'past',html:'<span>試験日から</span><strong>'+Math.abs(n)+'</strong><span>日経過</span>'};
 return {cls:n<=7?'near':'',html:'<span>あと</span><strong>'+n+'</strong><span>日</span>'};
}
function examSchedule(){
 return '<section class="panel exam-section" aria-labelledby="examHeading"><div class="exam-section-head"><h3 id="examHeading">試験までのカウントダウン</h3><span class="muted tiny">日本時間・端末内保存</span></div><div class="exam-grid">'+EXAM_TYPES.map(t=>{
  const x=db.exams[t.key],id=t.key,c=countLabel(x.date),displayDate=x.date?examDateFormat.format(new Date(x.date+'T00:00:00Z')):'未設定';
  return '<article class="exam-card '+id+'"><div class="exam-top"><div><h4>FP3級 '+t.label+'試験</h4><div class="exam-date">'+esc(displayDate)+'</div></div><div id="count-'+id+'" class="exam-count '+c.cls+'" aria-live="polite">'+c.html+'</div></div><dl class="exam-facts"><div><dt>開始時刻</dt><dd>'+esc(x.time||'未設定')+'</dd></div><div><dt>試験会場</dt><dd>'+esc(x.venue||'未設定')+'</dd></div></dl><details class="exam-edit"><summary>予定を編集</summary><form id="exam-form-'+id+'" class="exam-form"><div class="exam-input-row"><label>試験日<input id="exam-date-'+id+'" type="date" min="1900-01-01" max="9999-12-31" value="'+esc(x.date)+'"></label><label>開始時刻<input id="exam-time-'+id+'" type="time" value="'+esc(x.time)+'"></label></div><label>試験会場<input id="exam-venue-'+id+'" type="text" maxlength="250" placeholder="会場名・住所など" value="'+esc(x.venue)+'"></label><div class="row"><button class="primary small" type="submit">保存</button><button class="secondary small" type="button" id="exam-cancel-'+id+'">キャンセル</button></div></form></details></article>';
 }).join('')+'</div></section>';
}
function bindExamSchedule(){
 for(const t of EXAM_TYPES){
  const id=t.key,form=$('exam-form-'+id);
  form.onsubmit=e=>{
   e.preventDefault();
   const date=$('exam-date-'+id).value,time=$('exam-time-'+id).value,venue=$('exam-venue-'+id).value;
   if((date&&!validExamDate(date))||(time&&!validExamTime(time))){alert('試験日・開始時刻を確認してください。');return}
   const before=db.exams[id];db.exams[id]=cleanExamEntry({date,time,venue});
   if(!save()){db.exams[id]=before;return}
   // Only replace the saved card; another card's unsaved edits stay intact.
   const old=form.closest('.exam-card'),template=document.createElement('template');
   template.innerHTML=examSchedule();
   old.replaceWith(template.content.querySelector('.exam-card.'+id));
   bindExamSchedule();
  };
  $('exam-cancel-'+id).onclick=()=>{form.reset();form.closest('details').open=false};
 }
}
function refreshExamCounts(now=new Date()){
 for(const t of EXAM_TYPES){const el=$('count-'+t.key);if(el){let c=countLabel(db.exams[t.key].date,now);if(el.innerHTML!==c.html)el.innerHTML=c.html;el.className='exam-count '+c.cls}}
}
const safeData=h=>{let doc=document.createElement('template');doc.innerHTML=String(h||'');const allowed=new Set(['TABLE','THEAD','TBODY','TR','TH','TD','P','BR']);for(let node of Array.from(doc.content.querySelectorAll('*'))){if(!allowed.has(node.tagName)){node.remove();continue}for(let attr of Array.from(node.attributes))node.removeAttribute(attr.name)}return doc.innerHTML};
const avatar=c=>'<span class="char-avatar '+c.id+'">'+(validAvatar(db.avatars[c.id])?'<img src="'+esc(db.avatars[c.id])+'" alt="'+esc(c.name)+'">':esc(c.short))+'</span>';
function messageCard(c,kind,index){let lines=c[kind]||c.home,txt=lines[Number.isInteger(index)?Math.abs(index)%lines.length:R(0,lines.length-1)];return '<div class="char-card '+c.id+'">'+avatar(c)+'<div><b>'+esc(c.name)+'</b><p>'+esc(txt.replaceAll('{name}',()=>nickname()))+'</p></div></div>'}
function randomMessage(kind){let c=P(CHARACTERS);return messageCard(c,kind)}
function resultMessages(score,date){let k=score>=70?'high':score>=60?'mid':'low';return CHARACTERS.map((c,i)=>messageCard(c,k,Math.floor(date/1000)+i)).join('')}
function renderLot(v){
 const valid=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
 if(!valid(v.front,1,200)||!valid(v.depth,1,200)||!valid(v.w,1,30))return '';
 const front=fmt(v.front),depth=fmt(v.depth),area=fmt(v.front*v.depth),w=fmt(v.w),setback=v.setback===true,river=v.river===true,rows=[];
 if(valid(v.b,1,100))rows.push('指定建ぺい率：'+fmt(v.b)+'％');
 if(valid(v.f,1,1500))rows.push('指定容積率：'+fmt(v.f)+'％');
 if(valid(v.k,0.01,2))rows.push('道路幅員の法定乗数：'+fmt(v.k));
 if(setback){rows.push('必要な道路幅員：4m',river?'片側で後退':'両側で均等に後退')}
 let h=Math.max(100,42+rows.length*24),curbY=198;
 const text=(x,y,t,cls='',anchor='start')=>'<text class="'+cls+'" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';
 let g='<svg class="lot-svg" viewBox="0 0 700 288" role="img" aria-label="'+esc('土地の模式図、間口'+front+'m、奥行'+depth+'m、面積'+area+'㎡、前面道路幅員'+w+'m。'+rows.join('、'))+'">';
 g+='<rect class="lot-road" x="34" y="198" width="380" height="48" rx="2"/><line class="lot-boundary" x1="34" y1="198" x2="414" y2="198"/><line class="lot-boundary" x1="34" y1="246" x2="414" y2="246"/><line class="lot-center" x1="34" y1="222" x2="414" y2="222"/>';
 g+='<rect class="lot-land" x="84" y="52" width="280" height="146"/>';
 g+='<g class="lot-dim"><line x1="84" y1="30" x2="364" y2="30"/><line x1="84" y1="23" x2="84" y2="37"/><line x1="364" y1="23" x2="364" y2="37"/><line x1="391" y1="52" x2="391" y2="198"/><line x1="384" y1="52" x2="398" y2="52"/><line x1="384" y1="198" x2="398" y2="198"/><line x1="56" y1="201" x2="56" y2="243"/><line x1="49" y1="201" x2="63" y2="201"/><line x1="49" y1="243" x2="63" y2="243"/></g>';
 g+=text(224,21,'間口 '+front+'m','lot-measure','middle')+text(399,115,depth+'m','lot-measure')+text(399,132,'奥行','lot-small');
 g+=text(224,113,'敷地','lot-small','middle')+text(224,139,area+'㎡','lot-area','middle');
 if(setback){g+='<rect class="lot-setback" x="84" y="172" width="280" height="26"/><line class="lot-dash" x1="84" y1="172" x2="364" y2="172"/>';g+=text(224,190,'後退する部分','lot-small','middle');if(river){g+='<rect class="lot-river" x="34" y="246" width="380" height="30"/>';g+=text(224,266,'川（向かい側は後退不可）','lot-small','middle')}else{g+=text(224,268,'道路の反対側も後退','lot-small','middle')}}
 g+='<rect class="lot-roadlabel" x="102" y="211" width="270" height="23" rx="4"/>'+text(237,227,'前面道路　幅員 '+w+'m','lot-measure','middle');
 g+='<rect class="lot-facts" x="447" y="51" width="241" height="'+h+'" rx="8"/>'+text(462,76,'土地・道路の条件','lot-heading');rows.forEach((r,i)=>g+=text(462,104+i*24,r,'lot-note'));
 if(!rows.length)g+=text(462,104,'図に記載の条件を使用','lot-note');
 g+='</svg>';
 return '<figure class="lot-figure"><figcaption>敷地・前面道路の図</figcaption><div class="lot-scroll">'+g+'</div><p class="muted tiny lot-caption">模式図（縮尺は一定ではありません）</p></figure>';
}
function renderPensionTimeline(v){
 const j=v.joinAge,a=v.husbandAge;
 if(!Number.isInteger(j)||j<21||j>22||!Number.isInteger(a)||a<30||a>64)return '';
 return '<figure class="lot-figure"><figcaption>夫の公的年金加入歴（模式図）</figcaption><div class="lot-scroll"><svg class="lot-svg" viewBox="0 0 700 132" role="img" aria-label="20歳から'+j+'歳まで国民年金第1号、'+j+'歳から'+a+'歳まで厚生年金保険"><rect class="lot-road" x="42" y="22" width="186" height="59" rx="5"/><rect class="lot-land" x="228" y="22" width="430" height="59" rx="5"/><text x="135" y="45" text-anchor="middle">国民年金 第1号</text><text class="lot-small" x="135" y="65" text-anchor="middle">（保険料納付済み）</text><text class="lot-measure" x="443" y="56" text-anchor="middle">厚生年金保険に加入</text><g class="lot-dim"><line x1="42" y1="82" x2="42" y2="94"/><line x1="228" y1="82" x2="228" y2="94"/><line x1="658" y1="82" x2="658" y2="94"/></g><text x="42" y="111" text-anchor="middle">20歳</text><text x="228" y="111" text-anchor="middle">'+j+'歳</text><text x="658" y="111" text-anchor="middle">'+a+'歳</text><text class="lot-small" x="658" y="125" text-anchor="middle">死亡時</text></svg></div></figure>';
}
function renderVisual(v){
 if(v?.kind==='pensionTimeline')return renderPensionTimeline(v);
 if(v?.kind==='lot')return renderLot(v);
 if(!v||v.kind!=='family'||!Array.isArray(v.nodes)||!Array.isArray(v.edges)||v.nodes.length>18||v.edges.length>40)return '';
 const num=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max,valid=(x,y)=>num(x,0,720)&&num(y,0,340);
 if(!num(v.height,100,340)||v.nodes.some(n=>!n||!valid(n.x,n.y)||typeof n.label!=='string'||typeof n.state!=='string'||n.label.length>30||n.state.length>24)||v.edges.some(e=>!Array.isArray(e)||e.length!==4||!valid(e[0],e[1])||!valid(e[2],e[3])))return '';
 let lines=v.edges.map(e=>'<line x1="'+e[0]+'" y1="'+e[1]+'" x2="'+e[2]+'" y2="'+e[3]+'"/>').join('');
 let nodes=v.nodes.map(n=>'<g class="family-node '+(n.state==='被相続人'?'self':n.state==='先に死亡'?'deceased':n.state==='相続放棄'?'renounced':'living')+'"><rect x="'+(n.x-56)+'" y="'+(n.y-26)+'" width="112" height="52" rx="9"/><text x="'+n.x+'" y="'+(n.y-3)+'" text-anchor="middle">'+esc(n.label)+'</text><text class="node-state" x="'+n.x+'" y="'+(n.y+15)+'" text-anchor="middle">'+esc(n.state)+'</text></g>').join('');
 return '<figure class="family-figure"><figcaption>親族関係図</figcaption><div class="family-scroll"><svg class="family-svg" viewBox="0 0 720 '+v.height+'" role="img" aria-label="'+esc(v.nodes.map(n=>n.label+'：'+n.state).join('、'))+'"><g class="family-edges">'+lines+'</g>'+nodes+'</svg></div></figure>';
}
const ansText=(v,u)=>typeof v==='number'?fmt(v)+esc(u):esc(v);
const CONFIDENCE=[{id:'sure',label:'自信あり',icon:'🟢',detail:'根拠を理解して解答した。'},{id:'unsure',label:'自信なし',icon:'🟡',detail:'2択まで絞ったが迷った。'},{id:'guess',label:'勘',icon:'🔴',detail:'解き方が分からなかった。'}];
const confidenceInfo=v=>CONFIDENCE.find(c=>c.id===v);
const needsReview=a=>!!a&&(!a.correct||a.confidence==='unsure'||a.confidence==='guess');
function confidenceBadge(a){const c=confidenceInfo(a?.confidence);return c?'<span class="confidence-badge '+c.id+'">'+c.icon+' '+c.label+'</span>':'<span class="muted tiny">自信度未記録</span>'}
function confidenceStats(answers){let sure=answers.filter(a=>a.confidence==='sure').length,unsure=answers.filter(a=>a.confidence==='unsure').length,guess=answers.filter(a=>a.confidence==='guess').length,solid=answers.filter(a=>a.correct&&a.confidence==='sure').length,unknown=answers.length-sure-unsure-guess;return {sure,unsure,guess,solid,unknown}}
function explanation(q){
 const steps=Array.isArray(q.steps)&&q.steps.length?q.steps:[String(q.why||'解説なし')];
 return '<div class="explanation"><h4>解き方・途中式</h4><ol>'+steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol></div>';
}
function getDraft(i){const n=session?.drafts?.[i];return Number.isInteger(n)&&n>=0&&n<(session.questions[i]?.options.length||0)?n:null}
function selectDraft(i,j){if(!session||session.answers[i]||!Number.isInteger(j)||j<0||j>=session.questions[i].options.length)return false;session.drafts??=Array(LIMIT).fill(null);session.drafts[i]=j;save();return true}
function finalizeAnswer(i,c){if(!session||session.answers[i]||!confidenceInfo(c))return false;let j=getDraft(i);if(j===null)return false;let q=session.questions[i],value=q.options[j];session.answers[i]={value,correct:value===q.ans,confidence:c,character:R(0,3),messageIndex:R(0,2)};session.drafts[i]=null;save();return true}
function confidencePicker(selected){
 return '<section class="confidence-picker" aria-label="自信度を選択"><h4>今回の解答に、どれくらい自信がありましたか？</h4><p class="muted tiny">'+(selected===null?'先に選択肢を選びましょう。':'自信度を選ぶと、解答を確定して解説を表示します。')+'</p><div class="confidence-buttons">'+CONFIDENCE.map(c=>'<button type="button" class="confidence-choice '+c.id+'" data-confidence="'+c.id+'" '+(selected===null?'disabled':'')+'><b>'+c.icon+' '+c.label+'</b><span>'+c.detail+'</span></button>').join('')+'</div></section>';
}
function statRows(records){let stats=GROUPS.map(()=>({n:0,c:0}));records.forEach(r=>r.answers.forEach(a=>{let st=stats[a.group];if(st){st.n++;if(a.correct)st.c++}}));return stats}
function totals(records){let n=0,c=0;records.forEach(r=>{n+=r.answers.length;c+=r.answers.filter(a=>a.correct).length});return {n,c}}
function bars(stats){return '<div class="bars">'+stats.map((s,i)=>'<div class="bar-row"><span>'+GROUPS[i]+'</span><div class="track" role="img" aria-label="'+pct(s.c,s.n)+'％"><i style="width:'+pct(s.c,s.n)+'%"></i></div><span>'+ (s.n?pct(s.c,s.n)+'%　'+s.c+'/'+s.n:'未演習')+'</span></div>').join('')+'</div>'}
function radar(stats){
 if(!stats.some(s=>s.n))return '';
 const cx=180,cy=132,r=86,labels=['ライフ','リスク','金融','税','不動産','相続'],pt=(i,k=1)=>[cx+Math.sin(i*Math.PI/3)*r*k,cy-Math.cos(i*Math.PI/3)*r*k],points=k=>stats.map((_,i)=>pt(i,k).join(',')).join(' ');
 let svg='<svg class="radar" viewBox="0 0 360 264" role="img" aria-label="'+esc(stats.map((s,i)=>labels[i]+' '+(s.n?pct(s.c,s.n)+'％':'未演習')).join('、'))+'">';
 for(let k of [.25,.5,.75,1])svg+='<polygon class="radar-grid" points="'+points(k)+'"/>';
 stats.forEach((_,i)=>{let p=pt(i);svg+='<line class="radar-axis" x1="'+cx+'" y1="'+cy+'" x2="'+p[0]+'" y2="'+p[1]+'"/>'});
 if(stats.every(s=>s.n))svg+='<polygon class="radar-area" points="'+stats.map((s,i)=>pt(i,s.c/s.n).join(',')).join(' ')+'"/>';
 stats.forEach((s,i)=>{if(s.n){let p=pt(i,s.c/s.n);svg+='<circle class="radar-dot" cx="'+p[0]+'" cy="'+p[1]+'" r="4"/>'}let p=pt(i,1.24);svg+='<text text-anchor="middle" x="'+p[0]+'" y="'+(p[1]-3)+'">'+labels[i]+'</text><text class="radar-percent" text-anchor="middle" x="'+p[0]+'" y="'+(p[1]+12)+'">'+(s.n?pct(s.c,s.n)+'%':'未演習')+'</text>'});
 return svg+'</svg>';
}
function trend(records){let list=records.slice(-15);if(!list.length)return '<div class="empty">演習を完了すると正答率の推移が表示されます。</div>';
 let W=640,H=202,left=40,right=26,top=23,bottom=37,iw=W-left-right,ih=H-top-bottom,points=list.map((r,i)=>({x:left+(list.length===1?iw/2:i*iw/(list.length-1)),y:top+ih*(1-r.score/100),v:r.score,r}));
 let svg='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="直近'+list.length+'セットの正答率推移">';
 for(let v of [0,25,50,75,100]){let y=top+ih*(1-v/100);svg+='<line class="grid" x1="'+left+'" y1="'+y+'" x2="'+(W-right)+'" y2="'+y+'"/><text x="32" y="'+(y+4)+'" text-anchor="end">'+v+'%</text>'}
 let ty=top+ih*.3;svg+='<line class="target" x1="'+left+'" y1="'+ty+'" x2="'+(W-right)+'" y2="'+ty+'"/><text x="'+(W-right)+'" y="'+(ty-5)+'" text-anchor="end">目標70%</text>';
 if(points.length>1)svg+='<polyline class="plot" points="'+points.map(p=>p.x+','+p.y).join(' ')+'"/>';
 points.forEach((p,i)=>{svg+='<circle class="point" cx="'+p.x+'" cy="'+p.y+'" r="5"><title>'+esc(new Date(p.r.date).toLocaleString('ja-JP'))+' '+p.v+'%</title></circle>';if(list.length<=7||i%2===0||i===points.length-1)svg+='<text x="'+p.x+'" y="'+(p.y-9)+'" text-anchor="middle">'+p.v+'%</text><text x="'+p.x+'" y="'+(H-14)+'" text-anchor="middle">'+(records.length-list.length+i+1)+'回</text>'});
 return '<div class="chart-wrap">'+svg+'</svg></div>';
}
function setView(next){view=next;document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==next);document.querySelectorAll('.nav').forEach(b=>b.classList.toggle('active',b.dataset.view===(['results','practice'].includes(next)?'home':next)));if(next==='home')home();if(next==='history')history();if(next==='settings')settings();if(next==='practice'){renderQuestion();focusCalculator()}window.scrollTo(0,0)}
function home(){let total=totals(db.attempts),stats=statRows(db.attempts),recent=db.attempts[db.attempts.length-1];
 $('home').innerHTML=examSchedule()+'<div class="home-grid"><section class="panel hero"><h2>'+(db.nickname?esc(db.nickname)+'、':'')+'今日も<br><strong>一緒に解いてみよう。</strong></h2><p class="detail">苦手な実技を20問ずつ。資料の読み取り、家系図、計算を練習しよう。</p><div class="row">'+(session?'<button class="primary" id="resume">中断した演習を再開</button><button class="secondary" id="new">新しい20問</button>':'<button class="primary" id="new">20問の演習を開始　→</button>')+'<button class="secondary" id="weak">苦手優先 20問</button><button class="secondary" id="docs">資料・家系図 20問</button><button class="secondary" id="stock">株価指標 20問</button></div></section><section class="panel"><div class="card-title"><h3>総合成績</h3><button class="secondary small" id="goHistory">詳細 →</button></div><div class="metrics"><div class="metric"><span>累計正答率</span><b>'+(total.n?pct(total.c,total.n)+'%':'—')+'</b></div><div class="metric"><span>演習セット</span><b>'+db.attempts.length+'</b></div><div class="metric"><span>直近の正答率</span><b>'+(recent?recent.score+'%':'—')+'</b></div></div><p class="muted tiny">目標：20問中14問正解（70%）。本番の合格判定とは異なる独自目安。</p><div class="message-head"><b>ノクチルからの一言</b><button class="secondary small" id="reroll">ほかの一言</button></div><div id="homeMsg">'+randomMessage('home')+'</div></section></div><section class="panel lower"><h3>分野別トレーニング</h3><div class="group-list">'+GROUPS.map((g,i)=>'<button class="group-button" data-group="'+i+'"><b>'+g+'</b><span>'+(stats[i].n?stats[i].c+'/'+stats[i].n+'問正解・'+pct(stats[i].c,stats[i].n)+'%':'未演習')+'</span><div class="mini-bar"><i style="width:'+pct(stats[i].c,stats[i].n)+'%"></i></div><span>20問演習 →</span></button>').join('')+'</div></section><section class="panel lower"><h3>正答率の推移</h3>'+trend(db.attempts)+'</section>';
 bindExamSchedule();$('new').onclick=()=>start('mixed');if($('resume'))$('resume').onclick=()=>setView('practice');$('weak').onclick=()=>start('weak');$('docs').onclick=()=>start('docs');$('stock').onclick=()=>start('stock');$('reroll').onclick=()=>$('homeMsg').innerHTML=randomMessage('home');$('goHistory').onclick=()=>setView('history');$('home').querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>start('group',Number(b.dataset.group)));
}
function weightedOrder(arr){
 const stats={};
 db.attempts.forEach(r=>r.answers.forEach(a=>{
  const ids=[...new Set([a.id,...(Array.isArray(a.concepts)&&needsReview(a)?a.concepts:[])])];
  ids.forEach(id=>{const t=stats[id]||(stats[id]={n:0,review:0,last:false});t.n++;t.review+=needsReview(a)?1:0;t.last=needsReview(a)});
 }));
 // Prioritize recent uncertain/wrong answers, including correct guesses.
 return arr.map(t=>{let a=stats[t.id],w=a?1+5*a.review/a.n:2;return {t,priority:a?.last?1:0,k:Math.pow(Math.random(),1/w)}}).sort((a,b)=>b.priority-a.priority||b.k-a.k).map(x=>x.t);
}
function take(pool,n,weak=false){let out=[];while(out.length<n){let order=weak?weightedOrder(pool):shuffle(pool);out.push(...order.slice(0,n-out.length))}return out}
function start(mode,group){if(session&&!confirm('中断中の演習を破棄して新しい20問を開始しますか？'))return;
 let templates;if(mode==='group')templates=take(T.filter(t=>t.group===group),LIMIT);
 else if(mode==='stock')templates=take(T.filter(t=>['per','pbr','yield','payout','docStock','docStockStatements'].includes(t.id)),LIMIT);
 else if(mode==='docs'){templates=shuffle([...take(T.filter(t=>t.id.startsWith('doc')),14),...take(T.filter(t=>t.id.startsWith('family')),6)])}
 else{templates=[];QUOTA.forEach((n,i)=>{let pool=T.filter(t=>t.group===i),must=pool.filter(t=>t.id.startsWith(i===5?'family':'doc')),selected=i===2&&mode==='mixed'?[pool.find(t=>t.id==='docStockStatements')]:take(must,i===5?2:1,mode==='weak');templates.push(...selected,...take(pool.filter(t=>!selected.includes(t)),n-selected.length,mode==='weak'))});templates=shuffle(templates)}
 // Ensure distinct generated questions within a round, even when concept repeats.
 let seen=new Set(),questions=templates.map(t=>{let x;for(let k=0;k<40;k++){x=generate(t);let sig=x.stem+x.data+JSON.stringify(x.visual||null)+String(x.ans);if(!seen.has(sig)){seen.add(sig);break}}return x});
 session={mode,group,questions,answers:Array(LIMIT).fill(null),drafts:Array(LIMIT).fill(null),index:0,started:Date.now()};save();resetCalc();setView('practice');
}
// Clear calculations only when moving to a different question, not when revealing an answer.
function goToQuestion(index){if(!session||index===session.index)return;session.index=index;resetCalc();save();renderQuestion();focusCalculator();window.scrollTo(0,0)}
function renderQuestion(){if(!session){setView('home');return}let i=session.index,q=session.questions[i],a=session.answers[i],draft=getDraft(i),done=session.answers.filter(a=>a!==null).length,correct=session.answers.filter(a=>a&&a.correct).length;
 $('progressLabel').textContent='第 '+(i+1)+' / '+LIMIT+' 問';$('progressFill').style.width=done/LIMIT*100+'%';$('liveScore').textContent='回答 '+done+'/'+LIMIT+'　正解 '+correct;
 $('questionMap').innerHTML=session.questions.map((_,j)=>{let a=session.answers[j],c=confidenceInfo(a?.confidence);return '<button class="qnum '+(j===i?'now ':'')+(a?(a.correct?'good':'bad'):'')+(c?' confidence-'+c.id:'')+'" data-index="'+j+'" title="'+(a?(a.correct?'正解':'不正解')+(c?'・'+c.label:''):'未回答')+'">'+(j+1)+'</button>'}).join('');
 $('questionMap').querySelectorAll('button').forEach(b=>b.onclick=()=>goToQuestion(Number(b.dataset.index)));
 $('questionPanel').innerHTML='<span class="tag">'+GROUPS[q.group]+(a?' ／ '+esc(q.name):'')+'</span><div class="stem">'+esc(softenProblem(q.stem))+'</div>'+renderVisual(q.visual)+safeData(q.data)+'<div class="options">'+q.options.map((v,j)=>'<button class="option '+(a?(v===q.ans?'correct':v===a.value?'wrong':''):draft===j?'selected':'')+'" data-opt="'+j+'" aria-pressed="'+(a?v===a.value:draft===j)+'" '+(a?'disabled':'')+'><span class="index">'+(j+1)+'</span><span>'+ansText(v,q.unit)+'</span></button>').join('')+'</div>'+(a?'<div class="detailbox"><div class="answer-heading"><h3 class="'+(a.correct?'good-text':'bad-text')+'">'+(a.correct?'○ 正解！':'× 不正解')+'　答え：'+ansText(q.ans,q.unit)+'</h3>'+confidenceBadge(a)+'</div>'+(a.correct&&needsReview(a)?'<p class="review-note">正解ですが、自信がなかったので苦手優先演習にも入ります。</p>':'')+explanation(q)+'</div>'+messageCard(CHARACTERS[a.character??0]||CHARACTERS[0],a.correct?'correct':'wrong',a.messageIndex??0):confidencePicker(draft))+'<div class="row"><button id="prev" class="secondary" '+(i===0?'disabled':'')+'>← 前へ</button><span class="spacer"></span><button class="secondary" id="skip" '+(a?'hidden':'')+'>後で解く</button><button id="next" class="primary">'+(i===LIMIT-1?'結果へ':'次の問題 →')+'</button></div>';
 $('questionPanel').querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{if(selectDraft(i,Number(b.dataset.opt)))renderQuestion()});
 $('questionPanel').querySelectorAll('[data-confidence]').forEach(b=>b.onclick=()=>{if(finalizeAnswer(i,b.dataset.confidence))renderQuestion()});
 $('prev').onclick=()=>{if(i>0)goToQuestion(i-1)};
 function next(){if(i<LIMIT-1){goToQuestion(i+1)}else if(done<LIMIT){let j=session.answers.findIndex(a=>a===null);if(confirm('未回答が'+(LIMIT-done)+'問あります。未回答の問題に戻りますか？')){goToQuestion(j)}else complete()}else complete()}
 $('next').onclick=next;$('skip').onclick=next;
}
function complete(){let unanswered=session.answers.filter(a=>a===null).length;if(unanswered&&!confirm('未回答'+unanswered+'問を不正解として採点しますか？'))return;
 let answers=session.questions.map((q,i)=>({id:q.id,group:q.group,name:q.name,stem:q.stem,data:q.data,visual:q.visual,why:q.why,steps:q.steps,concepts:q.concepts,ans:q.ans,unit:q.unit,value:session.answers[i]?.value??null,correct:!!session.answers[i]?.correct,confidence:confidenceInfo(session.answers[i]?.confidence)?.id??null}));
 let score=pct(answers.filter(a=>a.correct).length,LIMIT),r={date:Date.now(),mode:session.mode,group:session.group,score,answers};db.attempts.push(r);session=null;save();setView('results');renderResults(r)}
function renderResults(r){let correct=r.answers.filter(a=>a.correct).length,review=r.answers.filter(needsReview),cs=confidenceStats(r.answers);
 $('results').innerHTML='<div class="result-grid"><section class="panel"><h3>20問の演習結果</h3><div class="score-big">'+correct+'<small> / 20問</small>　'+r.score+'<small>%</small></div><p class="'+(r.score>=70?'good-text':'muted')+'">'+(r.score>=70?'学習目標70%クリア！':'学習目標70%まであと'+Math.max(0,14-correct)+'問')+'</p><section class="confidence-summary"><h4>自信度と復習対象</h4><div class="confidence-metrics">'+CONFIDENCE.map(c=>'<div class="'+c.id+'"><span>'+c.icon+' '+c.label+'</span><b>'+cs[c.id]+'問</b></div>').join('')+'</div><p>根拠を持って正解：<b>'+cs.solid+'問</b> ／ 復習対象：<b>'+review.length+'問</b></p>'+(cs.unknown?'<p class="muted tiny">自信度未記録：'+cs.unknown+'問（旧履歴・未回答を含む）</p>':'')+'</section><div class="message-head"><b>ノクチルからの一言</b></div><div class="char-stack">'+resultMessages(r.score,r.date)+'</div><div class="row section-space"><button class="primary" id="again">次の20問</button><button class="secondary" id="retryWeak">苦手優先演習</button><button class="secondary" id="backHome">ホームへ</button></div></section><section class="panel"><h3>今回の分野別正答率</h3>'+radar(statRows([r]))+bars(statRows([r]))+'</section></div><section class="panel lower"><h3>今回の解き直しリスト（'+review.length+'問）</h3><p class="muted tiny">不正解に加えて、自信なし・勘で正解した問題も復習します。</p>'+(review.length?'<div class="result-list">'+review.map(a=>'<details class="review"><summary><span class="'+(a.correct?'good-text':'bad-text')+'">'+(a.correct?'○ 正解・要復習':'× 不正解')+'</span>　'+esc(a.name)+'　'+confidenceBadge(a)+'</summary><p>'+esc(softenProblem(a.stem))+'</p>'+renderVisual(a.visual)+safeData(a.data)+'<p>回答：'+(a.value===null?'未回答':ansText(a.value,a.unit))+' ／ 正解：'+ansText(a.ans,a.unit)+'</p>'+explanation(a)+'</details>').join('')+'</div>':'<div class="empty">今回の復習対象はありません。</div>')+'</section>';
 $('again').onclick=()=>start('mixed');$('retryWeak').onclick=()=>start('weak');$('backHome').onclick=()=>setView('home');
}
function history(){let st=statRows(db.attempts),t=totals(db.attempts),last=db.attempts.slice(-30),modeName=r=>r.mode==='weak'?'苦手優先':r.mode==='docs'?'資料・家系図':r.mode==='stock'?'株価指標':r.mode==='group'?GROUPS[r.group]:'総合';
 $('history').innerHTML='<div class="card-title"><div><h2>学習記録</h2><p class="muted">20問の完了ごとに成績を保存します。</p></div><button class="secondary" id="export">バックアップ</button></div><div class="metrics"><div class="metric"><span>累計正答率</span><b>'+(t.n?pct(t.c,t.n)+'%':'—')+'</b></div><div class="metric"><span>累計回答（未回答は不正解）</span><b>'+t.n+'問</b></div><div class="metric"><span>累計正解</span><b>'+t.c+'問</b></div></div><div class="result-grid"><section class="panel"><h3>正答率の推移（直近15セット）</h3>'+trend(db.attempts)+'</section><section class="panel"><h3>全期間の分野別正答率</h3>'+radar(st)+bars(st)+'</section></div><section class="panel lower"><h3>演習履歴（直近30件）</h3>'+(last.length?'<table class="history-table"><thead><tr><th>日時</th><th>モード</th><th>正解</th><th>正答率</th><th>復習対象</th><th>詳細</th></tr></thead><tbody>'+last.map((r,i)=>'<tr><td>'+esc(new Date(r.date).toLocaleString('ja-JP'))+'</td><td>'+modeName(r)+'</td><td>'+r.answers.filter(a=>a.correct).length+'/20</td><td>'+esc(r.score)+'%</td><td>'+r.answers.filter(needsReview).length+'問</td><td><button class="secondary small" data-result="'+(db.attempts.length-last.length+i)+'">確認</button></td></tr>').reverse().join('')+'</tbody></table>':'<div class="empty">まだ記録がありません。</div>')+'</section>';
 $('history').querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>{setView('results');renderResults(db.attempts[Number(b.dataset.result)])});$('export').onclick=exportData;
}
function exportData(){let blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='noctil-fp3-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function avatarSettings(){return '<section class="panel lower"><h3>ノクチルの設定</h3><form id="nicknameForm" class="nickname-form"><label>呼び名<input id="nicknameInput" type="text" maxlength="30" placeholder="お好きな呼び名" value="'+esc(db.nickname)+'"></label><button type="submit" class="secondary small">保存</button></form><h4>画像設定</h4><p class="muted">4人それぞれに好きな画像を登録できます。画像はこのブラウザ内だけに保存され、外部には送信されません。</p><div class="avatar-grid">'+CHARACTERS.map(c=>'<div class="avatar-setting '+c.id+'">'+avatar(c)+'<b>'+esc(c.name)+'</b><label class="secondary small" for="avatar-'+c.id+'">画像を選ぶ</label><input type="file" id="avatar-'+c.id+'" accept="image/png,image/jpeg,image/webp" hidden><button class="secondary small" data-remove-avatar="'+c.id+'" '+(db.avatars[c.id]?'':'disabled')+'>画像を外す</button></div>').join('')+'</div></section>'}
async function resizeAvatar(file){if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error('type');
 let url=URL.createObjectURL(file);try{let img=new Image();img.src=url;await img.decode();let canvas=document.createElement('canvas'),size=256;canvas.width=size;canvas.height=size;let ctx=canvas.getContext('2d'),crop=Math.min(img.naturalWidth,img.naturalHeight);if(!crop)throw Error('size');ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.drawImage(img,(img.naturalWidth-crop)/2,(img.naturalHeight-crop)/2,crop,crop,0,0,size,size);let data=canvas.toDataURL('image/jpeg',.82);if(!validAvatar(data))throw Error('data');return data}finally{URL.revokeObjectURL(url)}}
function settings(){$('settings').innerHTML='<h2>設定</h2><div class="settings-grid"><section class="panel"><h3>学習データ</h3><p>学習履歴と中断した演習は、このブラウザ内に保存されます。別のブラウザとは自動同期されません。</p><div class="row"><button id="backup" class="secondary">JSONを書き出す</button><label class="secondary" for="importFile">JSONを読み込む</label><input type="file" id="importFile" accept=".json,application/json" hidden></div><div class="section-space"><button class="secondary danger" id="erase">全学習データを削除</button></div></section><section class="panel"><h3>教材について</h3><ul class="listnote"><li>全'+T.length+'種類の出題パターンから毎回20問。</li><li>総合：ライフ3・リスク2・金融4・税5・不動産3・相続3問。資料・家系図を必ず含みます。</li><li>日本FP協会の実技対策用の補助教材。法令は2026年4月1日基準を想定。</li><li>試験日・開始時刻・試験会場は演習タブで変更できます。</li><li>問題に明示した簡略条件で計算してください。</li></ul><div class="statusnote">％キーなし電卓を搭載。掛け算の順序を意識し、括弧が必要なら途中結果を分けて計算してください。</div></section></div>'+avatarSettings();$('nicknameForm').onsubmit=e=>{e.preventDefault();let before=db.nickname;db.nickname=cleanNickname($('nicknameInput').value);if(!save())db.nickname=before;else settings()};CHARACTERS.forEach(c=>{$('avatar-'+c.id).onchange=async e=>{if(!e.target.files.length)return;try{db.avatars[c.id]=await resizeAvatar(e.target.files[0]);save();settings()}catch(err){alert('PNG・JPEG・WebP（20MB以下）の画像を選んでください。')}}});$('settings').querySelectorAll('[data-remove-avatar]').forEach(b=>b.onclick=()=>{delete db.avatars[b.dataset.removeAvatar];save();settings()});$('backup').onclick=exportData;$('erase').onclick=()=>{if(confirm('全記録と中断中の問題を消去しますか？ この操作は取り消せません。')){db={attempts:[],active:null,avatars:db.avatars,exams:db.exams,nickname:db.nickname};session=null;save();settings()}};$('importFile').onchange=async e=>{try{let d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d.attempts)||d.attempts.some(r=>!Array.isArray(r.answers)||r.answers.length!==20||!Number.isFinite(r.score)||r.answers.some(a=>!Number.isInteger(a.group)||a.group<0||a.group>5||typeof a.correct!=='boolean'))||d.active&&(!Array.isArray(d.active.questions)||d.active.questions.length!==20||!Array.isArray(d.active.answers)))throw Error('invalid');if(confirm('現在の記録をバックアップの内容に置き換えますか？')){db={attempts:d.attempts,active:null,avatars:d.avatars?cleanAvatars(d.avatars):db.avatars,exams:d.exams?cleanExams(d.exams):db.exams,nickname:typeof d.nickname==='string'?cleanNickname(d.nickname):db.nickname};session=null;save();alert('学習記録を読み込みました（中断中の演習は復元しません）。');setView('home')}}catch(err){alert('有効なバックアップファイルではありません。')}finally{e.target.value=''}}}
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>setView(b.dataset.view));$('pause').onclick=()=>setView('home');$('finish').onclick=complete;
// Standard four-function, immediate-execution calculator, no percent key.
let calc={entry:'0',stored:null,op:null,fresh:false,error:false};
const keys=['±','AC','BS','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','00','.','='];
$('calcKeys').innerHTML=keys.map(k=>'<button class="calc-key '+(k==='='?'equals':['÷','×','−','+'].includes(k)?'op':['±','AC','BS'].includes(k)?'action':'')+'" data-key="'+k+'" aria-label="'+k+'">'+k+'</button>').join('');
function commaEntry(value){return String(value).replace(/^(-?)(\d+)(?=\.|$)/,(_,neg,digits)=>neg+digits.replace(/\B(?=(\d{3})+(?!\d))/g,','))}
function updateCalc(){let display=$('calcDisplay'),shown=calc.error?'エラー':commaEntry(calc.entry);display.textContent=shown;display.dataset.length=shown.length>16?'long':shown.length>12?'medium':'normal';$('calcExpression').textContent=calc.stored===null||!calc.op?'':commaEntry(calc.stored)+' '+calc.op}
function resetCalc(){calc={entry:'0',stored:null,op:null,fresh:false,error:false};updateCalc()}
// After entering or changing a problem, keyboard input is ready without clicking.
function focusCalculator(){if(view==='practice'&&!$('calcBody').hidden)$('calc').focus({preventScroll:true})}
function calculate(a,b,o){return o==='+'?a+b:o==='−'?a-b:o==='×'?a*b:a/b}
function setEntry(n){if(!Number.isFinite(n)){calc.error=true;calc.entry='0'}else calc.entry=String(Number(n.toPrecision(12)))}
function press(k){if(k==='AC'){resetCalc();return}if(calc.error){resetCalc();if(k==='='||['÷','×','−','+'].includes(k))return}
 if(/^\d+$/.test(k)||k==='.'){if(calc.fresh){calc.entry='0';calc.fresh=false}if(k==='.'&&calc.entry.includes('.'))return;if(calc.entry.length<15){if(k==='.')calc.entry+='.';else if(calc.entry==='0')calc.entry=k==='00'?'0':k;else calc.entry+=k}}
 else if(k==='BS'){if(calc.fresh)calc.fresh=false;calc.entry=calc.entry.slice(0,-1);if(!calc.entry||calc.entry==='-')calc.entry='0'}
 else if(k==='±'){if(Number(calc.entry)!==0)calc.entry=calc.entry.startsWith('-')?calc.entry.slice(1):'-'+calc.entry}
 else if(['÷','×','−','+'].includes(k)){if(calc.stored!==null&&calc.op&&!calc.fresh)setEntry(calculate(calc.stored,Number(calc.entry),calc.op));calc.stored=Number(calc.entry);calc.op=k;calc.fresh=true}
 else if(k==='='&&calc.stored!==null&&calc.op){setEntry(calculate(calc.stored,Number(calc.entry),calc.op));calc.stored=null;calc.op=null;calc.fresh=true}updateCalc()}
$('calcKeys').querySelectorAll('button').forEach(b=>b.onclick=()=>press(b.dataset.key));
$('calc').addEventListener('click',e=>{if(!e.target.closest('button'))$('calc').focus()});
$('calc').addEventListener('keydown',e=>{let m={'*':'×','/':'÷','-':'−','+':'+','Enter':'=','=':'=','Backspace':'BS','Delete':'AC','Escape':null},k=m[e.key]??e.key;if(e.key==='Escape'){document.activeElement.blur();return}if(keys.includes(k)){e.preventDefault();press(k)}});
$('calcToggle').onclick=()=>{let hidden=$('calcBody').hidden=!$('calcBody').hidden;$('calcToggle').textContent=hidden?'開く':'折りたたむ';$('calcToggle').setAttribute('aria-expanded',String(!hidden))};document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{$('calc').dataset.size=b.dataset.size;document.querySelectorAll('[data-size]').forEach(c=>c.classList.toggle('selected',b===c))});
// Remove retired question families from unfinished exercises without changing answered questions or old scores.
function replaceRetiredQuestions(){
 if(!session||!Array.isArray(session.questions)||!Array.isArray(session.answers))return;
 const pool=T.filter(t=>t.id==='docStock'||t.id==='docStockStatements');
 if(!pool.length)return;
 const signature=q=>q.stem+q.data+JSON.stringify(q.visual||null)+String(q.ans);
 const seen=new Set(session.questions.filter(q=>q&&q.id!=='docStockDividend').map(signature));
 let changed=false;
 session.questions.forEach((q,i)=>{
  if(q?.id!=='docStockDividend'||session.answers[i]!=null)return;
  let next;for(let attempt=0;attempt<40;attempt++){next=generate(P(pool));if(!seen.has(signature(next)))break}
  seen.add(signature(next));session.questions[i]=next;
  if(Array.isArray(session.drafts))session.drafts[i]=null;
  changed=true;
 });
 if(changed)save();
}
replaceRetiredQuestions();
setView('home');resetCalc();setInterval(refreshExamCounts,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshExamCounts()});
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(console.warn);
