const byId = id => document.getElementById(id);
const source = byId('source');
const save = byId('save');
let report;
function reset() {
  report = null;
  save.disabled = true;
  byId('issues').replaceChildren();
  byId('status').textContent = 'Ready to check';
}
function run() {
  reset();
  report = audit(source.value);
  const count = report.issues.length;
  byId('status').textContent = report.fields + ' fields · ' + count + ' findings' +
    (!report.fields ? ' · No data fields found' : !count ? ' · Manual review still recommended' : '');
  for (const issue of report.issues) {
    const item = document.createElement('li');
    for (const [tag, text] of [['small',issue.target],['div',issue.rule],['p',issue.fix]]) {
      const node = document.createElement(tag);
      node.textContent = text;
      item.append(node);
    }
    byId('issues').append(item);
  }
  save.disabled = !source.value.trim();
}
function example() {
  source.value = `<form>
  <label for="email">Email</label>
  <input id="email" type="email">

  <input name="city" placeholder="City">

  <label for="age">Age</label>
  <input type="number" name="age"
         id="age" min="18" max="12">
</form>`;
  run();
}
source.oninput = reset;
byId('run').onclick = run;
byId('clear').onclick = () => { source.value = ''; reset(); source.focus(); };
byId('demo').onclick = example;
save.onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)], {type:'application/json'}));
  link.download = 'formpilot.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
example();
