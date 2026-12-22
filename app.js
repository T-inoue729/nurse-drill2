const m=document.getElementById('m'),K='nurse-drill';
function sanitize(o){if(!o||typeof o!=='object'||Array.isArray(o))throw 0;const r={},ids=new Set(Q.map(q=>q[0]));
 if(typeof o.snd==='boolean')r.snd=o.snd;
 for(const k of ids)if(Number.isInteger(o[k])&&o[k]>=0)r[k]=o[k];
 if(o.st&&typeof o.st==='object'){r.st={};for(const k of ids){const s=o.st[k];if(Array.isArray(s)&&s.length===2&&s.every(Number.isFinite)&&s[0]<=s[1])r.st[k]=[s[0],s[1]]}}
 if(o.dt&&typeof o.dt==='object'){r.dt={};for(const k of ids)if(Number.isFinite(o.dt[k]))r.dt[k]=o.dt[k]}
 if(Array.isArray(o.tests))r.tests=o.tests.filter(t=>t&&typeof t.d==='string'&&Number.isFinite(t.score)&&Number.isFinite(t.n)).slice(-30).map(t=>({d:t.d,score:t.score,n:t.n,sec:Number.isFinite(t.sec)?t.sec:0}));
 if(!('snd' in r)&&!Object.keys(r).some(k=>ids.has(k))&&!(r.st&&Object.keys(r.st).length)&&!(r.dt&&Object.keys(r.dt).length)&&!(r.tests&&r.tests.length)&&Object.keys(o).length)throw 0;return r}
let rec={};try{rec=sanitize(JSON.parse(localStorage.getItem(K)))}catch(e){rec={}}
let warned=0;const save=()=>{try{localStorage.setItem(K,JSON.stringify(rec))}catch(e){if(!warned){warned=1;alert('学習記録を保存できませんでした。ブラウザの設定をご確認ください。')}}};
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
const live=document.getElementById('live'),UNITS=[...new Set(Q.map(q=>q[1]))];
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function el(t,s,f){const e=document.createElement(t);e.textContent=s;if(f)e.onclick=f;m.append(e);return e}
let snd=rec.snd!==false,ac,deadline=0,tmr,timeUp=false,tStart=0,unans=0,cur={};
const DAY=864e5,STEP=[1,3,7,14,30],due=()=>Q.filter(q=>rec[q[0]]>0&&rec.dt&&rec.dt[q[0]]<=Date.now());
const acc=u=>{let c=0,n=0;Q.filter(q=>q[1]===u).forEach(q=>{const s=rec.st&&rec.st[q[0]];if(s){c+=s[0];n+=s[1]}});return n?`一発正答率 ${Math.round(c/n*100)}%（${n}回答）`:'未学習'};
function beep(ok,lv){if(!snd)return;try{ac=ac||new AudioContext();(ok?[[660,880,1320],[660,880,1320,1760],[523,659,784,1047,1319,1568]][Math.min(lv||0,2)]:[220,160]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)})}catch(e){}}
function stamp(t,c){const d=document.createElement('div');d.setAttribute('aria-hidden','true');d.className='stamp '+c;d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),900)}
function confetti(n){for(let i=0;i<n;i++){const d=document.createElement('i');d.className='cf';d.style.cssText=`left:${Math.random()*100}vw;background:hsl(${Math.random()*360},80%,55%);animation-delay:${Math.random()*.4}s`;document.body.append(d);setTimeout(()=>d.remove(),2200)}}
function home(){try{homeInner()}catch(e){m.textContent='';el('p','表示でエラーが起きました。記録を書き出してから読みこみ直すか、記録を初期化してください。');el('button','学習記録の書き出し・読みこみ',backup);el('button','学習記録を初期化する',()=>{rec={};save();home()})}}
function homeInner(){clearInterval(tmr);deadline=0;m.textContent='';
 el('p',`習得 ${Q.filter(q=>rec[q[0]]>=2).length} / ${Q.length} 問（2回続けて一発正解で習得）`);
 const d=due();if(d.length)el('button',`今日の復習（期限が来た問題 ${d.length}問）`,()=>run(mix(d)));
 for(const u of UNITS)el('button',`${u}　${acc(u)}`,()=>run(mix(Q.filter(q=>q[1]===u))));
 el('button','模擬テスト（10問・10分）',()=>{deadline=Date.now()+6e5;tStart=Date.now();timeUp=false;run(mix(Q).slice(0,10),true)});
 const T=(rec.tests||[]).slice(-5).reverse();if(T.length)el('small','模擬テスト 直近：'+T.map(t=>`${t.d.slice(5)} ${t.score}/${t.n}`).join('、'));
 const w=Q.filter(q=>rec[q[0]]===0);
 if(w.length)el('button',`まちがいの復習（${w.length}問）`,()=>run(mix(w)));
 const h=Q.filter(q=>rec[q[0]]===1);
 if(h.length)el('button',`あと1回で習得（${h.length}問）`,()=>run(mix(h)));
 el('small',`統計は${ASOF.stat}。制度は${ASOF.seido}時点。（版 ${VER}）`);
 el('button','学習記録の書き出し・読みこみ',backup);
 const b=el('button',`効果音：${snd?'あり':'なし'}`,()=>{snd=!snd;rec.snd=snd;save();home()});
 el('button',`派手な演出（紙ふぶき・くす玉・はげまし）：${FX.on()?'あり':'なし'}`,()=>{FX.toggle();home();if(FX.on())FX.pop('🎉 演出オン！')});
}
function run(list,test,i=0,score=0,miss=[],streak=0){m.textContent='';scrollTo(0,0);clearInterval(tmr);cur={score,i,miss};
 if(i<list.length&&test&&deadline){const tm=el('p','');tm.className='tm';const tick=()=>{const l=deadline-Date.now();if(l<=0){clearInterval(tmr);deadline=0;timeUp=true;unans=list.length-cur.i;run(list,test,list.length,cur.score,[...cur.miss,...list.slice(cur.i)],0);return}tm.textContent=`残り ${Math.floor(l/6e4)}:${String(Math.floor(l/1e3)%60).padStart(2,'0')}`};tick();tmr=setInterval(tick,500)}
  if(i>=list.length){deadline=0;if(timeUp){el('p',`⏰ 時間切れ。未解答 ${unans}問は不正解として採点しました。`);timeUp=false}
  if(test){(rec.tests=rec.tests||[]).push({d:new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10),score,n:list.length,sec:Math.min(600,(Date.now()-tStart)/1e3|0)});rec.tests=rec.tests.slice(-30);save()}el('p',`${list.length}問中 ${score}問正解`).className='big';
  el('p',score===list.length?'全問正解！お見事です。':score>=list.length*.7?'よくできました。まちがいをつぶしましょう。':'解説を思い出して、もう一度挑戦しましょう。');
  if(score===list.length){FX.big('🎊 全問正解！おめでとう！');beep(true,2)}else if(score>=list.length*.7)FX.pop('👏 よくできました！',3);else FX.oops('🌱 まだまだ伸びる！もう一度！',false);
  if(miss.length)el('button',`まちがえた${miss.length}問だけやり直す`,()=>run(mix(miss)));
  el('button','同じ範囲をもう一度（順番を入れかえ）',()=>{if(test){deadline=Date.now()+6e5;tStart=Date.now()}run(mix(list),test)});
  el('button','はじめに戻る',home);return}
 const [id,u,text,ch,ans,ex,nt,bs]=list[i],pick=new Set(),btn=[];let tries=0,go,again;
 el('p',`${u}　${i+1} / ${list.length}`+(streak>1?`　${streak}問連続正解中`:''));el('p',text).className='q';
 const think=el('button','まず自分で答えを考えよう（タップで選択肢を表示）',()=>{think.remove();box.hidden=false});think.className='think';
 const box=el('div','');box.hidden=true;
 for(const k of mix(ch.map((_,k)=>k))){const b=el('button',ch[k],()=>{
   if(ans.length<2){pick.clear();pick.add(k);judge();return}
   pick.has(k)?pick.delete(k):pick.size<2&&pick.add(k);
   b.classList.toggle('sel',pick.has(k));b.setAttribute('aria-pressed',pick.has(k));go.disabled=pick.size!==2});btn[k]=b;box.append(b)}
 if(ans.length>1){btn.forEach(b=>b.setAttribute('aria-pressed','false'));go=el('button','2つ選んで答え合わせ',judge);go.className='go';go.disabled=true;box.append(go)}
 const quit=el('button','中断して戻る',home);
 const f0=m.querySelector('button');if(f0)f0.focus({preventScroll:true});
 function judge(){const ok=pick.size===ans.length&&ans.every(a=>pick.has(a));
  if(!tries){const s=(rec.st=rec.st||{})[id]=rec.st[id]||[0,0];s[1]++;if(ok)s[0]++;
   if(!test){rec[id]=ok?(rec[id]||0)+1:0;(rec.dt=rec.dt||{})[id]=ok?Date.now()+STEP[Math.min(rec[id]-1,4)]*DAY:Date.now()}save()}
  const lv=ok&&!tries?(streak+1>=5?2:streak+1>=3?1:0):0;beep(ok,lv);stamp(ok?(tries?'△':'○'):'×',ok?'good':'bad');
  const lostStk=streak>=3&&!tries;
  const MSG=['😣 残念…','💪 次はいける！','🔥 もっと頑張れ！','🌱 ここから伸びる！'];
  if(ok){if(!tries)FX.praise(streak+1);else FX.pop('👍 2回目で正解！やればできる！',2)}
  else FX.oops(lostStk?'😢 '+streak+'連続でストップ… 次はいける！':MSG[(Math.random()*4)|0],lostStk);
  if(!ok&&!tries&&!test){tries=1;const n=ans.filter(x=>pick.has(x)).length;
   box.classList.add('shake');setTimeout(()=>box.classList.remove('shake'),500);
   btn.forEach((b,k)=>{b.classList.remove('sel');if(pick.has(k)){if(ans.length<2){b.disabled=true;b.classList.add('ng')}}});
   pick.clear();if(go)go.disabled=true;
   again=el('p',ans.length>1?`惜しい！選んだ2つのうち正しいのは${n}つです。もう一度選んでください。`:'惜しい！もう一度だけ挑戦できます。');box.prepend(again);return}
  const first=ok&&!tries;cur={score:score+first,i:i+1,miss:first?miss:[...miss,list[i]]};
  go&&go.remove();again&&again.remove();quit.remove();
  btn.forEach((b,k)=>{b.disabled=true;b.classList.remove('sel','ng');if(ans.includes(k)){b.classList.add('ok');b.textContent='○ '+b.textContent}else if(pick.has(k)){b.classList.add('ng');b.textContent='× '+b.textContent}});
  if(nt)btn.forEach((b,k)=>{const s=document.createElement('small');s.className='nt';s.textContent=nt[k];b.append(s)});
  {const msg=(first?'正解！ ':ok?'2回目で正解。 ':'不正解。 ')+ex;el('p',msg);if(bs)el('small','基準：'+(bs==='stat'?ASOF.stat:ASOF.seido+'時点の制度'));live.textContent=msg}
  if(!ok&&!test)el('p','💡 この問題は「まちがいの復習」に入ります。解説を読んだ今なら、次はきっといける！').className='hint';
  const nx=el('button','次へ',()=>run(list,test,i+1,score+first,first?miss:[...miss,list[i]],first?streak+1:0));el('button','中断して戻る',home);nx.focus({preventScroll:true})}
}
function backup(){m.textContent='';el('p','学習記録です。コピーして保管し、機種変更のときは貼りつけて読みこめます。');
 const ta=document.createElement('textarea');ta.value=JSON.stringify(rec);ta.rows=8;ta.style.cssText='width:100%;font-size:.8rem';ta.setAttribute('aria-label','学習記録');m.append(ta);
 el('button','コピーする',()=>{ta.select();(navigator.clipboard?navigator.clipboard.writeText(ta.value):Promise.reject()).then(()=>msg.textContent='コピーしました',()=>{try{document.execCommand('copy');msg.textContent='コピーしました'}catch(e){msg.textContent='うまくいかない場合は、手で選んでコピーしてください'}})});
 el('button','この内容を読みこむ（今の記録は上書きされます）',()=>{try{rec=sanitize(JSON.parse(ta.value));save();snd=rec.snd!==false;msg.textContent='読みこみました'}catch(e){msg.textContent='読みこめません。内容を確認してください'}});
 const msg=el('p','');msg.setAttribute('aria-live','polite');el('button','戻る',home)}
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
