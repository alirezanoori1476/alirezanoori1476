import {readFileSync as read, writeFileSync as save, mkdirSync, existsSync, renameSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import sharp from 'sharp';
import subset from 'subset-font';
import * as icons from 'simple-icons';
const require=createRequire(import.meta.url);
const fonts = new Map([400,600].map(weight=>[weight,
  read(require.resolve('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-'+weight+'-normal.woff2'))
]));
const cfg=JSON.parse(read('profile/config.json'));
const dataFile='profile/data/github.json';
const data=existsSync(dataFile)?JSON.parse(read(dataFile)):null;
const dest='profile/cards';
mkdirSync(dest,{recursive:true});
const pixel=await sharp('profile/avatar.jpg').extract({left:104,top:11,width:240,height:240})
  .greyscale().resize(40,40).sharpen({sigma:0.65}).raw().toBuffer();
const mask=[[0,0],[2,0],[3,1],[4,5],[6,8],[9,10],[13,11],[18,10],[19,11],[23,10],[26,9],[30,7],[33,6],[34,8],[36,14],[39,20],[40,20]];
function widthAt(y){
  const k=mask.findIndex(([row])=>row>y),[a,b]=mask[k-1],[c,d]=mask[k];
  return b+(d-b)*(y-a)/(c-a);
}
const glyphs={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31]};
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const n=v=>+v.toFixed(2);
const seq=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
const group=(body,delay=0,mode='pop')=>`<g class="${mode}" style="animation-delay:${n(delay)}s">${body}</g>`;
const box=(x,y,w,h,fill,r=4,extra='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" ${extra}/>`;
const easing='cubic-bezier(.22,.72,.26,1)';
const css=`
.glow{opacity:0}
@media (prefers-reduced-motion:no-preference) {
 .pop,.flip,.drop,.glow,.line {transform-box:fill-box;transform-origin:center;animation:pop 12s ${easing} infinite backwards}
 .flip {animation-name:flip} .drop{animation-name:drop} .glow{animation-name:glow}
 .line{animation-name:line;transform-origin:top}
 @keyframes pop {0%,97%,100%{opacity:0;transform:scale(.3)}4%,92%{opacity:1;transform:scale(1)}}
 @keyframes flip {0%,97%,100%{opacity:0;transform:scaleX(.04)}5%,92%{opacity:1;transform:scaleX(1)}}
 @keyframes drop {0%,97%,100%{opacity:0;transform:translateY(-13px)}4%,92%{opacity:1;transform:translateY(0)}}
 @keyframes glow {0%,11%,19%,100%{opacity:0}15%{opacity:.64}}
 @keyframes line {0%,97%,100%{transform:scaleY(0)}10%,92%{transform:scaleY(1)}}
}`;
const themes={
 dark:['#07162C','#283F5B','#F4F7FC','#ADC1D9','#8DBEEF',['#172C45','#28496D','#3F6FA5','#629AE0','#97C7ED'],'#11253F'],
 light:['#F4F7FC','#CFDDEF','#081D3C','#475E7C','#3867A2',['#E3ECF7','#BDD4F0','#8AB1DD','#4E80BD','#30568A'],'#FCFDFF']
};
const narrow=(str,max)=>{
 const lines=[''];
 for (const word of str.split(' ')) {
   if ((lines.at(-1)+' '+word).trim().length>max) lines.push(word);
   else lines[lines.length-1]=(lines.at(-1)+' '+word).trim();
 }
 return lines;
};
const cards={};
// GitHub drops query strings on raw redirects. Version the path of each card instead.
const prior=new Map();
if(existsSync('README.md')){
  for (const [,stem,hash] of read('README.md','utf8').matchAll(/"profile\/cards\/([a-z0-9-]+-(?:dark|light))\.([a-f0-9]{12})\.svg"/g)) {
    prior.set(stem,dest+'/'+stem+'.'+hash+'.svg');
  }
}
const fontCache=new Map();
for(const [theme,[bg,border,fg,muted,accent,scale,panel]] of Object.entries(themes)){
 const dark=theme==='dark';
 const text=(x,y,str,size=21,color=fg,anchor='start',weight=400)=>`<text x="${n(x)}" y="${n(y)}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${escape(str)}</text>`;
 const label=(title,x=38,y=56)=>box(x,y-16,16,16,accent,4)+text(x+30,y,title,23,fg,'start',600);
 const path=(d,c=accent,w=3)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
 const arrow=(x,y)=>path(`M${x} ${y}l21 -21m-19 0h19v19`);
 const icon=(name,x,y,size,c=fg)=>{
   const shape=name==='Loop'?null:icons['si'+name];
   const custom={
     Web:path('M2 5h20v15H2zM2 9h20M6 7h1m1 8 3-3m-3 3 3 3m5-3-3-3m3 3-3 3',c,1.6),
     Tables:path('M2 3h15v11H2zM2 7h15M7 7v7M8 16v5h14V10h-3M13 16v5M9 17h13',c,1.6),
     Api:path('M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',c,2),
     Key:path('M14 14a6 6 0 1 1 2-2L7 21H3v-4h3v-3h3l2-2M16 7h.5',c,1.8),
     Clock:path('M12 3a9 9 0 1 0 9 9A9 9 0 0 0 12 3M12 7v5l4 2',c,1.9),
     Check:path('M19 11v9H3V4h11m-6 7 4 4L22 4',c,2),
     Actors:path('M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4',c,1.8),
     Devops:path('M3 9l5-4v3l11-5 2 2v14l-6 2-6-4h8V8L7 11v6l-4-2z',c,1.7),
     Pipeline:path('M2 3h6v6H2zM16 15h6v6h-6zM8 6h8q3 0 3 3v3m-3-3 3 3 3-3M16 18H8q-3 0-3-3v-3m-3 3 3-3 3 3',c,1.7),
     Loop:path('M3 10a9 9 0 0 1 15-5l2 2V2m0 5h-5M21 14a9 9 0 0 1-15 5l-2-2v5m0-5h5m0-5 2 2 4-5',c,1.8),
     List:path('M3 5l2 2 3-4m3 2h10M3 12l2 2 3-4m3 2h10M3 19l2 2 3-4m3 2h10',c,1.9),
     Csharp:path('M11 3L2 8v9l9 5 5-3 M12 8a5 5 0 1 0 0 8 M17 8l-1 8m5-8-1 8m-6-5h9m-9 3h9',c,1.7),
     Database:path('M3 6a9 4 0 1 0 18 0a9 4 0 1 0-18 0v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',c,1.8),
     Book:path('M5 19V5Q5 3 8 3H20V17H8a2 2 0 0 0 0 4H20M10 8h6m-6 4h4',c,1.8)
   };
   if(!shape&&!custom[name]) throw Error(name+' icon missing');
   return `<g transform="translate(${x} ${y}) scale(${size/24})">${shape?`<path fill="${c}" d="${shape.path}"/>`:custom[name]}</g>`;
 };
 async function card(id,w,h,alt,body,link){
   // Include only the type weights and characters drawn on this card.
   const faces=[];
   for (const [weight,font] of fonts) {
     const strings=[...body.matchAll(/<text [^>]+font-weight="(\d+)"[^>]*>([^<]*)<\/text>/g)]
       .filter(m=>Number(m[1])===weight).map(m=>m[2]);
     if (!strings.length) continue;
     const plain=strings.join(' ').replaceAll('&amp;','&').replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&quot;','"');
     const letters=[...new Set(plain+' ')].sort().join('');
     const key=weight+'-'+letters;
     if(!fontCache.has(key)) fontCache.set(key,(await subset(font,letters,{targetFormat:'woff2'})).toString('base64'));
     faces.push('@font-face{font-family:JB;font-weight:'+weight+';src:url(data:font/woff2;base64,'+fontCache.get(key)+') format("woff2")}');
   }
   const xml=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${escape(alt)}">
<title>${escape(alt)}</title>
<style>${faces.join('')}text{font-family:JB,monospace}${css}</style>
${box(1.5,1.5,w-3,h-3,bg,24,'stroke="'+border+'" stroke-width="3"')}
${body}
</svg>\n`;
   const stem=id+'-'+theme;
   const hash=createHash('sha256').update(xml).digest('hex').slice(0,12);
   const file=dest+'/'+stem+'.'+hash+'.svg';
   const old=prior.get(stem);
   if (old && old!==file && existsSync(old) && !existsSync(file)) renameSync(old,file);
   save(file,xml);
   cards[id] ??= {alt,link};
   cards[id][theme]=file;
 }
 // The silhouette follows the crop of the public GitHub avatar.
 const tones=dark?['#274870','#345F91','#467BB4','#6599CC','#88B4E5','#B6D7F4','#E1F0FF']:
 ['#0A1D38','#203F6B','#305B8E','#4375AF','#6898CC','#94BCE6','#C4DDF6'];
 let header=seq(40,y=>seq(40,x=>{
    const v=pixel[y*40+x], ink=y>=3 && Math.abs(x+.5-19.6)<widthAt(y+.5) && (y>7 || v<87);
    const idx=y>=34 && (x<13 || x>26) ? 0 : [37,66,100,142,171,199].filter(t=>v>=t).length;
    const square=box(42+x*7.5,37+y*7.5,6.3,6.3,ink?tones[idx]:scale[0],1.7);
    return ink?group(square,(x+y)*.012):square;
 }));
 const columns=cfg.display.length*6-1;
 const pitch=Math.min(15,840/(columns+2)), gridColumns=Math.floor(840/pitch);
 const padding=Math.floor((gridColumns-columns)/2);
 header+=text(398,66,cfg.name,26,fg,'start',600)+text(1236,65,'@'+cfg.username,20,muted,'end');
 header+=seq(gridColumns,col=>{
    let on='',base='',shine='';
    const x=col-padding;
    const char=glyphs[cfg.display[Math.floor(x/6)]];
    for(let y=0;y<7;y++){
      const left=398+col*pitch,top=103+y*pitch,side=pitch-2.6;
      const sq=c=>box(left,top,side,side,c,2.6);
      base+=sq(((col*97+y*71+col*y*3)%23<3)?scale[1]:scale[0]);
      if(char && x%6<5 && (char[y] & (16>>(x%6)))){
        on+=group(sq(dark?'#80B4EF':'#3A6DAF'),x*.027+y*.018);
        shine+=sq('#EFF7FF');
      }
    }
    return base+on+group(shine,col*.023,'glow');
 });
 header+=text(398,272,cfg.role,26,fg,'start',600)+text(1236,272,cfg.headline,23,accent,'end',600)
     +text(398,325,cfg.location,21,muted)+text(1236,325,cfg.tagline,21,muted,'end');
 await card('header',1280,374,cfg.name+' | '+cfg.role+' | '+cfg.headline+' | '+cfg.location+' | '+cfg.tagline,header);
 let about=label('git log --graph')+text(1236,57,'HEAD -> '+cfg.branch,20,accent,'end')
   +group(path('M48 108V252',scale[2],5)+path('M48 108C48 132 81 129 81 156V204Q81 230 48 252',scale[3],4),0,'line');
 cfg.about.forEach(([date,company,msg],i)=>{
    const y=115+48*i,hash=createHash('sha1').update(msg).digest('hex').slice(0,7);
    about+=group(box((i===1||i===2?81:48)-8,y-15,16,16,accent,3)+text(112,y,hash,19,accent)+text(224,y,company,21,fg,'start',600)+text(380,y,msg,21)+text(1236,y,date,20,muted,'end'),i*.22,'drop');
 });
 await card('about',1280,296,cfg.about.map(a=>a.join(' ')).join(' / '),about);
 let stack=label('Tech stack')+text(1236,57,'C# / .NET / event-driven systems',20,muted,'end');
 const stackAlt=[];
 cfg.stack.forEach(({label:lines,skills},row)=>{
   const y=86+125*row;
   stackAlt.push(lines.join(' ')+': '+skills.map(([name])=>name).join(', '));
   stack+=box(38,y+23,5,64,row===0?accent:scale[2],3);
   lines.forEach((s,j)=>{stack+=text(59,y+62+(j-(lines.length-1)/2)*27,s,20,row===0?accent:fg,'start',600)});
   const step=1008/skills.length;
   skills.forEach(([title,name],column)=>{
     const x=246+column*step,w=step-12,mid=x+w/2;
     const tile=box(x,y,w,110,row===0?scale[0]:panel,15,'stroke="'+(row===0?scale[2]:border)+'" stroke-width="2"')+
       icon(name,mid-21,y+16,42,row===0?accent:fg)+
       text(mid,y+90,title,Math.min(20,Math.floor((w-10)/(title.length*.61))),fg,'middle');
     stack+=group(tile,row*.23+column*.04,'flip');
   });
 });
 await card('stack',1280,108+125*cfg.stack.length,stackAlt.join('. '),stack);
 if(data){
   const {stats,days,lang,total}=data;
   const names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
   const counts=names.map(()=>0);
   for(const [iso,value] of days) counts[(new Date(iso).getUTCDay()+6)%7]+=value;
   const activeDays=days.filter(([,value])=>value>0).length;
   let bars=label('Contributions by day')+text(591,55,'past year',20,muted,'end');
   const max=Math.max(1,...counts);
   counts.forEach((value,i)=>{
     const x=66+i*83,count=value?Math.max(1,Math.round(10*value/max)):0;
     for(let j=0;j<10;j++){
       const row=seq(3,k=>box(x-26+k*18,290-j*18,15,15,j<count?scale[value===max?4:3]:scale[0],3));
       bars+=j<count?group(row,i*.1+j*.085,'drop'):row;
     }
     bars+=group(box(x-35,265-count*18,70,38,bg,6)+text(x,294-count*18,value,22,value===max?accent:fg,'middle',600),.12+i*.1+count*.085,'drop')+
       text(x,341,names[i],20,fg,'middle');
   });
   const summary=activeDays+' active days / '+stats[4]+' public repos / '+stats[3]+(stats[3]===1?' star':' stars');
   bars+=text(315,393,summary,20,muted,'middle');
   await card('stats',630,424,'Contributions by weekday: '+names.map((k,i)=>k+' '+counts[i]).join(', ')+'. '+summary,bars);
   const {projects,primary,usage}=lang;
   const [lead,leadCount]=primary[0] || ['',0];
   const rows=usage.slice(0,6);
   let languages=label('Languages')+text(592,56,projects+' public code '+(projects===1?'repo':'repos'),20,muted,'end');
   if (projects) {
     const letterMap={...glyphs,'#':[10,10,31,10,31,10,10],'+':[0,4,4,31,4,4,0]};
     const chars=Array.from(lead.toUpperCase());
     if(chars.length && chars.length<=3 && chars.every(c=>letterMap[c])){
       const columns=chars.length*6-1, pitch=Math.min(16,190/columns);
       const left=148-columns*pitch/2, top=176-7*pitch/2;
       languages+=seq(columns,x=>seq(7,y=>{
         const lit=x%6<5 && (letterMap[chars[Math.floor(x/6)]][y] & (16>>(x%6)));
         const cell=box(left+x*pitch,top+y*pitch,pitch-2.8,pitch-2.8,lit?(y<4?accent:scale[3]):scale[0],3);
         return lit?group(cell,x*.062+y*.03):cell;
       }));
     } else {
       languages+=text(148,198,lead,Math.min(46,345/Math.max(1,lead.length)),accent,'middle');
     }
     if (lead) languages+=text(148,278,'Primary in',20,muted,'middle')+
       text(148,314,leadCount+' of '+projects+' '+(projects===1?'repo':'repos'),22,fg,'middle',600);
     languages+=box(276,92,2,255,border,1);
     rows.forEach(([name,count],i)=>{
       const y=119+i*44, color=name===lead?accent:scale[3];
       languages+=text(300,y,name,Math.min(20,Math.floor(238/name.length)),name===lead?accent:fg);
       const units=Math.min(6,projects), step=100/units;
       const filled=Math.max(1,Math.round(units*count/projects));
       languages+=seq(units,j=>{
         const size=Math.min(17,step-3);
         const cell=box(455+j*step+(step-size)/2,y-16,size,17,j<filled?color:scale[0],3);
         return j<filled?group(cell,.24+i*.1+j*.08):cell;
       });
       languages+=text(596,y,count,20,fg,'end');
     });
   } else languages+=text(315,225,'No public code yet',26,muted,'middle');
   languages+=text(315,393,usage.length>6?'Top 6 languages by repository count':'Repositories using each language',20,muted,'middle');
   const alt=(lead?lead+' is primary in '+leadCount+' of '+projects+' public code repositories. ':'')+
     'Repositories per language: '+rows.map(([name,count])=>name+' '+count).join(', ')+'. Forks and profile excluded.';
   await card('languages',630,424,alt,languages);
   const date=iso=>new Date(iso+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
   let best=[],active=[];
   days.forEach(([iso,value],i)=>{
     if(value)active.push(i);
     else if(i!==days.length-1) active=[];
     if(active.length>=best.length)best=[...active];
   });
   const span=a=>a.length?date(days[a[0]][0])+(a.length>1?' - '+date(days[a.at(-1)][0]):''):'No streak';
   const offset=new Date(days[0][0]).getUTCDay();
   const step=1165/Math.ceil((days.length+offset)/7);
   let graph=label('Contribution graph')+text(1236,56,days[0][0]+' / '+days.at(-1)[0],20,muted,'end');
   let lastMonth=-1;
   days.forEach(([iso,value,level],i)=>{
     const index=i+offset,x=76+Math.floor(index/7)*step,y=126+index%7*step;
     if(iso.endsWith('-01')&&x<1185&&x-lastMonth>62){
       graph+=text(x,105,date(iso).split(' ')[0],20,muted);lastMonth=x;
     }
     const rank=best.indexOf(i);
     graph+=group(box(x,y,step-3,step-3,scale[level],3),index*.0026);
     if(rank>=0)graph+=group(box(x,y,step-3,step-3,dark?'#90D7D2':'#6CC1BE',3,'stroke="'+accent+'" stroke-width="2"'),1.25+rank*Math.min(.09,3/best.length));
   });
   for(const [i,d] of [[1,'M'],[3,'W'],[5,'F']])graph+=text(39,142+step*i,d,18,muted);
   const info=[[total,'contributions','Past year'],[active.length,'current streak',span(active)],[best.length,'longest streak',span(best)]];
   info.forEach(([num,title,range],i)=>{
     const x=42+i*412;
     graph+=text(x,340,num,32,accent,'start',600)+text(x+String(num).length*20+15,339,title,21)+text(x,378,range,20,muted);
   });
   await card('activity',1280,413,total+' contributions over the past year. Current streak '+active.length+' days. Longest streak '+best.length+' days, '+span(best)+'.',graph);
 }
 await card('projects',1280,94,'Selected projects',label('Selected projects')+text(1234,56,'C# / .NET',20,muted,'end'));
 for(const [i,[slug,title,desc,language,tags]] of cfg.projects.entries()){
    const lines=narrow(desc,43);
    if(lines.length>3)throw Error('Shorten '+title);
    let tile=group(text(34,54,title,25,fg,'start',600)+arrow(571,54),i*.14,'drop');
    tile+=lines.map((l,j)=>text(34,101+31*j,l,21,muted)).join('');
    tile+=box(35,194,15,15,'#359348',8)+text(62,209,language,20);
    let left=125;
    for(const tag of tags){
       const w=tag.length*12.6+29;
       tile+=group(box(left,183,w,36,scale[0],9)+text(left+w/2,208,tag,19,accent,'middle'),left/450);
       left+=w+12;
    }
    await card('project-'+i,630,248,slug+' - '+desc,tile,'https://github.com/'+cfg.username+'/'+slug);
 }
 for(const [i,[title,name,url]] of cfg.links.entries()){
    const x=(300-title.length*13.2-46)/2;
    await card('link-'+i,300,84,title,group(icon(name,x,27,30,accent)+text(x+46,50,title,22,fg,'start',600),i*.13,'flip'),url);
 }
 let footer=text(39,55,'$ git push origin '+cfg.branch,21)+seq(21,i=>group(box(464+i*20,39,15,16,scale[i%3===0?3:4],3),.05*i))+
   group(text(1236,55,'Everything up-to-date',21,muted,'end'),1.16,'drop');
 await card('footer',1280,94,'git push origin '+cfg.branch+' - Everything up-to-date',footer);
}
const embed=(id,w=100)=>{
 const {alt,link,dark,light}=cards[id];
 const pic=`<picture><source media="(prefers-color-scheme: dark)" srcset="${dark}"><img src="${light}" width="${w}%" alt="${escape(alt)}"></picture>`;
 return link?`<a href="${escape(link)}">${pic}</a>`:pic;
};
const lines=[['header'],['about'],['stack'],...(data?[['stats','languages'],['activity']]:[]),['projects'],['project-0','project-1'],['project-2','project-3'],['link-0','link-1','link-2','link-3'],['footer']];
const md=lines.map(row=>'<p align="center">\n'+row.map(id=>embed(id,{1:100,2:49,4:23}[row.length])).join('\n')+'\n</p>').join('\n\n');
save('README.md',md+'\n');
console.log(Object.keys(cards).length*2+' SVGs created.'+(data?'':' No data: skipped stats until the first fetch.'));
