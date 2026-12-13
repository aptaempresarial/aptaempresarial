'use strict';
for (const launcher of document.querySelectorAll('.launch')) {
  const dialog = launcher.nextElementSibling;
  const assistant = dialog.querySelector('[data-assistant]');
  launcher.onclick = () => {
    assistant.srcdoc = assistant.dataset.assistant;
    dialog.showModal();
    dialog.scrollTop = 0;
  };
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
  const seen = new Set();
  const update = () => {
    erase.disabled = !field.value;
    approve.disabled = !field.value.trim() || field.value.length > field.maxLength;
  };
  field.oninput = update;
  window.addEventListener('message',event => {
    if (!dialog.open || !review.hidden || event.source !== assistant.contentWindow ||
        event.origin !== 'null' || !labels.has(event.data) || seen.has(event.data)) return;
    seen.add(event.data);
    const next = [field.value, labels.get(event.data)].filter(Boolean).join('\n');
    if (next.length <= field.maxLength) field.value = next;
  });
  function reviewing(active) {
    review.hidden = !active;
    options.hidden = active;
    dialog.scrollTop = 0;
    update();
  }
  open.onclick = () => {reviewing(true); field.focus()};
  review.querySelector('.back').onclick = () => {reviewing(false); open.focus()};
  erase.onclick = () => {field.value = ''; update(); field.focus()};
  function continueToWhatsApp(text) {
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
  const clear = () => {
    assistant.removeAttribute('srcdoc');
    field.value = '';
    seen.clear();
    reviewing(false);
  };

  dialog.addEventListener('close', clear);
  window.addEventListener('pagehide', () => {dialog.close(); clear()});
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
