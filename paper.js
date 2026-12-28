'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const robot=new Image();
robot.src='assets/robot.webp';
const measureCanvas=document.createElement('canvas').getContext('2d');
const W=760,H=1075,INK='#171a30',VIOLET='#6543dc',TEXT='#303448',GRAY='#61677d',GREEN='#07785d';
function setFont(ctx,size,weight,spacing=0){
  ctx.font=weight+' '+size+'px Inter, Arial, sans-serif';
  ctx.letterSpacing=spacing+'px';
}
function widthOf(str,size,weight=450,spacing=0){
  setFont(measureCanvas,size,weight,spacing);
  return measureCanvas.measureText(str).width;
}
function splitLines(s,width,size,weight=450,spacing=0){
  const lines=[];let line='';
  for(let word of s.trim().split(/\s+/)){
    if(line&&widthOf(line+' '+word,size,weight,spacing)>width){lines.push(line);line=''}
    while(widthOf(word,size,weight,spacing)>width){
      let stop=1;
      while(stop<word.length&&widthOf(word.slice(0,stop+1),size,weight,spacing)<=width)stop++;
      lines.push(word.slice(0,stop));word=word.slice(stop);
    }
    if(word)line+=(line?' ':'')+word;
  }
  if(line)lines.push(line);
  return lines;
}
function layoutPaper(state,key=false,mobile=false){
  const c=state.config,qs=state.questions;
  const w=mobile?440:W,h=mobile?920:H,L=mobile?22:52,R=w-L,span=R-L;
  const pages=[];
  let p,ops,y=0;
  function txt(str,x,yy,size=16,weight=450,fill=TEXT,spacing=0,align='left'){
    ops.push({kind:'text',x,y:yy,str,size,weight,fill,spacing,align});
  }
  function rule(x,yy,end,stroke='#d8dbe6',sw=1,dash=0){ops.push({kind:'line',x,y:yy,end,stroke,sw,dash})}
  function box(x,yy,a,b,fill,r=0,stroke='',sw=1){ops.push({kind:'rect',x,y:yy,a,b,fill,r,stroke,sw})}
  function dot(x,yy,r,fill,stroke='',sw=1){box(x-r,yy-r,r*2,r*2,fill,r,stroke,sw)}
  function paragraph(str,x,yy,len,size,weight,fill,leading,spacing=0){
    const parts=splitLines(str,len,size,weight,spacing);
    for(const line of parts){txt(line,x,yy,size,weight,fill,spacing);yy+=leading}
    return yy;
  }
  const hot=(a,b,id)=>p.zones.push({a,b,id,x:L-12,width:span+24});
  function start(){
    p={w,h,ops:[],zones:[]};ops=p.ops;pages.push(p);
    if(pages.length===1){
      const aw=mobile?131:221,ax=R-aw+3,ay=mobile?31:39;
      if(c.art)ops.push({kind:'img',x:ax,y:ay,a:aw,b:aw*.434});
      const available=c.art?ax-L-(mobile?4:14):span;
      const label=key?'ANSWER KEY':state.subject.toUpperCase();
      let ls=mobile?11.5:12.8;
      while(widthOf(label,ls,730,1.38)>available&&ls>9)ls-=.5;
      txt(label,L,mobile?38:56,ls,730,key?GREEN:VIOLET,1.38);
      let fs=mobile?25:39;
      while(widthOf(c.topic,fs,765,-.039*fs)>available&&fs>(mobile?21:29))fs--;
      const topicLines=splitLines(c.topic,available,fs,765,-.039*fs);
      let yy=(mobile?48:66)+fs*.9;
      for(const v of topicLines){txt(v,L,yy,fs,765,INK,-.039*fs);yy+=fs*1.16}
      yy=yy-fs*1.16+(mobile?28:33);
      if(mobile&&c.art)yy=Math.max(yy,108);
      const meta=[tagGrade(c.grade),qs.length+(qs.length===1?' question':' questions'),c.level];
      let x=L,ms=mobile?14:15.5;
      if(c.art&&!mobile&&widthOf(meta.join('     •     '),ms,500)>available)ms=14;
      for(const [i,part] of meta.entries()){
        if(i){dot(x+13,yy-5,2,'#a3a6b7');x+=26}
        txt(part,x,yy,ms,510,GRAY,-.15);
        x+=widthOf(part,ms,510,-.15);
      }
      y=Math.max(yy,c.art?ay+aw*.434:0);
      hot(ay-13,y+10,-1);
      if(c.name||c.score){
        y+=mobile?37:45;
        const fs=mobile?14:15.5,end=c.score?R-(mobile?97:133):R;
        if(c.name){
          const xx=L+(end-L)*.598;
          txt('Name',L,y,fs,570,TEXT,-.12);
          rule(L+(mobile?47:56),y+1,xx-(mobile?16:39),'#9095a8');
          txt('Date',xx,y,fs,570,TEXT,-.12);
          rule(xx+(mobile?39:48),y+1,end,'#9095a8');
        }
        if(c.score){
          const sx=c.name?end+(mobile?14:26):L;
          txt('Score',sx,y,fs,570);
          rule(sx+(mobile?42:50),y+1,sx+(mobile?64:81),'#9095a8');
          txt('/'+qs.length,sx+(mobile?65:84),y,fs,500);
        }
      }
      if(c.instructions)y=paragraph(c.instructions,L,y+31,span,15.5,480,GRAY,22)-16;
      y+=mobile?23:29;
      rule(L,y,R,'#dfe1e9',1.25);
      y+=mobile?24:29;
    }else{
      const text=splitLines(c.topic,span-135,17,700)[0]||'Worksheet';
      txt(text+(text.length<c.topic.length?'…':''),L,45,17,700,INK,-.4);
      txt(key?'ANSWER KEY':tagGrade(c.grade).toUpperCase(),R,44,12,700,key?GREEN:VIOLET,.7,'right');
      rule(L,63,R);y=88;
    }
  }
  function heading(type,letter,offset,continued=false){
    const info=TYPES[type],colors=COLORS[info.color];
    box(L,offset,33,33,colors[1],8);
    txt(letter,L+16.5,offset+23,18,740,colors[0],0,'center');
    txt(info.name+(continued?' (continued)':''),L+45,offset+23,mobile?19:21,710,INK,-.58);
    let next=offset+57;
    const instr=info.hint+(c.level==='Hard'&&['mc','tf'].includes(type)?' Justify your choice.':'');
    if(!continued)next=paragraph(instr,L,next,span,15.5,450,GRAY,21,-.10)-21;
    else next-=22;
    return next+18;
  }
  function question(q,n,top){
    const ix=L+(mobile?28:30),fs=mobile?17:17.25;
    txt(n+'.',L,top+17,fs,650,INK,-.2);
    let yy=paragraph(q.prompt,ix,top+17,R-ix,fs,560,INK,24,-.23)-24;
    if(q.type==='mc'||q.type==='tf'){
      const mc=q.type==='mc',choices=mc?q.choices:['True','False'];
      const cols=mc?(choices.every(t=>widthOf(t,16.25,455,-.12)<(R-ix)/2-46)?2:1):2;
      const col=mc?(R-ix)/cols:Math.min(153,(R-ix)/2);
      yy+=34;
      for(let i=0;i<choices.length;i+=cols){
        let bottom=yy;
        for(let j=0;j<cols&&i+j<choices.length;j++){
          const val=choices[i+j],x=ix+col*j,correct=key&&val===q.answer;
          const stroke=correct?GREEN:'#9ba0b2';
          dot(x+10.5,yy-5.7,10.5,correct?GREEN:'#fff',stroke,1.15);
          if(mc||correct)txt(mc?'ABCD'[i+j]:'✓',x+10.5,yy-1.3,13.3,correct?700:550,correct?'#fff':'#51576d',0,'center');
          const end=paragraph(val,x+31,yy,col-40,16.25,correct?650:455,correct?GREEN:TEXT,22,-.12);
          bottom=Math.max(bottom,end);
        }
        yy=bottom+10;
      }
      yy-=30;
    }
    if(key){
      let a='';
      if(q.type==='blank'||q.type==='short')a='Answer · '+q.answer;
      else if(q.reason)a=(q.type==='tf'?'Correction · ':'Reason · ')+q.reason;
      if(a)yy=paragraph(a,ix,yy+27,R-ix,15.5,560,GREEN,22,-.1)-20;
    }else if(q.type==='short'||q.explain){
      const lines=q.explain?1:c.level==='Hard'?4:3;
      for(let i=0;i<lines;i++){
        yy+=30;
        if(c.lines)rule(ix,yy,R,'#bdc1d1');
      }
    }
    return yy+17;
  }
  start();
  let group=-1,last='';
  for(let i=0;i<qs.length;i++){
    const q=qs[i],fresh=q.type!==last;
    if(fresh)group++;
    const letter='ABCDEFGHIJKLMNOPQRSTUVWXYZ'[group];
    const before=ops.length;
    let top=fresh?heading(q.type,letter,y+(last?19:0)):y+14;
    let end=question(q,i+1,top);
    if(end>h-64){
      ops.length=before;
      start();top=heading(q.type,letter,y,!fresh);
      end=question(q,i+1,top);
      if(end>h-64)p.h=end+72;
    }else if(!fresh)rule(L,y-1,R,'#dfe1ea',1,4);
    hot(top-9,end-4,i);last=q.type;y=end;
  }
  for(const page of pages){
    ops=page.ops;
    rule(L,page.h-51,R,'#e2e4ec');
    txt(key?'Teacher answer key':state.subject,L,page.h-26,13.2,530,GRAY);
    txt('Page '+(pages.indexOf(page)+1)+' of '+pages.length,R,page.h-26,13.2,530,GRAY,0,'right');
  }
  return pages;
}
function svgPaper(page,interactive=true){
  const {w,h,ops,zones}=page;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" aria-label="Worksheet page">';
  for(const op of ops){
    const {kind,x,y,a,b,fill,sw,stroke}=op;
    if(kind==='text')svg+='<text x="'+x+'" y="'+y+'" font-size="'+op.size+'" font-weight="'+op.weight+'" text-anchor="'+({left:'start',center:'middle',right:'end'}[op.align])+'" fill="'+fill+'" letter-spacing="'+op.spacing+'px">'+esc(op.str)+'</text>';
    if(kind==='img')svg+='<image href="assets/robot.webp" x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" aria-hidden="true"/>';
    if(kind==='rect')svg+='<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" rx="'+op.r+'" fill="'+fill+'" stroke="'+(stroke||'none')+'" stroke-width="'+sw+'"/>';
    if(kind==='line')svg+='<line x1="'+x+'" y1="'+y+'" x2="'+op.end+'" y2="'+y+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+(op.dash?'stroke-dasharray="4 5"':'')+'/>';
  }
  svg+='</svg>';
  if(!interactive)return svg;
  for(const {a,b,id,x,width} of zones){
    const label=id===-1?'Edit header':'Edit question '+(id+1);
    svg+='<button class="edit-hit" data-act="edit" data-index="'+id+'" aria-label="'+label+'" style="top:'+a/h*100+'%;height:'+(b-a)/h*100+'%;left:'+x/w*100+'%;width:'+width/w*100+'%"><span class="edit-tip">'+ico('Pencil')+'Edit</span></button>';
  }
  return '<article class="page">'+svg+'</article>';
}
// The screen, printed page and PDF renderer share the same measured layout.
function rasterPage(page){
  const canvas=document.createElement('canvas');
  const scale=3;
  canvas.width=page.w*scale;canvas.height=page.h*scale;
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.scale(scale,scale);ctx.fillStyle='#fff';ctx.fillRect(0,0,page.w,page.h);
  for(const op of page.ops){
    const {kind,x,y,fill,stroke,sw,a,b}=op;
    ctx.fillStyle=fill||'#fff';ctx.strokeStyle=stroke||'#fff';ctx.lineWidth=sw||1;
    if(kind==='text'){
      setFont(ctx,op.size,op.weight,op.spacing);ctx.textAlign=op.align;
      ctx.fillText(op.str,x,y);
    }else if(kind==='img')ctx.drawImage(robot,x,y,a,b);
    else if(kind==='line'){
      ctx.setLineDash(op.dash?[4,5]:[]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(op.end,y);ctx.stroke();ctx.setLineDash([]);
    }else if(kind==='rect'){
      ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,a,b,op.r);else ctx.rect(x,y,a,b);
      ctx.fill();if(stroke)ctx.stroke();
    }
  }
  return canvas;
}
// Each page is a high resolution JPEG image embedded in an A4 PDF. No network services are required.
async function makePDF(pages,progress){
  const encoder=new TextEncoder(),offsets=[0],parts=[];
  let count=0;
  function put(str){const buf=typeof str==='string'?encoder.encode(str):str;parts.push(buf);count+=buf.length}
  function begin(id){offsets[id]=count;put(id+' 0 obj\n')}
  function finish(){put('\nendobj\n')}
  put('%PDF-1.4\n%');put(new Uint8Array([213,218,238,241,10]));
  begin(1);put('<< /Type /Catalog /Pages 2 0 R >>');finish();
  begin(2);put('<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>');finish();
  for(let i=0;i<pages.length;i++){
    progress(i+1,pages.length);
    await new Promise(r=>setTimeout(r,10));
    const canvas=rasterPage(pages[i]),width=canvas.width,height=canvas.height;
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.955));
    if(!blob)throw Error('Image generation failed. Use Print to save this worksheet.');
    const image=new Uint8Array(await blob.arrayBuffer());
    canvas.width=canvas.height=0;
    const id=3+i*3,pw=595.28,ph=841.89;
    const drawW=Math.min(pw,ph*width/height),drawH=Math.min(ph,pw*height/width);
    const command='q '+drawW.toFixed(3)+' 0 0 '+drawH.toFixed(3)+' '+((pw-drawW)/2).toFixed(3)+' '+(ph-drawH).toFixed(3)+' cm /Sheet Do Q';
    begin(id);put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Resources << /XObject << /Sheet '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R >>');finish();
    begin(id+1);put('<< /Length '+command.length+' >>\nstream\n'+command+'\nendstream');finish();
    begin(id+2);put('<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.length+' >>\nstream\n');put(image);put('\nendstream');finish();
  }
  const start=count;
  put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for(const off of offsets.slice(1))put(String(off).padStart(10,'0')+' 00000 n \n');
  put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
  return new Blob(parts,{type:'application/pdf'});
}
