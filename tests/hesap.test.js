const test=require('node:test'),assert=require('node:assert'),St=require('../src/stats.js'),V=require('./referans.json');
const yakin=(a,b,ad)=>assert.ok(Math.abs(a-b)<=1e-4+Math.abs(b)*1e-4,`${ad}: uygulama ${a}, doğrusu ${b}`);
const hesap={mwu:g=>St.mwu(...g),welch:g=>St.welch(...g),kw:g=>St.kw(g),anova:g=>St.anova(g),sw:x=>St.sw(x),chi:O=>St.chi(O),fisher:O=>({p:St.fisher(O)}),spearman:g=>St.corr(...g,'Spearman'),
 ozet:x=>({ort:St.mean(x),ss:St.sd(x),q1:St.q(x,.25),med:St.q(x,.5),q3:St.q(x,.75)}),
 logit:({x1,x2,y})=>{const m=St.logreg([{name:'a',cols:[x1],labels:['']},{name:'b',cols:[x2],labels:['']}],y,false,.1),[a,b]=m.rows.map(r=>r.c[0]);return{b1:a.b,b2:b.b,s1:a.s,s2:b.s,p1:a.p,dev:m.dev,X2:m.X2}}};
for(const tur of Object.keys(hesap))test(`${tur}: SciPy/statsmodels ile aynı`,()=>{const D=V.filter(v=>v.tur===tur);assert.ok(D.length>=20);D.forEach((v,i)=>{const s=hesap[tur](v.girdi);for(const k in v.cikti)yakin(s[k],v.cikti[k],`${tur} #${i} ${k}`)})});
const s=(h,m=0)=>(h*60+m)/1440,kisi={bt:s(23),lt:10,up:s(7),h:8,p5a:0,p5:Array(9).fill(0),p6:0,p7:0,p8:0,p9:0},b=(o,i)=>St.puki({...kisi,...o}).b[i];
test('PUKİ: kusursuz uyku 0 puan',()=>assert.equal(St.puki(kisi).t,0));
test('PUKİ: en kötü durum 21 puan',()=>assert.equal(St.puki({bt:s(22),lt:90,up:s(10),h:3,p5a:3,p5:Array(9).fill(3),p6:3,p7:3,p8:3,p9:3}).t,21));
test('PUKİ: uyku süresi sınırları',()=>[[7.1,0],[7,1],[6,1],[5.9,2],[5,2],[4.9,3]].forEach(([h,p])=>assert.equal(b({h},2),p,h+' saat')));
test('PUKİ: uykuya dalma sınırları',()=>[[15,0],[16,1],[30,1],[31,2],[60,2],[61,3]].forEach(([lt,x])=>assert.equal(b({lt},1),Math.ceil(x/2),lt+' dk')));
test('PUKİ: etkinlik tam sınırda doğru yuvarlanır',()=>{for(let g=0;g<48;g++)for(const saat of[4,5,8,10])for(const[o,p]of[[.85,0],[.75,1],[.65,2],[.64,3]])assert.equal(b({bt:g/48,up:(g/48+saat/24)%1,h:saat*o},3),p,`yatış ${g/2}, ${saat} saat, %${o*100}`)});
test('PUKİ: gece yarısını geçen yatış',()=>assert.equal(b({bt:s(1,30),up:s(9),h:7.5},3),0));
test('PUKİ: uyku bozukluğu sınırları',()=>[[0,0],[1,1],[9,1],[10,2],[18,2],[19,3],[27,3]].forEach(([t,p])=>{const a=Array(9).fill(0);for(let i=0;i<t;i++)a[i%9]++;assert.equal(b({p5:a},4),p,t+' puan')}));
test('Dunn: düzeltilmiş p hiçbir zaman 1i aşmaz ve ham p x karşılaştırma sayısıdır',()=>V.filter(v=>v.tur==='kw').forEach(v=>{const k=St.kw(v.girdi),m=v.girdi.length*(v.girdi.length-1)/2;k.prs.forEach(x=>assert.ok(Math.abs(x.adj-Math.min(1,x.p*m))<1e-12))}));
test('Geriye doğru eleme: kalan değişkenlerin hepsi sınırın altında',()=>V.filter(v=>v.tur==='logit').forEach(({girdi:{x1,x2,y}})=>{const m=St.logreg([{name:'a',cols:[x1],labels:['']},{name:'b',cols:[x2],labels:['']}],y,true,.1);m.rows.forEach(r=>assert.ok(r.p<=.1));m.steps.forEach(r=>assert.ok(r.p>.1))}));
