'use strict';
for (const launcher of document.querySelectorAll('.launch')) {
  const dialog = launcher.nextElementSibling;
  const assistant = dialog.querySelector('[data-assistant]');
  const en = launcher.closest('[lang]').lang === 'en';
  const pick = (pt,english) => en ? english : pt;
  const options = dialog.querySelector('.options');
  const review = dialog.querySelector('.handoff');
  const open = options.querySelector('.review-wa');
  const field = review.querySelector('textarea');
  const approve = review.querySelector('.approve');
  const erase = review.querySelector('.erase');
  const labels = new Map([
    ['needCash',pick('Necessidade: gestão do fluxo de caixa','Need: cash flow management')],
    ['needReports',pick('Necessidade: relatórios','Need: reporting')],
    ['payments',pick('Serviço: gestão de pagamentos','Service: payment management')],
    ['management',pick('Serviço: gestão financeira','Service: financial management')],
    ['consulting',pick('Serviço: consultoria','Service: advisory')],
    ['cash',pick('Assunto: fluxo de caixa','Topic: cash flow')],
    ['reconcile',pick('Assunto: conciliação','Topic: reconciliation')],
    ['reports',pick('Assunto: relatórios','Topic: reporting')],
    ['overdue',pick('Assunto: atrasos nos recebimentos','Topic: overdue receivables')],
    ['duplicates',pick('Assunto: duplicidades','Topic: duplicates')],
    ['process',pick('Assunto: eficiência dos processos','Topic: process efficiency')],
    ['method',pick('Assunto: metodologia','Topic: methodology')],
    ['diagnosis',pick('Assunto: diagnóstico empresarial','Topic: business assessment')],
    ['priority',pick('Objetivo: definir prioridades','Goal: set priorities')],
    ['growth',pick('Objetivo: crescer','Goal: growth')],
    ['improve',pick('Objetivo: melhorar o fluxo de caixa','Goal: improve cash flow')],
    ['reduce',pick('Objetivo: reduzir retrabalho','Goal: reduce rework')],
    ['proposal',pick('Motivo: proposta','Reason: proposal')],
    ['prices',pick('Motivo: informações sobre preços','Reason: pricing enquiry')],
    ['team',pick('Motivo: falar com a equipe','Reason: speak to the team')]
  ]);
  const key = 'apta.hanna.v2';
  const ttl = 30 * 60 * 1000;
  const empty = () => ({at:0,turns:[],tags:[],excluded:[]});
  let state = empty(), timer;
  function persist(){
    try {sessionStorage.setItem(key,JSON.stringify(state))} catch {}
    clearTimeout(timer);
    timer=setTimeout(expire,Math.max(0,ttl-(Date.now()-state.at)));
  }
  function reset(){
    clearTimeout(timer);
    try {sessionStorage.removeItem(key)} catch {}
    state=empty();
    field.value='';
    reviewing(false);
    assistant.removeAttribute('srcdoc');
    if(dialog.open)assistant.srcdoc=assistant.dataset.assistant;
  }
  function expire(){
    if(!state.at)return false;
    if(Date.now()-state.at>=ttl||Date.now()<state.at){reset();return true}
    return false;
  }
  function restore(){
    try{
      const s=JSON.parse(sessionStorage.getItem(key));
      if(!s)return;
      if(!Number.isSafeInteger(s.at)||!Array.isArray(s.turns)||s.turns.length>40||
         !s.turns.every(t=>typeof t.text==='string'&&t.text.length<=220&&typeof t.id==='string'&&/^[a-zA-Z]{1,32}$/.test(t.id))||
         ![s.tags,s.excluded].every(a=>Array.isArray(a)&&a.length<=labels.size&&a.every(tag=>labels.has(tag))))throw Error();
      state=s;
      if(!expire()){
        field.value=state.tags.map(tag=>labels.get(tag)).join('\n');
        persist();
      }
    }catch{reset()}
  }
  function touch(){
    state.at=Date.now();
    persist();
  }
  function fitChat(){const v=window.visualViewport;dialog.style.setProperty('--chat-height',(v?.height||window.innerHeight)+'px');dialog.style.setProperty('--chat-top',(v?.offsetTop||0)+'px');if(dialog.open)assistant.contentWindow.postMessage('scroll','*')}
  window.visualViewport?.addEventListener('resize',fitChat);
  window.visualViewport?.addEventListener('scroll',fitChat);
  window.addEventListener('resize',fitChat);
  launcher.onclick=()=>{
    expire();
    if(!assistant.hasAttribute('srcdoc'))assistant.srcdoc=assistant.dataset.assistant;
    dialog.showModal();
    fitChat();
    dialog.scrollTop=0;
    assistant.contentWindow.postMessage('scroll','*');
  };
  const update = () => {
    erase.disabled = !field.value;
    approve.disabled = !field.value.trim() || field.value.length > field.maxLength;
  };
  field.oninput=()=>{
    // Never save free-form edits. Deleted categories must not return on navigation.
    for(const tag of [...state.tags]){
      if(!field.value.split('\n').includes(labels.get(tag))){
        state.excluded.push(tag);
        state.tags.splice(state.tags.indexOf(tag),1);
      }
    }
    touch();
    update();
  };
  window.addEventListener('message',event=>{
    if(event.source!==assistant.contentWindow||event.origin!=='null'||expire())return;
    const data=event.data;
    if(data==='ready'){
      event.source.postMessage({type:'restore',turns:state.turns},'*');
      return;
    }
    if(!dialog.open||!review.hidden)return;
    if(data==='activity'){touch();return}
    if(data==='handoff'){open.click();return}
    if(data?.type==='turn'&&typeof data.text==='string'&&data.text.length<=220&&
        typeof data.id==='string'&&/^[a-zA-Z]{1,32}$/.test(data.id)){
      state.turns.push({id:data.id,text:data.text});
      state.turns=state.turns.slice(-40);
      touch();
      return;
    }
    if(!labels.has(data)||state.tags.includes(data)||state.excluded.includes(data))return;
    const next=[field.value,labels.get(data)].filter(Boolean).join('\n');
    if(next.length<=field.maxLength){
      state.tags.push(data);
      field.value=next;
      touch();
    }
  });
  dialog.querySelector('.restart').onclick=reset;
  document.addEventListener('visibilitychange',expire);
  window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
  window.addEventListener('pagehide',()=>{
    clearTimeout(timer);
    dialog.close();
    assistant.removeAttribute('srcdoc');
    state=empty();
    field.value='';
    reviewing(false);
  });
  restore();
  function reviewing(active) {
    review.hidden = !active;
    options.hidden = active;
    dialog.scrollTop = 0;
    update();
  }
  open.onclick = () => {reviewing(true); field.focus()};
  review.querySelector('.back').onclick = () => {reviewing(false); open.focus()};
  erase.onclick = () => {field.value = ''; field.oninput(); field.focus()};
  function continueToWhatsApp(text) {
    if(expire())return;
    const url = new URL('https://wa.me/5547991207077');
    if (text) url.searchParams.set('text',text);
    window.open(url.href,'_blank','noopener,noreferrer');
    dialog.close();
  }
  approve.onclick = () => {
    update();
    if (!approve.disabled) continueToWhatsApp(field.value.trim());
  };
  review.querySelector('.skip').onclick = () => continueToWhatsApp('');
  dialog.addEventListener('close',()=>reviewing(false));
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.querySelectorAll('a').forEach(a => a.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });
}

for (const form of document.querySelectorAll('#diagnosis form')) {
  const en = form.closest('[lang]').lang === 'en';
  const groups = [...form.querySelectorAll('fieldset')];
  const prev = form.querySelector('.prev');
  const next = form.querySelector('[type=submit]');
  const status = form.querySelector('[role=status]');
  const staff = form.elements.staff;
  staff.min = '0';
  staff.step = '1';
  let index = 0;
  function render(focus) {
    groups.forEach((g,i) => g.hidden = i !== index);
    prev.hidden = !index;
    form.querySelector('progress').value = index + 1;
    form.querySelector('output').textContent = (en ? 'Step ' : 'Etapa ') + (index + 1) + ' / 4';
    next.textContent = index === 3 ? (en ? 'Check answers' : 'Validar respostas') : (en ? 'Next' : 'Avançar');
    status.textContent = '';
    const title = groups[index].querySelector('legend');
    title.tabIndex = -1;
    if (focus) title.focus();
  }
  prev.onclick = () => {index--; render(true)};
  form.onreset = () => {index = 0; render(false)};
  form.oninput = e => {
    e.target.setCustomValidity('');
    status.textContent = '';
  };
  form.onsubmit = e => {
    e.preventDefault();
    for (let n=0;n<=index;n++) {
      for (const field of groups[n].elements) {
        const bad = field.required && !field.value.trim() || !field.validity.valid;
        if (bad) {
          index = n;
          render(false);
          field.setCustomValidity(en ? 'Please check this field.' : 'Confira este campo.');
          field.reportValidity();
          return;
        }
      }
    }
    if (index < 3) {index++; render(true);return}
    status.textContent = en ? 'Fields checked. Preview only. Nothing was sent.' : 'Campos validados. Esta é uma prévia. Nada foi enviado.';
  };
  form.inert = false;
  window.addEventListener('pagehide', () => form.reset());
  render(false);
}
