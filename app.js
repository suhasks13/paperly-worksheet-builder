'use strict';
const $=(sel,root=document)=>root.querySelector(sel),$$=(sel,root=document)=>[...root.querySelectorAll(sel)];
const act=(id)=>document.querySelector('[data-act="'+id+'"]');
const ico=(key,size=19)=>'<svg class="icon-svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>';
const tone=n=>'--fg:'+COLORS[n][0]+';--bg:'+COLORS[n][1];
const sym=(key,color=0)=>'<span class="tile" style="'+tone(color)+'">'+ico(key)+'</span>';
const checked=x=>x?' checked':'';
const form=$('#options'),dialog=$('#dialog'),pages=$('#pages'),preview=$('#preview'),topic=$('#topic'),count=$('#count'),grade=$('#grade'),canvas=$('.canvas');
const phone=matchMedia('(max-width:780px)'),small=matchMedia('(max-width:605px)');
const undo=[],redo=[];
let showKey=false,zoom=100,lesson='',advanced=false,editIndex=-1,dialogMode='',toastTimer,dirty=false,printing=false;
const storageKey='paperly.worksheets.2';
const defaults={worksheets:[],profile:'SKS',draft:null};
function readStore(){
  try {const value=JSON.parse(localStorage.getItem(storageKey));if(value?.worksheets&&value?.draft?.config&&value?.draft?.questions?.length)return {...defaults,...value}}
  catch{}
  return defaults;
}
const db=readStore();
const create=c=>{
  const built=generate(c.originalTopic?{...c,topic:c.originalTopic}:c);
  return {config:c,...built,subject:c.customSubject||built.subject};
};
let state=db.draft||create(initial());
function announce(text){$('#updates').textContent=text}
function toast(text,error=false){
  const t=$('#toast');clearTimeout(toastTimer);
  t.classList.toggle('bad',error);t.innerHTML=ico(error?'CircleX':'CircleCheck')+'<span>'+esc(text)+'</span>';
  t.hidden=false;toastTimer=setTimeout(()=>{t.hidden=true},3100);
}
function persist(){
  db.draft=state;
  const target=$('.cloud');
  try{
    localStorage.setItem(storageKey,JSON.stringify(db));
    target.innerHTML=ico('CloudCheck')+'<span>Saved locally</span>';target.title='Save a named copy on this device';
    return true;
  } catch{
    target.innerHTML=ico('CloudOff')+'<span>Not saved</span>';target.title='Browser storage unavailable. Export a PDF to keep your work.';
    return false;
  }
}
function initials(){
  const parts=db.profile.toUpperCase().split(/\s+/);
  $('.avatar').textContent=parts.length===1?parts[0].slice(0,2):parts[0][0]+parts.at(-1)[0];
  $('.avatar').title=db.profile+' · Teacher profile';
}
function setup(){
  $$('i[data-i]').forEach(el=>el.outerHTML=ico(el.dataset.i));
  initials();
  grade.innerHTML=['k',...Array.from({length:12},(_,i)=>String(i+1)),'college'].map(v=>'<option value="'+v+'">'+tagGrade(v)+'</option>').join('');
  $('#difficulty').innerHTML=['Easy','Medium','Hard'].map((name,i)=>'<label><input type="radio" class="sr" name="level" value="'+name+'"><span aria-hidden="true" class="bars">'+[0,1,2].map(j=>'<b class="'+(j<=i?'on':'')+'"></b>').join('')+'</span>'+name+'</label>').join('');
  $('#types').innerHTML=ALL.map(k=>'<label class="check"><input type="checkbox" name="types" class="sr" value="'+k+'"><span class="type-icon" style="'+tone(TYPES[k].color)+'">'+ico(TYPES[k].icon)+'</span>'+TYPES[k].name+'<span class="tick">'+ico('Check')+'</span></label>').join('');
  $('#extras').innerHTML=Object.entries({name:'Name and date fields',art:'Header illustration',score:'Score field',lines:'Ruled answer lines'}).map(([k,label])=>'<label class="check"><input class="sr" type="checkbox" name="'+k+'">'+label+'<span class="tick">'+ico('Check')+'</span></label>').join('')+'<button class="textbtn" style="margin-top:10px" type="button" data-act="header">'+ico('FilePenLine')+'Edit title and instructions</button>';
  syncForm();refresh();persist();jumpButton();
}
function syncForm(){
  const c=state.config;
  topic.setCustomValidity('');topic.value=c.topic;grade.value=c.grade;count.value=c.count;
  lesson=c.lesson;
  for(const el of $$('input[name]',form)){
    if(el.name==='level')el.checked=el.value===c.level;
    else if(el.name==='types')el.checked=c.types.includes(el.value);
    else el.checked=!!c[el.name];
  }
  dirty=false;showAttachment();
}
function showAttachment(){
  $('#attached').hidden=!lesson;
  $('#attached').innerHTML=ico('FileText',16)+'<button class="textbtn" type="button" data-act="lesson" style="width:auto;margin:0;padding:0">Lesson notes attached</button><button type="button" class="icon" data-act="detach" title="Remove notes" aria-label="Remove notes">'+ico('X',16)+'</button>';
  $('[data-act=lesson] span').textContent=lesson?'Edit lesson':'Add lesson';
}
function readConfig(){
  const inputs=new FormData(form);
  return {...state.config,topic:topic.value.trim().replace(/\s+/g,' '),lesson,grade:grade.value,count:limit(Math.round(+count.value||1),1,20),types:inputs.getAll('types'),level:inputs.get('level'),name:inputs.has('name'),score:inputs.has('score'),art:inputs.has('art'),lines:inputs.has('lines')};
}
function setZoom(value){
  zoom=limit(value,60,180);$('.zoom').textContent=zoom+'%';
  act('plus').disabled=zoom>=180;act('minus').disabled=zoom<=60;
  pages.style.width=zoom+'%';pages.style.maxWidth=(preview.classList.contains('expanded')?850:825)*zoom/100+'px';
  if(zoom<=100)canvas.scrollLeft=0;
}
function pageView(){
  const narrow=canvas.clientWidth>0&&canvas.clientWidth<635;
  pages.innerHTML=layoutPaper(state,showKey,narrow).map(p=>svgPaper(p)).join('');
  $('#printing').innerHTML=layoutPaper(state,false).map(p=>svgPaper(p,false)).join('');
  setZoom(zoom);
  act('key').setAttribute('aria-pressed',String(showKey));act('student').setAttribute('aria-pressed',String(!showKey));
  announce(state.config.topic+', '+state.questions.length+' questions. '+(showKey?'Teacher answer key.':'Student view.'));
}
function showNotice(){
  const n=$('#notice');
  const message=dirty?'Select Generate worksheet to apply your new topic or notes.':state.source==='review'?'These are general review prompts. Add lesson notes for questions about specific facts.':state.source==='notes'?(state.basic?'Some prompts are general. Add more notes for a full set of lesson questions.':'Questions come from your notes. Check the answers before printing.'):'';
  n.hidden=!message;
  n.innerHTML=ico('Info',17)+'<span>'+esc(message)+'</span>'+(dirty?'<button class="textbtn" data-act="generate">Generate</button>':state.source==='review'||state.basic?'<button class="textbtn" data-act="lesson">Add notes</button>':'');
}
function refresh(){
  act('undo').disabled=!undo.length;act('redo').disabled=!redo.length;
  act('less').disabled=Number(count.value)<=1;act('more').disabled=Number(count.value)>=20;
  act('add').disabled=state.questions.length>=20;
  act('shuffle').disabled=!state.questions.some((q,i,qs)=>q.type==='mc'||qs[i+1]?.type===q.type);
  showNotice();pageView();
}
function saveState(next,msg='',sync=true){
  if(JSON.stringify(next)!==JSON.stringify(state)){
    undo.push(state);if(undo.length>40)undo.shift();redo.length=0;
    state=next;persist();
  }
  if(sync)syncForm();
  refresh();
  if(msg)toast(msg);
}
function historyChange(back){
  const stack=back?undo:redo;
  if(!stack.length)return;
  (back?redo:undo).push(state);state=stack.pop();syncForm();persist();refresh();toast(back?'Undone':'Redone');
}
function applySettings(name){
  const c=readConfig();
  if(!c.types.length){toast('Keep at least one question type selected.',true);$$('[name=types]').forEach(el=>el.checked=state.config.types.includes(el.value));return}
  if(name==='types'&&c.count<c.types.length)c.count=c.types.length;
  if(c.count<c.types.length)c.types=c.types.slice(0,c.count);
  const preserve=dirty;
  c.topic=state.config.topic;c.lesson=state.config.lesson;
  count.value=c.count;
  $$('[name=types]').forEach(el=>el.checked=c.types.includes(el.value));
  if(JSON.stringify(c)===JSON.stringify(state.config)){refresh();return}
  try{
    if(['name','art','score','lines'].includes(name))saveState({...state,config:c},'',!preserve);
    else{
      const warn=state.config.custom;
      const next=create({...c,custom:false});
      if(warn){
        const retained=state.questions.filter(q=>q.manual);
        for(const type of c.types){
          const places=next.questions.map((q,i)=>q.type===type?i:-1).filter(i=>i>=0);
          const manual=retained.filter(q=>q.type===type);
          for(const q of manual){
            if(!places.length)break;
            const old=state.questions.indexOf(q);
            const dest=places.includes(old)?old:places[0];places.splice(places.indexOf(dest),1);
            next.questions[dest]={...q,explain:['mc','tf'].includes(type)&&c.level==='Hard'};
            next.config.custom=true;
          }
        }
      }
      saveState(next,warn&&state.questions.filter(q=>q.manual).length>next.questions.filter(q=>q.manual).length?'Some edits no longer fit. Undo to restore them.':'',!preserve);
    }
  }catch(e){toast(e.message,true);syncForm();refresh()}
}
function build(){
  if(!topic.value.trim()){topic.setCustomValidity('Please enter a topic or attach a lesson.');topic.reportValidity();return}
  if(!form.reportValidity())return;
  const c=readConfig();
  if(!c.types.length){toast('Choose at least one question type.',true);return}
  const same=c.topic===state.config.topic&&lesson===state.config.lesson;
  c.version=same?(state.config.version||1)+1:1;c.seed=same?randSeed():0;c.custom=false;
  if(!same){c.instructions='';delete c.originalTopic;delete c.customSubject}
  try{
    const next=create(c);
    showKey=false;saveState(next,same?'New version ready. Undo returns to the previous one.':'Worksheet generated');
    viewTop(true);
  }catch(e){toast(e.message,true)}
}
function shuffle(){
  const seed=randSeed(),all=[];
  let changed=false;
  for(const type of ALL){
    const qs=state.questions.filter(q=>q.type===type);
    const mixed=mix(qs,seed);
    if(qs.length>1&&mixed.every((q,i)=>q===qs[i]))mixed.push(mixed.shift());
    if(qs.length>1)changed=true;
    for(const q of mixed){
      if(!q.choices){all.push(q);continue}
      const choices=mix(q.choices,seed+all.length);
      if(choices.every((v,i)=>v===q.choices[i]))choices.push(choices.shift());
      all.push({...q,choices});changed=true;
    }
  }
  if(!changed){toast('Add more questions of one type before shuffling.',true);return}
  saveState({...state,questions:all,config:{...state.config,custom:true}},'Questions and choices shuffled',!dirty);
}
function reset(){
  const c={...initial(),topic:state.config.topic,lesson:state.config.lesson,grade:String(detect(state.config.topic)?.grade||11)};
  showKey=false;advancedPanel(false);setZoom(100);saveState(create(c),'Default settings restored');
}
function advancedPanel(show){
  advanced=show;act('advanced').setAttribute('aria-expanded',String(show));$('#extras').hidden=!show;
  $('.settings').style.position=show?'static':'';
}
function jumpButton(){
  const inPreview=preview.getBoundingClientRect().top<innerHeight*.42;
  $('#mobile-jump').hidden=!phone.matches||!inPreview;
}
function viewTop(force=false){
  if(preview.classList.contains('expanded'))preview.scrollTo({top:0});
  else if(phone.matches||preview.getBoundingClientRect().top<0||force&&window.scrollY>220)preview.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}
function fullScreen(force){
  const big=preview.classList.toggle('expanded',force??!preview.classList.contains('expanded'));
  act('full').innerHTML=ico(big?'Minimize':'Maximize');act('full').title=big?'Exit expanded view':'Expand preview';act('full').setAttribute('aria-label',act('full').title);
  for(const el of $$('.sitehead,.action-row,.settings'))el.inert=big;
  setZoom(100);pageView();if(big)preview.scrollTop=0;else viewTop();
}
function validateTopic(){
  topic.setCustomValidity('');dirty=state.config.topic!==topic.value.trim()||state.config.lesson!==lesson;
  showNotice();
}
form.addEventListener('submit',e=>{e.preventDefault();build()});
topic.addEventListener('input',validateTopic);
topic.addEventListener('paste',e=>{
  const txt=e.clipboardData?.getData('text')||'';
  if(txt.length>110||txt.includes('\n')){
    e.preventDefault();
    openLesson(txt.slice(0,18000),true);
  }
});
form.addEventListener('change',e=>{
  if(e.target===topic)return;
  applySettings(e.target.name||e.target.id);
});
window.addEventListener('scroll',jumpButton,{passive:true});
let oldWidth=innerWidth;
window.addEventListener('resize',()=>{if(oldWidth!==innerWidth){oldWidth=innerWidth;pageView();jumpButton()}});
function closeDialog(){dialog.close()}
function button(label,id,icon='',classes='btn'){
  return '<button type="button" class="'+classes+'" data-act="'+id+'">'+(icon?ico(icon,17):'')+label+'</button>';
}
const cancel=()=>button('Cancel','close');
const submit=(s,key='',id='submit')=>'<button type="submit" class="btn primary" id="modal-go" data-submit="'+id+'">'+(key?ico(key,17):'')+s+'</button>';
function popup(mode,title,body,foot='',wide=false){
  dialogMode=mode;
  dialog.className=wide?'wide':'';
  dialog.innerHTML='<form id="popform"><div class="modal-head"><h2 id="dialog-title">'+esc(title)+'</h2><button type="button" class="icon" data-act="close" aria-label="Close">'+ico('X',20)+'</button></div><div class="modal-body">'+body+'<p id="modal-error" class="error" role="alert" hidden></p></div>'+(foot?'<div class="modal-foot">'+foot+'</div>':'')+'</form>';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;$('#toast').hidden=true;
  requestAnimationFrame(()=>{if(dialog.open)$('[autofocus]',dialog)?.focus({preventScroll:true})});
}
function fail(msg){
  const x=$('#modal-error');if(!x){toast(msg,true);return}
  x.hidden=false;x.textContent=msg;x.scrollIntoView({block:'nearest'});
}
const textfield=(id,label,value='',max=110,extra='')=>'<div class="group"><label for="'+id+'">'+label+'</label><input type="text" class="field" id="'+id+'" name="'+id+'" maxlength="'+max+'" required value="'+esc(value)+'" '+extra+'></div>';
function showTemplates(){
  const cards=TEMPLATES.map(d=>'<button type="button" class="item item-btn" data-act="template" data-id="'+d.id+'">'+sym(d.icon,d.color)+'<span class="desc">'+esc(d.title)+'<small>'+d.subject+' · Grade '+d.grade+'</small></span></button>').join('');
  popup('templates','Worksheet templates','<p class="note">Choose a starting point. You can change any setting or edit individual questions.</p><div class="template-grid">'+cards+'</div>',button('Use my lesson','lesson','Paperclip'),true);
}
function template(id){
  const d=TEMPLATES.find(t=>t.id===id);
  const c={...initial(),topic:d.title,grade:String(d.grade)};
  if(state.config.topic===c.topic&&!lesson)c.seed=randSeed();
  closeDialog();showKey=false;setZoom(100);saveState(create(c),'Template ready');viewTop();
}
function openLesson(text=lesson,infer=false){
  const first=text.trim().split(/\n|[.?!]\s/)[0].slice(0,80);
  const title=infer&&!text?'':(infer||!topic.value.trim())?(first.length<=48&&first.length?first:'Lesson review'):topic.value.trim();
  popup('lesson','Add a lesson','<p class="note">Paste the facts your students should learn. Paperly turns key terms into questions. One clear fact per sentence works best.</p>'+textfield('lessonTitle','Worksheet topic',title,110)+
  '<div class="group"><label for="notes">Lesson text</label><textarea class="field" rows="7" maxlength="18000" id="notes" name="notes" placeholder="For example, Earth rotates on its axis once a day. One orbit around the Sun takes about 365 days." required autofocus>'+esc(text)+'</textarea></div><div class="split" style="margin:12px 0"><label class="upload" for="file">'+ico('Upload',16)+'Import .txt or .md<input type="file" id="file" accept=".txt,.md,text/plain,text/markdown" class="sr"></label><span class="note" id="characters"></span></div><p class="note">Your notes stay in this browser. Review the generated questions and answers before sharing.</p>',
  cancel()+submit('Use lesson','Sparkles'));
  const counter=()=>{$('#characters').textContent=$('#notes').value.length.toLocaleString()+' / 18,000'};
  $('#notes').oninput=counter;counter();
  $('#file').onchange=async e=>{
    const f=e.target.files?.[0];if(!f)return;
    if(!/\.(txt|md)$/i.test(f.name)||f.size>180000)return fail('Choose a plain text or Markdown file containing up to 18,000 characters.');
    try{
      const t=await f.text();if(t.length>18000)return fail('Use an excerpt of up to 18,000 characters.');
      $('#notes').value=t;$('#lessonTitle').value=f.name.replace(/\.[^.]+$/,'').slice(0,110);counter();
    }catch{fail('This file could not be read. Paste the text instead.')}
  };
}
function openHeader(){
  const c=state.config;
  popup('header','Worksheet header',textfield('title','Worksheet title',c.topic,110,'autofocus')+textfield('subject','Subject',state.subject,32)+
  '<div class="group"><label for="instructions">Student instructions (optional)</label><textarea class="field" name="instructions" id="instructions" rows="3" maxlength="240" placeholder="e.g. Show your reasoning for each answer.">'+esc(c.instructions)+'</textarea></div><p class="note" style="margin-top:12px">Editing the header keeps your current questions.</p>',cancel()+submit('Save changes','Check'));
}
function openHelp(){
  const rows=[['Sparkles','Create a worksheet','Enter a topic or choose Templates. Add lesson accepts pasted notes and plain text files. For an unfamiliar title without notes, Paperly supplies general study prompts.'],['SlidersHorizontal','Try different settings','Changes apply immediately to the current worksheet. Difficulty can change the wording, number of options and reasoning required. Grade adjusts the heading, wording for younger learners and arithmetic range.'],['SquarePen','Edit a question','Select a question on the sheet to rewrite, replace or delete it. Select the title to change the header. Changes to settings keep manual edits when they fit. Save a copy before generating a new version.'],['FolderOpen','Keep versions','This browser saves the latest draft. Select Saved locally to name a copy. Generate again for a new version, or use Undo to go back.'],['KeyRound','Keep answers private','Student view hides the answers. For printing or export, choose the student worksheet, teacher key or both. A combined file includes answers on separate pages.']];
  popup('help','How to use Paperly','<div class="helps">'+rows.map(([i,h,t])=>'<div><h3>'+ico(i,18)+h+'</h3><p class="note">'+t+'</p></div>').join('')+'<p class="note helpfoot"><strong>Shortcuts</strong> · Ctrl/⌘ + Z to undo, Ctrl/⌘ + Shift + Z to redo, Ctrl/⌘ + S to save a copy, Esc to exit the expanded view.</p></div>');
}
function openLibrary(){
  const row=(s,idx)=>{
    const draft=idx===-1;
    const d=detect(s.config.originalTopic||s.config.topic);
    return '<div class="item"><button type="button" class="item-btn" data-act="load" data-index="'+idx+'">'+sym(d?.icon||'BookOpenText',d?.color||0)+'<span class="desc">'+esc(s.name||s.config.topic)+'<small>'+(draft?'Current draft':'Saved '+new Date(s.time).toLocaleDateString(undefined,{day:'numeric',month:'short'}))+' · '+tagGrade(s.config.grade)+' · '+s.questions.length+' questions</small></span></button>'+(draft?button('Save copy','save','','textbtn'):'<button type="button" class="icon danger" data-act="delete-copy" data-index="'+idx+'" aria-label="Delete saved copy">'+ico('Trash2',17)+'</button>')+'</div>';
  };
  popup('library','My worksheets','<p class="note">Drafts and named copies are stored in this browser on this device.</p><div class="library-list">'+row(state,-1)+db.worksheets.map(row).join('')+'</div>',button('Templates','templates','LayoutGrid')+button('New worksheet','new','Plus','btn primary'));
}
function openSave(){
  popup('save','Save a copy',textfield('copyName','Worksheet name',state.config.topic+(state.config.version>1?' · Version '+state.config.version:''),145,'autofocus')+'<p class="note" style="margin-top:12px">This copy will stay in My worksheets on this browser, even when you change the current draft.</p>',cancel()+submit('Save copy','Bookmark'));
}

function editQuestion(idx,source,replace=false){
  if(idx===-1)return openHeader();
  editIndex=idx;
  const adding=idx===state.questions.length;
  const q=source||state.questions[idx]||{prompt:'',type:'short',answer:''};
  const typeChoice=adding?'<div class="group"><label for="newtype">Question type</label><div class="select"><select name="newtype" id="newtype" class="field" style="padding-left:13px">'+ALL.map(k=>'<option value="'+k+'"'+(k===q.type?' selected':'')+'>'+TYPES[k].name+'</option>').join('')+'</select>'+ico('ChevronDown')+'</div></div>':'<div class="flex"><span class="type-icon" style="'+tone(TYPES[q.type].color)+'">'+ico(TYPES[q.type].icon)+'</span><strong>'+TYPES[q.type].name+'</strong><span style="margin-left:auto">'+button('Replace','replace','RefreshCcw','textbtn')+'</span></div>';
  const prompt='<div class="group" style="margin-top:17px"><label for="prompt">'+(q.type==='tf'?'Statement':q.type==='blank'?'Sentence with a blank (____)':'Question')+'</label><textarea id="prompt" name="prompt" maxlength="280" class="field" rows="3" required>'+esc(q.prompt)+'</textarea></div>';
  let answer='';
  if(q.type==='mc'){
    answer='<fieldset class="group"><legend>Choices · select the correct answer</legend><div class="edit-choices">'+(q.choices||['','','','']).map((v,i)=>'<div class="flex"><input type="radio" aria-label="Mark choice '+(i+1)+' correct" name="correct" value="'+i+'" required '+checked(v===q.answer&&!!v)+'><input class="field" name="option" value="'+esc(v)+'" aria-label="Choice '+(i+1)+'" placeholder="Choice '+(i+1)+'" maxlength="80" required></div>').join('')+'</div></fieldset>';
  }else if(q.type==='tf'){
    answer='<fieldset class="group"><legend>Correct answer</legend><div class="flex">'+['True','False'].map(v=>'<label class="choice" style="flex:1;margin:0"><input type="radio" name="answer" value="'+v+'" '+checked(q.answer===v)+' required>'+v+'</label>').join('')+'</div></fieldset>';
  }else{
    answer='<div class="group"><label for="answer">Teacher answer</label><textarea class="field" rows="3" id="answer" name="answer" maxlength="340" required>'+esc(q.answer)+'</textarea></div>';
  }
  if(q.type==='mc'||q.type==='tf')answer+='<div class="group"><label for="reason">Answer explanation (optional)</label><textarea class="field" id="reason" name="reason" rows="2" maxlength="280">'+esc(q.reason)+'</textarea></div>';
  const del=adding?'':button('Remove','deleteq','Trash2','btn danger');
  popup('edit',adding?'Add question':'Edit question '+(idx+1),typeChoice+prompt+answer,del+cancel()+submit(adding?'Add question':'Save changes','Check'));
  dialog.dataset.type=q.type;
  if(adding)$('#newtype').onchange=e=>editQuestion(idx,{type:e.target.value,prompt:$('#prompt').value,answer:''});
  if(replace)$('#prompt').focus();
}
function replaceQuestion(){
  const c=state.config,type=state.questions[editIndex].type;
  const pool=create({...c,types:[type],count:20,seed:randSeed()}).questions;
  const blocked=new Set([...state.questions.map(q=>q.prompt),$('#prompt').value]);
  const q=pool.find(q=>!blocked.has(q.prompt));
  if(!q)return fail('No unused question is available. Edit this one directly.');
  editQuestion(editIndex,q,true);
}
function commitQuestions(qs,message){
  const c={...state.config,custom:true,types:ALL.filter(t=>qs.some(q=>q.type===t)),count:qs.length};
  closeDialog();saveState({...state,config:c,questions:qs},message,!dirty);
  if(dirty){count.value=qs.length;$$('[name=types]').forEach(e=>e.checked=c.types.includes(e.value))}
}
function saveQuestion(data){
  const type=dialog.dataset.type,adding=editIndex===state.questions.length;
  const prompt=data.get('prompt').trim();
  if(!prompt)return fail('Enter a question.');
  if(type==='blank'&&!/_{2,}/.test(prompt))return fail('Use two or more underscores to mark the blank.');
  const q={type,prompt,manual:true,answer:(data.get('answer')||'').trim()};
  if(type==='mc'){
    q.choices=data.getAll('option').map(v=>v.trim());
    if(q.choices.some(v=>!v)||new Set(q.choices.map(v=>v.toLowerCase())).size!==q.choices.length)return fail('Use a different answer in each box.');
    q.answer=q.choices[Number(data.get('correct'))];
  }
  if(!q.answer)return fail('Enter the correct answer.');
  if(type==='mc'||type==='tf'){q.reason=data.get('reason').trim();q.explain=state.config.level==='Hard'}
  const qs=state.questions.slice();
  if(adding){
    const dest=qs.findIndex(x=>ALL.indexOf(x.type)>ALL.indexOf(type));
    qs.splice(dest<0?qs.length:dest,0,q);
  }else qs[editIndex]=q;
  commitQuestions(qs,adding?'Question added':'Question saved');
}
function outputDialog(print=false){
  if(dirty){if(preview.classList.contains('expanded'))fullScreen(false);toast('Generate your new topic first, or restore the current topic.',true);topic.focus();return}
  const rows=[['student','Student worksheet','Questions and response spaces only.'],['key','Answer key','Correct responses marked in green. For teachers.'],['both','Worksheet and answer key','The teacher key starts on a separate page.']];
  popup(print?'print':'export',print?'Print worksheet':'Export PDF','<p class="note"><strong>'+esc(state.config.topic)+'</strong> · '+state.questions.length+' questions · A4</p><fieldset style="margin-top:17px"><legend class="sr">Choose the pages to include</legend>'+rows.map(([v,t,desc])=>'<label class="choice"><input name="output" value="'+v+'" type="radio" '+checked(v==='student')+'><span>'+t+'<small>'+desc+'</small></span></label>').join('')+'</fieldset><p class="note" id="pageinfo"></p>',cancel()+submit(print?'Print':'Download PDF',print?'Printer':'Download'));
  const n=layoutPaper(state,false).length,m=layoutPaper(state,true).length;
  function updateInfo(){
    const v=$('[name=output]:checked').value,total=v==='both'?n+m:v==='student'?n:m;
    $('#pageinfo').textContent=total+' page'+(total>1?'s':'')+(v==='student'?' · Answers hidden':' · Includes answers');
  }
  $$('[name=output]').forEach(el=>el.onchange=updateInfo);updateInfo();
}
async function output(v,print){
  const go=$('#modal-go');
  go.disabled=true;
  try{
    await document.fonts.ready;
    if(state.config.art)await robot.decode();
    const outputPages=[...(v==='key'?[]:layoutPaper(state,false)),...(v==='student'?[]:layoutPaper(state,true))];
    if(print){
      printing=true;
      $('#printing').innerHTML=outputPages.map(p=>svgPaper(p,false)).join('');
      closeDialog();
      await new Promise(r=>setTimeout(r,90));window.print();return;
    }
    const blob=await makePDF(outputPages,(n,total)=>go.textContent='Preparing '+n+' / '+total);
    if(!dialog.open||!go.isConnected)return;
    const a=document.createElement('a'),url=URL.createObjectURL(blob);
    a.href=url;a.download=(state.config.topic.replace(/[^\p{L}\d\-_]+/gu,'-').slice(0,85)||'Paperly')+'-'+({key:'answer-key',student:'worksheet',both:'worksheet-and-key'}[v])+'.pdf';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);closeDialog();toast('PDF ready · '+outputPages.length+' page'+(outputPages.length===1?'':'s'));
  }catch{
    fail('Your browser could not prepare this file. Try Print and choose Save as PDF.');go.disabled=false;go.textContent=print?'Print':'Download PDF';
  }
}
window.addEventListener('afterprint',()=>{
  if(printing){printing=false;$('#printing').innerHTML=layoutPaper(state,false).map(p=>svgPaper(p,false)).join('')}
});
dialog.addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(e.target);
  const get=k=>(data.get(k)||'').trim();
  switch(dialogMode){
  case 'new':{
    const title=get('newtopic');if(!title)return fail('Enter a topic.');
    const c={...initial(),topic:title,grade:String(detect(title)?.grade||11)};
    showKey=false;closeDialog();setZoom(100);saveState(create(c),'New worksheet created');viewTop(true);break;
  }
  case 'lesson':{
    const nextNotes=get('notes'),title=get('lessonTitle');
    if(!title||!noteRows(nextNotes).length)return fail('Enter a topic and at least one clear sentence with a key term, up to 260 characters per sentence.');
    lesson=nextNotes;topic.value=title;showAttachment();validateTopic();closeDialog();build();break;
  }
  case 'profile':
    if(!get('name'))return fail('Please enter your name.');
    db.profile=get('name');initials();if(persist()){closeDialog();toast('Teacher profile updated')}else fail('Storage is unavailable in this browser.');break;
  case 'header':{
    if(!get('title')||!get('subject'))return fail('Please provide a title and a subject.');
    const c={...state.config,originalTopic:state.config.originalTopic||state.config.topic,customSubject:get('subject'),topic:get('title'),instructions:get('instructions')};
    closeDialog();saveState({...state,config:c,subject:get('subject')},'Header updated');break;
  }
  case 'save':{
    if(!get('copyName'))return fail('Enter a name for this copy.');
    db.worksheets.unshift({...state,name:get('copyName'),time:Date.now()});
    if(!persist()){db.worksheets.shift();return fail('Browser storage is unavailable or full. Export a PDF to keep this version.')}
    closeDialog();toast('Copy saved in My worksheets');break;
  }
  case 'delete':
    db.worksheets.splice(Number(dialog.dataset.index),1);persist();openLibrary();break;
  case 'edit':saveQuestion(data);break;
  case 'print':case 'export':output(get('output'),dialogMode==='print');break;
  }
});
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-act]');
  if(!target||target.disabled)return;
  const id=target.dataset.act,idx=Number(target.dataset.index);
  switch(id){
  case 'builder':case 'close':
    if(dialog.open)closeDialog();
    if(id==='builder')window.scrollTo({top:0,behavior:'smooth'});break;
  case 'lesson':openLesson();break;
  case 'detach':lesson='';showAttachment();validateTopic();break;
  case 'clear':topic.value='';topic.focus();validateTopic();break;
  case 'templates':showTemplates();break;
  case 'template':template(target.dataset.id);break;
  case 'library':openLibrary();break;
  case 'save':openSave();break;
  case 'delete-copy':
    dialog.dataset.index=String(idx);
    popup('delete','Delete this copy?','<p class="message">'+esc(db.worksheets[idx].name)+' will be removed from this browser. Your current worksheet will stay open.</p>',button('Cancel','library')+submit('Delete copy','Trash2'));break;
  case 'load':{
    if(idx>=0){
      const {name,time,...copy}=db.worksheets[idx];showKey=false;setZoom(100);saveState(copy,'Saved copy opened');
    }
    closeDialog();viewTop();break;
  }
  case 'new':
    popup('new','New worksheet',textfield('newtopic','Topic or lesson','',110,'autofocus placeholder="e.g. The water cycle"')+'<p class="note" style="margin-top:12px">Start with the default settings. You can also paste your own lesson to make the questions more specific.</p>',button('Add lesson','newnotes','Paperclip')+submit('Create worksheet','Sparkles'));break;
  case 'newnotes':openLesson('',true);break;
  case 'profile':
    popup('profile','Teacher profile',textfield('name','Display name',db.profile,50,'autofocus')+'<p class="note" style="margin-top:12px">Your initials appear in the workspace. Your name stays on this device and is omitted from student worksheets.</p>',cancel()+submit('Save changes'));break;
  case 'help':openHelp();break;
  case 'undo':case 'redo':historyChange(id==='undo');break;
  case 'header':openHeader();break;
  case 'advanced':advancedPanel(!advanced);break;
  case 'less':case 'more':count.value=limit((+count.value||1)+(id==='more'?1:-1),1,20);applySettings('count');break;
  case 'student':case 'key':showKey=id==='key';pageView();viewTop();break;
  case 'shuffle':shuffle();break;
  case 'plus':case 'minus':case 'fit':setZoom(id==='fit'?100:zoom+(id==='plus'?10:-10));break;
  case 'full':fullScreen();break;
  case 'generate':build();break;
  case 'reset':reset();break;
  case 'edit':editQuestion(idx);break;
  case 'add':editQuestion(state.questions.length);break;
  case 'replace':replaceQuestion();break;
  case 'deleteq':
    if(state.questions.length===1)return fail('Keep at least one question in the worksheet.');
    commitQuestions(state.questions.filter((_,i)=>i!==editIndex),'Question removed');break;
  case 'jump':window.scrollTo({top:0,behavior:'smooth'});break;
  case 'showpreview':viewTop(true);break;
  case 'export':case 'print':outputDialog(id==='print');break;
  }
});
document.addEventListener('keydown',e=>{
  if(dialog.open)return;
  if(e.key==='Escape'&&preview.classList.contains('expanded')){fullScreen(false);return}
  if(!(e.ctrlKey||e.metaKey))return;
  const k=e.key.toLowerCase();
  if(k==='s'){e.preventDefault();openSave();return}
  if(k==='p'){e.preventDefault();outputDialog(true);return}
  if(e.target.matches('input,textarea,select'))return;
  if(k==='z'||k==='y'){e.preventDefault();historyChange(k==='z'&&!e.shiftKey)}
});
setup();
document.fonts.ready.then(pageView);
