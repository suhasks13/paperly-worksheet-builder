'use strict';
const TYPES={
  mc:{name:'Multiple choice',icon:'ListChecks',hint:'Choose the correct answer.',color:0},
  tf:{name:'True or false',icon:'SquareCheckBig',hint:'Circle true or false for each statement.',color:2},
  blank:{name:'Fill in the blank',icon:'TextCursorInput',hint:'Complete each sentence with the missing word or phrase.',color:3},
  short:{name:'Short answer',icon:'MessageSquareText',hint:'Write your answers in the space provided.',color:1}
};
const COLORS=[['#6945df','#eee9ff'],['#3272cf','#e5f0ff'],['#088268','#dcf6ef'],['#c57511','#fff1d9']];
const ALL=Object.keys(TYPES);
const initial=()=>({topic:'Machine Learning',grade:'11',count:10,level:'Medium',types:[...ALL],name:true,art:true,score:false,lines:true,instructions:'',lesson:'',seed:0,custom:false,version:1});
const cap=s=>s.slice(0,1).toUpperCase()+s.slice(1);
const tagGrade=g=>g==='college'?'College':g==='k'?'Kindergarten':'Grade '+g;
const mix=(arr,seed)=>{
  const a=arr.slice();
  let n=(seed*10361+17)>>>0;
  for(let i=a.length-1;i>0;i--){
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    const j=Math.floor(n/4294967296*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
};
const limit=(x,l,h)=>Math.min(h,Math.max(l,x));
const detect=topic=>TEMPLATES.find(d=>d.title.toLowerCase()===topic.toLowerCase())||TEMPLATES.find(d=>d.match.test(topic));
const randSeed=()=>Math.floor(Math.random()*10000000)+1;
function blueprint(types,n){
  const active=ALL.filter(id=>types.includes(id));
  const t=active.flatMap((v,i)=>Array(Math.floor(n/active.length)+(i<n%active.length?1:0)).fill(v));
  return t;
}
function multiple(prompt,answer,pool,i,seed){
  const wrong=[...new Set(pool)].filter(s=>s.trim().toLowerCase()!==answer.trim().toLowerCase());
  const choices=mix(wrong,seed+i+3).slice(0,3);
  choices.splice((seed+[1,2,0,3,2,1,3,0][i%8])%(choices.length+1),0,answer);
  return {type:'mc',prompt,answer,choices};
}
function fromDeck(d,c,plan){
  const primary=Number(c.grade)<=5||c.grade==='k';
  const tough=c.level==='Hard',simple=c.level==='Easy';
  const start=simple?0:tough?3:0;
  const rows=c.seed?mix(d.rows,c.seed):[...d.rows.slice(start),...d.rows.slice(0,start)];
  const pool=rows.map(r=>r.term);
  return plan.map((type,i)=>{
    const r=rows[i], term=r.term, fact=r.fact, full=term+' '+fact+'.';
    const direct='Which of these '+fact+'?';
    const prompt=simple?direct:r.application;
    if(type==='mc') {
      const alt=r.alt||pool;
      const q=multiple(prompt,term,alt,i,c.seed);
      if((simple||primary&&c.level!=='Hard')&&q.choices.length===4){
        q.choices.splice(q.choices.findLastIndex(x=>x!==term),1);
      }
      if(tough){q.reason=full;q.explain=true}
      return q;
    }
    if(type==='tf'){
      const yes=(i+c.seed)%2===0;
      const alt=r.alt||pool.filter(p=>p!==term);
      return {type,prompt:yes?full:alt[(c.seed+i)%alt.length]+' '+fact+'.',answer:yes?'True':'False',reason:yes?'':full,explain:tough};
    }
    if(type==='blank'){
      const hint=(simple||primary&&!tough)?' (Starts with '+term.replace(/^(?:the|a|an) /i,'')[0]+')':'';
      return {type,prompt:'__________ '+fact+'.'+hint,answer:term};
    }
    if(simple)return {type,prompt:r.application,answer:term};
    if(tough)return {type,prompt:r.application+' Explain your reasoning and give an example.',answer:full+' Accept an example that illustrates this connection.'};
    return {type,prompt:primary?r.application:r.application+' Explain your answer.',answer:full};
  });
}
const excluded=new Set(('the and but for with out into are was had has our from this that their there these when why more which under only most also very make does how have any each such and its not could all were would can will where help may some your than they them many using through about here same above should their between used uses thus called other contain contains along what during known like various being those these often form main different important lesson because then within include involves always usually part made following called from while process been result takes each itself according topic').split(' '));
const verbPattern=/^(.{1,66}?)\s+(is|are|was|were|has|have|can|will|must|should|may|had|do|does|did|(?:use|produce|make|cause|take|help|combine|form|absorb|give|convert|include|provide|occur|need|depend|contain|create|require|release|store|move|mean|allow|show|keep|grow|learn|work|fall|play|build|record|measure|carry|rotate|orbit|achieve|refer|standardize|run|consist|involve|transport|remove|boil|freeze|control|represent|predict|balance|eat|live|break|start|perform|feature|report|demonstrate|classify|capture|describe|explain|wear|compare|identify)s?|(?:\w{2,})(?:ed|ifies|izes)|found|occurs|flies)\s+(.+)$/i;
function classifyFact(line){
  const aux=line.match(/^(.{1,60}?)\s+(is|are|was|were|can|could|will|should|must|may|does|do|did)\s+(.+)$/i);
  const m=line.match(verbPattern)||aux;
  const colon=line.match(/^(.{2,45}?)\s*[:=–—]\s+(.+)/);
  const subject=colon?.[1]||m?.[1]||'';
  const options=[];
  function add(word,at,kind){
    word=word.trim();
    if(!word||word.length>65||word.length>=line.length-2||excluded.has(word.toLowerCase())||options.some(x=>x.term.toLowerCase()===word.toLowerCase()))return;
    options.push({term:word,at,kind});
  }
  for(const n of line.matchAll(/(?<![\p{L}\d.])\d+(?:\.\d+)?%?(?![\p{L}\d])/gu))add(n[0],n.index,'number');
  if(subject&&subject.split(' ').length<=6&&!/[,()]/.test(subject))add(subject,0,'subject');
  const tail=m?.[3]||colon?.[2]||line;
  const names=tail.matchAll(/\b(?:[A-Z]{2,}\w*|[a-zA-Z]*[a-z][A-Z]\w+|[A-Z][a-z]+(?: [A-Z]\w+)+)\b/g);
  for(const a of names)add(a[0],a.index+line.length-tail.length,'name');
  const terms=[...tail.matchAll(/[\p{L}][\p{L}\p{M}\d]*(?:[.’\-][\p{L}\p{M}\d]+)*/gu)]
    .filter(m=>m[0].length>=3&&!excluded.has(m[0].toLowerCase())&&!/^(?:achieved|resulted|used|given|identified|provided|proposed|required|combined|important|known|called|performed|consists|produced|learned|taken|shown|based|explained|measured|achieves|includes|compared|standardizes|combines|measures|received|reported)$/i.test(m[0]));
  for(const t of terms.sort((a,b)=>b[0].length-a[0].length))add(t[0],line.length-tail.length+t.index,'term');
  let opposite='';
  if(aux&&m[1]===aux[1]){
    const [_,head,verb,rest]=aux;
    opposite=head+' '+verb+' '+(/^not /i.test(rest)?rest.slice(4):'not '+rest)+'.';
  }
  if(!opposite&&m){
    const v=m[2].toLowerCase(),stem= v==='used'?'use':v.endsWith('ied')?v.slice(0,-3)+'y':/(?:ved|red|zed|bined|ared|ated|aced|uced)$/.test(v)?v.slice(0,-1):v.endsWith('ed')?v.slice(0,-2):v.endsWith('s')?v.slice(0,-1):v;
    if(/^(?:used|achieved|compared|combined|measured|reported|contained|recorded|received|identified|controlled|helped|removed|standardized|needed|provided|described)$/.test(v))opposite=m[1]+' did not '+stem+' '+m[3]+'.';
    else if(/^(?:uses|achieves|compares|combines|measures|reports|contains|records|helps|removes|needs|produces|provides|absorbs|orbits|takes|standardizes|gives|converts|requires|represents|rotates|creates|stores)$/.test(v))opposite=m[1]+' does not '+stem+' '+m[3]+'.';
  }
  return options.slice(0,7).map(({term,at,kind})=>({
    term,kind,full:line+'.',left:line.slice(0,at),right:line.slice(at+term.length)+'.',opposite,subject
  }));
}
function noteRows(s){
  const raw=s.replace(/\r/g,'').replace(/[ \t]+/g,' ').split(/\n+|(?<=[.!?])\s+(?=[\p{L}\d“])/u)
    .map(p=>p.trim().replace(/^[-•*#\s]+|[.!?;]+$/g,'').replace(/^\d+\.\s+/,'')) 
    .filter(p=>p.length>7&&!p.endsWith('?')&&p.length<=260);
  const groups=[...new Set(raw)].map(classifyFact).filter(g=>g.length);
  const rows=[];
  for(let j=0;j<7;j++)for(const group of groups)if(group[j])rows.push(group[j]);
  return rows;
}
function numberChoices(term){
  const pct=term.endsWith('%'),v=parseFloat(term),dec=term.split('.')[1]?.replace('%','').length||0;
  const delta=dec?Math.pow(10,-dec):1;
  return [-2,1,-1,2,3,-5,5,-3,10,-10].map(n=>v+n*delta).filter(n=>n>=0&&(!pct||n<=100)).map(n=>n.toFixed(Math.min(dec,6))+(pct?'%':''));
}
function fromNotes(c,plan){
  const base=noteRows(c.lesson);
  if(!base.length)throw Error('Add one or more clear lesson sentences, each under 260 characters.');
  const groups=[...new Set(base.map(r=>r.full))];
  const step=c.seed%groups.length,hard=c.level==='Hard';
  const choicesFor=r=>{
    if(r.kind==='number')return numberChoices(r.term);
    const eligible=base.filter(x=>x.kind!=='number'&&x.term.toLowerCase()!==r.term.toLowerCase()&&!r.full.toLowerCase().includes(x.term.toLowerCase()));
    const preferred=eligible.filter(x=>x.kind===r.kind);
    return [...new Set([...preferred,...eligible].map(x=>x.term))].slice(0,Math.max(3,preferred.length));
  };
  const generic=general(c,plan),tfUsed=new Set(),shortUsed=new Set(),asked=new Set();
  const out=plan.map((type,i)=>{
    let r=base[(i+step)%base.length];
    if(i>=base.length&&['mc','blank'].includes(type))return {...generic[i],generic:true};
    if(type==='tf'){
      r=base.find(x=>x.full===r.full);
      if(tfUsed.has(r.full)){
        r=base.find(x=>!tfUsed.has(x.full));
        if(!r)return {...generic[i],generic:true};
      }
      tfUsed.add(r.full);
      const pool=choicesFor(r);
      const counter=r.kind==='number'&&pool.length?r.left+pool[(i+c.seed)%pool.length]+r.right:r.opposite;
      const yes=!counter||!((i+c.seed)%2);
      return {type,prompt:yes?r.full:counter,answer:yes?'True':'False',reason:yes?'':r.full,explain:hard};
    }
    if(type==='short'){
      if(r.kind==='number'&&r.subject)r=base.find(x=>x.full===r.full&&x.kind==='subject')||r;
      if(shortUsed.has(r.term))r=base.find(x=>!shortUsed.has(x.term)&&x.kind!=='number');
      if(!r)return {...generic[i],generic:true};
      shortUsed.add(r.term);
      const prompt=hard?'Use evidence from the lesson to explain the significance of “'+r.term+'”.':'What does the lesson tell you about “'+r.term+'”?';
      return {type,prompt,answer:r.full};
    }
    if(asked.has(r.full+'|'+r.term))r=base.find(x=>!asked.has(x.full+'|'+x.term));
    if(!r)return {...generic[i],generic:true};
    asked.add(r.full+'|'+r.term);
    const gap=r.left+'__________'+r.right;
    if(type==='blank')return {type,prompt:gap+(c.level==='Easy'&&r.kind!=='number'?' (Starts with '+r.term[0]+')':''),answer:r.term};
    const others=choicesFor(r);
    if(!others.length){
      return multiple('Which phrase completes this statement? '+gap,r.term,['No word is missing','The text does not say'],i,c.seed);
    }
    const q=multiple('Complete the statement. '+gap,r.term,others,i,c.seed);
    if(hard){q.explain=true;q.reason=r.full}
    return q;
  });
  return out;
}
function arithmetic(c,plan){
  const g=Number(c.grade)|| (c.grade==='k'?1:12),s=c.seed;
  const level=c.level==='Easy'?0:c.level==='Hard'?2:1;
  const top=Math.min(40,Math.max(4,g*2+level*4)),topic=c.topic.toLowerCase();
  const mode=/subtract/.test(topic)?'-':/divisi/.test(topic)?'÷':/addition/.test(topic)?'+':/algebra|equation/.test(topic)?'x':/multipli|times/.test(topic)?'×':'mix';
  const seen=new Set();
  return plan.map((type,i)=>{
    const op=mode==='mix'?['+','-','×','÷'][i%4]:mode;
    let a,b,p,n,k=0;
    do{
      let t=i+s+k++;
      a=1+((t*7+Math.floor(t/top)+3)%top);b=1+((t*11+Math.floor(t/top)+1)%top);
      if(k>top*3){a=k;b=i+2}
      if(op==='x'){a=Math.max(a,2);n=b;p=a+'x + '+a+' = '+(a*b+a)}
      if(op==='÷'){p=(a*b)+' ÷ '+a;n=b}
      if(op==='-'){p=(a+b)+' − '+b;n=a}
      if(op==='+'){p=a+' + '+b;n=a+b}
      if(op==='×'){p=a+' × '+b;n=a*b}
      if(level===2&&op!=='x'){p='('+p+') + '+(i+3);n+=i+3}
    }while(seen.has(p));
    seen.add(p);
    const ask=op==='x'?'Solve for x. '+p:'What is '+p+'?';
    const ans=String(n),wrong=[n+1,Math.abs(n-2),n+3,n+4,n+2].map(String);
    if(type==='mc')return multiple(ask,ans,wrong,i,s);
    if(type==='tf'){
      const yes=(i+s)%2===0;
      return {type,prompt:(op==='x'?p+' has the solution x':p)+' = '+(yes?ans:wrong[0]),answer:yes?'True':'False',reason:yes?'':'The correct value is '+ans+'.'};
    }
    if(type==='blank')return {type,prompt:p+(op==='x'?'     x':'')+' = __________',answer:ans};
    return {type,prompt:ask+' Show your work.',answer:(op==='x'?'x = ':p+' = ')+ans};
  });
}
// For an unfamiliar title, teach topic-specific inquiry without inventing subject facts.
function general(c,plan){
  const t=c.topic,hard=c.level==='Hard',simple=c.level==='Easy',seed=c.seed;
  const mc=[
    ['Which source would best support a claim about '+t+'?','A study with named authors','An anonymous post','An advertisement','An unrelated story'],
    ['How could you check a surprising claim about '+t+'?','Compare independent sources','Repeat the claim','Count the likes','Trust the headline'],
    ['Which question about '+t+' is open-ended?','How does it affect daily life?','Is it in our textbook?','Is the title short?','Is it on the test?'],
    ['Which detail would make a report on '+t+' easier to verify?','A link to the original evidence','An extra paragraph','A larger heading','A personal opinion'],
    ['Which strategy helps compare two ideas in '+t+'?','Use a Venn diagram','List a single example','Remove all labels','Copy only the title'],
    ['Which is a useful way to organize the stages of a process?','Draw a flowchart','Shuffle the steps','Hide the starting point','List only the last step'],
    ['Which tool would make new vocabulary easier to review?','Term and definition cards','An unlabelled graph','A list of names','A blank page'],
    ['What should you record when quoting a source?','Its author and location','Your favorite color','The font size','Your reading speed'],
    ['Which statement shows an opinion?','I enjoy studying '+t+'.','Our class read a chapter.','The page has a title.','The lesson began at nine.'],
    ['What belongs in a summary of '+t+'?','Key ideas in your own words','Unrelated details','Every original sentence','A list of page numbers'],
    ['Which first step helps narrow a broad topic?','Choose a specific question','Add unrelated subjects','Skip the lesson','Start with a conclusion'],
    ['Which question would identify a cause?','Why did it happen?','What color is the title?','Where is the index?','How long is the book?'],
    ['What helps a reader understand a diagram?','Clear labels','Hidden units','Tiny writing','Missing captions'],
    ['Which action makes a group explanation clearer?','Define unfamiliar words','Skip the main idea','Speak faster','Use only acronyms'],
    ['What helps distinguish a fact from an opinion?','It can be checked','It sounds exciting','It is in bold','It is popular'],
    ['What should you do if sources disagree?','Examine their evidence','Ignore both immediately','Pick the shorter one','Choose at random'],
    ['What gives a fair comparison?','Use the same criteria','Hide differences','Vary each measure','Rely on a guess'],
    ['What can test your understanding of '+t+'?','Explain it without notes','Count the paragraphs','Copy a heading','Change the text color'],
    ['What is the best way to identify a misconception?','Compare the claim with evidence','Repeat it often','Avoid all examples','Remove the conclusion'],
    ['Which addition makes an argument stronger?','A relevant example','A repeated title','A decorative border','A louder voice']
  ];
  const open=['Define '+t+' in your own words.','Give a real-life example of '+t+'.','Identify two key terms in this topic and explain how they connect.','Draw a labeled diagram of a key idea from the lesson.','Why is this topic worth learning about?','Describe a common misunderstanding and correct it.','Explain this topic to a younger student.','List two practical uses of what you learned.','Compare two examples and name one difference.','Identify a cause and its effect.','How would you check a claim about this topic?','Give a counterexample to a statement from the lesson.','What might change if one key condition changed?','Summarize the main idea in one sentence.','Create a test question and answer it.','Compare the topic with another lesson you have studied.','Describe a question that remains unanswered.','Name one piece of evidence and the claim it supports.','Explain a limitation of one example.','Design a short activity to illustrate the main idea.'];
  const blank=['A key term in this topic is __________.','One real-world example is __________.','The main idea is __________.','One important cause is __________.','A related idea is __________.','A source I can consult is __________.','A common misconception is __________.','One practical use is __________.','An important effect is __________.','I can draw a diagram of __________.','A fact from this lesson is __________.','One detail that surprised me is __________.','A connection to another subject is __________.','One way to verify a claim is __________.','A question I still have is __________.','An explanation in my own words is __________.','A word I can now define is __________.','One key difference between two examples is __________.','My evidence for the main idea is __________.','A useful comparison is __________.'];
  const nums={mc:0,tf:0,blank:0,short:0};
  return plan.map((type,i)=>{
    const j=(nums[type]++ +seed)%20;
    const [ask,ans,...wrong]=mc[j];
    if(type==='mc')return {...multiple(ask,ans,wrong,i,seed),explain:hard,reason:hard?'Accept a justification grounded in the lesson.':''};
    if(type==='tf'){
      const good=(i+seed)%2===0;return {type,prompt:'“'+(good?ans:wrong[0])+'” is a suitable response to the question “'+ask+'”',answer:good?'True':'False',reason:good?'':'A better answer is “'+ans+'”.',explain:hard};
    }
    if(type==='blank')return {type,prompt:blank[j],answer:'Accept a relevant completion supported by the lesson on '+t+'.'};
    return {type,prompt:open[j]+(hard?' Support your answer with evidence.':simple?' Use one sentence.':''),answer:'Answers vary. Check for accuracy, relevance to '+t+' and a clear explanation.'};
  });
}
function generate(c){
  const d=detect(c.topic),plan=blueprint(c.types,c.count);
  if(!plan.length)throw Error('Select at least one question type.');
  if(c.lesson.trim()){
    const q=fromNotes(c,plan);
    return {questions:q,subject:d?.subject||'Lesson review',source:'notes',basic:q.some(x=>x.generic)};
  }
  if(d)return {questions:d.id==='math'?arithmetic(c,plan):fromDeck(d,c,plan),subject:d.subject,source:d.id};
  return {questions:general(c,plan),subject:'Topic review',source:'review'};
}
if(typeof module!=='undefined')module.exports={DECKS,TEMPLATES,generate,initial,noteRows,blueprint};

