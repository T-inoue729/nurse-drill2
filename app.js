const m=document.getElementById('m'),K='nurse-drill';
let rec={};try{rec=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(rec))}catch(e){}};
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function el(t,s,f){const e=document.createElement(t);e.textContent=s;if(f)e.onclick=f;m.append(e);return e}
let snd=rec.snd!==false,ac;
function beep(ok){if(!snd)return;try{ac=ac||new AudioContext();(ok?[660,880,1320]:[220,160]).forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.1;o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.2)})}catch(e){}}
function stamp(t,c){const d=document.createElement('div');d.className='stamp '+c;d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),900)}
function confetti(n){for(let i=0;i<n;i++){const d=document.createElement('i');d.className='cf';d.style.cssText=`left:${Math.random()*100}vw;background:hsl(${Math.random()*360},80%,55%);animation-delay:${Math.random()*.4}s`;document.body.append(d);setTimeout(()=>d.remove(),2200)}}
function home(){m.textContent='';
 el('p',`習得 ${Q.filter(q=>rec[q[0]]>=2).length} / ${Q.length} 問（2回続けて正解で習得）`);
 for(const u of ['健康の指標','社会保障'])el('button',u,()=>run(mix(Q.filter(q=>q[1]===u))));
 el('button','模擬テスト（10問）',()=>run(mix(Q).slice(0,10),true));
 const w=Q.filter(q=>rec[q[0]]===0);
 if(w.length)el('button',`まちがいの復習（${w.length}問）`,()=>run(mix(w)));
 const h=Q.filter(q=>rec[q[0]]===1);
 if(h.length)el('button',`あと1回で習得（${h.length}問）`,()=>run(mix(h)));
 el('small','統計は令和7年人口動態統計（確定数）。制度は2026年12月時点。');
 const b=el('button',`効果音：${snd?'あり':'なし'}`,()=>{snd=!snd;rec.snd=snd;save();home()});
}
function run(list,test,i=0,score=0,miss=[],streak=0){m.textContent='';scrollTo(0,0);
 if(i>=list.length){el('p',`${list.length}問中 ${score}問正解`).className='big';
  el('p',score===list.length?'全問正解！お見事です。':score>=list.length*.7?'よくできました。まちがいをつぶしましょう。':'解説を思い出して、もう一度挑戦しましょう。');
  if(score===list.length)confetti(90);
  if(miss.length)el('button',`まちがえた${miss.length}問だけやり直す`,()=>run(mix(miss)));
  el('button','同じ範囲をもう一度（順番を入れかえ）',()=>run(mix(list),test));
  el('button','はじめに戻る',home);return}
 const [id,u,text,ch,ans,ex]=list[i],pick=new Set(),btn=[];let tries=0,go,again;
 el('p',`${u}　${i+1} / ${list.length}`+(streak>1?`　${streak}問連続正解中`:''));el('p',text).className='q';
 const think=el('button','まず自分で答えを考えよう（タップで選択肢を表示）',()=>{think.remove();box.hidden=false});think.className='think';
 const box=el('div','');box.hidden=true;
 for(const k of mix(ch.map((_,k)=>k))){const b=el('button',ch[k],()=>{
   if(ans.length<2){pick.clear();pick.add(k);judge();return}
   pick.has(k)?pick.delete(k):pick.size<2&&pick.add(k);
   b.classList.toggle('sel',pick.has(k));go.disabled=pick.size!==2});btn[k]=b;box.append(b)}
 if(ans.length>1){go=el('button','2つ選んで答え合わせ',judge);go.disabled=true;box.append(go)}
 const quit=el('button','中断して戻る',home);
 function judge(){const ok=pick.size===ans.length&&ans.every(a=>pick.has(a));
  if(!tries){rec[id]=ok?(rec[id]||0)+1:0;save()}
  beep(ok);stamp(ok?'○':'×',ok?'good':'bad');
  if(!ok&&!tries&&!test){tries=1;const n=ans.filter(x=>pick.has(x)).length;
   box.classList.add('shake');setTimeout(()=>box.classList.remove('shake'),500);
   btn.forEach((b,k)=>{b.classList.remove('sel');if(pick.has(k)){if(ans.length<2){b.disabled=true;b.classList.add('ng')}}});
   pick.clear();if(go)go.disabled=true;
   again=el('p',ans.length>1?`惜しい！選んだ2つのうち正しいのは${n}つです。もう一度選んでください。`:'惜しい！もう一度だけ挑戦できます。');box.prepend(again);return}
  const first=ok&&!tries;if(first&&(streak+1)%5===0)confetti(50);
  go&&go.remove();again&&again.remove();quit.remove();
  btn.forEach((b,k)=>{b.disabled=true;b.classList.remove('sel','ng');if(ans.includes(k)){b.classList.add('ok');b.textContent='○ '+b.textContent}else if(pick.has(k)){b.classList.add('ng');b.textContent='× '+b.textContent}});
  el('p',(first?'正解！ ':ok?'2回目で正解。 ':'不正解。 ')+ex);
  el('button','次へ',()=>run(list,test,i+1,score+first,first?miss:[...miss,list[i]],first?streak+1:0));el('button','中断して戻る',home)}
}
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
