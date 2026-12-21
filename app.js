const m=document.getElementById('m'),K='nurse-drill';
let rec={};try{rec=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(rec))}catch(e){}};
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function el(t,s,f){const e=document.createElement(t);e.textContent=s;if(f)e.onclick=f;m.append(e);return e}
function home(){m.textContent='';
 el('p',`習得 ${Q.filter(q=>rec[q[0]]===1).length} / ${Q.length} 問`);
 for(const u of ['保健統計','社会保障'])el('button',u,()=>run(mix(Q.filter(q=>q[1]===u))));
 el('button','模擬テスト（10問）',()=>run(mix(Q).slice(0,10),true));
 const w=Q.filter(q=>rec[q[0]]===0);
 if(w.length)el('button',`まちがいの復習（${w.length}問）`,()=>run(mix(w)));
}
function run(list,test,i=0,score=0){m.textContent='';scrollTo(0,0);
 if(i>=list.length){el('p',`${list.length}問中 ${score}問正解`);el('button','はじめに戻る',home);return}
 const [id,u,text,ch,ans,ex]=list[i],pick=new Set(),btn=[];
 el('p',`${u}　${i+1} / ${list.length}`);el('p',text);
 for(const k of mix([0,1,2,3])){const b=el('button',ch[k],()=>{
   if(ans.length<2){pick.clear();pick.add(k);judge();return}
   pick.has(k)?pick.delete(k):pick.size<2&&pick.add(k);
   b.classList.toggle('sel',pick.has(k));go.disabled=pick.size!==2});btn[k]=b}
 let go;if(ans.length>1){go=el('button','2つ選んで答え合わせ',judge);go.disabled=true}
 const quit=el('button','中断して戻る',home);
 function judge(){const ok=pick.size===ans.length&&ans.every(a=>pick.has(a));
  rec[id]=ok?1:0;save();go&&go.remove();quit.remove();
  btn.forEach((b,k)=>{b.disabled=true;b.classList.remove('sel');if(ans.includes(k)){b.classList.add('ok');b.textContent='○ '+b.textContent}else if(pick.has(k)){b.classList.add('ng');b.textContent='× '+b.textContent}});
  el('p',(ok?'正解。':'不正解。')+ex);
  el('button','次へ',()=>run(list,test,i+1,score+ok));el('button','中断して戻る',home)}
}
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
