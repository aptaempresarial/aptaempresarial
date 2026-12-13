'use strict';
for (const launcher of document.querySelectorAll('.launch')) {
  const dialog = launcher.nextElementSibling;
  const assistant = dialog.querySelector('[data-assistant]');
  launcher.onclick = () => {
    assistant.srcdoc = assistant.dataset.assistant;
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  const clear = () => assistant.removeAttribute('srcdoc');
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
