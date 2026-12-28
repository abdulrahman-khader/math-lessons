// أشكال شهادة نجم الأسبوع: رسم SVG بالكود (١١٢٣×٧٩٣، ورقة A4 بالعرض)، والنوع في certs.d.ts.
// لإضافة شكل: add('معرّف', 'g2' أو 'g4' أو '' للجميع, 'الاسم', () => الرسم)، فيظهر وحده في «غيّر الشكل».
// لا word-spacing على النص العربي: سفاري يقلب ترتيب الكلمات.
// الخلفية بيضاء دائمًا والزينة خطوط رفيعة: المعلم يطبع كل أسبوع لثلاثة فصول.
const W=1123,H=793;
// ما يُكتب في الشهادة الجاري رسمها
let N='',WK='',CL='',T='',sig='';
// حين يُرسم الشكل شهادةً نهائية: العنوان والفصل الدراسي والعبارتان وعدد الميداليات بدل كلام نجم الأسبوع
let FN=null;
// خط النسخ يرفع الشدّة بعيدًا عن حرفها
const ttl=(kid)=>FN?'شهادة '+(kid?FN.title:FN.title.replace(/\u0651/g,'')):'شهادة نجم الأسبوع';
const say=(i,s)=>FN?FN.words[i]:s;
export const DESIGNS=[];
const add=(id,grade,name,art)=>DESIGNS.push({id,grade,name,art});
const TH="'DecoType Naskh','Noto Naskh Arabic',serif",NS="'Noto Naskh Arabic',serif";
const pt=(cx,cy,r,a)=>`${(cx+r*Math.cos(a)).toFixed(1)} ${(cy+r*Math.sin(a)).toFixed(1)}`;
const star=(x,y,r,f,k=.45,n=5,o='')=>`<path d="M${Array.from({length:n*2},(_,i)=>pt(x,y,i%2?r*k:r,-Math.PI/2+i*Math.PI/n)).join('L')}Z" fill="${f}" ${o}/>`;
const t=(x,y,s,txt,f,w=600,fam=NS,ex='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" font-weight="${w}" font-family="${fam}" text-anchor="middle" direction="rtl" ${ex}>${txt}</text>`;
// اسم الطالب: يصغر إن طال حتى لا يخرج عن إطاره
const nm=(x,y,s,f,w,fam)=>t(x,y,Math.min(s,Math.round(1500/N.length)),N,f,w,fam,'class="cname"');
const gold=(id,x2=1,y2=0)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="#9c6b1a"/><stop offset=".22" stop-color="#e9c86d"/><stop offset=".42" stop-color="#fdf1bd"/><stop offset=".6" stop-color="#d7a53d"/><stop offset=".8" stop-color="#a8741d"/><stop offset="1" stop-color="#eccf7c"/></linearGradient>`;
const defs=`<defs>${gold('g')}${gold('gv',0,1)}${gold('gd',1,1)}<linearGradient id="gt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9e7a6"/><stop offset=".55" stop-color="#dcae49"/><stop offset="1" stop-color="#b9862a"/></linearGradient></defs>`;
// ختم مسنّن بشريط
const seal=(x,y,s,dark,rib)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 34L-52 132L-26 114L-6 136L4 40Z" fill="${rib}"/><path d="M34 34L52 132L26 114L6 136L-4 40Z" fill="${rib}"/><path d="M-28 46L-43 118M28 46L43 118" stroke="url(#g)" stroke-width="4"/>${star(0,0,70,'url(#gd)',.9,36)}<circle r="57" fill="none" stroke="#8a5d14" stroke-width="1.5"/><circle r="50" fill="${dark}" stroke="url(#gv)" stroke-width="4"/>${Array.from({length:14},(_,i)=>{const a=Math.PI*(.62+i*.133)+ (i>6?.0:0);return `<ellipse cx="${(38*Math.cos(a)).toFixed(1)}" cy="${(38*Math.sin(a)).toFixed(1)}" rx="8" ry="3.4" fill="url(#gt)" transform="rotate(${(a*180/Math.PI+62).toFixed(0)} ${(38*Math.cos(a)).toFixed(1)} ${(38*Math.sin(a)).toFixed(1)})"/>`}).join('')}${star(0,0,23,'url(#gt)')}</g>`;
// حزمة خطوط موجية تنتقل بين منحنيين
const waves=(a,b,n,o='.8',w=1)=>`<g fill="none" stroke="url(#gd)" stroke-width="${w}" opacity="${o}">${Array.from({length:n},(_,i)=>{const q=i/(n-1);const v=a.map((x,k)=>(x+(b[k]-x)*q).toFixed(1));return `<path d="M${v[0]} ${v[1]}C${v[2]} ${v[3]} ${v[4]} ${v[5]} ${v[6]} ${v[7]}"/>`}).join('')}</g>`;
const sign=(x,y,c,w=210,h=71)=>t(x,y,18,'معلم المادة',c,500)+t(x,y+29,22,T,c,700)+(sig&&`<image href="${sig}" x="${x-w/2}" y="${y+(h>60?26:32)}" width="${w}" height="${h}" />`);
const body=(x,y,c,sc=1)=>t(x,y,25,say(0,'تقديرًا لاجتهاده ومشاركته الفعّالة وحسن تعامله'),c,500)+t(x,y+40,25,say(1,'مع أطيب الأمنيات بمزيد من النجاح والتميّز'),c,500);

const L2=(x,y,w,c)=>`<path d="M${x-w} ${y}H${x-24}M${x+24} ${y}H${x+w}" stroke="${c}" stroke-width="2"/><path d="M${x} ${y-9}L${x+11} ${y}L${x} ${y+9}L${x-11} ${y}Z" fill="url(#gd)"/>`;
const G='#c39232';
// لون رقم الأسبوع ثابت: الكتابة بلون متدرّج تقصّها بعض الطابعات وإن ظهرت كاملة في PDF
const WG='#99691c';
// كل النصوص معًا: العنوان بالثلث، والاسم بالنسخ حتى يُقرأ بسهولة
// الشهادة النهائية في الأشكال التي نصّها كله في الوسط: الميداليات تحت العبارتين، ثم التوقيع
const mid=(x,c,k,o)=>{const y=o.y??0,m='#4d5058',d='#2c2f36';return t(x,150+y,k?58:o.s??78,ttl(k),c,k?800:400,k?BL:TH)+t(x,(k?200:204)+y,27,FN.term,WG,700)+L2(x,228+y,190,G)+t(x,264+y,23,'في مادة الرياضيات — '+CL,m,600)+t(x,298+y,23,'تُمنح هذه الشهادة للطالب',m,500)+nm(x,366+y,60,c,k?800:700,k?BL:NS)+under(x,394+y,230)+t(x,436+y,26,FN.words[0],d,600)+t(x,473+y,26,FN.words[1],d,600)+medals(FN.n,x,542+y,c,k)+sign(x,608+y,d,160,54)};
const text=(x,c,o={})=>{if(FN)return mid(x,c,0,o);const y=o.y??0;return t(x,150+y,o.s??78,ttl(0),o.t??c,400,TH)+t(x,238+y,64,WK,WG,400,TH)+L2(x,282+y,190,G)+t(x,326+y,24,'في مادة الرياضيات — '+CL,'#4d5058',500)+t(x,372+y,25,'تُمنح هذه الشهادة للطالب','#4d5058',500)+nm(x,452+y,62,c,700,NS)+`<path d="M${x-230} ${486+y}H${x+230}" stroke="${G}" stroke-width="2"/>`+body(x,536+y,'#2c2f36')+sign(x,634+y,'#2c2f36')};
const bg=`<rect width="${W}" height="${H}" fill="#fff"/>`;

const BL="'Baloo Bhaijaan 2',sans-serif";
const kid=(x,c,o={})=>{if(FN)return mid(x,c,1,o);const y=o.y??0;return t(x,150+y,58,ttl(1),c,800,BL)+t(x,222+y,50,WK,o.c2??'#d9952b',800,BL)+L2(x,254+y,180,G)+t(x,302+y,25,'في مادة الرياضيات — '+CL,'#4d5058',600)+t(x,346+y,25,'تُمنح هذه الشهادة للطالب','#4d5058',600)+nm(x,430+y,62,c,800,BL)+`<path d="M${x-230} ${462+y}H${x+230}" stroke="${G}" stroke-width="3" stroke-dasharray="1 11" stroke-linecap="round"/>`+body(x,512+y,'#2c2f36')+sign(x,612+y,'#2c2f36')};
const face=(x,y,s,c='#3a3328')=>`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"><path d="M-17 0q5-8 10 0M7 0q5-8 10 0M-8 9q8 9 16 0"/><g stroke="none" fill="#f7a8a0"><circle cx="-23" cy="9" r="4.5"/><circle cx="23" cy="9" r="4.5"/></g></g>`;
const op=(x,y,s,k,c)=>{const p={'+':'M-9 0H9M0 -9V9','-':'M-9 0H9','×':'M-7 -7L7 7M7 -7L-7 7','÷':'M-9 0H9M0 -8.5V-8M0 8V8.5','=':'M-8 -4H8M-8 4H8'}[k];return `<path transform="translate(${x} ${y}) scale(${s})" d="${p}" stroke="${c}" stroke-width="4" stroke-linecap="round" fill="none"/>`};
// ختم العمليات الأربع
const mseal=(x,y,s,dark,rib)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 34L-52 132L-26 114L-6 136L4 40Z" fill="${rib}"/><path d="M34 34L52 132L26 114L6 136L-4 40Z" fill="${rib}"/>${star(0,0,70,'url(#gd)',.9,36)}<circle r="56" fill="#fff" stroke="${dark}" stroke-width="3"/><path d="M-50 0H50M0 -50V50" stroke="${G}" stroke-width="2"/>${op(-24,-24,1.25,'+',dark)}${op(24,-24,1.25,'-',dark)}${op(-24,24,1.25,'×',dark)}${op(24,24,1.25,'÷',dark)}</g>`;
// مسطرة: علامات على ضلع من ٠ يمينًا
const ruler=(len,n,c,nums=true)=>{let r='';const st=len/(n*10);for(let i=0;i<=n*10;i++)r+=`M${(-i*st).toFixed(1)} 0v${i%10===0?20:i%5===0?14:8}`;let l='';for(let k=1;nums&&k<n;k++)l+=t(-k*10*st,38,16,String(k).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),c,700);return `<path d="${r}" stroke="${c}" stroke-width="1.3"/>${l}`};
// منقلة نصف دائرة
const prot=(r,c)=>{let d='';for(let a=0;a<=180;a+=5){const q=a*Math.PI/180,k=a%30===0?18:a%10===0?12:7;d+=`M${pt(0,0,r,-q)}L${pt(0,0,r-k,-q)}`}return `<g fill="none" stroke="${c}"><path d="M${-r} 0A${r} ${r} 0 0 1 ${r} 0Z" stroke-width="3"/><path d="M${-r*.62} -8A${r*.62} ${r*.62} 0 0 1 ${r*.62} -8Z" stroke-width="1.6"/><path d="${d}" stroke-width="1.3"/></g>`};
const compass=c=>`<g><path d="M-3 -84L-42 62L-46 88L-32 66L6 -80Z" fill="${c}"/><path d="M3 -84L42 62L46 88L32 66L-6 -80Z" fill="url(#gd)"/><path d="M-26 2Q0 16 26 2" fill="none" stroke="${G}" stroke-width="4"/><circle cy="-88" r="13" fill="#fff" stroke="${c}" stroke-width="6"/><rect x="-4" y="-124" width="8" height="24" rx="3" fill="url(#g)"/></g>`;
const cube=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke-linejoin="round" stroke-width="2.6" stroke="${c}"><path d="M0 -40L36 -20L0 0L-36 -20Z" fill="#fbeec8"/><path d="M-36 -20L0 0V42L-36 22Z" fill="#fff"/><path d="M36 -20L0 0V42L36 22Z" fill="#f3d992"/></g>`;
const PI=Math.PI,line=(p)=>'M'+p.map(([a,b])=>a.toFixed(1)+' '+b.toFixed(1)).join('L');
// شريط نقش دقيق: موجات متداخلة على طول الضلع
const band=(len,amp,wl,n,c,w=.9)=>{const k=Math.max(1,Math.round(len/wl));let r='';for(let i=0;i<n;i++){const p=[];for(let x=0;x<=len;x+=3){const u=x/len*k*PI*2;p.push([x,amp*Math.sin(u/2+i*PI/n)*(.62+.38*Math.cos(u))])}r+=line(p)}return `<path d="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`};
const frameBand=(m,...a)=>{const w=W-2*m,h=H-2*m;return `<g transform="translate(${m} ${m})">${band(w,...a)}</g><g transform="translate(${m} ${H-m})">${band(w,...a)}</g><g transform="translate(${m} ${m}) rotate(90)">${band(h,...a)}</g><g transform="translate(${W-m} ${m}) rotate(90)">${band(h,...a)}</g>`};
// وردة نقش هندسية
const rose=(x,y,R,k,n,c,q=.3,w=.8)=>{let r='';for(let i=0;i<n;i++){const p=[];for(let a=0;a<=360;a+=2){const t=a*PI/180,d=R*(1-q+q*Math.cos(k*t+i*2*PI/n));p.push([x+d*Math.cos(t),y+d*Math.sin(t)])}r+=line(p)+'Z'}return `<path d="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`};
const corners=(m,f)=>[[m,m],[W-m,m],[m,H-m],[W-m,H-m]].map(([x,y])=>f(x,y)).join('');
const mir=(g)=>`${g}<g transform="translate(${W} 0) scale(-1 1)">${g}</g>`;
const four=(g)=>mir(g)+`<g transform="translate(0 ${H}) scale(1 -1)">${mir(g)}</g>`;
const rect=(m,c,w,r=0)=>`<rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}" rx="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
// غصنا غار
const laurel=(R,n,c,a0=.18,a1=.86,L=15)=>{let g='';for(const s of [1,-1])for(let i=0;i<n;i++){const a=PI/2-s*(a0+(a1-a0)*i/(n-1))*PI,x=R*Math.cos(a),y=R*Math.sin(a),d=a*180/PI-s*90;for(const o of [-34,34])g+=`<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(d+o).toFixed(0)}) scale(${(L/15*(1-.3*i/n)).toFixed(2)})" d="M0 0Q8 -6 16 0Q8 6 0 0Z" fill="${c}"/>`}
const e=s=>`${(s*R*Math.sin(a1*PI)).toFixed(1)} ${(R*Math.cos(a1*PI)).toFixed(1)}`;return g+`<path d="M0 ${R}A${R} ${R} 0 0 0 ${e(1)}M0 ${R}A${R} ${R} 0 0 1 ${e(-1)}" fill="none" stroke="${G}" stroke-width="1.6"/>`};
// درع بالعمليات الأربع
const shield=(c)=>`<path d="M0 -40C12 -32 24 -30 36 -32V2C36 24 18 38 0 46C-18 38 -36 24 -36 2V-32C-24 -30 -12 -32 0 -40Z" fill="#fff" stroke="${c}" stroke-width="4"/><path d="M0 -33C11 -26 20 -25 30 -26V2C30 20 15 32 0 39C-15 32 -30 20 -30 2V-26C-20 -25 -11 -26 0 -33Z" fill="none" stroke="${G}" stroke-width="1.4"/><path d="M0 -33V39M-30 3H30" stroke="${G}" stroke-width="1.4"/>${op(-15,-12,.72,'+',c)}${op(15,-12,.72,'-',c)}${op(-13,17,.66,'×',c)}${op(13,17,.66,'÷',c)}`;
const crown=(c='url(#gd)')=>`<path d="M-26 10L-32 -14L-15 -3L0 -24L15 -3L32 -14L26 10Z" fill="${c}" stroke="#8a5d14" stroke-width="1" stroke-linejoin="round"/><path d="M-26 14H26" stroke="${G}" stroke-width="4"/><g fill="url(#gd)"><circle cx="-32" cy="-17" r="3.6"/><circle cy="-27" r="4.2"/><circle cx="32" cy="-17" r="3.6"/></g>`;
const under=(x,y,w,c=G)=>`<path d="M${x-w} ${y}Q${x-w*.5} ${y-3} ${x-15} ${y}Q${x-w*.5} ${y+3} ${x-w} ${y}ZM${x+w} ${y}Q${x+w*.5} ${y-3} ${x+15} ${y}Q${x+w*.5} ${y+3} ${x+w} ${y}Z" fill="${c}"/><path d="M${x} ${y-7}L${x+8} ${y}L${x} ${y+7}L${x-8} ${y}Z" fill="url(#gd)"/>`;
// ميدالية بلا شريط: ختم بارز
const medal=(x,y,s,c,inner)=>`<g transform="translate(${x} ${y}) scale(${s})">${star(0,0,60,'url(#gd)',.93,44)}<circle r="51" fill="#fff" stroke="#8a5d14" stroke-width="1"/>${rose(0,0,50,16,4,G,.13,.8)}<circle r="35" fill="#fff" stroke="${c}" stroke-width="2.4"/>${inner}</g>`;
const ops4=c=>`<path d="M-31 0H31M0 -31V31" stroke="${G}" stroke-width="1.4"/>${op(-14,-14,.78,'+',c)}${op(14,-14,.78,'-',c)}${op(-14,14,.72,'×',c)}${op(14,14,.72,'÷',c)}`;
// النص الرسمي: توقيع يسارًا، ختم وسطًا، المادة والصف يمينًا
const formal=(c,o={})=>{const x=561,y=o.y??0,k=o.kid,cl=CL,m='#4d5058',d='#2c2f36',f=o.fx??258;
return t(x,212+y,k?58:o.s??84,ttl(k),o.t??c,k?800:400,k?BL:TH)+(FN?t(x,274+y,28,FN.term,WG,700):t(x,(k?274:284)+y,k?42:56,WK,o.w??WG,k?800:400,k?BL:TH))+under(x,312+y,170)
+t(x,356+y,24,'تُمنح هذه الشهادة للطالب',m,500)+nm(x,434+y,66,c,k?800:700,k?BL:NS)+under(x,466+y,250)
+t(x,512+y,24,say(0,'تقديرًا لاجتهاده ومشاركته الفعّالة وحسن تعامله'),d,500)+t(x,549+y,24,say(1,'مع أطيب الأمنيات بمزيد من النجاح والتميّز'),d,500)
+t(W-f,594+y+(o.fy??0),18,'المادة والصف',m,500)+t(W-f,626+y+(o.fy??0),23,'الرياضيات — '+cl,c,700)+`<path d="M${W-f-95} ${642+y+(o.fy??0)}h190M${f-95} ${642+y+(o.fy??0)}h190" stroke="${G}" stroke-width="1.4"/>`
+(FN?medals(FN.n,x,624+y+(o.fy??0),c,k):'')+t(f,594+y+(o.fy??0),18,'معلم المادة',m,500)+t(f,626+y+(o.fy??0),23,T,c,700)+(sig&&`<image href="${sig}" x="${f-80}" y="${640+y+(o.fy??0)}" width="160" height="54"/>`)};
// ١ الوثيقة الملكية
{const c='#0e2348';
add('royal','g4','الوثيقة الملكية',()=>`${bg}${rect(20,c,3)}${rect(27,G,1.2)}${frameBand(50,15,56,9,G,.8)}${rect(73,G,1.2)}${rect(79,c,1.6)}
${corners(50,(x,y)=>`<circle cx="${x}" cy="${y}" r="40" fill="#fff"/>${rose(x,y,39,12,7,G,.34,.8)}<circle cx="${x}" cy="${y}" r="15" fill="#fff" stroke="${c}" stroke-width="2.4"/>`)}
${[[50,50,'+'],[W-50,50,'-'],[50,H-50,'×'],[W-50,H-50,'÷']].map(([x,y,k])=>op(x,y,.62,k,c)).join('')}
<g transform="translate(561 118) scale(.6)">${laurel(56,9,'url(#gd)')}${star(0,0,30,'url(#gd)')}</g>${formal(c,{y:12,s:80,fy:-6})}${FN?'':medal(561,646,.88,c,ops4(c))}`);}
// ٢ النسبة الذهبية
{const c='#17181c';const gold2=(x,y,w,n)=>{let h=w/1.618034,q='',a='';for(let i=0;i<n;i++){const s=Math.min(w,h);if(i%4==0){q+=`M${x+s} ${y}v${s}`;a+=`M${x} ${y+s}A${s} ${s} 0 0 1 ${x+s} ${y}`;x+=s;w-=s}else if(i%4==1){q+=`M${x} ${y+s}h${s}`;a+=`M${x} ${y}A${s} ${s} 0 0 1 ${x+s} ${y+s}`;y+=s;h-=s}else if(i%4==2){q+=`M${x+w-s} ${y}v${s}`;a+=`M${x+w} ${y}A${s} ${s} 0 0 1 ${x+w-s} ${y+s}`;w-=s}else{q+=`M${x} ${y+h-s}h${s}`;a+=`M${x+s} ${y+h}A${s} ${s} 0 0 1 ${x} ${y+h-s}`;h-=s}}return [q,a]};
const [q,a]=gold2(0,0,250,8);const sp=`<rect width="250" height="154.5" fill="none" stroke="${G}" stroke-width="1.2"/><path d="${q}" stroke="${G}" stroke-width="1" fill="none" opacity=".75"/><path d="${a}" stroke="url(#gd)" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const deco=`<path d="M24 210V24H210M34 190V34H190M44 170V44H170" fill="none" stroke="${G}" stroke-width="1.6"/><path d="M24 24L64 64M24 24L52 74M24 24L74 52" stroke="${G}" stroke-width="1.4"/><path d="M64 52L76 64L64 76L52 64Z" fill="url(#gd)"/>`;
add('golden','g4','النسبة الذهبية',()=>`${bg}<path d="M210 24H${W-210}M210 ${H-24}H${W-210}M24 210V${H-210}M${W-24} 210V${H-210}" stroke="${c}" stroke-width="4"/><path d="M190 34H${W-190}M190 ${H-34}H${W-190}M34 190V${H-190}M${W-34} 190V${H-190}" stroke="${G}" stroke-width="1.4"/>${four(deco)}
<g transform="translate(84 92) scale(.8)">${sp}</g><g transform="translate(${W-84} 92) scale(-.8 .8)">${sp}</g>
<g transform="translate(561 98) scale(.95)">${crown()}</g>${formal(c)}${FN?'':medal(561,646,.92,c,ops4(c))}`);}
// ٣ النجمة الأندلسية
{const c='#0c5a45';const oct=(x,y,r)=>{const s=a=>'M'+[0,1,2,3].map(i=>pt(x,y,r,a+i*PI/2)).join('L')+'Z';return s(0)+s(PI/4)};
const xs=[],n=19,m=50,st=(W-2*m)/n,ny=13,sy=(H-2*m)/ny;let p='',l='',dt='';const P=[];for(let i=0;i<=n;i++)P.push([m+i*st,m],[m+i*st,H-m]);for(let j=1;j<ny;j++)P.push([m,m+j*sy],[W-m,m+j*sy]);
P.forEach(([x,y],i)=>{p+=oct(x,y,24.5);l+=oct(x,y,13);dt+=`<circle cx="${x}" cy="${y}" r="3.2"/>`});
add('andalus','g4','النجمة الأندلسية',()=>`${bg}${rect(18,c,4)}<path d="${p}" fill="none" stroke="${c}" stroke-width="3.6" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/><path d="${l}" fill="none" stroke="${G}" stroke-width="1.2"/><g fill="${G}">${dt}</g>${rect(81,G,2.4)}${rect(87,c,1)}
${corners(50,(x,y)=>`<g>${star(x,y,34,'#fff',.78,8,`stroke="${c}" stroke-width="3.4"`)}${star(x,y,25,'url(#gd)',.78,8)}<circle cx="${x}" cy="${y}" r="14" fill="#fff"/></g>`)}
${[[50,50,'+'],[W-50,50,'-'],[50,H-50,'×'],[W-50,H-50,'÷']].map(([x,y,k])=>op(x,y,.6,k,c)).join('')}
<g transform="translate(561 122)">${star(0,0,30,'url(#gd)',.78,8)}<circle r="17" fill="#fff"/>${star(0,0,14,c,.5)}</g>${formal(c,{y:12,s:78,fx:262,fy:-6})}${FN?'':medal(561,652,.82,c,ops4(c))}`);}
// ٤ الدرع والغار
{const c='#6b1626';const fl=`<g fill="none" stroke="url(#gd)" stroke-linecap="round"><path stroke-width="4.4" d="M36 250C36 120 120 36 250 36"/><path stroke-width="3" d="M62 214C40 190 50 160 76 164C96 168 94 194 78 192M214 62C190 40 160 50 164 76C168 96 194 94 192 78M44 44C84 48 112 76 116 116C76 112 48 84 44 44ZM54 54L108 108"/><path stroke-width="2.2" d="M116 116C150 112 168 128 160 146C152 158 138 150 142 140M116 116C112 150 128 168 146 160M250 36C290 36 300 52 330 44M36 250C36 290 52 300 44 330"/></g><g fill="url(#gd)"><circle cx="116" cy="116" r="6.5"/><circle cx="338" cy="42" r="4"/><circle cx="42" cy="338" r="4"/><path d="M250 36q16-12 30 0q-14 12-30 0zM36 250q-12 16 0 30q12-14 0-30z"/></g>`;
add('shield','g4','الدرع والغار',()=>`${bg}${rect(20,c,3.4)}${rect(28,G,1.2)}${four(fl)}<path d="M352 42H430M${W-430} 42H${W-352}M352 ${H-42}H${W-352}M42 352V${H-352}M${W-42} 352V${H-352}" stroke="${G}" stroke-width="2"/>
<rect x="470" y="14" width="183" height="30" fill="#fff"/><g transform="translate(561 104) scale(.92)">${laurel(66,11,'url(#gd)',.1,.8,17)}<g transform="translate(0 2)">${shield(c)}</g><g transform="translate(0 -62) scale(.72)">${crown()}</g></g>${formal(c,{y:18,s:80,fx:304})}${FN?'':seal(561,642,.6,c,c)}`);}
// الثاني ١ التاج والنجمة
{const c='#23407c',b='#8fb8e6';let sc='';const nx=26,ny=18,dx=(W-80)/nx,dy=(H-80)/ny;let a=`M40 40`;for(let i=0;i<nx;i++)a+=`a${dx/2} ${dx/2} 0 0 1 ${dx} 0`;for(let i=0;i<ny;i++)a+=`a${dy/2} ${dy/2} 0 0 1 0 ${dy}`;for(let i=0;i<nx;i++)a+=`a${dx/2} ${dx/2} 0 0 1 ${-dx} 0`;for(let i=0;i<ny;i++)a+=`a${dy/2} ${dy/2} 0 0 1 0 ${-dy}`;
const st5=(x,y,r)=>star(x,y,r,'#ffe9a8',.55,5,'stroke="#d9a32c" stroke-width="2.4" stroke-linejoin="round"');
const num=(x,y,n,s,cc)=>t(x,y,s,n,'#fff',800,BL,`stroke="${cc}" stroke-width="3" paint-order="stroke"`);
add('crown','g2','التاج والنجمة',()=>`${bg}<path d="${a}Z" fill="none" stroke="url(#gd)" stroke-width="3.4"/>${rect(50,b,2,18)}${rect(58,G,1.2,14)}
<g transform="translate(561 112)">${star(0,6,46,'#ffe9a8',.56,5,'stroke="#d9a32c" stroke-width="3.6" stroke-linejoin="round"')}${face(0,8,.74)}<g transform="translate(0 -40) scale(.62)">${crown()}</g></g>
${mir(`<path d="M480 120Q400 74 330 104T190 112" fill="none" stroke="${G}" stroke-width="1.8"/>`)}
${[[452,104,'١','#d9594c'],[386,92,'٢','#cf8f16'],[322,108,'٣','#2f8f58'],[256,120,'٤','#2f74bd']].map(([x,y,n,k])=>`<g><circle cx="${W-x}" cy="${y-2}" r="19" fill="#fff" stroke="${k}" stroke-width="2.6"/>${t(W-x,y+7,25,n,k,800,BL)}</g>`).join('')}${[[452,104,'+','#d9594c'],[386,92,'-','#cf8f16'],[322,108,'×','#2f8f58'],[256,120,'=','#2f74bd']].map(([x,y,n,k])=>`<circle cx="${x}" cy="${y-2}" r="19" fill="#fff" stroke="${k}" stroke-width="2.6"/>${op(x,y-2,.75,n,k)}`).join('')}
${mir(st5(112,300,16)+st5(150,372,10)+st5(104,440,12)+st5(162,250,8))}${formal(c,{kid:1,y:14,w:'#c98a1c',fx:262})}
${FN?'':`<g transform="translate(561 640) scale(.86)">${star(0,0,60,'url(#gd)',.93,44)}<circle r="50" fill="#fff" stroke="${b}" stroke-width="3"/>${star(0,1,40,'#ffe9a8',.56,5,'stroke="#d9a32c" stroke-width="3" stroke-linejoin="round"')}${face(0,3,.66)}</g>`}`);}
// الثاني ٢ عقد الأرقام
{const c='#6a2c6f';const E=['#d9594c','#cf8f16','#2f8f58','#2f74bd','#7a55b8'],F=['#ffe3df','#fff0c4','#dff2e4','#dcebfb','#ece3fa'],Z='٠١٢٣٤٥٦٧٨٩';const dg=n=>String(n).replace(/\d/g,d=>Z[d]);
let bd='';const nb=10,x1=W-206,x0=206;for(let i=0;i<nb;i++){const x=x1-(x1-x0)*i/(nb-1);bd+=`<circle cx="${x}" cy="44" r="18" fill="${F[i%5]}" stroke="${E[i%5]}" stroke-width="2.6"/>`+t(x,53,24,dg(i+1),E[i%5],800,BL);const k=['+','-','=','+','-','=','+','-','=','+'][i];bd+=`<circle cx="${x}" cy="${H-44}" r="18" fill="${F[i%5]}" stroke="${E[i%5]}" stroke-width="2.6"/>`+op(x,H-44,.72,k,E[i%5])}
const curl=`<g fill="none" stroke="url(#gd)" stroke-linecap="round"><path stroke-width="4" d="M44 210V104Q44 44 104 44H176"/><path stroke-width="2.8" d="M62 176C62 110 110 62 176 66M104 104C132 98 150 114 142 132C134 144 120 138 124 126M104 104C98 132 114 150 132 142"/></g><circle cx="104" cy="104" r="6" fill="url(#gd)"/><circle cx="176" cy="66" r="4" fill="url(#gd)"/><circle cx="62" cy="176" r="4" fill="url(#gd)"/>`;
add('beads','g2','عقد الأرقام',()=>`${bg}${rect(16,'#c9a7d6',2.4,26)}<path d="M176 44H${W-176}M176 ${H-44}H${W-176}M44 210V${H-210}M${W-44} 210V${H-210}" stroke="${G}" stroke-width="3"/>${four(curl)}${bd}
<g transform="translate(561 124) scale(.86)">${laurel(48,9,'url(#gd)',.12,.8,15)}${star(0,2,32,'#ffe9a8',.56,5,'stroke="#d9a32c" stroke-width="3" stroke-linejoin="round"')}${face(0,4,.52)}</g>
${formal(c,{kid:1,y:16,w:'#c98a1c',fx:292})}${FN?'':medal(561,640,.84,c,ops4(c))}`);}
// ——— الرابع ١: أدوات الهندسة ———
{const c='#0e2348';
add('tools','g4','أدوات الهندسة',()=>`${bg}<rect x="20" y="20" width="${W-40}" height="${H-40}" fill="none" stroke="${c}" stroke-width="3"/><g transform="translate(${W-20} 20)">${ruler(W-40,12,c)}</g><g transform="translate(20 ${H-20}) rotate(180)">${ruler(W-40,12,c,false)}</g>
<path d="M64 66H${W-64}V${H-52}H64Z" fill="none" stroke="url(#gd)" stroke-width="2.4"/>
<g fill="none" stroke="url(#gd)" stroke-width="1.8"><circle cx="162" cy="176" r="80"/><circle cx="242" cy="176" r="80"/><path d="M202 106.7L162 176H242Z" stroke-width="3"/><path d="M202 92V260M96 176H308" stroke-dasharray="7 6"/></g>
<g transform="translate(935 208) rotate(16)">${compass(c)}</g><path d="M872 282A118 118 0 0 0 1020 292" fill="none" stroke="${G}" stroke-width="2" stroke-dasharray="8 6"/>
<g transform="translate(210 712)">${prot(112,c)}</g><path d="M210 704L300 640M210 704H322" stroke="${G}" stroke-width="2.6"/><path d="M252 704A42 42 0 0 0 244 680" fill="none" stroke="${G}" stroke-width="2.4"/>
${text(561,c,{y:-8,s:72})}${mseal(930,570,.95,c,c)}`);}
// ——— الرابع ٢: زخرفة الأشكال والعمليات ———
{const c='#0c5a45';const tri=(x,y,r,o)=>`<path d="M${pt(x,y,r,o)}L${pt(x,y,r,o+2.094)}L${pt(x,y,r,o+4.189)}Z"/>`;
// ركن: مكعبات متساوية القياس، وخطوط تتبعها
const corner=`${cube(62,82,1,c)}${cube(98,144,1,c)}${cube(134,82,1,c)}${cube(206,82,1,c)}${cube(62,206,1,c)}<path d="M242 62H330M44 262V340" stroke="url(#gd)" stroke-width="0"/>`;
const chain=(x0,x1,y)=>{let r='';const ks=['+','-','×','÷','='];let k=0;for(let x=x0;x<=x1;x+=54){r+=`<path d="M${x-13} ${y}L${x} ${y-13}L${x+13} ${y}L${x} ${y+13}Z" fill="none" stroke="${G}" stroke-width="1.8"/>`+op(x,y,.5,ks[k++%5],c);if(x+54<=x1)r+=`<path d="M${x+16} ${y}h22" stroke="${G}" stroke-width="1.8"/>`}return r};
add('cubes','g4','مكعبات وعمليات',()=>`${bg}<rect x="22" y="22" width="${W-44}" height="${H-44}" fill="none" stroke="${c}" stroke-width="5"/><rect x="31" y="31" width="${W-62}" height="${H-62}" fill="none" stroke="url(#gd)" stroke-width="2"/>
<g transform="translate(12 10)">${corner}</g><g transform="translate(${W-12} ${H-10}) scale(-1 -1)"><g>${[[62,82],[98,144],[134,82],[206,82],[62,206]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(-1 -1)">${cube(0,2,1,c)}</g>`).join('')}</g></g>
${chain(291,831,60)}${chain(291,831,H-60)}
<g fill="none" stroke="url(#gd)" stroke-width="2"><circle cx="975" cy="150" r="62"/><circle cx="975" cy="150" r="42"/>${[0,1,2,3,4,5].map(i=>`<circle cx="${(975+42*Math.cos(i*1.0472)).toFixed(1)}" cy="${(150+42*Math.sin(i*1.0472)).toFixed(1)}" r="42"/>`).join('')}</g>
${text(561,c,{y:-2,s:72})}${mseal(170,560,.92,c,c)}`);}
// ——— الثاني ١: بالونات الأرقام ———
{const c='#23407c';const bal=(x,y,s,f,st,n,sway)=>`<path d="M${x} ${y+50*s}q${sway} 60 ${sway*.4} 130" fill="none" stroke="${G}" stroke-width="2"/><g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -50C32 -50 44 -26 42 -4C40 22 16 42 0 50C-16 42 -40 22 -42 -4C-44 -26 -32 -50 0 -50Z" fill="${f}" stroke="${st}" stroke-width="3.4"/><path d="M-7 58L0 48L7 58Z" fill="${st}"/><path d="M-27 -22q5-13 15-16" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>${t(0,17,56,n,st,800,BL)}</g>`;
const num=(x,y,n,f,st,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-38" y="-38" width="76" height="76" rx="14" fill="${f}" stroke="${st}" stroke-width="3.6"/>${n?t(0,2,38,n,st,800,BL)+face(0,18,.62):face(0,0,1)}</g>`;
add('balloons','g2','بالونات الأرقام',()=>`${bg}<path d="M60 28H${W-60}Q${W-28} 28 ${W-28} 60V${H-60}Q${W-28} ${H-28} ${W-60} ${H-28}H60Q28 ${H-28} 28 ${H-60}V60Q28 28 60 28Z" fill="none" stroke="url(#gd)" stroke-width="5"/><path d="M68 42H${W-68}Q${W-42} 42 ${W-42} 68V${H-68}Q${W-42} ${H-42} ${W-68} ${H-42}H68Q42 ${H-42} 42 ${H-68}V68Q42 42 68 42Z" fill="none" stroke="#9ec4ec" stroke-width="2.4" stroke-dasharray="10 9" stroke-linecap="round"/>
${bal(118,140,1.05,'#ffe3df','#d9594c','١',22)}${bal(205,112,.86,'#fff0c4','#cf8f16','٢',-16)}${bal(176,232,.76,'#dff2e4','#2f8f58','٣',14)}
${bal(W-118,140,1.05,'#dcebfb','#2f74bd','٤',-22)}${bal(W-205,112,.86,'#ece3fa','#7a55b8','٥',16)}${bal(W-176,232,.76,'#ffe3df','#d9594c','٦',-14)}
${num(118,690,'٧','#fff0c4','#cf8f16',-6)}${num(204,700,'+','#dff2e4','#2f8f58',4)}${num(160,612,'٨','#dcebfb','#2f74bd',3)}
<g transform="translate(975 648)">${star(0,0,74,'#ffe9a8',.56,5,'stroke="#d9a32c" stroke-width="5" stroke-linejoin="round"')}${face(0,2,1.25)}</g>${star(884,716,15,'#ffe9a8',.5,5,'stroke="#d9a32c" stroke-width="2.6" stroke-linejoin="round"')}${star(1052,560,13,'#ffe9a8',.5,5,'stroke="#d9a32c" stroke-width="2.6" stroke-linejoin="round"')}${star(290,722,12,'#ffe9a8',.5,5,'stroke="#d9a32c" stroke-width="2.6" stroke-linejoin="round"')}
${kid(561,c,{y:10})}`);}
// ——— الثاني ٢: أصدقاء الرياضيات ———
{const c='#6a2c6f';const sw='stroke-width="3.6" stroke-linejoin="round"';
const pencil=`<g><path d="M-20 -92H20V56L0 96L-20 56Z" fill="#fff" stroke="#cf8f16" ${sw}/><path d="M-20 -62H20V56H-20Z" fill="#ffedb0" stroke="#cf8f16" ${sw}/><path d="M-20 -92q0-16 20-16t20 16Z" fill="#ffd5cf" stroke="#d9594c" ${sw}/><path d="M-7 82L0 96L7 82Z" fill="#3a3328"/>${face(0,-12,.72)}<path d="M-20 14q-22 4-26 24M20 14q22-8 24-28" fill="none" stroke="#cf8f16" stroke-width="4" stroke-linecap="round"/></g>`;
const setsq=`<path d="M-60 52L-60 -70L62 52Z" fill="#dff2e4" stroke="#2f8f58" ${sw}/><path d="M-60 52v-13M-46 52v-8M-32 52v-13M-18 52v-8M-4 52v-13M10 52v-8M24 52v-13" stroke="#2f8f58" stroke-width="2"/>${face(-28,14,.82)}`;
const circ=`<circle r="48" fill="#dcebfb" stroke="#2f74bd" ${sw}/>${face(0,-2,1.1)}`;
const plus=`<path d="M-17 -50H17V-17H50V17H17V50H-17V17H-50V-17H-17Z" fill="#ffe3df" stroke="#d9594c" ${sw}/>${face(0,0,.95)}`;
const clock=`<circle r="52" fill="#fff" stroke="#7a55b8" stroke-width="5"/>${[...Array(12)].map((_,i)=>`<path d="M${pt(0,0,44,i*Math.PI/6)}L${pt(0,0,i%3?39:34,i*Math.PI/6)}" stroke="#7a55b8" stroke-width="3"/>`).join('')}<path d="M0 0V-28M0 0L-19 -11" stroke="#7a55b8" stroke-width="4" stroke-linecap="round"/><circle r="4" fill="#7a55b8"/><path d="M-10 15q10 10 20 0" fill="none" stroke="#3a3328" stroke-width="3" stroke-linecap="round"/><path d="M-36 -50l-12-10M36 -50l12-10" stroke="#7a55b8" stroke-width="6" stroke-linecap="round"/>`;
const at=(x,y,r,s,g)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${g}</g>`;
const sm=(x,y,k,f)=>op(x,y,1,k,f);
let bunt='';const F=['#ffe3df','#fff0c4','#dff2e4','#dcebfb','#ece3fa'],E=['#d9594c','#cf8f16','#2f8f58','#2f74bd','#7a55b8'],Z=['١','٢','٣','٤','٥','٦','٧','٨','٩'];
for(let i=0;i<9;i++){const x=829-i*67,q=(x-561)/300,y=36+26*(1-q*q);bunt+=`<path d="M${x-24} ${y}H${x+24}L${x} ${y+44}Z" fill="${F[i%5]}" stroke="${E[i%5]}" stroke-width="2.6" stroke-linejoin="round"/>`+t(x,y+24,23,Z[i],E[i%5],800,BL)}
add('friends','g2','أصدقاء الرياضيات',()=>`${bg}<path d="M250 30H64Q30 30 30 64V${H-64}Q30 ${H-30} 64 ${H-30}H${W-64}Q${W-30} ${H-30} ${W-30} ${H-64}V64Q${W-30} 30 ${W-64} 30H872" fill="none" stroke="url(#gd)" stroke-width="5"/><path d="M250 30Q561 96 872 30" fill="none" stroke="${G}" stroke-width="3"/>${bunt}
${at(130,170,16,1.05,pencil)}${at(148,385,0,1,plus)}${at(150,640,0,1.12,setsq)}${at(W-138,150,0,1.1,circ)}${at(W-140,390,0,1.05,clock)}<g transform="translate(${W-150} 636)">${star(0,0,74,'#ffe9a8',.56,5,'stroke="#d9a32c" stroke-width="5" stroke-linejoin="round"')}${face(0,2,1.25)}</g>
${sm(232,250,'×','#2f74bd')}${sm(232,520,'-','#7a55b8')}${sm(W-232,262,'+','#2f8f58')}${sm(W-236,520,'÷','#d9594c')}${sm(68,500,'=','#cf8f16')}${sm(W-66,270,'×','#cf8f16')}
${kid(561,c,{y:26})}`);}
// ١ الأسود والذهبي: خطوط موجية في ركنين
add('black','','الأسود والذهبي',()=>`${bg}${waves([0,500,70,600,150,700,330,793],[0,770,8,776,14,782,24,793],15,'1',1.3)}${waves([793,0,973,93,1053,193,1123,293],[1099,0,1108,8,1115,14,1123,23],15,'1',1.3)}
<path d="M0 482C76 596 160 704 352 793" fill="none" stroke="#17181c" stroke-width="7"/><path d="M771 0C963 89 1047 197 1123 311" fill="none" stroke="#17181c" stroke-width="7"/><path d="M0 468C76 586 166 700 374 793M749 0C957 93 1047 207 1123 325" fill="none" stroke="url(#gd)" stroke-width="3"/>
<path d="M730 30H30V450M393 763H1093V343" fill="none" stroke="url(#gd)" stroke-width="3"/><path d="M712 40H40V432M411 753H1083V361" fill="none" stroke="#17181c" stroke-width="1"/>
${text(561,'#17181c')}${seal(935,590,.92,'#17181c','#c39232')}`);
// ٢ الكحلي والذهبي: شريطان نحيفان
add('navy','','الكحلي والذهبي',()=>`${bg}<path d="M0 0H300C230 60 120 66 78 150C48 212 42 262 0 312Z" fill="none"/>
<path d="M330 0C250 70 134 72 88 164C54 232 48 290 0 342V318C40 272 46 218 76 156C118 66 236 58 300 0Z" fill="#0e2348"/><path d="M346 0C262 80 146 80 98 172C64 240 56 300 0 358" fill="none" stroke="url(#gd)" stroke-width="5"/>${waves([290,0,226,54,112,60,0,306],[60,0,40,20,20,30,0,60],11,'1',1.2)}
<path d="M793 793C873 723 989 721 1035 629C1069 561 1075 503 1123 451V475C1083 521 1077 575 1047 637C1005 727 887 735 823 793Z" fill="#0e2348"/><path d="M777 793C861 713 977 713 1025 621C1059 553 1067 493 1123 435" fill="none" stroke="url(#gd)" stroke-width="5"/>${waves([833,793,897,739,1011,733,1123,487],[1063,793,1083,773,1103,763,1123,733],11,'1',1.2)}
<path d="M400 32H1091V400M723 761H32V393" fill="none" stroke="url(#gd)" stroke-width="3"/><path d="M418 42H1081V382M705 751H42V411" fill="none" stroke="#0e2348" stroke-width="1"/>
${text(561,'#0e2348')}${seal(170,580,.98,'#0e2348','#0e2348')}`);
// ٣ الزمردي: إطار مزدوج بأركان مقعّرة وخطوط جانبية
{const fr=(q)=>`M${110} ${40+q}H1013Q${1013-q*.2} ${110+q*.2} ${1083-q} 110V683Q${1013-q*.2} ${683-q*.2} 1013 ${753-q}H110Q${110+q*.2} ${683-q*.2} ${40+q} 683V110Q${110+q*.2} ${110+q*.2} 110 ${40+q}Z`;
const side=waves([62,130,150,280,20,500,110,660],[110,130,20,300,150,520,62,660],13,'.9',1.1);
add('emerald','','الزمردي',()=>`${bg}<path d="${fr(0)}" fill="none" stroke="#0c5a45" stroke-width="8"/><path d="${fr(11)}" fill="none" stroke="url(#gd)" stroke-width="2.6"/><rect x="18" y="18" width="${W-36}" height="${H-36}" fill="none" stroke="url(#gd)" stroke-width="1.4"/>
${side}<g transform="translate(${W} 0) scale(-1 1)">${side}</g>${[[58,58],[1065,58],[58,735],[1065,735]].map(([x,y])=>star(x,y,24,'url(#gd)',.72,8)+star(x,y,12,'#0c5a45',.72,8)).join('')}
${text(561,'#0c5a45',{y:4})}`);}
// ٤ الزخرفة الذهبية
{const orn=`<g fill="none" stroke="url(#gd)" stroke-linecap="round"><path stroke-width="5" d="M14 190C14 80 80 14 190 14M14 190C10 150 40 128 62 146C80 162 62 184 46 174M190 14C150 10 128 40 146 62C162 80 184 62 174 46"/><path stroke-width="3.4" d="M30 30C70 34 104 60 108 108C60 104 34 70 30 30ZM40 40L100 100M108 108C150 100 176 120 170 142C164 160 142 156 146 142M108 108C100 150 120 176 142 170M190 14C250 14 262 34 300 24M14 190C14 250 34 262 24 300"/><path stroke-width="2.6" d="M214 14C222 34 246 40 262 30M14 214C34 222 40 246 30 262"/></g><g fill="url(#gd)"><circle cx="108" cy="108" r="7"/><circle cx="50" cy="164" r="5"/><circle cx="164" cy="50" r="5"/><path d="M190 14q18-14 34 0q-16 14-34 0zM14 190q-14 18 0 34q14-16 0-34z"/></g>`;
const cr=[[34,34,1,1],[W-34,34,-1,1],[34,H-34,1,-1],[W-34,H-34,-1,-1]].map(([x,y,a,b])=>`<g transform="translate(${x} ${y}) scale(${a*.8} ${b*.8})">${orn}</g>`).join('');
add('ornate','','الزخرفة الذهبية',()=>`${bg}<rect x="20" y="20" width="${W-40}" height="${H-40}" fill="none" stroke="url(#gd)" stroke-width="4"/>${cr}<path d="M296 45H827M296 748H827M45 296V497M1078 296V497" stroke="${G}" stroke-width="2"/>${text(561,'#6b1626',{y:4})}`);}
// ٥ القوس الأندلسي: خطوط فقط
{let p='';for(let y=0;y<=H+40;y+=62)for(let x=-6;x<=W+60;x+=62)p+=`<g transform="translate(${x} ${y})"><path d="M${Array.from({length:16},(_,i)=>pt(0,0,i%2?17:27,i*Math.PI/8)).join('L')}Z"/><path d="M27 0H35M0 27V35"/></g>`;
const arch=(d)=>`M${120+d} ${H-20-d*.8}V${330}C${120+d} 262 ${176+d} 244 ${188+d} 200C${248+d*.6} 208 ${290+d*.6} 180 ${312+d*.5} 142C${384+d*.4} 150 ${438+d*.3} 118 ${468+d*.2} ${80+d*.6}C${510+d*.1} ${80+d*.7} ${545} ${62+d*.9} 561 ${26+d}C${578} ${62+d*.9} ${613-d*.1} ${80+d*.7} ${655-d*.2} ${80+d*.6}C${685-d*.3} 118 ${739-d*.4} 150 ${811-d*.5} 142C${833-d*.6} 180 ${875-d*.6} 208 ${935-d} 200C${947-d} 244 ${1003-d} 262 ${1003-d} 330V${H-20-d*.8}Z`;
add('arch','','القوس الأندلسي',()=>`${bg}<g fill="none" stroke="#d3ad5e" stroke-width="1.3">${p}</g><rect width="${W}" height="${H}" fill="none" stroke="#fff" stroke-width="36"/><rect x="18" y="18" width="${W-36}" height="${H-36}" fill="none" stroke="#7a1c2e" stroke-width="4"/><path d="${arch(0)}" fill="#fff" stroke="url(#gd)" stroke-width="6"/><path d="${arch(13)}" fill="none" stroke="#7a1c2e" stroke-width="1.6"/>
${star(561,88,18,'url(#gd)',.72,8)}${text(561,'#7a1c2e',{y:38,s:70})}`);}

const esc=(s)=>String(s).replace(/[&<>"]/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
let serial=0;
export function drawCert(id,o){
  FN=null;
  return paint(id,o);
}
function paint(id,o){
  const d=DESIGNS.find((x)=>x.id===id)??DESIGNS[0];
  [N,WK,CL,T,sig]=[o.name,o.week,o.cls,o.teacher,o.sign??''].map(esc);
  // معرّفات الألوان تخص كل شهادة، فلا تعتمد شهادة على أخرى مخفية
  const n=++serial;
  // هامش حول الإطار حتى لا تقصّه الطابعة
  return (defs+`<rect width="${W}" height="${H}" fill="#fff"/><g transform="translate(${W/2} ${H/2}) scale(.965) translate(${-W/2} ${-H/2})">${d.art()}</g>`).replace(/(id="|url\(#)(g|gv|gd|gt|gk)(?=["\)])/g,`$1c${n}$2`);
}

/* ---------- الشهادة النهائية: إطار وشعار ولون لكل مستوى، والصغار بخط عريض ووجوه مبتسمة ---------- */
const FC=['#0e2348','#0c5a45','#6b1626','#4a2a72'],FK=['#23479b','#177a48','#b8441c','#66389c'];
// إطار بزوايا: a مقعّرة، s مدرّجة، c مشطوفة
const cornered=(m,r,k)=>{const a=m,b=W-m,c=m,d=H-m,q={a:(x,y)=>`A${r} ${r} 0 0 0 ${x} ${y}`,c:(x,y)=>`L${x} ${y}`}[k];const h=r/2;
if(k==='s')return `M${a+r} ${c}H${b-r}V${c+h}H${b-h}V${c+r}H${b}V${d-r}H${b-h}V${d-h}H${b-r}V${d}H${a+r}V${d-h}H${a+h}V${d-r}H${a}V${c+r}H${a+h}V${c+h}H${a+r}Z`;
return `M${a+r} ${c}H${b-r}${q(b,c+r)}V${d-r}${q(b-r,d)}H${a+r}${q(a,d-r)}V${c+r}${q(a+r,c)}Z`};
const frm=(m,r,k,c,w)=>`<path d="${cornered(m,r,k)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
const opsRow=(y,n,c)=>Array.from({length:n},(_,i)=>{const x=W/2+(i-(n-1)/2)*46;return `<path d="M${x} ${y-13}L${x+13} ${y}L${x} ${y+13}L${x-13} ${y}Z" fill="#fff" stroke="${G}" stroke-width="1.6"/>${op(x,y,.5,'+-×÷'[i%4],c)}`}).join('');
const frames=[
  c=>`${rect(20,c,3.4)}${rect(28,G,1.2)}${frameBand(52,16,58,10,G,.8)}${rect(76,G,1.2)}${rect(82,c,1.6)}${corners(52,(x,y)=>`<circle cx="${x}" cy="${y}" r="42" fill="#fff"/>${rose(x,y,41,12,7,G,.34,.8)}${star(x,y,17,'url(#gd)')}`)}`,
  c=>`${frm(22,64,'a',c,4)}${frm(32,62,'a','url(#gd)',3)}${frm(44,60,'a',c,1.2)}${corners(40,(x,y)=>star(x,y,26,'url(#gd)',.72,8)+star(x,y,15,'#fff',.72,8)+star(x,y,9,c,.72,8))}${[H/2].map(y=>[40,W-40].map(x=>rose(x,y,30,8,5,G,.34,.9)).join('')).join('')}`,
  c=>`${frm(22,84,'s',c,3.6)}${frm(33,84,'s','url(#gd)',2.6)}${corners(45,(x,y)=>star(x,y,17,'url(#gd)'))}${[[1,1],[-1,1]].map(([a,b])=>`<g transform="translate(${a>0?66:W-66} ${b>0?66:H-66}) scale(${a} ${b})" stroke="${G}" stroke-width="1.5" stroke-linecap="round">${[8,24,40,56,72].map((d,i)=>`<path d="M${pt(0,0,62,d*PI/180+.09)}L${pt(0,0,i%2?104:126,d*PI/180+.09)}"/>`).join('')}</g>`).join('')}`,
  c=>`${frm(22,60,'c',c,3.6)}${frm(33,58,'c','url(#gd)',2.6)}${corners(34,(x,y)=>`<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="${c}" stroke-width="2.6"/><circle cx="${x}" cy="${y}" r="4" fill="${G}"/>`)}${opsRow(33,9,c)}${opsRow(H-33,9,c)}`,
];
const O='#8a5d14';
const emblems=[
  // كأس بين غصني غار
  (c,k)=>`${laurel(66,10,'url(#gd)')}<g stroke="${O}" stroke-width="1.6" stroke-linejoin="round"><path d="M-27 -36C-50 -38 -48 -6 -20 -4M27 -36C50 -38 48 -6 20 -4" fill="none" stroke="${G}" stroke-width="6"/><path d="M-30 -42H30C30 -8 20 8 7 13V26H-7V13C-20 8 -30 -8 -30 -42Z" fill="url(#gd)"/><path d="M-20 26H20L25 40H-25Z" fill="${c}" stroke="none"/></g>${k?face(0,-18,.78,'#4a3410'):star(0,-17,15,'#fff')}`,
  // وسام نجمة بشريط
  (c,k)=>`<path d="M-26 20L-42 70L-22 60L-8 74L0 34Z" fill="${c}"/><path d="M26 20L42 70L22 60L8 74L0 34Z" fill="${c}"/>${star(0,-8,54,'url(#gd)',.9,30)}<circle cy="-8" r="41" fill="#fff" stroke="${c}" stroke-width="3"/>${star(0,-7,k?35:31,'url(#gd)',k?.56:.45,5,`stroke="${O}" stroke-width="1.2" stroke-linejoin="round"`)}${k?face(0,-5,.62,'#4a3410'):''}`,
  // نجمة متألّقة بأشعة
  (c,k)=>`${Array.from({length:20},(_,i)=>`<path d="M${pt(0,0,54,i*PI/10)}L${pt(0,0,i%2?66:78,i*PI/10)}" stroke="${i%2?c:G}" stroke-width="3.4" stroke-linecap="round"/>`).join('')}${star(0,2,50,'url(#gd)',.54,5,`stroke="${O}" stroke-width="1.6" stroke-linejoin="round"`)}${k?face(0,4,.86,'#4a3410'):star(0,2,20,'#fff',.54)}`,
  // درج يصعد إلى راية
  (c,k)=>`<g stroke="${c}" stroke-width="2.6" stroke-linejoin="round"><path d="M-66 56V38H-34V18H-2V-2H30V56Z" fill="#fff"/><path d="M-66 56V38H-34V56ZM-2 56V-2H30V56Z" fill="url(#gd)"/></g><path d="M14 -2V-66" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M16 -64L58 -50L16 -34Z" fill="${c}"/>${star(30,-49,9,'#fff')}${[[-50,24],[-18,4]].map(([x,y])=>star(x,y,9,'url(#gd)')).join('')}${k?face(14,26,.42,'#4a3410'):op(14,27,.9,'+',O)}`,
];
// زينة الصغار على الجانبين: فقاعات أرقام وعمليات ونجوم
const fun=v=>[[118,250,'+','#d9534a'],[150,352,'','#e0a030'],[112,452,'×','#2f7fc1'],[v===2?205:158,150,'','#e0a030']].map(([x,y,k,f],i)=>[x,W-x].map((q,j)=>k?`<circle cx="${q}" cy="${y}" r="19" fill="#fff" stroke="${f}" stroke-width="3"/>${op(q,y,.72,j?(k==='+'?'-':'÷'):k,f)}`:star(q,y,15,'url(#gd)',.54,5,`stroke="${O}" stroke-width="1"`)).join('')).join('');
// ميداليات المستوى: أربع للتفوّق، ثم ثلاث، فاثنتان، فواحدة
const medals=(n,x,y,c,k)=>Array.from({length:n},(_,i)=>`<g class="medal" transform="translate(${x+(i-(n-1)/2)*76} ${y})"><path d="M-22 -46H-6L8 -14H-8Z" fill="${c}"/><path d="M22 -46H6L-8 -14H8Z" fill="${c}" stroke="#fff" stroke-width="1.4"/><circle cy="8" r="27" fill="url(#gd)" stroke="${O}" stroke-width="1.4"/><circle cy="8" r="20.5" fill="#fff" stroke="${G}" stroke-width="1.6"/>${star(0,9,k?17:15,'url(#gd)',k?.56:.45,5,`stroke="${O}" stroke-width=".9" stroke-linejoin="round"`)}${k?face(0,9.5,.3,'#4a3410'):''}</g>`).join('');
/** أشكال المستويات الأربعة، وتُختار لأي مستوى مثل بقية الأشكال */
export const FINALS=[['lv0','الكأس'],['lv1','الوسام'],['lv2','النجمة المضيئة'],['lv3','الدرج والراية']].map(([id,name])=>({id,grade:'',name}));
export function drawFinal(o){
  const own=FINALS.findIndex((x)=>x.id===o.look);
  if(own<0&&DESIGNS.some((x)=>x.id===o.look)){
    FN={title:esc(o.title),term:esc(o.term),words:o.words.map(esc),n:4-o.level};
    const art=paint(o.look,{...o,week:''});
    FN=null;
    return art;
  }
  const v=own<0?o.level:own,k=o.kid,c=(k?FK:FC)[v],x=W/2,F=k?BL:TH,m='#4d5058',d='#2c2f36';
  const [name,cls,teacher,sg,l1,l2,term]=[o.name,o.cls,o.teacher,o.sign??'',o.words[0],o.words[1],o.term].map(esc);N=name;
  const n=++serial,f=250;
  const art=`${bg}${frames[v](c)}${k?fun(v):''}<g transform="translate(${x} ${v===3?160:166}) scale(${k?.98:.92})">${emblems[v](c,k)}</g>
${t(x,k?296:300,k?60:80,'شهادة '+(k?esc(o.title):esc(o.title).replace(/\u0651/g,'')),c,k?800:400,F)}${t(x,342,22,term,WG,700)}${under(x,362,190)}
${t(x,400,23,'تُمنح هذه الشهادة للطالب',m,500)}${nm(x,472,62,c,k?800:700,k?BL:NS)}${under(x,500,250)}
${t(x,540,26,l1,d,600)}${t(x,577,26,l2,d,600)}
${t(W-f,611,18,'المادة والصف',m,500)}${t(W-f,640,23,'الرياضيات — '+cls,c,700)}<path d="M${W-f-95} 652h190M${f-95} 652h190" stroke="${G}" stroke-width="1.4"/>
${t(f,611,18,'معلم المادة',m,500)}${t(f,640,23,teacher,c,700)}${sg&&`<image href="${sg}" x="${f-80}" y="651" width="160" height="54"/>`}
${medals(4-o.level,x,652,c,k)}`;
  return (defs+`<rect width="${W}" height="${H}" fill="#fff"/><g transform="translate(${W/2} ${H/2}) scale(.965) translate(${-W/2} ${-H/2})">${art}</g>`).replace(/(id="|url\(#)(g|gv|gd|gt)(?=["\)])/g,`$1c${n}$2`);
}
