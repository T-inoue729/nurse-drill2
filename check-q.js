// 使い方: node check-q.js q.js app.js
const fs=require('fs'),vm=require('vm');const [qf,af]=process.argv.slice(2);
const src=fs.readFileSync(qf||'q.js','utf8');const ctx={};vm.createContext(ctx);vm.runInContext(src+';this.Q=Q;this.VER=typeof VER!=="undefined"?VER:null;this.ASOF=typeof ASOF!=="undefined"?ASOF:null',ctx);
const Q=ctx.Q,err=[],ids=new Set(),pos={},units={};
Q.forEach(q=>{const[id,u,t,c,a,e,n,bs]=q;if(bs!==undefined&&bs!=='stat'&&bs!=='seido')err.push(id+' 基準の値が不正');if(ids.has(id))err.push('id重複 '+id);ids.add(id);units[u]=(units[u]||0)+1;
 if(c.length!==4||new Set(c).size!==4)err.push(id+' 選択肢が4つの異なる文ではない');
 if(!a.length||a.some(x=>!(x>=0&&x<c.length)))err.push(id+' 正解位置が範囲外');
 if(/2つ選べ/.test(t)&&a.length!==2)err.push(id+' 「2つ選べ」と正解数が不一致');
 if(!/2つ選べ/.test(t)&&a.length!==1)err.push(id+' 単一回答なのに正解が複数');
 if(!e||!e.trim())err.push(id+' 解説が空');
 if(!n||n.length!==c.length||n.some(x=>!x||!x.trim()))err.push(id+' 選択肢ごとの解説の欠け・個数ずれ');
 a.forEach(x=>pos[x+1]=(pos[x+1]||0)+1)});
const tx=Q.map(q=>q[2]);if(new Set(tx).size!==tx.length)err.push('問題文の重複');
if(!ctx.VER)err.push('VER がない');if(!ctx.ASOF)err.push('ASOF がない');
if(af){const a=fs.readFileSync(af,'utf8');if(/\['[^']+','[^']+','[^']+'[^\]]*\]\)el/.test(a)||/for\(const u of \[/.test(a))err.push('app.js に単元リストの直書きがある')}
console.log('問題数',Q.length,'単元',JSON.stringify(units),'\n正解位置の分布(書き方の偏り・表示時はシャッフル)',JSON.stringify(pos),'\n版',ctx.VER);
console.log(err.length?'エラー '+err.length+'件\n'+err.join('\n'):'エラー0件');process.exit(err.length?1:0);
