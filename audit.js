// Keep the supplied markup in an inert template. Never mount it in the page.
function audit(source) {
  const template = document.createElement('template');
  template.innerHTML = source;
  const root = template.content;
  const all = selector => Array.from(root.querySelectorAll(selector));
  const issues = [];
  const add = (rule, target, fix) => issues.push({rule, target, fix});
  const ids = new Map();
  for (const element of all('[id]')) {
    if (!element.id) continue;
    if (ids.has(element.id)) {
      add('Duplicate ID', '#' + element.id, 'Give each element a unique ID and update its label references.');
    } else ids.set(element.id, element);
  }
  // Detached template nodes cannot rely on native label associations.
  const labelledFields = new Set();
  const controls = 'input:not([type="hidden" i]),button,select,textarea,meter,output,progress';
  for (const label of all('label')) {
    const explicit = label.hasAttribute('for');
    const control = explicit ? ids.get(label.htmlFor) : label.querySelector(controls);
    if (!control?.matches(controls)) {
      if (explicit) add('Unlinked label', 'for="' + label.htmlFor + '"', 'Match the for attribute to the ID of a labelable control.');
    } else {
      const copy = label.cloneNode(true);
      copy.querySelectorAll(controls).forEach(node => node.remove());
      if (copy.textContent.trim()) labelledFields.add(control);
    }
  }
  const fields = all('input,textarea,select').filter(el =>
    el.localName !== 'input' || !['submit','image','reset','button'].includes(el.type));
  fields.forEach((el, index) => {
    const target = 'Field ' + (index + 1) + (el.id ? ' · #' + el.id : ' · ' + el.type);
    const refs = (el.getAttribute('aria-labelledby') || '').trim().split(/\s+/);
    const labelled = refs.some(id => ids.get(id)?.textContent.trim()) ||
      el.getAttribute('aria-label')?.trim() || labelledFields.has(el);
    if (el.type !== 'hidden' && !labelled)
      add('Check label', target, 'Add a descriptive label linked to the field. A placeholder disappears while typing.');
    if (!el.matches(':disabled') && !el.name)
      add('Missing name', target, 'Add a name if this value should be included in a standard form submission.');
    if (['number','range'].includes(el.type) && el.min.trim() && el.max.trim() && Number(el.min) > Number(el.max))
      add('Reversed limits', target, 'Set the minimum to a value no greater than the maximum.');
  });
  return {fields: fields.length, issues};
}
