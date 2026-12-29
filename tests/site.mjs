import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {Window}=await import(process.env.DOM_PATH||'happy-dom');
const w=new Window({settings:{disableJavaScriptEvaluation:false}});
const html=readFileSync('index.html','utf8');
w.document.body.innerHTML=html.split('<body>')[1].split('<script>')[0];
w.eval(html.split('<script>')[1].split('</script>')[0]);
const get=id=>w.document.getElementById(id), all=s=>w.document.querySelectorAll(s);
assert.equal(all('.card').length,3);get('more').click();assert.equal(all('.card').length,8);
for (const card of all('.card')){
card.click();assert.ok(get('detail').open);assert.ok(get('caseTitle').textContent.length>3);get('close').click();
}
for(let i=0;i<5;i++){get('filters').children[i].click();assert.ok(all('.card').length)}
assert.match(get('answer').textContent,/16 waves/);
get('models').children[1].click();assert.match(get('answer').textContent,/3,200/);
get('models').children[2].click();assert.match(get('answer').textContent,/93.75/);
all('#fields input')[1].value='0';get('fields').oninput();assert.match(get('answer').textContent,/Check inputs/);
get('expand').click();assert.equal(all('#list details').length,30);
get('search').value='spill';get('search').oninput();assert.equal(all('#list details').length,1);
for(let i=0;i<9;i++){get('roles').value=String(i);get('roles').onchange();assert.ok(readFileSync(all('#brief a')[0].getAttribute('href')).length>1000)}
get('theme').click();assert.ok(w.document.body.classList.contains('light'));
for (const mode of ['grey','e-ink','dark']){w.document.querySelector(`[data-theme-opt="${mode}"]`).click();assert.ok(w.document.body.classList.contains(mode));}
w.document.querySelector('[data-scale-opt="lg"]').click();assert.equal(get('scaleLabel').textContent,'110%');
assert.equal(all('.skill-card').length,6);
get('skillFilter').value='Delta';get('skillFilter').oninput({target:get('skillFilter')});assert.ok(all('.skill-card').length>=1);
get('cmdkBtn').click();assert.ok(get('cmdk').open);get('cmdkClose').click();assert.ok(!get('cmdk').open);
get("description").value="Azure DevOps YAML Key Vault";get("match").click();assert.equal(get("roles").value,"2");get("clear").click();assert.equal(get("description").value,"");

// Verify lean split companion pages & shared stylesheet
assert.ok(readFileSync('style.css','utf8').length>1000);
assert.equal((readFileSync('cases.html','utf8').match(/class="subcard"/g)||[]).length,8);
const incHtml=readFileSync('incidents.html','utf8');
assert.equal((incHtml.match(/<details class="subcard"/g)||[]).length,30);
const incW=new Window({settings:{disableJavaScriptEvaluation:false}});
incW.document.body.innerHTML=incHtml.split('<body>')[1].split('<script>')[0];
incW.eval(incHtml.split('<script>')[1].split('</script>')[0]);
incW.document.getElementById('incSearch').value='spill';
incW.document.getElementById('incSearch').dispatchEvent(new incW.Event('input'));
assert.equal([...incW.document.querySelectorAll('#incList details')].filter(el=>!el.hidden).length,1);
await incW.happyDOM.close();
const matHtml=readFileSync('matcher.html','utf8');
assert.ok(matHtml.includes('resume/general.pdf') && matHtml.includes('100% locally'));

console.log('Site controls passed');
await w.happyDOM.close();
