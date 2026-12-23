import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
const bundle = JSON.parse(fs.readFileSync('dist/zh-CN.bundle.json', 'utf8'));
const dictionary = bundle.exact;
const source = fs.readFileSync('dist/desktop-runtime.js', 'utf8');
const html = `<aside aria-label="Sidebar"><a href="/">New Conversation</a><button aria-label="Settings">Settings</button><button>General</button></aside>
<main><div id="chat">Settings</div><pre>General</pre><textarea>Appearance</textarea></main>
<section aria-label="Settings"><h1>Settings</h1><nav><button>General</button><button>Application</button><button>Appearance</button></nav><article><h2>General</h2><p id="copy">Global Permissions</p><button id="account"><span>General</span><span>person@example.invalid</span></button><pre>Settings</pre><code>Default</code><input value="General"><div contenteditable="true">Settings</div><div translate="no">General</div><div data-no-translate>Settings</div></article></section>`;
function create(body=html,url='http://127.0.0.1:12345/') {
 const dom=new JSDOM(body,{url,runScripts:'outside-only',pretendToBeVisual:true});
 dom.window.eval(source);
 dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
 const close = dom.window.close.bind(dom.window);
 dom.window.close = () => { dom.window.__antigravity_chinese_patch__?.dispose(); close(); };
 return dom;
}
const wait = () => new Promise(r=>setTimeout(r,60));
test('translates settings and named navigation but leaves chat, code, account and input untouched',()=>{
 const dom=create(), d=dom.window.document;
 assert.equal(d.querySelector('h1').textContent,'设置');
 assert.equal(d.querySelector('#copy').textContent,'全局权限');
 assert.equal(d.querySelector('aside a').textContent,'新建对话');
 assert.equal(d.querySelector('aside button:last-child').textContent,'General');
 assert.equal(d.querySelector('#chat').textContent,'Settings');
 assert.equal(d.querySelector('#account span').textContent,'General');
 assert.equal(d.querySelector('article pre').textContent,'Settings');
 assert.equal(d.querySelector('article code').textContent,'Default');
 assert.equal(d.querySelector('input').value,'General');
 assert.equal(d.querySelector('[contenteditable]').textContent,'Settings');
 assert.equal(d.querySelector('[translate="no"]').textContent,'General');
 dom.window.close();
});
test('toggle and dispose restore exact whitespace and all original text',()=>{
 const dom=create(html.replace('id="copy">Global Permissions','id="copy">  Global Permissions  ')), w=dom.window,d=w.document;
 assert.equal(d.querySelector('#copy').textContent,'  全局权限  ');
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#copy').textContent,'  Global Permissions  ');
 w.__antigravity_chinese_patch__.setEnabled(true);
 assert.equal(d.querySelector('#copy').textContent,'  全局权限  ');
 w.__antigravity_chinese_patch__.dispose();
 assert.equal(d.querySelector('h1').textContent,'Settings');
 assert.equal(d.querySelector('[data-agy-zh-control]'),null);
 dom.window.close();
});
test('handles React text updates, new nodes, and removed settings panels', async()=>{
 const dom=create(), w=dom.window,d=w.document;
 d.querySelector('#copy').firstChild.nodeValue='Remote Control';
 await wait();
 assert.equal(d.querySelector('#copy').textContent,'远程控制');
 const p=d.createElement('p');p.textContent='Prevent Sleep';d.querySelector('article').append(p);
 await wait();assert.equal(p.textContent,'防止休眠');
 d.querySelector('section').remove();
 d.querySelector('#chat').textContent='Global Permissions';
 await wait();assert.equal(d.querySelector('#chat').textContent,'Global Permissions');
 dom.window.close();
});
test('does not restore stale data when the app updates text before toggle',()=>{
 const dom=create(),w=dom.window,d=w.document;
 d.querySelector('#copy').textContent='New server value';
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#copy').textContent,'New server value');dom.window.close();
});
test('does not translate unrelated dialogs or sign-in websites',()=>{
 const dom=create('<div role="dialog"><h1>Settings</h1><p>General</p></div>');
 assert.equal(dom.window.document.querySelector('p').textContent,'General');dom.window.close();
 const auth=create(html,'https://accounts.google.com/');
 assert.equal(auth.window.document.querySelector('h1').textContent,'Settings');
 assert.equal(auth.window.__antigravity_chinese_patch__,undefined);auth.window.close();
});
test('does not translate custom skill names on Conversations settings screen',()=>{
 const dom=create(html.replace('<h2>General</h2>','<h2>Conversations</h2>').replace('id="copy">Global Permissions','id="copy">Default'));
 assert.equal(dom.window.document.querySelector('#copy').textContent,'Default');dom.window.close();
});
test('installing payload twice creates only one switch',()=>{
 const pkg=JSON.parse(fs.readFileSync('package.json','utf8')),lock=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
 const compat=JSON.parse(fs.readFileSync('tools/compatibility.json','utf8'));
 assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
 assert.ok(compat.verified_versions && Object.keys(compat.verified_versions).length >= 5);
 assert.equal(lock.version,pkg.version);assert.equal(lock.packages[''].version,pkg.version);
 const dom=create();dom.window.eval(source);
 assert.equal(dom.window.__antigravity_chinese_patch__.version,pkg.version);
 assert.equal(dom.window.document.querySelectorAll('[data-agy-zh-control]').length,1);dom.window.close();
});
test('translation dictionary is plain exact-match strings with no markup',()=>{
 for (const [en,zh] of Object.entries(dictionary)) {
  assert.equal(en.trim(),en);assert.equal(typeof zh,'string');assert.ok(zh.length);assert.ok(!/[<>]/.test(zh));
 }
});
test('translates 2.23.0 sidebar sections, testid buttons, project selector, and placeholders while protecting user names',()=>{
 const dom=create(`<aside aria-label="Sidebar">
  <button data-testid="automations-button"><span>Automations</span></button>
  <button data-testid="settings-button"><span>Settings</span></button>
  <div data-testid="section-header"><h2>Projects</h2></div>
  <div data-testid="section-header"><h2>Conversations</h2></div>
  <span>No conversations yet</span>
  <div data-sidebar-row-id="conv-1"><span>No conversations yet</span></div>
 </aside>
 <main>
  <button data-testid="project-selector-trigger"><span>No Project</span></button>
  <button data-testid="project-selector-trigger"><span>General</span></button>
  <p class="pointer-events-none">Ask anything, @ to mention, / for actions</p>
  <div class="max-w-2xl">
   <h1>Conversation History</h1>
   <input placeholder="Search conversations...">
   <div role="button"><span>Conversation History</span></div>
  </div>
 </main>`);
 const w=dom.window,d=w.document;
 assert.equal(d.querySelector('[data-testid="automations-button"]').textContent,'自动化');
 assert.equal(d.querySelector('[data-testid="settings-button"]').textContent,'设置');
 assert.deepEqual([...d.querySelectorAll('[data-testid="section-header"] h2')].map(e=>e.textContent),['项目','对话']);
 assert.equal(d.querySelector('aside > span').textContent,'暂无对话');
 assert.equal(d.querySelector('[data-sidebar-row-id] span').textContent,'No conversations yet');
 const triggers=d.querySelectorAll('[data-testid="project-selector-trigger"]');
 assert.equal(triggers[0].textContent,'未选择项目');
 assert.equal(triggers[1].textContent,'General');
 assert.equal(d.querySelector('p.pointer-events-none').textContent,'尽管提问，输入 @ 引用内容，输入 / 执行操作');
 assert.equal(d.querySelector('main h1').textContent,'对话历史');
 assert.equal(d.querySelector('main input').getAttribute('placeholder'),'搜索对话...');
 assert.equal(d.querySelector('main [role="button"] span').textContent,'Conversation History');
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('main input').getAttribute('placeholder'),'Search conversations...');
 dom.window.close();
});
test('translates dynamic quota refresh strings, plan description, chat toolbar, and overview panel',()=>{
 const dom=create(`<section aria-label="Settings"><h1>Settings</h1><nav><button>General</button><button>Application</button><button>Appearance</button></nav><article><h2>Models &amp; Usage</h2>
  <p id="plan-desc">You are subscribed to the best Google AI plan.</p>
  <p id="q1">You have used some of your weekly limit, it will fully refresh in 3 days, 20 hours.</p>
  <p id="q2">You have used some of your 5-hour limit, it will fully refresh in 1 hour, 47 minutes.</p>
 </article></section>
 <div data-testid="agent-input-box">
  <div contenteditable="true">Medium</div>
  <button data-testid="model-selector-trigger"><span>Gemini 4 Argon<span class="opacity-70"> Medium</span></span></button>
  <button><span id="mode-turbo">Turbo</span></button>
 </div>
 <div data-testid="overview-panel"><span id="ov-title">Overview</span><span id="ov-file">main.js</span></div>`);
 const w=dom.window,d=w.document;
 assert.equal(d.querySelector('#plan-desc').textContent,'你已订阅最高等级的 Google AI 套餐。');
 assert.equal(d.querySelector('#q1').textContent,'你已使用部分本周额度，将于 3 天 20 小时后完全恢复。');
 assert.equal(d.querySelector('#q2').textContent,'你已使用部分 5 小时额度，将于 1 小时 47 分钟后完全恢复。');
 assert.equal(d.querySelector('[contenteditable]').textContent,'Medium');
 assert.equal(d.querySelector('[data-testid="model-selector-trigger"]').textContent,'Gemini 4 Argon 中');
 assert.equal(d.querySelector('#mode-turbo').textContent,'极速模式（Turbo）');
 assert.equal(d.querySelector('#ov-title').textContent,'概览');
 assert.equal(d.querySelector('#ov-file').textContent,'main.js');
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#q1').textContent,'You have used some of your weekly limit, it will fully refresh in 3 days, 20 hours.');
 dom.window.close();
});
test('translates portal dropdown menus and changed files bar while protecting project and model names',()=>{
 const dom=create(`<div class="files-changed-header"><span id="fc-count">1 file changed</span><button class="review-button"><span>Review</span></button></div>
  <div class="z-[6000]">
   <div role="menu">
    <div data-testid="permissions-project-options"><span>Request Review</span><span>Every command requires approval.</span></div>
    <div data-testid="project-selector-item" data-project-name="General"><span>General</span></div>
    <span data-model-base="Default">Default</span>
   </div>
  </div>`);
 const w=dom.window,d=w.document;
 assert.equal(d.querySelector('#fc-count').textContent,'1 个文件已修改');
 assert.equal(d.querySelector('.review-button').textContent,'审查变更');
 assert.equal(d.querySelector('[data-testid="permissions-project-options"]').textContent,'请求审核每条命令都需要你的批准。');
 assert.equal(d.querySelector('[data-testid="project-selector-item"]').textContent,'General');
 assert.equal(d.querySelector('[data-model-base]').textContent,'Default');
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#fc-count').textContent,'1 file changed');
 dom.window.close();
});
test('translates 2.29.1 narrow settings, experimental labs, hover cards, concierge, and subagent placeholders while protecting workspace nav and toasts',()=>{
 const dom=create(`<aside aria-label="Sidebar">
  <button data-testid="concierge-button"><span>Chief of Staff</span></button>
  <button><span>Give Feedback</span></button>
 </aside>
 <div aria-label="Settings" class="agy-dialog settings-modal-container">
  <button data-testid="settings-nav-item-Provide Feedback"><span>Give Feedback</span></button>
  <button data-testid="settings-nav-item-Files"><span>Files</span></button>
  <h2>General</h2>
  <span id="lab">Inline Actions (Experimental)</span>
  <span id="voice">Voice volume</span>
 </div>
 <p class="pointer-events-none">Message subagent, @ to mention, / for actions</p>
 <div class="z-[7000]"><div data-hover-card-popup=""><span>Context and Quota Indicator</span></div></div>
 <div class="z-[7000] toast-viewport"><span id="toast-msg">Files</span></div>
 <div data-testid="overview-panel"><span id="ov-cos">Chief of Staff Dashboard</span></div>`);
 const w=dom.window,d=w.document;
 assert.equal(d.querySelector('[data-testid="concierge-button"]').textContent,'幕僚长（Chief of Staff）');
 assert.equal(d.querySelector('aside button:last-child').textContent,'提交反馈');
 assert.equal(d.querySelector('[data-testid="settings-nav-item-Provide Feedback"]').textContent,'提交反馈');
 assert.equal(d.querySelector('[data-testid="settings-nav-item-Files"]').textContent,'Files');
 assert.equal(d.querySelector('#lab').textContent,'内联快捷操作（实验性）');
 assert.equal(d.querySelector('#voice').textContent,'语音音量');
 assert.equal(d.querySelector('p.pointer-events-none').textContent,'向子智能体发送消息，输入 @ 引用内容，输入 / 执行操作');
 assert.equal(d.querySelector('[data-hover-card-popup]').textContent,'上下文与配额指示器');
 assert.equal(d.querySelector('#toast-msg').textContent,'Files');
 assert.equal(d.querySelector('#ov-cos').textContent,'幕僚长面板');
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#lab').textContent,'Inline Actions (Experimental)');
 dom.window.close();
});
test('P0: translates approval cards, AskQuestion chrome, Plan Proceed, and Thought header while protecting AskQuestion options and hover previews', async()=>{
 const dom=create(`<main>
  <div class="flex-wrap">
   <p id="perm-msg">Agent needs permission to act on example.com</p>
   <button id="perm-cfg">Configure</button>
   <button id="perm-deny">Deny</button>
   <button id="perm-once">Allow Once</button>
   <button id="perm-always">Always Allow<span class="opacity-40">⌘⏎</span></button>
  </div>
  <div><div class="text-sm flex w-full items-center justify-between flex-wrap"><p id="cmd-msg">Send command input?</p><div><button id="cmd-rej">Reject</button><button id="cmd-acc">Accept</button></div></div></div>
  <div id="ask-card" tabindex="-1">
   <div data-testid="ask-question-header-text"><p>Settings</p></div><span>Multi-select</span>
   <div><button id="q-prev" aria-label="Previous question"></button><span data-testid="ask-question-progress">1/2</span><button id="q-next" aria-label="Next question"></button></div>
   <button data-testid="ask-question-collapse-button" aria-label="Collapse questionnaire"></button>
   <button data-testid="ask-question-dismiss-button" aria-label="Cancel questionnaire"></button>
   <label data-testid="ask-question-option"><div data-testid="ask-question-option-text">Yes, allow</div></label>
   <textarea data-testid="ask-question-writein" placeholder="Other (write your answer)"></textarea>
   <button data-testid="interaction-skip-button">Skip</button>
   <button data-testid="interaction-continue-button">Submit<span>↵</span></button>
  </div>
  <div id="perm-card" tabindex="-1">
   <div data-testid="ask-question-header-text">Permission request</div>
   <button data-testid="permission-details-toggle"><span>Show details</span></button>
   <label data-testid="ask-question-option"><div data-testid="ask-question-option-text" id="po-once">Yes, allow this time</div></label>
   <label data-testid="ask-question-option"><div data-testid="ask-question-option-text" id="po-all">Yes, and always allow</div></label>
   <label data-testid="ask-question-option"><div data-testid="ask-question-option-text" id="po-dyn">Yes, and always allow 'npm test'</div></label>
   <div><span id="po-no">No</span><textarea data-testid="ask-question-writein" placeholder="(tell the agent what to do instead)"></textarea></div>
  </div>
  <button class="proceed-button">Proceed<span>⌘⏎</span></button>
  <button><span class="whitespace-nowrap" id="hdr-proceed">Proceed<span> • 2</span></span></button>
  <button data-testid="thinking-collapsible-trigger" id="th-done" aria-label="Thought Process"><span>Thought for 8s</span></button>
  <button data-testid="thinking-collapsible-trigger" id="th-live"><span>Thinking</span></button>
  <div data-hover-card-popup=""><div data-testid="ask-question-option-hover-card" id="aq-hover">Settings</div></div>
  <div role="tooltip" id="aq-tip">Submit (↵)</div>
  <pre id="stream-code">General</pre>
 </main>`);
 const w=dom.window,d=w.document;
 assert.equal(d.querySelector('#perm-msg').textContent,'智能体需要权限以操作 example.com');
 assert.equal(d.querySelector('#perm-cfg').textContent,'配置');
 assert.equal(d.querySelector('#perm-deny').textContent,'禁止');
 assert.equal(d.querySelector('#perm-once').textContent,'仅允许本次');
 assert.equal(d.querySelector('#perm-always').textContent,'始终允许⌘⏎');
 assert.equal(d.querySelector('#cmd-msg').textContent,'是否向命令发送输入？');
 assert.equal(d.querySelector('#cmd-rej').textContent,'拒绝');
 assert.equal(d.querySelector('#cmd-acc').textContent,'接受');
 assert.equal(d.querySelector('#ask-card [data-testid="ask-question-header-text"]').textContent,'Settings');
 assert.equal(d.querySelector('#ask-card [data-testid="ask-question-header-text"] + span').textContent,'多选');
 assert.equal(d.querySelector('#q-prev').getAttribute('aria-label'),'上一题');
 assert.equal(d.querySelector('#q-next').getAttribute('aria-label'),'下一题');
 assert.equal(d.querySelector('[data-testid="ask-question-collapse-button"]').getAttribute('aria-label'),'收起问卷');
 assert.equal(d.querySelector('[data-testid="ask-question-dismiss-button"]').getAttribute('aria-label'),'取消问卷');
 assert.equal(d.querySelector('#ask-card [data-testid="ask-question-option-text"]').textContent,'Yes, allow');
 assert.equal(d.querySelector('#ask-card [data-testid="ask-question-writein"]').getAttribute('placeholder'),'其他（请填写你的回答）');
 assert.equal(d.querySelector('[data-testid="interaction-skip-button"]').textContent,'跳过');
 assert.equal(d.querySelector('[data-testid="interaction-continue-button"]').textContent,'提交↵');
 assert.equal(d.querySelector('[data-testid="permission-details-toggle"]').textContent,'显示详情');
 assert.equal(d.querySelector('#po-once').textContent,'是，仅允许本次');
 assert.equal(d.querySelector('#po-all').textContent,'是，并在全局始终允许');
 assert.equal(d.querySelector('#po-dyn').textContent,"Yes, and always allow 'npm test'");
 assert.equal(d.querySelector('#po-no').textContent,'否');
 assert.equal(d.querySelector('#perm-card [data-testid="ask-question-writein"]').getAttribute('placeholder'),'（告诉智能体改用什么方式处理）');
 assert.equal(d.querySelector('.proceed-button').textContent,'继续执行⌘⏎');
 assert.equal(d.querySelector('#hdr-proceed').textContent,'继续执行 • 2');
 assert.equal(d.querySelector('#th-done').textContent,'已思考 8 秒');
 assert.equal(d.querySelector('#th-done').getAttribute('aria-label'),'思考过程');
 assert.equal(d.querySelector('#th-live').textContent,'Thinking');
 assert.equal(d.querySelector('#aq-hover').textContent,'Settings');
 assert.equal(d.querySelector('#aq-tip').textContent,'提交 (↵)');
 d.querySelector('#stream-code').firstChild.nodeValue='Settings';
 await wait();
 assert.equal(d.querySelector('#stream-code').textContent,'Settings');
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#perm-once').textContent,'Allow Once');
 assert.equal(d.querySelector('[data-testid="ask-question-collapse-button"]').getAttribute('aria-label'),'Collapse questionnaire');
 dom.window.close();
});
test('P1: translates 2.29.1 Automations main-document views and right/bottom panel toolbars while protecting user titles, prompts, branches, URLs, and sidecar iframes',()=>{
 const dom=create(`<div data-testid="sidecars-view" data-sidecar-type="automation">
   <h1>Automations</h1>
   <button data-testid="sidecar-create-with-prompt">Create with Prompt</button>
   <button data-testid="sidecar-new-button">New</button>
   <input data-testid="sidecars-search-input" placeholder="Search">
   <h2 data-testid="automation-group"><span>Always on<span>1</span></span></h2>
   <div data-testid="sidecar-row"><span data-testid="automation-name">Settings</span></div>
   <div data-testid="sidecar-iframe"><span>General</span></div>
  </div>
  <div data-testid="automation-detail-page">
   <span id="user-task-title" class="text-2xl">General</span>
   <button id="edit-title" aria-label="Edit task title"></button>
   <button data-testid="cloud-trigger-detail-kebab" aria-label="Actions"></button>
   <button data-testid="sidecar-detail-run-now">Run Now</button>
   <button data-testid="sidecar-project-link"><span>Review</span></button>
   <h2>Instructions</h2>
   <div data-testid="automation-instructions-markdown">Settings</div>
   <h2>Runs</h2>
   <div data-testid="automation-run">Default</div>
  </div>
  <div data-testid="new-sidecar-modal" data-kind="local">
   <input data-testid="new-sidecar-name" placeholder="Untitled" aria-label="Name">
   <div data-testid="new-sidecar-model"><span>Flash</span></div>
   <div data-testid="new-sidecar-project"><span>General</span></div>
   <button data-testid="new-sidecar-add-trigger">Add schedule</button>
  </div>
  <div data-testid="bottom-terminal-panel">
   <span data-testid="bottom-terminal-panel-title">Terminal</span>
   <button data-testid="bottom-terminal-panel-new" aria-label="New Terminal"></button>
   <button data-testid="bottom-terminal-panel-close" aria-label="Close Panel"></button>
   <div data-testid="terminal-tab-surface">Settings</div>
   <div data-testid="bottom-terminal-panel-empty"><span>No active terminals</span><button>New Terminal</button></div>
  </div>
  <div class="flex items-center text-sm gap-2">
   <span class="font-medium" id="rev-lbl">Review</span>
   <button data-testid="diff-view-mode-trigger"><span>Branch</span><span data-testid="diff-view-mode-detail">Settings</span></button>
  </div>
  <div data-select-popup="">
   <div><span data-testid="diff-view-mode-option">Branch</span><span id="opt-branch">Default</span><span>All changes since main</span></div>
  </div>
  <div class="flex items-center text-sm gap-2">
   <span class="font-medium" id="rev-lbl2">Review</span>
   <div><div id="for-turn">For Turn</div><div id="turn-prompt" title="Settings">Settings</div><button id="clr-filter" aria-label="Clear filter"></button></div>
  </div>
  <div>
   <button id="br-back" aria-label="Back" title="Back"></button>
   <button data-testid="builtin-browser-reload" aria-label="Reload" title="Reload"></button>
   <form data-testid="browser-url-bar">
    <input data-testid="browser-url-input" value="http://localhost:3000/Settings" placeholder="Enter a URL (e.g. http://localhost:8080)" aria-label="Address bar">
    <span data-testid="browser-url-display"><span>Settings</span></span>
   </form>
   <button data-testid="webview-url-bar-open-external" aria-label="Open in external browser" title="Open in external browser"></button>
  </div>`);
 const w=dom.window,d=w.document;
 assert.equal(d.querySelector('[data-testid="sidecars-view"] h1').textContent,'自动化');
 assert.equal(d.querySelector('[data-testid="sidecar-create-with-prompt"]').textContent,'通过提示词创建');
 assert.equal(d.querySelector('[data-testid="sidecars-search-input"]').getAttribute('placeholder'),'搜索');
 assert.equal(d.querySelector('[data-testid="automation-group"]').textContent,'常驻运行1');
 assert.equal(d.querySelector('[data-testid="automation-name"]').textContent,'Settings');
 assert.equal(d.querySelector('[data-testid="sidecar-iframe"]').textContent,'General');
 assert.equal(d.querySelector('#user-task-title').textContent,'General');
 assert.equal(d.querySelector('#edit-title').getAttribute('aria-label'),'编辑任务标题');
 assert.equal(d.querySelector('[data-testid="cloud-trigger-detail-kebab"]').getAttribute('aria-label'),'Actions');
 assert.equal(d.querySelector('[data-testid="sidecar-detail-run-now"]').textContent,'立即运行');
 assert.equal(d.querySelector('[data-testid="sidecar-project-link"]').textContent,'Review');
 assert.equal(d.querySelector('[data-testid="automation-instructions-markdown"]').textContent,'Settings');
 assert.equal(d.querySelector('[data-testid="automation-run"]').textContent,'Default');
 assert.equal(d.querySelector('[data-testid="new-sidecar-name"]').getAttribute('placeholder'),'未命名');
 assert.equal(d.querySelector('[data-testid="new-sidecar-name"]').getAttribute('aria-label'),'名称');
 assert.equal(d.querySelector('[data-testid="new-sidecar-model"]').textContent,'Flash');
 assert.equal(d.querySelector('[data-testid="new-sidecar-project"]').textContent,'General');
 assert.equal(d.querySelector('[data-testid="new-sidecar-add-trigger"]').textContent,'添加定时规则');
 assert.equal(d.querySelector('[data-testid="bottom-terminal-panel-title"]').textContent,'终端');
 assert.equal(d.querySelector('[data-testid="bottom-terminal-panel-new"]').getAttribute('aria-label'),'新建终端');
 assert.equal(d.querySelector('[data-testid="bottom-terminal-panel-close"]').getAttribute('aria-label'),'关闭面板');
 assert.equal(d.querySelector('[data-testid="terminal-tab-surface"]').textContent,'Settings');
 assert.equal(d.querySelector('[data-testid="bottom-terminal-panel-empty"]').textContent,'暂无活动终端新建终端');
 assert.equal(d.querySelector('#rev-lbl').textContent,'审查变更');
 assert.equal(d.querySelector('[data-testid="diff-view-mode-trigger"]').textContent,'分支Settings');
 assert.equal(d.querySelector('[data-testid="diff-view-mode-option"]').textContent,'分支');
 assert.equal(d.querySelector('#opt-branch').textContent,'Default');
 assert.equal(d.querySelector('[data-select-popup]').textContent.trim(),'分支Default自 main 以来的所有变更');
 assert.equal(d.querySelector('#rev-lbl2').textContent,'审查变更');
 assert.equal(d.querySelector('#for-turn').textContent,'按轮次');
 assert.equal(d.querySelector('#turn-prompt').textContent,'Settings');
 assert.equal(d.querySelector('#clr-filter').getAttribute('aria-label'),'清除筛选');
 assert.equal(d.querySelector('#br-back').getAttribute('title'),'返回');
 assert.equal(d.querySelector('[data-testid="builtin-browser-reload"]').getAttribute('title'),'重新加载');
 assert.equal(d.querySelector('[data-testid="builtin-browser-reload"]').getAttribute('aria-label'),'重新加载');
 assert.equal(d.querySelector('[data-testid="browser-url-input"]').value,'http://localhost:3000/Settings');
 assert.equal(d.querySelector('[data-testid="browser-url-input"]').getAttribute('placeholder'),'输入网址（例如 http://localhost:8080）');
 assert.equal(d.querySelector('[data-testid="browser-url-input"]').getAttribute('aria-label'),'地址栏');
 assert.equal(d.querySelector('[data-testid="browser-url-display"]').textContent,'Settings');
 assert.equal(d.querySelector('[data-testid="webview-url-bar-open-external"]').getAttribute('title'),'在外部浏览器中打开');
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('[data-testid="builtin-browser-reload"]').getAttribute('title'),'Reload');
 assert.equal(d.querySelector('[data-testid="builtin-browser-reload"]').getAttribute('aria-label'),'Reload');
 assert.equal(d.querySelector('[data-testid="bottom-terminal-panel-new"]').getAttribute('aria-label'),'New Terminal');
 assert.equal(d.querySelector('[data-testid="browser-url-input"]').getAttribute('placeholder'),'Enter a URL (e.g. http://localhost:8080)');
 dom.window.close();
});

test('P0: popup scans protect generated content and require a complete approval signature',()=>{
 const dom=create(`<div data-popover-popup>
  <div data-testid="planner-response-text"><p>Send command input?</p><button>Reject</button><button>Accept</button></div>
  <div data-testid="user-message-content"><button>Always Allow</button></div>
  <div data-testid="ask-question-header-text">Settings</div>
  <div data-testid="ask-question-option-text">Yes, allow</div>
  <div data-testid="ask-question-option-hover-card">General</div>
  <div data-testid="background-task-command">Settings</div>
  <div data-testid="setup-script-output">General</div>
  <div data-testid="planner-response-text"><div tabindex="-1">
   <div data-testid="ask-question-header-text">Settings</div>
   <button data-testid="permission-details-toggle">Show details</button>
   <div data-testid="ask-question-option-text" id="nested-option">Yes, allow this time</div>
   <textarea data-testid="ask-question-writein" placeholder="(tell the agent what to do instead)"></textarea>
  </div></div>
 </div>
 <button id="unrelated">Always Allow</button>
 <div tabindex="-1"><div data-testid="ask-question-option-text" id="unverified">Yes, allow this time</div>
  <span id="unverified-no">No</span>
  <textarea data-testid="ask-question-writein" placeholder="(tell the agent what to do instead)"></textarea>
 </div>`);
 const d=dom.window.document;
 for(const [id,text] of [['planner-response-text','Send command input?RejectAccept'],['user-message-content','Always Allow'],
  ['ask-question-header-text','Settings'],['ask-question-option-text','Yes, allow'],['ask-question-option-hover-card','General'],
  ['background-task-command','Settings'],['setup-script-output','General']]) {
  assert.equal(d.querySelector(`[data-testid="${id}"]`).textContent,text);
 }
 assert.equal(d.querySelector('#unrelated').textContent,'Always Allow');
 assert.equal(d.querySelector('#unverified').textContent,'Yes, allow this time');
 assert.equal(d.querySelector('#unverified-no').textContent,'No');
 assert.equal(d.querySelector('#nested-option').textContent,'Yes, allow this time');
 dom.window.close();
});

test('P0: permission scopes keep handlers, dynamic targets, and exact restoration intact',async()=>{
 const dom=create(`<div tabindex="-1">
  <div data-testid="ask-question-header-text">Run npm test?<button data-testid="permission-details-toggle">Show details</button></div>
  <div data-testid="ask-question-option-text" id="once">Yes, allow this time</div>
  <div data-testid="ask-question-option-text" id="elevation">Yes, allow</div>
  <div data-testid="ask-question-option-text" id="conversation">Yes, and always allow in this conversation</div>
  <div data-testid="ask-question-option-text" id="global">Yes, and always allow</div>
  <div data-testid="ask-question-option-text" id="target">Yes, and always allow 'npm test'</div>
  <textarea data-testid="ask-question-writein" placeholder="(tell the agent what to do instead)"></textarea>
  <button data-testid="interaction-continue-button">Submit</button>
 </div>`);
 const w=dom.window,d=w.document,button=d.querySelector('[data-testid="interaction-continue-button"]');
 let calls=0;button.addEventListener('click',()=>calls++);
 assert.equal(d.querySelector('#once').textContent,'是，仅允许本次');
 assert.equal(d.querySelector('#elevation').textContent,'是，仅允许本次');
 assert.equal(d.querySelector('#conversation').textContent,'是，并在此对话中始终允许');
 assert.equal(d.querySelector('#global').textContent,'是，并在全局始终允许');
 assert.equal(d.querySelector('#target').textContent,"Yes, and always allow 'npm test'");
 assert.equal(d.querySelector('[data-testid="permission-details-toggle"]').textContent,'显示详情');
 button.click();assert.equal(calls,1);
 const lateOption=d.createElement('div');lateOption.dataset.testid='ask-question-option-text';lateOption.textContent='Yes, save rule globally';
 button.parentElement.append(lateOption);await wait();
 assert.equal(lateOption.textContent,'是，保存为全局规则');
 d.querySelector('#once').firstChild.nodeValue='Application supplied new content';
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#once').textContent,'Application supplied new content');
 assert.equal(d.querySelector('#conversation').textContent,'Yes, and always allow in this conversation');
 assert.equal(d.querySelector('#global').textContent,'Yes, and always allow');
 assert.equal(lateOption.textContent,'Yes, save rule globally');
 assert.equal(button.textContent,'Submit');
 assert.equal(d.querySelector('textarea').value,'');
 dom.window.close();
});

test('P0: browser confirmation requires its prompt and paired deny control',()=>{
 const dom=create(`<div><span><span id="prompt">Confirmation required to execute this step</span></span>
  <div><button id="deny">Deny</button><button id="confirm" aria-label="Confirm Browser Interaction">Confirm</button></div>
 </div><div><button id="unverified-confirm" aria-label="Confirm Browser Interaction">Confirm</button></div>`);
 const w=dom.window,d=w.document,button=d.querySelector('#confirm');
 assert.equal(d.querySelector('#prompt').textContent,dictionary['Confirmation required to execute this step']);
 assert.equal(d.querySelector('#deny').textContent,'禁止');
 assert.equal(button.textContent,dictionary.Confirm);
 assert.equal(button.getAttribute('aria-label'),'确认浏览器操作');
 assert.equal(d.querySelector('#unverified-confirm').textContent,'Confirm');
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(button.textContent,'Confirm');assert.equal(button.getAttribute('aria-label'),'Confirm Browser Interaction');
 dom.window.close();
});

test('P0: streaming content schedules no scans while late UI and label updates still translate',async()=>{
 const dom=create(html+`<div data-testid="planner-response-text">Hello</div><pre>code</pre><div id="unrelated-stream">text</div>`);
 const w=dom.window,d=w.document;
 await wait();
 let frames=0;const requestFrame=w.requestAnimationFrame.bind(w);
 w.requestAnimationFrame=callback=>{frames++;return requestFrame(callback);};
 for(const selector of ['[data-testid="planner-response-text"]','pre','#unrelated-stream']) {
  const el=d.querySelector(selector);
  el.firstChild.nodeValue='Settings';
  const span=d.createElement('span');span.textContent='General';el.append(span);
 }
 await wait();assert.equal(frames,0);
 const button=d.createElement('button');button.dataset.testid='interaction-continue-button';button.textContent='Submit';
 d.body.append(button);
 await wait();assert.equal(button.textContent,'提交');assert.equal(frames,1);
 d.querySelector('#copy').firstChild.nodeValue='Prevent Sleep';
 await wait();assert.equal(d.querySelector('#copy').textContent,'防止休眠');
 const collapse=d.createElement('button');collapse.dataset.testid='ask-question-collapse-button';collapse.setAttribute('aria-label','Collapse questionnaire');
 d.body.append(collapse);await wait();
 assert.equal(collapse.getAttribute('aria-label'),'收起问卷');
 collapse.setAttribute('aria-label','Expand questionnaire');await wait();
 assert.equal(collapse.getAttribute('aria-label'),'展开问卷');
 dom.window.close();
});

test('translates React split text nodes as complete phrases and guards against half-translated fragments',async()=>{
 const dom=create(html+`<div data-testid="sidecars-view"><div data-testid="sidecar-list-empty"><p id="empty-title"></p></div><p data-testid="sidecar-list-empty" id="empty-search"></p></div><div data-testid="sidecar-detail"><p id="missing-task"></p><button><span id="back-to"></span></button></div>`);
 const w=dom.window,d=w.document,addSplit=(el,...parts)=>{for(const p of parts)el.append(typeof p==='string'?d.createTextNode(p):p);return el;};
 const emptyTitle=addSplit(d.querySelector('#empty-title'),'No ','automations',' yet');
 const emptySearch=addSplit(d.querySelector('#empty-search'),'No ','automations',' match “','Settings','”.');
 const missingTask=addSplit(d.querySelector('#missing-task'),'Task "','Settings','" not found.');
 const backTo=addSplit(d.querySelector('#back-to'),'Back to ','Automations');
 const art=d.querySelector('article');
 const unknownNo=addSplit(d.createElement('div'),'No ','widgets',' found');
 const unknownOpen=addSplit(d.createElement('button'),'Open ','Custom',' panel');
 const bold=d.createElement('strong');bold.textContent='demo';
 const mixedDelete=addSplit(d.createElement('div'),'Delete ',bold,'?');
 const colonPrefix=addSplit(d.createElement('span'),'Location: ','General');
 art.append(unknownNo,unknownOpen,mixedDelete,colonPrefix);
 w.__antigravity_chinese_patch__.refresh();
 assert.equal(emptyTitle.textContent,'暂无自动化任务');
 assert.equal(emptyTitle.childNodes.length,3);
 assert.equal(emptySearch.textContent,'没有匹配“Settings”的自动化任务。');
 assert.equal(missingTask.textContent,'未找到任务“Settings”。');
 assert.equal(backTo.textContent,'返回自动化');
 assert.equal(unknownNo.textContent,'No widgets found');
 assert.equal(unknownOpen.textContent,'Open Custom panel');
 assert.equal(mixedDelete.textContent,'Delete demo?');
 assert.equal(colonPrefix.textContent,'区域： General');
 emptySearch.childNodes[3].nodeValue='bar';
 await wait();
 assert.equal(emptySearch.textContent,'没有匹配“bar”的自动化任务。');
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(emptyTitle.textContent,'No automations yet');
 assert.equal(emptySearch.textContent,'No automations match “bar”.');
 assert.equal(backTo.textContent,'Back to Automations');
 assert.equal(colonPrefix.textContent,'Location: General');
 dom.window.close();
});

test('translates 2.29.1 Conversations subtitle, Voice mode settings & picker, This Computer, and Mute Voice Mic shortcut',()=>{
 const conv=create(html.replace('<h2>General</h2>','<h2>Conversations</h2><div id="conv-sub">Settings for conversations outside of projects.</div>').replace('id="copy">Global Permissions','id="copy">Default'));
 assert.equal(conv.window.document.querySelector('#conv-sub').textContent,'未归入项目的对话设置。');
 assert.equal(conv.window.document.querySelector('#copy').textContent,'Default');
 conv.window.close();
 const dom=create(`<div aria-label="Settings" class="agy-dialog settings-modal-container">
  <h2>General</h2>
  <span id="this-comp">This Computer</span>
  <h3 id="vm-title">Voice mode</h3>
  <span id="vm-desc">The voice used in Voice mode. Powered by Gemini Live.</span>
  <span id="vm-vol">How loud Antigravity's voice is.</span>
  <span id="sc-mute">Mute Voice Mic</span>
 </div>
 <div data-testid="voice-picker">
  <button data-testid="voice-picker-close" aria-label="Close"></button>
  <div id="vp-title">Choose Antigravity's Voice</div>
  <div data-testid="voice-picker-name">Fola</div>
  <div id="vp-tone">Clear and friendly</div>
  <button data-testid="voice-picker-use"></button>
 </div>`);
 const w=dom.window,d=w.document,useBtn=d.querySelector('[data-testid="voice-picker-use"]');
 useBtn.append(d.createTextNode('Use '),d.createTextNode('Fola'));
 w.__antigravity_chinese_patch__.refresh();
 assert.equal(d.querySelector('#this-comp').textContent,'此电脑');
 assert.equal(d.querySelector('#vm-title').textContent,'语音模式');
 assert.equal(d.querySelector('#vm-desc').textContent,'语音模式使用的音色，由 Gemini Live 提供支持。');
 assert.equal(d.querySelector('#vm-vol').textContent,'调节 Antigravity 语音的音量大小。');
 assert.equal(d.querySelector('#sc-mute').textContent,'静音语音麦克风');
 assert.equal(d.querySelector('#vp-title').textContent,'选择 Antigravity 的音色');
 assert.equal(d.querySelector('[data-testid="voice-picker-name"]').textContent,'Fola');
 assert.equal(d.querySelector('#vp-tone').textContent,'清晰友好');
 assert.equal(useBtn.textContent,'使用 Fola');
 dom.window.close();
});

test('translates native context menu items, Archive Conversation tooltip, 2.29.1 Customizations Marketplace, and JSX rich-text sentences',()=>{
 const dom=create(`<aside aria-label="Sidebar">
  <div data-testid="conversation-row-sidebar"><span>See all (18)</span><button data-testid="conversation-archive-button" aria-label="Archive conversation"></button></div>
  <button id="sb-see-all"><span>See all (18)</span></button>
 </aside>
 <div role="tooltip" id="arc-tip">Archive Conversation<span class="ml-1">⌘E</span></div>
 <div class="flex-1 overflow-y-auto">
  <div class="w-full max-w-4xl">
   <h1>Customizations</h1>
   <nav data-testid="plugins-tabs"><a data-testid="plugins-tab-browse">Marketplace</a><a data-testid="plugins-tab-installed">Installed</a></nav>
   <input data-testid="customizations-search" placeholder="Search customizations...">
  </div>
  <div data-testid="customizations-marketplace">
   <span id="eyebrow">Featured</span>
   <h3 data-testid="featured-carousel-headline">General</h3>
   <button id="feat-add">Add</button><a id="feat-details">Details</a>
   <div data-testid="customization-card"><div class="font-medium"><a id="card-name">Default</a></div><span id="card-badge">Skill</span><div id="card-desc">Read, draft, and edit docs.</div></div>
  </div>
 </div>
 <div aria-label="Settings" class="agy-dialog settings-modal-container">
  <h2>General</h2>
  <span id="perm-sub"></span>
  <span id="plan-fyi"></span>
  <span id="br-sub">Configure the browser subagent. It requires <a>Google Chrome</a> to be installed.</span>
 </div>`);
 const w=dom.window,d=w.document;
 const permSub=d.querySelector('#perm-sub'),lm=d.createElement('a');lm.textContent='Learn more';
 permSub.append(d.createTextNode('Configure what the agent can do in local and remote conversations.'),d.createTextNode(' '),lm,d.createTextNode('.'));
 const planFyi=d.querySelector('#plan-fyi'),c1=d.createElement('code'),c2=d.createElement('code');c1.textContent='/';c2.textContent='plan';
 planFyi.append(d.createTextNode('Type'),d.createTextNode(' '),c1,d.createTextNode(' '),d.createTextNode('and select'),d.createTextNode(' '),c2,d.createTextNode(' '),d.createTextNode('to have the agent generate a plan.'));
 w.__antigravity_chinese_patch__.refresh();
 assert.equal(d.querySelector('#arc-tip').textContent,'归档对话⌘E');
 assert.equal(d.querySelector('[data-testid="conversation-archive-button"]').getAttribute('aria-label'),'归档对话');
 assert.equal(d.querySelector('#sb-see-all').textContent,'查看全部 (18)');
 assert.equal(d.querySelector('[data-testid="conversation-row-sidebar"] span').textContent,'See all (18)');
 assert.equal(d.querySelector('.max-w-4xl h1').textContent,'自定义配置');
 assert.equal(d.querySelector('[data-testid="plugins-tab-browse"]').textContent,'插件市场');
 assert.equal(d.querySelector('[data-testid="plugins-tab-installed"]').textContent,'已安装');
 assert.equal(d.querySelector('[data-testid="customizations-search"]').getAttribute('placeholder'),'搜索自定义配置...');
 assert.equal(d.querySelector('#eyebrow').textContent,'精选推荐');
 assert.equal(d.querySelector('[data-testid="featured-carousel-headline"]').textContent,'General');
 assert.equal(d.querySelector('#feat-add').textContent,'添加');
 assert.equal(d.querySelector('#feat-details').textContent,'详情');
 assert.equal(d.querySelector('#card-name').textContent,'Default');
 assert.equal(d.querySelector('#card-badge').textContent,'技能');
 assert.equal(d.querySelector('#card-desc').textContent,'读取、起草和编辑文档。');
 assert.equal(permSub.textContent,'配置智能体在本地和远程对话中可执行的操作。 了解更多.');
 assert.equal(planFyi.textContent,'输入 / 并选择 plan 即可让智能体生成计划。');
 assert.equal(d.querySelector('#br-sub').textContent,'配置浏览器子智能体，需要安装 Google Chrome 。');
 const menu=[
  {id:'rename',label:'Rename'},
  {id:'pin',label:'Pin'},
  {id:'mark-read',label:'Mark Unread'},
  {id:'copy',type:'submenu',label:'Copy',submenu:[{id:'copy-0',label:'Conversation Name'},{id:'copy-2',label:'Workspace Name'}]},
  {id:'split',type:'submenu',label:'Split',submenu:[{id:'split-0',label:'Split Right'},{id:'split-2',label:'Replace with New'}]},
  {id:'move-to-group',type:'submenu',label:'Move to Group',submenu:[{id:'group-1',label:'General',type:'checkbox'},{id:'group-new',label:'New Group'}]},
  {id:'archive',label:'Archive'},
  {id:'delete',label:'Delete'}
 ];
 const zhMenu=w.__antigravity_chinese_patch__.translateMenu(menu);
 assert.deepEqual(zhMenu.map(i=>i.label),['重命名','置顶','标为未读','复制','分屏打开','移至分组','归档','删除']);
 assert.deepEqual(zhMenu[3].submenu.map(i=>i.label),['对话名称','工作区名称']);
 assert.deepEqual(zhMenu[4].submenu.map(i=>i.label),['向右分屏','替换为新对话']);
 assert.deepEqual(zhMenu[5].submenu.map(i=>i.label),['General','新建分组']);
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(w.__antigravity_chinese_patch__.translateMenu(menu),menu);
 dom.window.close();
});

test('translates 2.31.2 PermissionCard, Browser settings, Coordinators, Side Questions, CSV/File filters, and (Default) menus while protecting user/device/code/bubble boundaries',async()=>{
 const dom=create(`<aside aria-label="Sidebar">
  <div data-testid="coordinator-section-header"><h2>Coordinators</h2><button data-testid="new-coordinator-button" aria-label="New coordinator"></button></div>
 </aside>
 <div aria-label="Settings" class="agy-dialog settings-modal-container">
  <button data-testid="settings-nav-item-Browser"><span>Browser</span></button>
  <button data-testid="settings-nav-item-Projects"><span>Projects</span></button>
  <button data-testid="settings-nav-item-Environments"><span>Environments</span></button>
  <h2>Browser</h2>
  <h3 id="bi-br">Built-in Browser</h3>
  <span data-testid="builtin-browser-download-dir-value">General</span>
  <span data-testid="builtin-browser-download-dir-error" id="citc-err">CitC workspace paths are world-readable and permanently snapshotted. Choose a local folder outside CitC.</span>
  <span id="br-act-req"></span>
  <input id="dl-site-inp" placeholder="e.g., example.com">
  <div role="radiogroup" aria-label="Interface Layout">
   <span role="radio" data-testid="mode-option-non-technical" aria-label="Knowledge Work"><span id="kw-title">Knowledge Work</span><div id="kw-desc">Simplified interface for research, writing, and everyday tasks.</div></span>
   <span role="radio" data-testid="mode-option-developer" aria-label="Software Engineering"><span id="se-title">Software Engineering</span><div id="se-desc">Full interface for coding, developer tools, and managing agents.</div></span>
  </div>
  <input id="sc-search" placeholder="Search shortcuts..." aria-label="Search shortcuts">
  <span id="sc-conflict">Conflicts with "Open File Search" (press Enter to replace)</span>
  <span id="acct-plan">Your Plan: Google AI Pro</span>
  <p id="fb-legal"></p>
  <div id="biz-doc"></div>
  <span id="perm-inherit"></span>
  <a data-testid="resource-link" id="proj-res">Settings</a>
  <h2 id="run-dev">Running (Dev only)</h2>
  <span id="sc-read">Mark This Conversation as Read</span>
  <span id="sc-cider">Open in Cider</span>
 </div>
 <div role="dialog">
  <h2>New Coordinator</h2>
  <button data-testid="coordinator-icon-picker" aria-label="Choose icon and color"></button>
  <button data-testid="coordinator-icon-option-settings" aria-label="Settings"></button>
  <input data-testid="coordinator-name-input" placeholder="e.g. Release helper" aria-label="Coordinator name">
  <textarea data-testid="coordinator-goal-input" placeholder="What should this coordinator accomplish?" aria-label="Coordinator goal"></textarea>
  <button data-testid="create-coordinator-submit">Create Coordinator</button>
 </div>
 <div role="dialog">
  <p>Delete this side question? Its messages will be discarded.</p>
  <button data-testid="confirm-delete-side-question">Delete</button>
 </div>
 <div data-testid="agent-response">
  <div data-bubble-side="agent" id="agent-bubble"><p>Settings</p><button>Always Allow</button></div>
  <div data-testid="progress-update-response-text" id="prog-resp">General</div>
  <div id="perm-2312" tabindex="-1">
   <span data-testid="ask-question-header-icon"></span>
   <div data-testid="ask-question-header-text">Download artifact?</div>
   <textarea data-testid="permission-target-editor" aria-label="Edit permission target">Settings</textarea>
   <dl data-testid="permission-download-details">
    <dt id="dt-file">File</dt><dd id="dd-file">Settings</dd>
    <dt id="dt-type">Type</dt><dd id="dd-type">Default</dd>
    <dt id="dt-save">Save to</dt><dd id="dd-save">General</dd>
   </dl>
   <span id="unsandbox-warn">Confirm the command is safe to run outside of the sandbox with full network and disk access.</span>
   <div data-testid="ask-question-option-text" id="dl-once">Yes, allow this download</div>
   <div><span id="dl-no">No</span><textarea data-testid="ask-question-writein" placeholder="(tell the agent what to do instead)"></textarea></div>
  </div>
  <div id="spoof-ask" tabindex="-1">
   <span data-testid="ask-question-header-icon"></span>
   <div data-testid="ask-question-header-text">Choose option</div>
   <button data-testid="ask-question-collapse-button" aria-label="Collapse questionnaire"></button>
   <div data-testid="ask-question-option-text" id="spoof-opt">Yes, allow this download</div>
   <textarea data-testid="ask-question-writein" placeholder="(tell the agent what to do instead)"></textarea>
  </div>
 </div>
 <div data-testid="coordinator-worker-card" id="worker-card"><span>Settings</span><div data-testid="coordinator-card-latest-line">General</div></div>
 <button id="stop-worker" title="Stop Subagent" aria-label="Stop Subagent"></button>
 <button data-testid="selection-quote-button"><span>Quote</span></button>
 <button data-testid="selection-btw-button"><span>Ask /btw</span></button>
 <div data-testid="side-question-panel">
  <div data-testid="side-question-followup-user" id="sq-user">Settings</div>
  <span data-testid="side-question-followup-thinking" id="sq-think">Thinking...</span>
  <input data-testid="side-question-reply-input" placeholder="Reply to /help... (Esc to minimize)" aria-label="Reply to /help">
  <button data-testid="side-question-reply-send" aria-label="Send reply"></button>
  <button data-testid="side-question-popout" aria-label="Open in full conversation"></button>
 </div>
 <input data-testid="file-tree-filter-input" placeholder="Filter files..." aria-label="Filter files">
 <span data-testid="file-tree-vcs-dot" title="Untracked"></span>
 <div data-testid="file-tree-filter-empty">No matching files</div>
 <div data-testid="csv-file-viewer">
  <input data-testid="csv-filter-input" placeholder="Filter rows..." aria-label="Filter rows">
  <button data-testid="csv-filter-clear" aria-label="Clear row filter">Clear</button>
  <span data-testid="csv-row-count">12 / 48 rows</span>
  <div data-testid="csv-scroll-viewport"><div id="csv-cell">Settings</div></div>
 </div>
 <div data-testid="browser-cert-interstitial"><h1>Your connection is not private</h1><button data-testid="browser-cert-back-button">Back to safety</button></div>
 <div class="z-[6000]">
  <div data-testid="gcp-project-combobox-list"><div id="gcp-proj">General</div></div>
  <button data-testid="webview-device-chooser-option" id="usb-dev">Settings</button>
  <p data-testid="webview-prompt-message" id="wv-prompt">Default</p>
  <span data-testid="webview-download-filename" id="wv-dl">Review</span>
 </div>
 <div data-popover-popup="">
  <span id="sec-title">Connection is secure</span><span data-testid="url-security-host" id="sec-host">Settings</span>
  <div data-testid="webview-download-drawer">
   <span id="dr-title">Downloads</span>
   <button data-testid="webview-downloads-close" aria-label="Close downloads"></button>
   <button data-testid="webview-download-open" title="Settings"><span data-testid="webview-download-filename" id="dr-file">Settings</span></button>
   <span data-testid="webview-download-agent-badge" id="dr-agent">Agent</span>
   <span data-testid="webview-download-status" id="dr-status">Completed</span>
  </div>
 </div>
 <button data-testid="conversation-telemetry-icon-button" aria-label="Telemetry will be enabled for this conversation; click to disable."></button>
 <span data-testid="conversation-telemetry-indicator" title="Telemetry is off for all conversations."></span>
 <div id="dyn-slot"></div>
 <div data-hover-card-popup=""><div data-testid="lsp-symbol-hover-card" id="lsp-hover">General</div></div>
 <span data-testid="voice-transcript-summary"><span data-testid="voice-transcript-summary-lead" id="vt-lead">Settings</span></span>`);
 const w=dom.window,d=w.document;
 const brActReq=d.querySelector('#br-act-req'),chLink=d.createElement('a');chLink.textContent='Google Chrome';
 brActReq.append(d.createTextNode('Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires'),d.createTextNode(' '),chLink,d.createTextNode(' to be installed.'));
 const fbLegal=d.querySelector('#fb-legal'),lh=d.createElement('a');lh.textContent='Legal Help';
 fbLegal.append(d.createTextNode('Visit'),d.createTextNode(' '),lh,d.createTextNode(' '),d.createTextNode('to ask for content changes for legal reasons.'));
 const bizDoc=d.querySelector('#biz-doc'),docLink=d.createElement('a');docLink.textContent='documentation';
 bizDoc.append(d.createTextNode('For Antigravity Business consumption options, see'),d.createTextNode(' '),docLink,d.createTextNode('.'));
 const permInherit=d.querySelector('#perm-inherit'),gpSpan=d.createElement('span');gpSpan.textContent='Global Permissions';
 permInherit.append(d.createTextNode('Also includes'),d.createTextNode(' '),gpSpan,d.createTextNode(' '),d.createTextNode('when working '),d.createTextNode('in these conversations'),d.createTextNode('.'));
 w.__antigravity_chinese_patch__.refresh();
 assert.equal(d.querySelector('[data-testid="coordinator-section-header"] h2').textContent,'协调器');
 assert.equal(d.querySelector('[data-testid="new-coordinator-button"]').getAttribute('aria-label'),'新建协调器');
 assert.equal(d.querySelector('[data-testid="settings-nav-item-Browser"]').textContent,'浏览器');
 assert.equal(d.querySelector('[data-testid="settings-nav-item-Projects"]').textContent,'项目');
 assert.equal(d.querySelector('[data-testid="settings-nav-item-Environments"]').textContent,'运行环境');
 assert.equal(d.querySelector('#bi-br').textContent,'内置浏览器');
 assert.equal(d.querySelector('[data-testid="builtin-browser-download-dir-value"]').textContent,'General');
 assert.equal(d.querySelector('#citc-err').textContent,'CitC 工作区路径对所有人可读且会永久生成快照，请选择 CitC 以外的本地文件夹。');
 assert.equal(brActReq.textContent,'配置浏览器子智能体允许和禁止访问的网址（输入 /browser 调用），需要安装 Google Chrome 。');
 assert.equal(d.querySelector('#dl-site-inp').getAttribute('placeholder'),'例如：example.com');
 assert.equal(d.querySelector('[data-testid="mode-option-non-technical"]').getAttribute('aria-label'),'知识工作');
 assert.equal(d.querySelector('#kw-title').textContent,'知识工作');
 assert.equal(d.querySelector('#kw-desc').textContent,'面向调研、写作与日常任务的精简界面。');
 assert.equal(d.querySelector('#se-title').textContent,'软件工程');
 assert.equal(d.querySelector('#se-desc').textContent,'面向编程、开发者工具与智能体管理的完整界面。');
 assert.equal(d.querySelector('#sc-search').getAttribute('placeholder'),'搜索快捷键...');
 assert.equal(d.querySelector('#sc-search').getAttribute('aria-label'),'搜索快捷键');
 assert.equal(d.querySelector('#sc-conflict').textContent,'与“Open File Search”冲突（按 Enter 替换）');
 assert.equal(d.querySelector('#acct-plan').textContent,'当前套餐：Google AI Pro');
 assert.equal(fbLegal.textContent,'前往 法律帮助 以出于法律原因申请内容变更。');
 assert.equal(bizDoc.textContent,'有关 Antigravity 企业版用量计费选项，请参阅 文档.');
 assert.equal(permInherit.textContent,'同时应用 全局权限 （作用于 这些对话）.');
 assert.equal(d.querySelector('#proj-res').textContent,'Settings');
 assert.equal(d.querySelector('#run-dev').textContent,'运行中（仅限开发者）');
 assert.equal(d.querySelector('#sc-read').textContent,'将此对话标为已读');
 assert.equal(d.querySelector('#sc-cider').textContent,'在 Cider 中打开');
 assert.equal(d.querySelector('[data-testid="coordinator-icon-picker"]').getAttribute('aria-label'),'选择图标与颜色');
 assert.equal(d.querySelector('[data-testid="coordinator-icon-option-settings"]').getAttribute('aria-label'),'Settings');
 assert.equal(d.querySelector('[data-testid="coordinator-name-input"]').getAttribute('placeholder'),'例如：发布助手');
 assert.equal(d.querySelector('[data-testid="create-coordinator-submit"]').textContent,'创建协调器');
 assert.equal(d.querySelector('[data-testid="confirm-delete-side-question"]').textContent,'删除');
 assert.equal(d.querySelector('#agent-bubble').textContent,'SettingsAlways Allow');
 assert.equal(d.querySelector('#prog-resp').textContent,'General');
 assert.equal(d.querySelector('[data-testid="permission-target-editor"]').getAttribute('aria-label'),'编辑授权目标');
 assert.equal(d.querySelector('#dt-file').textContent,'文件');
 assert.equal(d.querySelector('#dt-type').textContent,'类型');
 assert.equal(d.querySelector('#dt-save').textContent,'保存至');
 assert.equal(d.querySelector('#dd-file').textContent,'Settings');
 assert.equal(d.querySelector('#dd-type').textContent,'Default');
 assert.equal(d.querySelector('#dd-save').textContent,'General');
 assert.equal(d.querySelector('#unsandbox-warn').textContent,'请确认该命令可安全地在沙盒外运行（将拥有完整网络与磁盘访问权限）。');
 assert.equal(d.querySelector('#dl-once').textContent,'是，仅允许本次下载');
 assert.equal(d.querySelector('#dl-no').textContent,'否');
 assert.equal(d.querySelector('#spoof-opt').textContent,'Yes, allow this download');
 assert.equal(d.querySelector('#worker-card').textContent,'SettingsGeneral');
 assert.equal(d.querySelector('#stop-worker').getAttribute('title'),'停止子智能体');
 assert.equal(d.querySelector('[data-testid="selection-quote-button"]').textContent,'引用');
 assert.equal(d.querySelector('[data-testid="selection-btw-button"]').textContent,'顺便问 (/btw)');
 assert.equal(d.querySelector('#sq-user').textContent,'Settings');
 assert.equal(d.querySelector('#sq-think').textContent,'思考中...');
 assert.equal(d.querySelector('[data-testid="side-question-reply-input"]').getAttribute('placeholder'),'回复 /help...（按 Esc 最小化）');
 assert.equal(d.querySelector('[data-testid="side-question-popout"]').getAttribute('aria-label'),'在完整对话中打开');
 assert.equal(d.querySelector('[data-testid="file-tree-filter-input"]').getAttribute('placeholder'),'筛选文件...');
 assert.equal(d.querySelector('[data-testid="file-tree-vcs-dot"]').getAttribute('title'),'未跟踪');
 assert.equal(d.querySelector('[data-testid="file-tree-filter-empty"]').textContent,'无匹配文件');
 assert.equal(d.querySelector('[data-testid="csv-filter-input"]').getAttribute('placeholder'),'筛选行...');
 assert.equal(d.querySelector('[data-testid="csv-filter-clear"]').textContent,'清除');
 assert.equal(d.querySelector('[data-testid="csv-row-count"]').textContent,'12 / 48 行');
 assert.equal(d.querySelector('#csv-cell').textContent,'Settings');
 assert.equal(d.querySelector('[data-testid="browser-cert-interstitial"] h1').textContent,'你的连接不是私密连接');
 assert.equal(d.querySelector('[data-testid="browser-cert-back-button"]').textContent,'返回安全页面');
 assert.equal(d.querySelector('#gcp-proj').textContent,'General');
 assert.equal(d.querySelector('#usb-dev').textContent,'Settings');
 assert.equal(d.querySelector('#wv-prompt').textContent,'Default');
 assert.equal(d.querySelector('#wv-dl').textContent,'Review');
 assert.equal(d.querySelector('#sec-title').textContent,'连接安全');
 assert.equal(d.querySelector('#sec-host').textContent,'Settings');
 assert.equal(d.querySelector('#dr-title').textContent,'下载');
 assert.equal(d.querySelector('[data-testid="webview-downloads-close"]').getAttribute('aria-label'),'关闭下载列表');
 assert.equal(d.querySelector('#dr-file').textContent,'Settings');
 assert.equal(d.querySelector('[data-testid="webview-download-open"]').getAttribute('title'),'Settings');
 assert.equal(d.querySelector('#dr-agent').textContent,'智能体');
 assert.equal(d.querySelector('#dr-status').textContent,'已完成');
 assert.equal(d.querySelector('[data-testid="conversation-telemetry-icon-button"]').getAttribute('aria-label'),'当前对话已启用遥测，点击可关闭。');
 assert.equal(d.querySelector('[data-testid="conversation-telemetry-indicator"]').getAttribute('title'),'已关闭所有对话的遥测。');
 assert.equal(d.querySelector('#lsp-hover').textContent,'General');
 assert.equal(d.querySelector('#vt-lead').textContent,'Settings');
 const linkMenu=[{id:'open-side',label:'Side Panel (Default)'},{id:'open-ext',label:'External Browser'}];
 assert.deepEqual(w.__antigravity_chinese_patch__.translateMenu(linkMenu).map(i=>i.label),['侧边面板（默认）','外部浏览器']);
 await wait();
 const dynInput=d.createElement('input');
 dynInput.setAttribute('data-testid','file-tree-filter-input');
 dynInput.setAttribute('placeholder','Filter files...');
 dynInput.setAttribute('aria-label','Filter files');
 d.querySelector('#dyn-slot').appendChild(dynInput);
 await wait();
 assert.equal(dynInput.getAttribute('placeholder'),'筛选文件...');
 assert.equal(dynInput.getAttribute('aria-label'),'筛选文件');
 let frames=0;const rf=w.requestAnimationFrame.bind(w);
 w.requestAnimationFrame=cb=>{frames++;return rf(cb);};
 d.querySelector('#agent-bubble p').firstChild.nodeValue='General';
 d.querySelector('#prog-resp').firstChild.nodeValue='Settings';
 await wait();assert.equal(frames,0);
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#dt-type').textContent,'Type');
 assert.equal(d.querySelector('[data-testid="csv-row-count"]').textContent,'12 / 48 rows');
 assert.equal(d.querySelector('[data-testid="conversation-telemetry-icon-button"]').getAttribute('aria-label'),'Telemetry will be enabled for this conversation; click to disable.');
 assert.equal(dynInput.getAttribute('placeholder'),'Filter files...');
 dom.window.close();
});

test('2.32.1 SSH remote, macOS permissions card, resource picker, setup script, multi-agent pane & draft capsule',async()=>{
 const dom=create(`
 <nav aria-label="Sidebar">
  <div data-testid="plugins-section">
   <div data-testid="plugins-section-header"><h2>Extensions</h2><button data-testid="plugins-visibility-trigger" aria-label="Show or Hide Extensions"></button></div>
   <div data-testid="plugin-sidebar-item" id="ext-item">Settings</div>
   <div data-testid="plugin-sidebar-mcp-app-item" id="mcp-item">General</div>
  </div>
 </nav>
 <div role="dialog">
  <div data-testid="ssh-connect-dialog">
   <h2 id="ssh-dlg-title">Connect to SSH Host</h2>
   <p id="ssh-dlg-desc"></p>
   <input data-testid="ssh-connect-host-input" placeholder="user@host:port" aria-label="SSH host">
   <button data-testid="ssh-connect-button">Connecting…</button>
   <p data-testid="ssh-connect-validation">A host can't contain spaces.</p>
   <div data-testid="ssh-config-file">
    <span id="ssh-cfg-lbl">SSH config:</span>
    <span data-testid="ssh-config-file-name" id="ssh-cfg-def" title="Default">~/.ssh/config (default)</span>
    <span data-testid="ssh-config-file-name" id="ssh-cfg-custom" title="Settings">Settings</span>
    <button data-testid="ssh-config-file-choose">Choose File…</button>
    <button data-testid="ssh-config-file-use-default">Use Default</button>
   </div>
   <div data-testid="ssh-connect-progress">Connecting to prod-host…</div>
   <div data-testid="ssh-connect-error"><p id="ssh-err-host"></p><p id="ssh-err-msg">Couldn't connect to the SSH host. See the app log.</p></div>
   <div data-testid="ssh-connect-host-group-label" id="ssh-grp-cfg">SSH Config (custom_config)</div>
   <button data-testid="ssh-connect-host-option" title="Default"><span><span id="ssh-opt-name">Settings</span><span id="ssh-opt-src">General</span></span><span id="ssh-opt-conn">Connected</span></button>
   <button data-testid="ssh-connect-host-action" title="Remove from Recent" aria-label="Remove devbox from Recent"></button>
   <button data-testid="ssh-connect-hidden-hosts-toggle" aria-label="Hidden hosts">2 hidden hosts</button>
   <p id="ssh-empty-split"></p>
  </div>
 </div>
 <button data-testid="ssh-machine-switcher" title="This Computer"><span>This Computer</span></button>
 <span data-testid="ssh-host-label" title="Default">On prod-host</span>
 <div data-select-popup="">
  <div data-testid="ssh-machine-switcher-status"><span>Connected to prod-host</span></div>
  <div role="presentation" id="sw-to">Switch To</div>
  <div data-testid="ssh-machine-switcher-this-computer">This Computer</div>
  <div data-testid="ssh-machine-switcher-local-windows">Local Windows environment</div>
  <div data-testid="ssh-machine-switcher-wsl-distro"><span class="truncate" id="wsl-name">Settings</span><span id="wsl-detail">Default · Connected</span></div>
  <div data-testid="ssh-host-project-item" id="proj-ssh-item">Settings</div>
  <div data-testid="project-selector-github-repo-item" id="proj-gh-item">General</div>
  <div data-testid="github-repo-option-1" id="gh-opt-item">Default</div>
  <span id="proj-ssh-btn">SSH Host…</span>
  <span id="proj-gh-btn">Connect GitHub</span>
  <span id="proj-gh-empty">No matching repositories</span>
  <span data-testid="plugins-visibility-option" id="vis-opt">Settings</span>
 </div>
 <button data-testid="permissions-selector-trigger" aria-label="Agent permissions preset selector, current: Auto"><span>Auto</span></button>
 <div data-popover-popup="" data-testid="permissions-menu">
  <span id="perm-scope">This Conversation</span>
  <span data-testid="permissions-override-info-icon" aria-label="Only this conversation uses this preset."></span>
  <div data-testid="permissions-use-global-settings">Use Global Settings</div>
  <div data-testid="permissions-sandbox-hint"><span>Default and Auto need the terminal sandbox, which isn't available on this host.</span></div>
 </div>
 <div role="dialog">
  <h2 id="res-dlg-title">Add Google Drive resources</h2>
  <input data-testid="provider-resource-filter" placeholder="Filter resources..." aria-label="Filter resources">
  <div data-testid="google-drive-connect-view"><p id="gd-conn-desc">Connect your account to browse Google Drive.</p></div>
  <p id="res-owner-warn">A project's private resources must all belong to one owner (alice@example.com).</p>
  <button id="res-add-btn">Add (3)</button>
 </div>
 <div data-testid="computer-permissions-card">
  <span id="cp-title">Enable macOS Permissions</span>
  <div data-testid="computer-permissions-row-accessibility"><span id="cp-acc">1. Accessibility</span><span data-testid="computer-permissions-badge-accessibility">Granted ✓</span><button data-testid="computer-permissions-open-accessibility" aria-label="Accessibility settings">Settings ↗</button></div>
  <div data-testid="computer-permissions-row-screenRecording"><span id="cp-scr">2. Screen Recording</span><span data-testid="computer-permissions-badge-screenRecording">Needs relaunch</span><button data-testid="computer-permissions-open-screenRecording" aria-label="Open Screen Recording settings">Open ↗</button></div>
  <p id="cp-hint"></p>
  <button data-testid="computer-permissions-relaunch">Relaunch ↻</button>
  <button data-testid="computer-permissions-continue">Continue Task →</button>
 </div>
 <button data-testid="setup-script-validate-button">Validate</button>
 <button data-testid="setup-script-save-button">Saving…</button>
 <span data-testid="setup-script-status">Validating setup script…</span>
 <button data-testid="setup-script-copy-button">Copy output</button>
 <pre data-testid="setup-script-output" id="setup-out">Settings</pre>
 <div data-agy-agents-pane="">
  <div data-agy-pane-bar="">
   <span data-agy-chip="c1" id="agy-chip">Settings · paused</span>
   <div data-agy-layout-bar=""><span>Layout</span><button data-agy-layout-option="stage">Stage</button><button data-agy-layout-option="desktop">Desktop</button><button data-agy-layout-option="grid">Grid</button></div>
   <button class="agy-pane-stop">Stop all agents</button>
  </div>
  <div data-agy-note=""><span>Note</span><button id="agy-dismiss">Dismiss</button></div>
  <div data-agy-agent-filter="" aria-label="Filter agents">
   <button data-agy-filter-item="" id="agy-f-all">All agents</button>
   <button data-agy-filter-item="" id="agy-f-win">Settings</button>
  </div>
  <div data-agy-tile="">
   <div data-agy-header="full">
    <button id="agy-tile-btn" title="Focus this tile">Settings</button>
    <span class="truncate" id="agy-agent-lbl">General</span>
    <span class="agy-tile-activity" id="agy-act-lbl">typing…</span>
    <button class="agy-tile-takeover" title="Pause this agent; it keeps its place and streams. Resume to continue." aria-label="Pause">Pause</button>
    <button class="agy-tile-handback" title="Resume this agent where it paused" aria-label="Resume">Resume</button>
    <button class="agy-tile-stop" title="Stop this agent" aria-label="Stop">Stop</button>
    <span id="agy-stopped">Stopped</span>
   </div>
   <div data-agy-badge="redacted" title="Hidden by policy (custom_rule)." id="agy-badge">Hidden by policy</div>
   <div data-agy-pill="right-down" id="agy-pill">Settings</div>
   <div data-agy-window-label="" id="agy-win-lbl">General</div>
  </div>
  <div data-agy-strip-row="k1"><span class="truncate" id="agy-strip-title">Settings</span><span class="truncate text-muted-foreground" id="agy-strip-agent">General</span></div>
  <div data-agy-empty="" id="agy-empty">No agent is working right now.</div>
 </div>
 <div data-testid="webview-url-bar-draft-capsule">
  <button data-testid="webview-url-bar-draft-reopen" aria-label="Resume 2 comment drafts" title="Resume comment draft"><span id="draft-cnt">2 Drafts</span></button>
  <button data-testid="webview-url-bar-draft-discard" aria-label="Discard comment draft" title="Discard comment draft"></button>
 </div>
 <div data-testid="file-tree-filter-error" id="ft-err">Couldn't search files</div>
 <div data-testid="model-selector-refresh"><span id="mdl-load">Loading models...</span><button id="mdl-ref">Refresh</button></div>
 <button data-testid="onboarding-switch-to-auth-code" id="onb-auth">Trouble signing in? Enter authorization code</button>`);
 const w=dom.window,d=w.document;
 const sshDesc=d.querySelector('#ssh-dlg-desc');
 sshDesc.append(d.createTextNode('Enter [user@]host[:port], or pick a host from your SSH config.'),d.createTextNode(' Then create the project in its window.'));
 const sshErrHost=d.querySelector('#ssh-err-host'),hostSpan=d.createElement('span');
 hostSpan.className='font-mono';hostSpan.textContent='Settings';
 sshErrHost.append(d.createTextNode("Couldn't connect to "),hostSpan);
 const sshEmpty=d.querySelector('#ssh-empty-split'),cfgSpan=d.createElement('span');
 cfgSpan.textContent='~/.ssh/custom';
 sshEmpty.append(d.createTextNode('No hosts in '),cfgSpan,d.createTextNode(' yet. Type one above.'));
 const cpHint=d.querySelector('#cp-hint'),openStrong=d.createElement('strong');
 openStrong.textContent='Open ↗';
 cpHint.append(d.createTextNode('Click '),openStrong,d.createTextNode(' to open macOS Privacy & Security.'));
 w.__antigravity_chinese_patch__.refresh();
 assert.equal(w.__antigravity_chinese_patch__.version, JSON.parse(fs.readFileSync('package.json', 'utf8')).version);
 assert.equal(d.querySelector('[data-testid="plugins-section-header"] h2').textContent,'扩展');
 assert.equal(d.querySelector('[data-testid="plugins-visibility-trigger"]').getAttribute('aria-label'),'显示或隐藏扩展');
 assert.equal(d.querySelector('#ext-item').textContent,'Settings');
 assert.equal(d.querySelector('#mcp-item').textContent,'General');
 assert.equal(d.querySelector('#vis-opt').textContent,'Settings');
 assert.equal(d.querySelector('#ssh-dlg-title').textContent,'连接 SSH 主机');
 assert.equal(sshDesc.textContent,'输入 [user@]host[:port]，或从 SSH 配置文件中选择主机，随后可在其窗口中创建项目。');
 assert.equal(d.querySelector('[data-testid="ssh-connect-host-input"]').getAttribute('aria-label'),'SSH 主机');
 assert.equal(d.querySelector('[data-testid="ssh-connect-button"]').textContent,'正在连接…');
 assert.equal(d.querySelector('[data-testid="ssh-connect-validation"]').textContent,'主机名不能包含空格。');
 assert.equal(d.querySelector('#ssh-cfg-lbl').textContent,'SSH 配置文件：');
 assert.equal(d.querySelector('#ssh-cfg-def').textContent,'~/.ssh/config（默认）');
 assert.equal(d.querySelector('#ssh-cfg-def').getAttribute('title'),'Default');
 assert.equal(d.querySelector('#ssh-cfg-custom').textContent,'Settings');
 assert.equal(d.querySelector('#ssh-cfg-custom').getAttribute('title'),'Settings');
 assert.equal(d.querySelector('[data-testid="ssh-config-file-choose"]').textContent,'选择文件…');
 assert.equal(d.querySelector('[data-testid="ssh-config-file-use-default"]').textContent,'使用默认配置');
 assert.equal(d.querySelector('[data-testid="ssh-connect-progress"]').textContent,'正在连接到 prod-host…');
 assert.equal(sshErrHost.textContent,'无法连接到 Settings');
 assert.equal(d.querySelector('#ssh-err-msg').textContent,'无法连接到 SSH 主机，请查看应用日志。');
 assert.equal(d.querySelector('#ssh-grp-cfg').textContent,'SSH 配置（custom_config）');
 assert.equal(d.querySelector('#ssh-opt-name').textContent,'Settings');
 assert.equal(d.querySelector('#ssh-opt-src').textContent,'General');
 assert.equal(d.querySelector('[data-testid="ssh-connect-host-option"]').getAttribute('title'),'Default');
 assert.equal(d.querySelector('#ssh-opt-conn').textContent,'已连接');
 assert.equal(d.querySelector('[data-testid="ssh-connect-host-action"]').getAttribute('title'),'从最近使用中移除');
 assert.equal(d.querySelector('[data-testid="ssh-connect-host-action"]').getAttribute('aria-label'),'从最近使用中移除 devbox');
 assert.equal(d.querySelector('[data-testid="ssh-connect-hidden-hosts-toggle"]').textContent,'2 台已隐藏主机');
 assert.equal(d.querySelector('[data-testid="ssh-connect-hidden-hosts-toggle"]').getAttribute('aria-label'),'已隐藏的主机');
 assert.equal(sshEmpty.textContent,'此文件中尚无主机： ~/.ssh/custom ，请在上方直接输入。');
 assert.equal(d.querySelector('[data-testid="ssh-machine-switcher"]').textContent,'此电脑');
 assert.equal(d.querySelector('[data-testid="ssh-machine-switcher"]').getAttribute('title'),'此电脑');
 assert.equal(d.querySelector('[data-testid="ssh-host-label"]').textContent,'位于 prod-host');
 assert.equal(d.querySelector('[data-testid="ssh-host-label"]').getAttribute('title'),'Default');
 assert.equal(d.querySelector('[data-testid="ssh-machine-switcher-status"]').textContent,'已连接到 prod-host');
 assert.equal(d.querySelector('#sw-to').textContent,'切换到');
 assert.equal(d.querySelector('[data-testid="ssh-machine-switcher-this-computer"]').textContent,'此电脑');
 assert.equal(d.querySelector('[data-testid="ssh-machine-switcher-local-windows"]').textContent,'本地 Windows 环境');
 assert.equal(d.querySelector('#wsl-name').textContent,'Settings');
 assert.equal(d.querySelector('#wsl-detail').textContent,'默认 · 已连接');
 assert.equal(d.querySelector('#proj-ssh-item').textContent,'Settings');
 assert.equal(d.querySelector('#proj-gh-item').textContent,'General');
 assert.equal(d.querySelector('#gh-opt-item').textContent,'Default');
 assert.equal(d.querySelector('#proj-ssh-btn').textContent,'SSH 主机…');
 assert.equal(d.querySelector('#proj-gh-btn').textContent,'连接 GitHub');
 assert.equal(d.querySelector('#proj-gh-empty').textContent,'无匹配的代码仓库');
 assert.equal(d.querySelector('[data-testid="permissions-selector-trigger"]').getAttribute('aria-label'),'智能体权限预设选择器，当前：自动');
 assert.equal(d.querySelector('#perm-scope').textContent,'当前对话');
 assert.equal(d.querySelector('[data-testid="permissions-override-info-icon"]').getAttribute('aria-label'),'仅当前对话使用此预设。');
 assert.equal(d.querySelector('[data-testid="permissions-use-global-settings"]').textContent,'使用全局设置');
 assert.equal(d.querySelector('[data-testid="permissions-sandbox-hint"]').textContent,'默认 和 自动 需要终端沙盒，但当前主机不支持该功能。');
 assert.equal(d.querySelector('#res-dlg-title').textContent,'添加 Google Drive 资源');
 assert.equal(d.querySelector('[data-testid="provider-resource-filter"]').getAttribute('placeholder'),'筛选资源...');
 assert.equal(d.querySelector('#gd-conn-desc').textContent,'关联账号以浏览 Google Drive。');
 assert.equal(d.querySelector('#res-owner-warn').textContent,'项目的私有资源必须全部归属于同一所有者（alice@example.com）。');
 assert.equal(d.querySelector('#res-add-btn').textContent,'添加 (3)');
 assert.equal(d.querySelector('#cp-title').textContent,'启用 macOS 权限');
 assert.equal(d.querySelector('#cp-acc').textContent,'1. 辅助功能');
 assert.equal(d.querySelector('[data-testid="computer-permissions-badge-accessibility"]').textContent,'已授权 ✓');
 assert.equal(d.querySelector('[data-testid="computer-permissions-open-accessibility"]').textContent,'设置 ↗');
 assert.equal(d.querySelector('[data-testid="computer-permissions-open-accessibility"]').getAttribute('aria-label'),'辅助功能设置');
 assert.equal(d.querySelector('#cp-scr').textContent,'2. 屏幕录制');
 assert.equal(d.querySelector('[data-testid="computer-permissions-badge-screenRecording"]').textContent,'需重启应用');
 assert.equal(d.querySelector('[data-testid="computer-permissions-open-screenRecording"]').textContent,'打开 ↗');
 assert.equal(d.querySelector('[data-testid="computer-permissions-open-screenRecording"]').getAttribute('aria-label'),'打开屏幕录制设置');
 assert.equal(cpHint.textContent,'点击 打开 ↗ 打开 macOS「隐私与安全性」设置。');
 assert.equal(openStrong.textContent,'打开 ↗');
 assert.equal(d.querySelector('[data-testid="computer-permissions-relaunch"]').textContent,'重启应用 ↻');
 assert.equal(d.querySelector('[data-testid="computer-permissions-continue"]').textContent,'继续执行任务 →');
 assert.equal(d.querySelector('[data-testid="setup-script-validate-button"]').textContent,'验证');
 assert.equal(d.querySelector('[data-testid="setup-script-save-button"]').textContent,'正在保存…');
 assert.equal(d.querySelector('[data-testid="setup-script-status"]').textContent,'正在验证初始化脚本…');
 assert.equal(d.querySelector('[data-testid="setup-script-copy-button"]').textContent,'复制输出');
 assert.equal(d.querySelector('#setup-out').textContent,'Settings');
 assert.equal(d.querySelector('#agy-chip').textContent,'Settings · paused');
 assert.equal(d.querySelector('[data-agy-layout-option="stage"]').textContent,'舞台');
 assert.equal(d.querySelector('[data-agy-layout-option="desktop"]').textContent,'桌面');
 assert.equal(d.querySelector('[data-agy-layout-option="grid"]').textContent,'网格');
 assert.equal(d.querySelector('.agy-pane-stop').textContent,'停止所有智能体');
 assert.equal(d.querySelector('#agy-dismiss').textContent,'关闭');
 assert.equal(d.querySelector('[data-agy-agent-filter]').getAttribute('aria-label'),'筛选智能体');
 assert.equal(d.querySelector('#agy-f-all').textContent,'全部智能体');
 assert.equal(d.querySelector('#agy-f-win').textContent,'Settings');
 assert.equal(d.querySelector('#agy-tile-btn').textContent,'Settings');
 assert.equal(d.querySelector('#agy-tile-btn').getAttribute('title'),'放大此视图');
 assert.equal(d.querySelector('#agy-agent-lbl').textContent,'General');
 assert.equal(d.querySelector('#agy-act-lbl').textContent,'正在输入…');
 assert.equal(d.querySelector('.agy-tile-takeover').textContent,'暂停');
 assert.equal(d.querySelector('.agy-tile-takeover').getAttribute('title'),'暂停此智能体；它将保留当前位置与画面流，点击“恢复”可继续运行。');
 assert.equal(d.querySelector('.agy-tile-handback').textContent,'恢复');
 assert.equal(d.querySelector('.agy-tile-stop').textContent,'停止');
 assert.equal(d.querySelector('#agy-stopped').textContent,'已停止');
 assert.equal(d.querySelector('#agy-badge').textContent,'已按策略隐藏');
 assert.equal(d.querySelector('#agy-badge').getAttribute('title'),'已按策略隐藏（custom_rule）。');
 assert.equal(d.querySelector('#agy-pill').textContent,'Settings');
 assert.equal(d.querySelector('#agy-win-lbl').textContent,'General');
 assert.equal(d.querySelector('#agy-strip-title').textContent,'Settings');
 assert.equal(d.querySelector('#agy-strip-agent').textContent,'General');
 assert.equal(d.querySelector('#agy-empty').textContent,'当前没有正在工作的智能体。');
 assert.equal(d.querySelector('#draft-cnt').textContent,'2 条草稿');
 assert.equal(d.querySelector('[data-testid="webview-url-bar-draft-reopen"]').getAttribute('aria-label'),'继续编辑 2 条评论草稿');
 assert.equal(d.querySelector('[data-testid="webview-url-bar-draft-reopen"]').getAttribute('title'),'继续编辑评论草稿');
 assert.equal(d.querySelector('[data-testid="webview-url-bar-draft-discard"]').getAttribute('aria-label'),'丢弃评论草稿');
 assert.equal(d.querySelector('#ft-err').textContent,"无法搜索文件");
 assert.equal(d.querySelector('#mdl-load').textContent,'正在加载模型...');
 assert.equal(d.querySelector('#mdl-ref').textContent,'刷新');
 assert.equal(d.querySelector('#onb-auth').textContent,'登录遇到问题？输入授权码');
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('[data-testid="ssh-host-label"]').textContent,'On prod-host');
 assert.equal(d.querySelector('#agy-tile-btn').getAttribute('title'),'Focus this tile');
 assert.equal(d.querySelector('#draft-cnt').textContent,'2 Drafts');
 dom.window.close();
});

test('2.32.1 Create Project wizard (folder/resource selection, Set Project Name, Project already exists) protects folder and project names',async()=>{
 const dom=create(`
 <aside aria-label="Sidebar">
  <button data-testid="sidebar-add-project-button" aria-label="Create New Project"></button>
 </aside>
 <div role="dialog" id="wizard-dlg" class="agy-dialog">
  <div><h2 id="wiz-title">Create Project</h2><button id="wiz-close" aria-label="Close"></button></div>
  <div id="wiz-body">
   <div data-testid="project-folder-selection-step">
    <div data-slot="toggle-group" aria-label="Project location" data-testid="project-location-toggle">
     <button id="loc-local"><span>This Computer</span></button>
     <button id="loc-remote"><span>Remote</span></button>
    </div>
    <div id="wiz-sub">Select Folder(s)</div>
    <div>
     <div class="flex items-center justify-between">
      <div class="flex items-center gap-1.5 min-w-0">
       <div class="flex items-center gap-1.5 bg-transparent min-w-0">
        <span data-tooltip-id=":r1:" class="truncate" id="picked-folder">Settings</span>
       </div>
      </div>
      <button id="rm-res" aria-label="Remove resource"></button>
     </div>
     <div>
      <button data-testid="project-add-folder-button"><span id="add-lbl">Add Folder</span></button>
      <div data-testid="cloud-resource-disclosure-notice">
       <span id="cloud-notice">Uploaded files and connected resources are mounted in your cloud environment.</span>
       <button data-testid="cloud-resource-disclosure-learn-more" id="cloud-more">Learn more</button>
      </div>
     </div>
    </div>
    <div>
     <div id="dup-inline"><span>A</span><button type="button" id="dup-btn">project</button><span id="dup-suf">with the same folder exists</span></div>
     <button id="wiz-skip">Skip</button>
    </div>
   </div>
  </div>
 </div>
 <div class="z-[6000]">
  <div data-testid="add-resource-menu">
   <button id="up-files">Upload Files</button>
   <div data-testid="upload-project-files-error" id="up-err">ZIP file uploads are not currently supported in remote mode</div>
  </div>
 </div>
 <div role="dialog" class="agy-dialog">
  <h2 id="disc-title">Files and resources in cloud workspaces</h2>
  <div data-testid="cloud-resource-disclosure-modal">
   <p id="disc-sub">Here's how uploaded files, attachments, and connected resources work in your cloud environment</p>
   <button data-testid="cloud-resource-disclosure-acknowledge" id="disc-ok">Got it</button>
  </div>
 </div>
 <div role="dialog" id="dup-dlg" class="agy-dialog">
  <h2 id="dup-dlg-title">Project already exists</h2>
  <div id="dup-dlg-msg"></div>
  <div>
   <button id="dup-back">Back</button>
   <button id="dup-new">Create New</button>
   <button id="dup-use">Use Existing</button>
  </div>
 </div>
 <div role="dialog" id="spoof-name-dlg"><h2>Set Project Name</h2><p id="spoof-name-p">Settings</p></div>
 <div role="dialog" id="spoof-dup-dlg"><h2>Project already exists</h2><p id="spoof-dup-p">General</p></div>`);
 const w=dom.window,d=w.document;
 const dupMsg=d.querySelector('#dup-dlg-msg'),projNameSpan=d.createElement('span');
 projNameSpan.className='font-semibold';projNameSpan.textContent='Settings';
 dupMsg.append(
  d.createTextNode('Project '),
  projNameSpan,
  d.createTextNode(' already exists for this '),
  d.createTextNode('folder'),
  d.createTextNode('. Would you like to continue using it or make a new one?')
 );
 w.__antigravity_chinese_patch__.refresh();

 assert.equal(d.querySelector('[data-testid="sidebar-add-project-button"]').getAttribute('aria-label'),'新建项目');
 assert.equal(d.querySelector('#wiz-title').textContent,'创建项目');
 assert.equal(d.querySelector('#wiz-close').getAttribute('aria-label'),'关闭');
 assert.equal(d.querySelector('[data-testid="project-location-toggle"]').getAttribute('aria-label'),'项目位置');
 assert.equal(d.querySelector('#loc-local').textContent,'此电脑');
 assert.equal(d.querySelector('#loc-remote').textContent,'云端远程');
 assert.equal(d.querySelector('#wiz-sub').textContent,'选择文件夹');
 assert.equal(d.querySelector('#picked-folder').textContent,'Settings');
 assert.equal(d.querySelector('#rm-res').getAttribute('aria-label'),'移除资源');
 assert.equal(d.querySelector('#add-lbl').textContent,'添加文件夹');
 assert.equal(d.querySelector('#cloud-notice').textContent,'上传的文件与已关联资源已挂载至你的云端环境。');
 assert.equal(d.querySelector('#cloud-more').textContent,'了解更多');
 assert.equal(d.querySelector('#dup-inline').textContent,'已存在使用相同文件夹的项目');
 assert.equal(d.querySelector('#dup-btn').textContent,'项目');
 assert.equal(d.querySelector('#wiz-skip').textContent,'跳过');
 assert.equal(d.querySelector('#up-files').textContent,'上传文件');
 assert.equal(d.querySelector('#up-err').textContent,'云端远程模式暂不支持上传 ZIP 文件');
 assert.equal(d.querySelector('#disc-title').textContent,'云端工作区中的文件与资源');
 assert.equal(d.querySelector('#disc-ok').textContent,'知道了');
 assert.equal(d.querySelector('#dup-dlg-title').textContent,'项目已存在');
 assert.equal(projNameSpan.textContent,'Settings');
 assert.equal(dupMsg.textContent,'项目 Settings 已关联此文件夹。要继续使用该项目，还是创建一个新项目？');
 assert.equal(d.querySelector('#dup-back').textContent,'返回');
 assert.equal(d.querySelector('#dup-new').textContent,'创建新项目');
 assert.equal(d.querySelector('#dup-use').textContent,'使用现有项目');
 assert.equal(d.querySelector('#spoof-name-p').textContent,'Settings');
 assert.equal(d.querySelector('#spoof-dup-p').textContent,'General');

 // Toggle Remote label updates + setEnabled(false) restores exact original text
 d.querySelector('#wiz-sub').firstChild.nodeValue='Select Resource(s)';
 d.querySelector('#add-lbl').firstChild.nodeValue='Add Resource';
 d.querySelector('#dup-suf').firstChild.nodeValue='with the same folders exists';
 await wait();
 assert.equal(d.querySelector('#wiz-sub').textContent,'选择资源');
 assert.equal(d.querySelector('#add-lbl').textContent,'添加资源');
 assert.equal(d.querySelector('#dup-inline').textContent,'已存在使用相同文件夹组合的项目');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#wiz-title').textContent,'Create Project');
 assert.equal(d.querySelector('#dup-inline').textContent,'Aprojectwith the same folders exists');
 assert.equal(dupMsg.textContent,'Project Settings already exists for this folder. Would you like to continue using it or make a new one?');
 w.__antigravity_chinese_patch__.setEnabled(true);

 // Transition wizard dialog to Step 2: Set Project Name (G2c)
 d.querySelector('#wiz-title').firstChild.nodeValue='Set Project Name';
 d.querySelector('#wiz-body').innerHTML=`<form>
  <div><div id="pname-lbl">Project Name</div><input id="pname-inp" type="text" value="Settings" placeholder="Enter project name..."><span id="pname-err">A project with this name already exists.</span></div>
  <div><button type="button" id="pname-back">Back</button><button type="submit" id="pname-create">Create</button></div>
 </form>`;
 await wait();
 assert.equal(d.querySelector('#wiz-title').textContent,'设置项目名称');
 assert.equal(d.querySelector('#pname-lbl').textContent,'项目名称');
 assert.equal(d.querySelector('#pname-inp').value,'Settings');
 assert.equal(d.querySelector('#pname-inp').getAttribute('placeholder'),'输入项目名称...');
 assert.equal(d.querySelector('#pname-err').textContent,'已存在同名的项目。');
 assert.equal(d.querySelector('#pname-back').textContent,'返回');
 assert.equal(d.querySelector('#pname-create').textContent,'创建');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#wiz-title').textContent,'Set Project Name');
 assert.equal(d.querySelector('#pname-inp').getAttribute('placeholder'),'Enter project name...');
 dom.window.close();
});

test('2.32.1 branch/worktree selector, model usage limits & pills, browser comment draft box, and side panel tab controls',async()=>{
 const dom=create(`
 <div data-testid="agent-input-box">
  <button data-testid="branch-pill-trigger" title="Default"><span data-testid="branch-pill-label" id="bp-main">Default</span></button>
  <span data-testid="branch-pill-label" id="bp-sel">Select branch</span>
  <span data-testid="branch-pill-label" id="bp-def">Repo default</span>
  <span id="wt-suf"></span>
  <span id="env-suf"></span>
 </div>
 <div data-popover-popup="">
  <span data-testid="branch-repo-label" id="br-repo">Settings</span>
  <input data-testid="branch-search" placeholder="Search branches">
  <div data-testid="branch-option" id="br-opt">General</div>
  <div id="wt-title">Work in a New Worktree</div>
  <div id="wt-desc">Keeps your checkout untouched</div>
  <div id="wt-prev">Previous Worktrees</div>
  <div id="wt-empty">No previous worktrees</div>
 </div>
 <div data-select-popup="">
  <span class="bg-secondary rounded-full" id="mdl-new"><span id="mdl-new-txt">New</span><svg></svg></span>
  <span class="bg-secondary rounded-full" id="mdl-fast"><span>Fast</span></span>
  <span class="bg-secondary rounded-full" id="mdl-notice"><span>Notice</span></span>
 </div>
 <div data-testid="sidecars-view"><button data-testid="sidecar-new-button" id="sc-new">New</button></div>
 <div data-popover-popup="">
  <div id="q-weekly">Weekly limit</div>
  <div id="q-daily">Daily limit</div>
  <div id="q-5h">5h limit</div>
  <span id="q-left"></span>
  <div id="q-combo">5h limit, resets in 1h 44m</div>
 </div>
 <div data-testid="webview-url-bar-draft-capsule"><span id="dc-1">1 Draft</span></div>
 <button data-testid="webview-url-bar-downloads" aria-label="Downloads, 65% complete"></button>
 <button data-testid="selection-comment-button" id="sel-cmt">Comment</button>
 <button data-testid="selection-popup-quote-button" id="sel-qt">Quote</button>
 <button data-testid="selection-code-search-button" aria-label="Open in Code Search"></button>
 <div data-testid="comment-box">
  <p class="pointer-events-none" id="cb-ph">Leave a comment</p>
  <div contenteditable="true" id="cb-ed">Settings</div>
  <button id="cb-sub">Add Comment</button>
 </div>
 <div data-testid="comment-card">
  <div data-testid="comment-card-text" id="cc-txt">Settings</div>
  <button data-testid="comment-card-edit" aria-label="Edit comment" id="cc-edit">Edit</button>
  <button data-testid="comment-card-delete" aria-label="Delete comment"></button>
 </div>
 <button data-testid="side-panel-new-tab-button" aria-label="New tab"></button>
 <div role="menu"><div id="sp-pin">Pin Tab</div><div id="sp-unpin">Unpin Tab</div></div>
 <div data-testid="agent-browser-cross-window-banner" id="ab-banner">Browser is currently being operated by this conversation in another Hub window</div>`);
 const w=dom.window,d=w.document;
 d.querySelector('#wt-suf').append(d.createTextNode('· '),d.createTextNode('new worktree'));
 d.querySelector('#env-suf').append(d.createTextNode('· '),d.createTextNode('Settings'));
 const qLeft=d.querySelector('#q-left');
 qLeft.append(d.createTextNode('99'),d.createTextNode('% left'));
 w.__antigravity_chinese_patch__.refresh();

 assert.equal(d.querySelector('#bp-main').textContent,'Default');
 assert.equal(d.querySelector('[data-testid="branch-pill-trigger"]').getAttribute('title'),'Default');
 assert.equal(d.querySelector('#bp-sel').textContent,'选择分支');
 assert.equal(d.querySelector('#bp-def').textContent,'仓库默认分支');
 assert.equal(d.querySelector('#wt-suf').textContent,'· 新工作树');
 assert.equal(d.querySelector('#env-suf').textContent,'· Settings');
 assert.equal(d.querySelector('#br-repo').textContent,'Settings');
 assert.equal(d.querySelector('[data-testid="branch-search"]').getAttribute('placeholder'),'搜索分支');
 assert.equal(d.querySelector('#br-opt').textContent,'General');
 assert.equal(d.querySelector('#wt-title').textContent,'在新工作树中工作');
 assert.equal(d.querySelector('#wt-desc').textContent,'保持当前检出目录不受影响');
 assert.equal(d.querySelector('#wt-prev').textContent,'历史工作树');
 assert.equal(d.querySelector('#wt-empty').textContent,'暂无历史工作树');

 assert.equal(d.querySelector('#mdl-new-txt').textContent,'新');
 assert.equal(d.querySelector('#mdl-fast').textContent,'快速');
 assert.equal(d.querySelector('#mdl-notice').textContent,'提示');
 assert.equal(d.querySelector('#sc-new').textContent,'新建');
 assert.equal(d.querySelector('#q-weekly').textContent,'本周额度');
 assert.equal(d.querySelector('#q-daily').textContent,'今日额度');
 assert.equal(d.querySelector('#q-5h').textContent,'5 小时额度');
 assert.equal(qLeft.textContent,'剩余 99%');
 assert.equal(d.querySelector('#q-combo').textContent,'5 小时额度，将于 1 小时 44 分钟后重置');

 qLeft.firstChild.nodeValue='80';
 await wait();
 assert.equal(qLeft.textContent,'剩余 80%');

 assert.equal(d.querySelector('#dc-1').textContent,'1 条草稿');
 assert.equal(d.querySelector('[data-testid="webview-url-bar-downloads"]').getAttribute('aria-label'),'下载（已完成 65%）');
 assert.equal(d.querySelector('#sel-cmt').textContent,'评论');
 assert.equal(d.querySelector('#sel-qt').textContent,'引用');
 assert.equal(d.querySelector('[data-testid="selection-code-search-button"]').getAttribute('aria-label'),'在代码搜索中打开');
 assert.equal(d.querySelector('#cb-ph').textContent,'添加评论');
 assert.equal(d.querySelector('#cb-ed').textContent,'Settings');
 assert.equal(d.querySelector('#cb-sub').textContent,'添加评论');
 assert.equal(d.querySelector('#cc-txt').textContent,'Settings');
 assert.equal(d.querySelector('#cc-edit').textContent,'编辑');
 assert.equal(d.querySelector('#cc-edit').getAttribute('aria-label'),'编辑评论');
 assert.equal(d.querySelector('[data-testid="comment-card-delete"]').getAttribute('aria-label'),'删除评论');
 assert.equal(d.querySelector('[data-testid="side-panel-new-tab-button"]').getAttribute('aria-label'),'新建标签页');
 assert.equal(d.querySelector('#sp-pin').textContent,'固定标签页');
 assert.equal(d.querySelector('#sp-unpin').textContent,'取消固定标签页');
 assert.equal(d.querySelector('#ab-banner').textContent,'当前对话正在另一个主窗口中操作内置浏览器');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#wt-title').textContent,'Work in a New Worktree');
 assert.equal(d.querySelector('#wt-suf').textContent,'· new worktree');
 assert.equal(d.querySelector('#mdl-new-txt').textContent,'New');
 assert.equal(d.querySelector('#q-5h').textContent,'5h limit');
 assert.equal(qLeft.textContent,'80% left');
 assert.equal(d.querySelector('[data-testid="webview-url-bar-downloads"]').getAttribute('aria-label'),'Downloads, 65% complete');
 assert.equal(d.querySelector('#cb-ph').textContent,'Leave a comment');
 assert.equal(d.querySelector('[data-testid="side-panel-new-tab-button"]').getAttribute('aria-label'),'New tab');
 dom.window.close();
});

test('2.32.1 Linux title menu bar and file manager reveal actions translate cleanly while protecting app/SSH titles',async()=>{
 const dom=create(`
 <div data-testid="title-menu-bar">
  <button data-testid="title-menu-bar-item" id="tm-app" aria-label="Settings">Settings</button>
  <button data-testid="title-menu-bar-item" id="tm-ws" aria-label="Workspace">Workspace</button>
  <button data-testid="title-menu-bar-item" id="tm-view" aria-label="View">View</button>
  <button data-testid="title-menu-bar-item" id="tm-win" aria-label="Window">Window</button>
  <div data-browser-occluder="true">
   <button data-testid="title-menu-bar-option"><span id="tmo-ver">Version 44.9.1</span></button>
   <button data-testid="title-menu-bar-option"><span id="tmo-upd">Check for Updates</span></button>
   <button data-testid="title-menu-bar-option"><span id="tmo-cmd">Command Palette</span><span id="tmo-sc">Ctrl+Shift+P</span></button>
   <button data-testid="title-menu-bar-option"><span id="tmo-min">Minimize</span></button>
   <button data-testid="title-menu-bar-option"><span id="tmo-max">Maximize</span></button>
   <button data-testid="title-menu-bar-option"><span id="tmo-close">Close</span></button>
  </div>
 </div>
 <div role="menu">
  <div role="menuitem" id="rev-linux">Show in File Manager</div>
  <div role="menuitem" id="rev-mac">Reveal in Finder</div>
  <div role="menuitem" id="rev-win">Show in File Explorer</div>
 </div>
 <div data-testid="onboarding-brand-shell">
  <div id="ob-welcome">Welcome to Antigravity!</div>
  <button id="ob-google" title="Continue with Google">Continue with Google</button>
  <button id="ob-biz">Use Business Account</button>
  <button id="ob-trouble">Having trouble signing in?</button>
 </div>`);
 const w=dom.window,d=w.document;
 w.__antigravity_chinese_patch__.refresh();

 assert.equal(d.querySelector('#tm-app').textContent,'Settings');
 assert.equal(d.querySelector('#tm-app').getAttribute('aria-label'),'Settings');
 assert.equal(d.querySelector('#tm-ws').textContent,'工作区');
 assert.equal(d.querySelector('#tm-ws').getAttribute('aria-label'),'工作区');
 assert.equal(d.querySelector('#tm-view').textContent,'视图');
 assert.equal(d.querySelector('#tm-view').getAttribute('aria-label'),'视图');
 assert.equal(d.querySelector('#tm-win').textContent,'窗口');
 assert.equal(d.querySelector('#tm-win').getAttribute('aria-label'),'窗口');
 assert.equal(d.querySelector('#tmo-ver').textContent,'版本 44.9.1');
 assert.equal(d.querySelector('#tmo-upd').textContent,'检查更新');
 assert.equal(d.querySelector('#tmo-cmd').textContent,'命令面板');
 assert.equal(d.querySelector('#tmo-sc').textContent,'Ctrl+Shift+P');
 assert.equal(d.querySelector('#tmo-min').textContent,'最小化');
 assert.equal(d.querySelector('#tmo-max').textContent,'最大化');
 assert.equal(d.querySelector('#tmo-close').textContent,'关闭');
 assert.equal(d.querySelector('#rev-linux').textContent,'在文件管理器中显示');
 assert.equal(d.querySelector('#rev-mac').textContent,'在访达中显示');
 assert.equal(d.querySelector('#rev-win').textContent,'在文件资源管理器中显示');
 assert.equal(d.querySelector('#ob-welcome').textContent,'欢迎使用 Antigravity！');
 assert.equal(d.querySelector('#ob-google').textContent,'通过 Google 继续');
 assert.equal(d.querySelector('#ob-google').getAttribute('title'),'通过 Google 继续');
 assert.equal(d.querySelector('#ob-biz').textContent,'使用企业账号');
 assert.equal(d.querySelector('#ob-trouble').textContent,'登录遇到问题？');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#tm-ws').textContent,'Workspace');
 assert.equal(d.querySelector('#tm-view').textContent,'View');
 assert.equal(d.querySelector('#tm-win').textContent,'Window');
 assert.equal(d.querySelector('#tmo-ver').textContent,'Version 44.9.1');
 assert.equal(d.querySelector('#tmo-upd').textContent,'Check for Updates');
 assert.equal(d.querySelector('#tmo-cmd').textContent,'Command Palette');
 assert.equal(d.querySelector('#rev-linux').textContent,'Show in File Manager');
 assert.equal(d.querySelector('#ob-welcome').textContent,'Welcome to Antigravity!');
 assert.equal(d.querySelector('#ob-google').textContent,'Continue with Google');
 dom.window.close();
});


test('2.32.2 onboarding survey preserves the display name and restores the original choices', () => {
 const dom=create(`<div data-testid="onboarding-brand-shell">
  <p class="entrance-step">Hey Design $&amp; Co!</p>
  <p>Let's tailor the experience for you. What best describes your work?</p>
  <button role="radio"><span>Design</span></button></div>
  <pre>Hey Design!</pre><main id="chat">Science</main>`);
 const d=dom.window.document, shell=d.querySelector('[data-testid="onboarding-brand-shell"]');
 assert.equal(shell.querySelector('p').textContent,'你好，Design $& Co！');
 assert.match(shell.textContent,/哪一项最符合你的工作/);
 assert.equal(shell.querySelector('button').textContent,'设计');
 assert.equal(d.querySelector('pre').textContent,'Hey Design!');
 assert.equal(d.querySelector('#chat').textContent,'Science');
 dom.window.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(shell.querySelector('p').textContent,'Hey Design $& Co!');
 assert.equal(shell.querySelector('button').textContent,'Design');
 dom.window.close();
});

test('v3.0 cleans up legacy runtime namespace and supports hot-reload fingerprint replacement', () => {
 const dom = new JSDOM(html, { url: 'http://127.0.0.1:12345/', runScripts: 'outside-only', pretendToBeVisual: true });
 const w = dom.window;
 const d = w.document;
 let legacyDisposed = 0;
 w.__teacherxu_antigravity_zh__ = { dispose() { legacyDisposed++; } };
 w.eval(source);
 assert.equal(legacyDisposed, 1);
 assert.equal(d.querySelector('h1').textContent, '设置');
 const firstApi = w.__antigravity_chinese_patch__;

 // Same fingerprint is idempotent
 w.eval(source);
 assert.equal(w.__antigravity_chinese_patch__, firstApi);
 assert.equal(d.querySelectorAll('[data-agy-zh-control]').length, 1);

 // Different requested fingerprint disposes previous instance cleanly and remounts
 w.__AGY_ZH_REQUESTED_FINGERPRINT__ = '3.0.0-hotreload';
 w.eval(source);
 assert.notEqual(w.__antigravity_chinese_patch__, firstApi);
 assert.equal(w.__antigravity_chinese_patch__.fingerprint, '3.0.0-hotreload');
 assert.equal(d.querySelectorAll('[data-agy-zh-control]').length, 1);
 assert.equal(d.querySelector('h1').textContent, '设置');

 w.__antigravity_chinese_patch__.dispose();
 dom.window.close();
});

test('v3.0 floating ball supports viewport-clamped drag persistence and cross-window storage sync', () => {
 const dom = create();
 const w = dom.window;
 const d = w.document;
 const ctrl = d.querySelector('[data-agy-zh-control]');
 assert.ok(ctrl);
 assert.equal(ctrl.textContent, '中文 · 开');

 // Drag out of bounds and verify clamping + localStorage persistence
 ctrl.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, button: 0, clientX: 500, clientY: 500 }));
 w.dispatchEvent(new w.MouseEvent('mousemove', { bubbles: true, clientX: -1000, clientY: 9999 }));
 w.dispatchEvent(new w.MouseEvent('mouseup', { bubbles: true, clientX: -1000, clientY: 9999 }));

 const savedPos = JSON.parse(w.localStorage.getItem('agyZhBallPos'));
 assert.equal(savedPos.left, 8);
 assert.ok(savedPos.top > 0 && savedPos.top <= w.innerHeight - 8);
 assert.equal(ctrl.style.left, `${savedPos.left}px`);
 assert.equal(ctrl.style.top, `${savedPos.top}px`);

 // Cross-window storage sync toggles language
 const ev = new w.StorageEvent('storage', {
  key: 'agyZhLang',
  newValue: 'en',
  storageArea: w.localStorage,
 });
 w.dispatchEvent(ev);
 assert.equal(w.__antigravity_chinese_patch__.isEnabled(), false);
 assert.equal(d.querySelector('h1').textContent, 'Settings');
 assert.equal(ctrl.textContent, '中文 · 关');

 const evZh = new w.StorageEvent('storage', {
  key: 'agyZhLang',
  newValue: 'zh',
  storageArea: w.localStorage,
 });
 w.dispatchEvent(evZh);
 assert.equal(w.__antigravity_chinese_patch__.isEnabled(), true);
 assert.equal(d.querySelector('h1').textContent, '设置');
 dom.window.close();
});

test('v3.0 floating ball context menu toggles Keep English Option Labels preset cleanly', () => {
 const body = `
  <div data-testid="agent-input-box">
   <button data-testid="model-selector-trigger"><span>Gemini 4 Carbon<span class="opacity-70"> Medium</span></span></button>
   <button><span id="lbl-turbo">Turbo</span></button>
  </div>
  <div role="menu" data-testid="permissions-menu">
   <span id="lbl-rr">Request Review</span>
   <span id="desc-rr">Every command requires approval.</span>
   <span id="lbl-auto">Auto</span>
   <span id="lbl-tc">This Conversation</span>
  </div>
 `;
 const dom = create(body);
 const w = dom.window;
 const d = w.document;
 const ctrl = d.querySelector('[data-agy-zh-control]');
 const menu = d.querySelector('[data-agy-zh-menu]');
 assert.ok(menu);
 assert.equal(menu.style.display, 'none');
 assert.equal(d.querySelector('#lbl-rr').textContent, '请求审核');
 assert.equal(d.querySelector('#lbl-turbo').textContent, '极速模式（Turbo）');
 assert.equal(d.querySelector('#desc-rr').textContent, '每条命令都需要你的批准。');

 // Open popup menu via right-click (contextmenu) and toggle checkbox
 ctrl.dispatchEvent(new w.MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
 assert.equal(menu.style.display, 'block');
 const checkbox = d.querySelector('[data-agy-zh-keep-en]');
 checkbox.checked = true;
 checkbox.dispatchEvent(new w.Event('change', { bubbles: true }));

 assert.equal(w.__antigravity_chinese_patch__.getKeepEnglishLabels(), true);
 assert.equal(w.localStorage.getItem('agyZhKeepEnglishLabels'), '1');
 assert.equal(d.querySelector('#lbl-rr').textContent, 'Request Review');
 assert.equal(d.querySelector('#lbl-turbo').textContent, 'Turbo');
 assert.equal(d.querySelector('#lbl-auto').textContent, 'Auto');
 assert.equal(d.querySelector('#lbl-tc').textContent, 'This Conversation');
 assert.equal(d.querySelector('[data-testid="model-selector-trigger"]').textContent, 'Gemini 4 Carbon Medium');
 // Descriptions must remain Chinese
 assert.equal(d.querySelector('#desc-rr').textContent, '每条命令都需要你的批准。');
 // Control menu itself is protected from translation
 assert.equal(d.querySelector('[data-agy-zh-menu]').textContent.includes('选项名保留英文'), true);

 // Disable Keep English Labels -> reverts back to Chinese
 w.__antigravity_chinese_patch__.setKeepEnglishLabels(false);
 assert.equal(d.querySelector('#lbl-rr').textContent, '请求审核');
 assert.equal(d.querySelector('#lbl-turbo').textContent, '极速模式（Turbo）');
 dom.window.close();
});

test('v3.0 supports custom user translation overrides and forced English retention', () => {
 const body = `
  <div role="menu">
   <span id="custom-turbo">Turbo</span>
   <span id="custom-rr">Request Review</span>
   <span id="custom-normal">General</span>
  </div>
 `;
 const dom = new JSDOM(body, { url: 'http://127.0.0.1:12345/', runScripts: 'outside-only', pretendToBeVisual: true });
 dom.window.__agyZhCustomTranslations = [
  ['turbo', '闪电档'],
  ['Request Review', ''],
 ];
 dom.window.eval(source);
 dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
 const d = dom.window.document;
 assert.equal(d.querySelector('#custom-turbo').textContent, '闪电档');
 assert.equal(d.querySelector('#custom-rr').textContent, 'Request Review');
 assert.equal(d.querySelector('#custom-normal').textContent, '通用');

 dom.window.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#custom-turbo').textContent, 'Turbo');
 dom.window.__antigravity_chinese_patch__.dispose();
 dom.window.close();
});

test('v3.0.2 translates 2.33.0 browsing data, site cookies, external link modal, worktree selector, bundles, shortcuts, and side-question insert while protecting user data', () => {
 const body = `
  <section aria-label="Settings">
   <h1>Settings</h1>
   <nav><button>General</button><button>Application</button><button>Appearance</button></nav>
   <article>
    <h2>Browser</h2>
    <div data-testid="browsing-data-row">
     <span id="bd-title">Browsing Data</span>
     <button data-testid="browser-site-data-manage-button">Manage</button>
     <button data-testid="browser-clear-data-button">Clear</button>
    </div>
    <h2>Shortcuts</h2>
    <div id="kb-scheme">
     <span>Keybinding Scheme</span>
     <span>VS Code Default</span>
     <span id="kb-desc">Manage your keybinding scheme and customize shortcuts in VS Code.</span>
    </div>
    <div id="kb-filter">
     <span>Inspect live bindings or record custom key chords filtered to</span>
     <code>antigravity.</code>
     <span>commands.</span>
    </div>
   </article>
  </section>
  <div role="dialog">
   <h2>Cookies by Site</h2>
   <div data-testid="browser-site-data-dialog">
    <input placeholder="Search sites..." aria-label="Search sites">
    <ul data-testid="browser-site-data-list" aria-label="Sites with cookies">
     <li data-testid="browser-site-data-site" data-site="example.com">
      <div><span id="site-host">example.com</span><span id="site-cookies">2 cookies</span></div>
      <button data-testid="browser-site-data-delete" aria-label="Delete cookies for example.com"></button>
     </li>
    </ul>
   </div>
  </div>
  <div role="dialog">
   <h2>Clear Browsing Data?</h2>
   <p id="cbd-desc">Choose what to clear from the built-in browser. It can't be undone.</p>
   <button data-testid="browser-clear-data-cancel">Cancel</button>
   <button data-testid="browser-clear-data-confirm">Clear</button>
  </div>
  <div role="dialog">
   <h2>Open vscode link?</h2>
   <div data-testid="external-link-confirm-modal">
    <p id="ext-desc">This link wants to open an app on your device.</p>
    <div data-testid="external-link-confirm-uri" aria-label="vscode://Settings" title="vscode://Settings">
     <span data-testid="external-link-confirm-uri-head">vscode://</span>
     <span data-testid="external-link-confirm-uri-tail">Settings</span>
    </div>
    <div data-testid="external-link-confirm-always">
     <span>Always open</span>
     <code>vscode:</code>
     <span>links without asking</span>
    </div>
    <button data-testid="external-link-confirm-copy">Copy link</button>
    <button data-testid="external-link-confirm-cancel">Cancel</button>
    <button data-testid="external-link-confirm-open">Open link</button>
   </div>
  </div>
  <div role="dialog">
   <h2>Review bundle before adding</h2>
   <div data-testid="plugin-source-caution-modal">
    <span id="caution-plugin-name" class="font-medium truncate">Settings</span>
    <span id="caution-badge">Experimental</span>
    <a data-testid="review-plugin-source-caution">Review contents</a>
    <button data-testid="cancel-plugin-source-caution">Cancel</button>
    <button data-testid="confirm-plugin-source-caution">Add anyway</button>
   </div>
  </div>
  <div data-testid="bundles-page">
   <h1 id="bp-title">Bundles</h1>
   <p id="bp-sub">Curated sets of plugins for common workflows and roles.</p>
   <button id="bp-add">Add bundle</button>
  </div>
  <div data-testid="bundle-detail">
   <h1 id="bd-name">Settings</h1>
   <h2 id="bd-sec">What's in this bundle</h2>
   <span id="bd-sep">Installed separately</span>
   <button id="bd-rm">Remove bundle</button>
  </div>
  <button data-testid="jj-worktree-selector-trigger" aria-label="Select Worktree">
   <span data-testid="jj-worktree-selector-label" id="wt-local">Local</span>
  </button>
  <button data-testid="jj-worktree-selector-trigger" aria-label="Select Worktree">
   <span data-testid="jj-worktree-selector-label" id="wt-custom">Settings</span>
  </button>
  <div data-testid="jj-previous-worktrees-menu">
   <div data-testid="jj-previous-worktree-option"><span>Settings</span></div>
  </div>
  <span data-testid="ssh-sign-in-subtitle" id="ssh-sub">You're signing in on dev-box. Your sign-in stays on that machine.</span>
  <button data-testid="side-question-insert-to-main" id="sq-ins" aria-label="Insert into main conversation"></button>
  <button data-testid="toolbar-text-selection-button" id="tb-sel" aria-label="Enable Text Selection"></button>
  <div data-testid="browser-loopback-loading-state" id="lp-load">Loading preview…</div>
  <div data-testid="jetbox-access-blocked-screen" id="ab-scr"><div>Access restricted</div><button>Try again</button></div>
  <ol><li data-testid="step-plan-item" id="sp-item">Settings</li></ol>
 `;
 const dom = create(body);
 const w = dom.window;
 const d = w.document;
 assert.equal(d.querySelector('#bd-title').textContent, '浏览数据');
 assert.equal(d.querySelector('#kb-scheme span:first-child').textContent, '快捷键方案');
 assert.equal(d.querySelector('#kb-scheme span:nth-child(2)').textContent, 'VS Code 默认');
 assert.equal(d.querySelector('#kb-desc').textContent, '管理快捷键方案并在 VS Code 中自定义快捷键。');
 assert.equal(d.querySelector('[data-testid="browser-site-data-dialog"] input').getAttribute('placeholder'), '搜索站点...');
 assert.equal(d.querySelector('#site-host').textContent, 'example.com');
 assert.equal(d.querySelector('#site-cookies').textContent, '2 个 Cookie');
 assert.equal(d.querySelector('[data-testid="browser-site-data-delete"]').getAttribute('aria-label'), '删除 example.com 的 Cookie');
 assert.equal(d.querySelector('#cbd-desc').textContent, '选择要从内置浏览器中清除的内容。此操作无法撤销。');
 assert.equal(d.querySelector('[data-testid="external-link-confirm-modal"]').parentElement.querySelector('h2').textContent, '打开 vscode 链接？');
 assert.equal(d.querySelector('#ext-desc').textContent, '此链接希望打开你设备上的应用程序。');
 assert.equal(d.querySelector('[data-testid="external-link-confirm-uri"]').getAttribute('aria-label'), 'vscode://Settings');
 assert.equal(d.querySelector('[data-testid="external-link-confirm-uri-tail"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="external-link-confirm-always"] span:first-child').textContent, '始终打开');
 assert.equal(d.querySelector('[data-testid="external-link-confirm-always"] span:last-child').textContent, '链接且不再询问');
 assert.equal(d.querySelector('[data-testid="external-link-confirm-open"]').textContent, '打开链接');
 assert.equal(d.querySelector('#caution-plugin-name').textContent, 'Settings');
 assert.equal(d.querySelector('#caution-badge').textContent, '实验性');
 assert.equal(d.querySelector('[data-testid="confirm-plugin-source-caution"]').textContent, '仍然添加');
 assert.equal(d.querySelector('#bp-title').textContent, '插件套装');
 assert.equal(d.querySelector('#bp-add').textContent, '添加套装');
 assert.equal(d.querySelector('#bd-name').textContent, 'Settings');
 assert.equal(d.querySelector('#bd-sec').textContent, '套装包含内容');
 assert.equal(d.querySelector('#bd-sep').textContent, '已单独安装');
 assert.equal(d.querySelector('#bd-rm').textContent, '移除套装');
 assert.equal(d.querySelector('#wt-local').textContent, '本地');
 assert.equal(d.querySelector('#wt-custom').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="jj-previous-worktree-option"]').textContent, 'Settings');
 assert.equal(d.querySelector('#ssh-sub').textContent, '你正在登录 dev-box。登录状态仅保存在该机器上。');
 assert.equal(d.querySelector('#sq-ins').getAttribute('aria-label'), '插入主对话');
 assert.equal(d.querySelector('#tb-sel').getAttribute('aria-label'), '启用文本选择');
 assert.equal(d.querySelector('#lp-load').textContent, '正在加载预览…');
 assert.equal(d.querySelector('#ab-scr div').textContent, '访问受限');
  assert.equal(d.querySelector('#sp-item').textContent, 'Settings');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#bd-title').textContent, 'Browsing Data');
 assert.equal(d.querySelector('#site-cookies').textContent, '2 cookies');
 assert.equal(d.querySelector('#wt-local').textContent, 'Local');
 assert.equal(d.querySelector('#ssh-sub').textContent, "You're signing in on dev-box. Your sign-in stays on that machine.");
 assert.equal(d.querySelector('#sq-ins').getAttribute('aria-label'), 'Insert into main conversation');
 w.__antigravity_chinese_patch__.dispose();
 dom.window.close();
});

test('v3.0.2 translates 2.33.0 post-onboarding modals and home greeting with display name preservation', () => {
 const body = `
  <div role="dialog">
   <div data-testid="post-onboarding-terms-body">
    <h2 id="po-h2">One last thing before getting started…</h2>
    <p id="po-sub">A few things to know, and a couple settings to review.</p>
    <span id="po-opt">Optimized for you</span>
    <span id="po-hurt">Built to help, not hurt</span>
    <span id="po-ctrl">You are in control</span>
    <span id="po-imp">Help us improve Antigravity.</span>
   </div>
   <button id="po-cont">Continue</button>
  </div>
  <div role="dialog">
   <h2>Getting started with Google Antigravity</h2>
   <div data-testid="post-onboarding-welcome-modal">
    <p id="pw-sub">Here's how you and your agents work together</p>
    <span id="pw-t1">Build with one agent or a team</span>
    <button id="pw-btn">Get started</button>
   </div>
  </div>
  <div data-testid="home-greeting">
   <h1 id="hg-1">Hey 张璋, what should we build today?</h1>
   <h1 id="hg-2">Welcome back, Alice. Where should we pick up?</h1>
   <h1 id="hg-3">Good to see you. What's next?</h1>
  </div>
 `;
 const dom = create(body);
 const w = dom.window;
 const d = w.document;
 assert.equal(d.querySelector('#po-h2').textContent, '开始使用前的最后一步…');
 assert.equal(d.querySelector('#po-sub').textContent, '了解几项重要说明，并确认相关设置。');
 assert.equal(d.querySelector('#po-opt').textContent, '为你量身优化');
 assert.equal(d.querySelector('#po-hurt').textContent, '旨在助力，而非添乱');
 assert.equal(d.querySelector('#po-ctrl').textContent, '始终由你掌控');
 assert.equal(d.querySelector('#po-imp').textContent, '帮助我们改进 Antigravity。');
 assert.equal(d.querySelector('#po-cont').textContent, '继续');
 assert.equal(d.querySelector('#pw-sub').textContent, '了解你与智能体的协作方式');
 assert.equal(d.querySelector('#pw-t1').textContent, '使用单个智能体或智能体团队进行构建');
 assert.equal(d.querySelector('#pw-btn').textContent, '开始使用');
 assert.equal(d.querySelector('#hg-1').textContent, '你好，张璋，今天我们要构建什么？');
 assert.equal(d.querySelector('#hg-2').textContent, '欢迎回来，Alice，我们从哪里继续？');
 assert.equal(d.querySelector('#hg-3').textContent, '很高兴见到你，接下来做什么？');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#po-h2').textContent, 'One last thing before getting started…');
 assert.equal(d.querySelector('#hg-1').textContent, 'Hey 张璋, what should we build today?');
 w.__antigravity_chinese_patch__.dispose();
 dom.window.close();
});

test('v3.0.3 translates 2.34.0 sidebar customization, orchestrator picker, inline permission/question cards, marketplace filters, and terminal/vcs controls while protecting user data', () => {
 const body = `
  <aside aria-label="Sidebar">
   <button data-testid="plugins-button">Plugins</button>
   <button data-testid="customize-sidebar-button" aria-label="Customize Sidebar"></button>
   <button data-testid="filter-sort-button" aria-label="Filter and Sort"></button>
   <button data-testid="plugins-nav-more-button" aria-label="Plugins Options"></button>
   <button data-testid="plugin-sidebar-more-button" aria-label="More options for Settings"></button>
   <span data-testid="conversation-row-draft" aria-label="Unsent draft" title="Unsent draft"></span>
  </aside>
  <div role="dialog">
   <h2>Customize Sidebar</h2>
   <div data-testid="customize-sidebar-modal">
    <span>Group By</span>
    <span id="cs-none">None</span>
    <button data-testid="customize-auto-pin" aria-label="Auto Pin"></button>
    <span id="cs-idle">Idle Conversations</span>
    <span id="cs-idle-tip">Only applies when grouped by status</span>
    <span id="cs-auto">Show Automation Conversations</span>
   </div>
  </div>
  <div role="menu">
   <span id="m-nav-hdr">Show in Sidebar</span>
   <div data-testid="plugins-nav-show-item" id="nav-plug-name">Settings</div>
   <div data-testid="plugin-sidebar-hide-menu-item">Hide</div>
   <div data-testid="plugin-sidebar-move-up-menu-item">Move Up</div>
   <div data-testid="plugin-sidebar-move-down-menu-item">Move Down</div>
  </div>
  <section aria-label="Settings">
   <h1>Settings</h1>
   <nav><button>General</button><button>Application</button><button>Appearance</button></nav>
   <article>
    <h2>General</h2>
    <span id="set-enter">Enter to send</span>
    <span id="set-enter-desc">Choose which key sends a message in the chat composer.</span>
    <h2>Models &amp; Usage</h2>
    <span id="orch-title">Orchestrator Settings</span>
    <span id="orch-model">Orchestrator Model</span>
    <span id="orch-exec">Executor Model</span>
   </article>
  </section>
  <div data-select-popup="">
   <div data-testid="model-selector-orchestrator"><span>Orchestrator</span><span data-testid="model-selector-orchestrator-model" id="orch-def">The Orchestrator's own planner</span></div>
   <div data-testid="orchestrator-picker-row"><span id="orch-pick-name">Default</span><span id="orch-pick-eff">Medium</span></div>
   <div data-testid="model-selector-effort-header"><span>Thinking effort</span><span data-testid="model-selector-effort-info" aria-label="Controls how much time and quota the model spends reasoning before responding. Higher effort improves accuracy on hard problems, at the cost of slower responses and higher quota use."></span></div>
  </div>
  <div data-testid="inline-permission-card">
   <span data-testid="inline-permission-badge"><span>Runtime permission</span></span>
   <button data-testid="subagent-permission-source">Open Settings</button>
   <span data-testid="permission-app-header">General</span>
   <span id="ip-title">Settings</span>
   <dl data-testid="permission-download-details"><dt id="ip-dt">File</dt><dd id="ip-dd">Settings</dd></dl>
   <div data-testid="inline-permission-unsandboxed-warning"><span>Confirm the command is safe to run outside of the sandbox with full network and disk access.</span></div>
   <textarea data-testid="permission-target-editor" aria-label="Edit permission target">Settings</textarea>
   <div role="radiogroup" aria-label="Permission approval scope">
    <button data-testid="inline-permission-scope-once"><span>1</span><span id="ips-once">Yes, allow this time</span></button>
    <button data-testid="inline-permission-scope-conv"><span>2</span><span id="ips-conv">Yes, allow for this conversation</span></button>
    <button data-testid="inline-permission-scope-dyn"><span>3</span><span id="ips-dyn">Yes, always allow example.com</span></button>
   </div>
   <input data-testid="inline-permission-deny-note" placeholder="Tell the agent what to do instead...">
   <button data-testid="inline-permission-add-note"><span>Deny with note</span></button>
   <button data-testid="inline-permission-in-chat">In chat</button>
   <button data-testid="inline-permission-deny">Deny</button>
   <button data-testid="inline-permission-allow">Allow once</button>
  </div>
  <div data-testid="inline-card" data-inline-card-state="question">
   <dl data-testid="inline-card-details"><dt id="ic-dt">Settings</dt><dd id="ic-dd">General</dd></dl>
   <div data-testid="inline-card-risk" id="ic-risk">Settings</div>
   <button data-testid="inline-card-option-1" id="ic-opt">Yes, allow</button>
   <input data-testid="inline-card-approval-note" placeholder="Add a note or condition...">
   <textarea data-testid="inline-card-write-in" aria-label="Other answer" placeholder="Other (write your answer)"></textarea>
   <button data-testid="inline-card-add-note"><span>Add note</span></button>
   <button data-testid="inline-card-in-chat">In chat</button>
   <button data-testid="inline-card-skip">Skip</button>
   <button data-testid="inline-card-next">Next</button>
   <button data-testid="inline-card-submit">Submit</button>
  </div>
  <div data-testid="inline-card" data-inline-card-state="superseded"><span>Replaced by newer request</span></div>
  <div data-testid="inline-card" data-inline-card-state="expired"><span>Expired · Action not taken</span><button data-testid="inline-card-retry"><span>Ask to retry</span></button></div>
  <div data-testid="inline-card" data-inline-card-state="answered"><span>Answered: </span><span id="ic-ans">Settings</span></div>
  <button data-testid="marketplace-filter-button" aria-label="Filter plugins"></button>
  <div role="menu" data-testid="marketplace-filter-menu"><span>Category</span></div>
  <p data-testid="marketplace-ranking-label">Most popular first</p>
  <span data-testid="customization-new-badge" id="cust-new">New</span>
  <div data-testid="load-more-status-pill"><button><span>No messages in last 20 steps · Load more</span></button></div>
  <button data-testid="suggested-action-row-cloud-env-setup"><span>Set up my environment</span></button>
  <button data-testid="suggested-action-dismiss-cloud-env-setup" aria-label="Dismiss suggestion"></button>
  <button data-testid="terminal-selection-popup-quote-button"><span>Quote</span></button>
  <button data-testid="terminal-selection-popup-side-question-button"><span>Side Question</span></button>
  <button data-testid="coordinator-worker-stop" aria-label="Stop Subagent"></button>
  <div role="dialog">
   <h2>Commit</h2>
   <textarea data-testid="vcs-commit-message" placeholder="Describe your changes, or leave empty to auto-generate"></textarea>
   <button id="vcs-cancel">Cancel</button>
   <button data-testid="vcs-commit-submit">Commit</button>
  </div>
  <div data-agy-agents-pane="">
   <div data-agy-empty="">
    <span data-agy-screen-locked="">Screen locked: agents can't use this Mac until you unlock it</span>
    <span data-agy-empty-working="">2 agents working, live preview unavailable</span>
   </div>
  </div>
 `;
 const dom = create(body);
 const w = dom.window;
 const d = w.document;
 assert.equal(d.querySelector('[data-testid="plugins-button"]').textContent, '插件（Plugins）');
 assert.equal(d.querySelector('[data-testid="customize-sidebar-button"]').getAttribute('aria-label'), '自定义侧边栏');
 assert.equal(d.querySelector('[data-testid="filter-sort-button"]').getAttribute('aria-label'), '筛选与排序');
 assert.equal(d.querySelector('[data-testid="plugins-nav-more-button"]').getAttribute('aria-label'), '插件选项');
 assert.equal(d.querySelector('[data-testid="plugin-sidebar-more-button"]').getAttribute('aria-label'), 'Settings 的更多选项');
 assert.equal(d.querySelector('[data-testid="conversation-row-draft"]').getAttribute('title'), '未发送的草稿');
 assert.equal(d.querySelector('[data-testid="customize-sidebar-modal"]').parentElement.querySelector('h2').textContent, '自定义侧边栏');
 assert.equal(d.querySelector('#cs-none').textContent, '不分组');
 assert.equal(d.querySelector('[data-testid="customize-auto-pin"]').getAttribute('aria-label'), '自动置顶');
 assert.equal(d.querySelector('#cs-idle').textContent, '空闲对话');
 assert.equal(d.querySelector('#cs-idle-tip').textContent, '仅在按状态分组时生效');
 assert.equal(d.querySelector('#cs-auto').textContent, '显示自动化对话');
 assert.equal(d.querySelector('#m-nav-hdr').textContent, '在侧边栏中显示');
 assert.equal(d.querySelector('#nav-plug-name').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="plugin-sidebar-hide-menu-item"]').textContent, '隐藏');
 assert.equal(d.querySelector('#set-enter').textContent, '按 Enter 发送');
 assert.equal(d.querySelector('#set-enter-desc').textContent, '选择在对话输入框中发送消息的按键方式。');
 assert.equal(d.querySelector('#orch-title').textContent, '编排器（Orchestrator）设置');
 assert.equal(d.querySelector('#orch-model').textContent, '编排模型');
 assert.equal(d.querySelector('#orch-exec').textContent, '执行模型');
 assert.equal(d.querySelector('[data-testid="model-selector-orchestrator"] > span:first-child').textContent, '编排器（Orchestrator）');
 assert.equal(d.querySelector('#orch-def').textContent, '使用编排器自身的规划模型');
 assert.equal(d.querySelector('#orch-pick-name').textContent, 'Default');
 assert.equal(d.querySelector('#orch-pick-eff').textContent, '中');
 assert.equal(d.querySelector('[data-testid="model-selector-effort-header"] > span:first-child').textContent, '思考强度');
 assert.match(d.querySelector('[data-testid="model-selector-effort-info"]').getAttribute('aria-label'), /控制模型在回复前用于推理的时间与配额/);
 assert.equal(d.querySelector('[data-testid="inline-permission-badge"]').textContent, '运行时权限');
 assert.equal(d.querySelector('[data-testid="subagent-permission-source"]').textContent, 'Open Settings');
 assert.equal(d.querySelector('[data-testid="permission-app-header"]').textContent, 'General');
 assert.equal(d.querySelector('#ip-title').textContent, 'Settings');
 assert.equal(d.querySelector('#ip-dt').textContent, '文件');
 assert.equal(d.querySelector('#ip-dd').textContent, 'Settings');
 assert.match(d.querySelector('[data-testid="inline-permission-unsandboxed-warning"]').textContent, /沙盒外运行/);
 assert.equal(d.querySelector('[data-testid="permission-target-editor"]').getAttribute('aria-label'), '编辑授权目标');
 assert.equal(d.querySelector('#ips-once').textContent, '是，仅允许本次');
 assert.equal(d.querySelector('#ips-conv').textContent, '是，在此对话中允许');
 assert.equal(d.querySelector('#ips-dyn').textContent, 'Yes, always allow example.com');
 assert.equal(d.querySelector('[data-testid="inline-permission-deny-note"]').getAttribute('placeholder'), '告诉智能体改用什么方式处理...');
 assert.equal(d.querySelector('[data-testid="inline-permission-add-note"]').textContent, '附言拒绝');
 assert.equal(d.querySelector('[data-testid="inline-permission-in-chat"]').textContent, '在对话中查看');
 assert.equal(d.querySelector('[data-testid="inline-permission-deny"]').textContent, '禁止');
 assert.equal(d.querySelector('[data-testid="inline-permission-allow"]').textContent, '仅允许本次');
 assert.equal(d.querySelector('#ic-dt').textContent, 'Settings');
 assert.equal(d.querySelector('#ic-dd').textContent, 'General');
 assert.equal(d.querySelector('#ic-risk').textContent, 'Settings');
 assert.equal(d.querySelector('#ic-opt').textContent, 'Yes, allow');
 assert.equal(d.querySelector('[data-testid="inline-card-approval-note"]').getAttribute('placeholder'), '添加备注或条件...');
 assert.equal(d.querySelector('[data-testid="inline-card-write-in"]').getAttribute('aria-label'), '其他回答');
 assert.equal(d.querySelector('[data-testid="inline-card-write-in"]').getAttribute('placeholder'), '其他（请填写你的回答）');
 assert.equal(d.querySelector('[data-testid="inline-card-add-note"]').textContent, '添加备注');
 assert.equal(d.querySelector('[data-testid="inline-card-skip"]').textContent, '跳过');
 assert.equal(d.querySelector('[data-testid="inline-card-next"]').textContent, '下一步');
 assert.equal(d.querySelector('[data-testid="inline-card-submit"]').textContent, '提交');
 assert.equal(d.querySelector('[data-inline-card-state="superseded"]').textContent, '已被新请求替代');
 assert.equal(d.querySelector('[data-inline-card-state="expired"] > span').textContent, '已过期 · 未执行操作');
 assert.equal(d.querySelector('[data-testid="inline-card-retry"]').textContent, '请求重试');
 assert.equal(d.querySelector('[data-inline-card-state="answered"] > span:first-child').textContent, '已回答： ');
 assert.equal(d.querySelector('#ic-ans').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="marketplace-filter-button"]').getAttribute('aria-label'), '筛选插件');
 assert.equal(d.querySelector('[data-testid="marketplace-filter-menu"]').textContent, '分类');
 assert.equal(d.querySelector('[data-testid="marketplace-ranking-label"]').textContent, '按最受欢迎排序');
 assert.equal(d.querySelector('#cust-new').textContent, '新');
 assert.equal(d.querySelector('[data-testid="load-more-status-pill"]').textContent, '最近 20 步内无消息 · 加载更早消息');
 assert.equal(d.querySelector('[data-testid="suggested-action-row-cloud-env-setup"]').textContent, '配置我的运行环境');
 assert.equal(d.querySelector('[data-testid="suggested-action-dismiss-cloud-env-setup"]').getAttribute('aria-label'), '关闭建议');
 assert.equal(d.querySelector('[data-testid="terminal-selection-popup-quote-button"]').textContent, '引用');
 assert.equal(d.querySelector('[data-testid="terminal-selection-popup-side-question-button"]').textContent, '旁路提问');
 assert.equal(d.querySelector('[data-testid="coordinator-worker-stop"]').getAttribute('aria-label'), '停止子智能体');
 assert.equal(d.querySelector('[data-testid="vcs-commit-message"]').getAttribute('placeholder'), '描述你的变更，留空则自动生成');
 assert.equal(d.querySelector('[data-testid="vcs-commit-submit"]').textContent, '提交');
 assert.equal(d.querySelector('[data-agy-screen-locked]').textContent, '屏幕已锁定：解锁前智能体无法操作此 Mac');
 assert.equal(d.querySelector('[data-agy-empty-working]').textContent, '2 个智能体正在工作，实时预览不可用');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('[data-testid="plugins-button"]').textContent, 'Plugins');
 assert.equal(d.querySelector('#ips-conv').textContent, 'Yes, allow for this conversation');
 assert.equal(d.querySelector('#cust-new').textContent, 'New');
 assert.equal(d.querySelector('[data-testid="load-more-status-pill"]').textContent, 'No messages in last 20 steps · Load more');
 w.__antigravity_chinese_patch__.dispose();
 dom.window.close();
});

test('v3.0.4 translates 2.35.0 custom window controls, sidebar menu, inline cards, dictation languages, plugin permissions, and move dialog while protecting user data', () => {
 const body = `
  <button data-testid="app-logo-menu-trigger" aria-label="Application Menu"></button>
  <div role="menu" data-testid="app-logo-menu">
   <button>Zoom In</button>
   <span>Version 2.35.0</span>
   <button>Check for Updates</button>
  </div>
  <div data-testid="custom-window-controls">
   <button data-testid="window-control-minimize" aria-label="Minimize" title="Minimize"></button>
   <button data-testid="window-control-maximize" aria-label="Maximize" title="Maximize"></button>
   <button data-testid="window-control-close" aria-label="Close" title="Close"></button>
  </div>
  <aside aria-label="Sidebar">
   <button data-testid="coordinators-more-button" aria-label="Coordinators Options"></button>
   <button data-testid="conversation-resolve-button" aria-label="Resolve conversation"></button>
   <span data-testid="sidebar-wsl-label">WSL: Ubuntu</span>
  </aside>
  <div role="menu" data-testid="customize-sidebar-menu">
   <button data-testid="customize-inbox-mode" aria-label="Inbox Mode">Inbox Mode</button>
   <button data-testid="customize-auto-resolve"><span>Auto-Resolve</span><span>3 days</span></button>
   <button data-testid="customize-advanced-trigger"><span>Advanced</span></button>
   <button data-testid="customize-filter-scheduled">Show Automations</button>
   <button data-testid="customize-filter-plugins">Show Plugins</button>
  </div>
  <div role="menu" data-testid="new-agent-menu">
   <button data-testid="new-agent-personal-option"><span>For Me</span><span>Personal agent running as you</span></button>
   <button data-testid="new-agent-team-option"><span>For My Team</span><span>Shared agent for your team</span></button>
  </div>
  <div data-testid="coordinator-hover-card">
   <div data-testid="coordinator-hover-card-title">Settings</div>
   <p data-testid="coordinator-hover-card-description">General</p>
   <ul>
    <li data-testid="coordinator-hover-card-count"><span>2</span> <span>ready</span></li>
    <li data-testid="coordinator-hover-card-count"><span>1</span> <span>running</span></li>
   </ul>
  </div>
  <div data-testid="sidebar-agent-hover-card">
   <div data-testid="sidebar-agent-hover-card-title">Settings</div>
   <p data-testid="sidebar-agent-hover-card-description">General</p>
   <div data-testid="sidebar-agent-hover-card-status">
    <span>Needs attention</span>
    <span>2 waiting</span>
    <span>alice@example.com</span>
   </div>
  </div>
  <div role="menu">
   <div data-testid="coordinators-show-item">Settings</div>
  </div>
  <div data-testid="inline-permission-card">
   <span data-testid="inline-permission-badge"><span>Permission</span></span>
   <div data-testid="permission-trigger-command">Command: <span class="font-mono">rm -rf /tmp/Settings</span></div>
   <div role="radiogroup" aria-label="Permission decision">
    <button data-testid="inline-permission-scope-task"><span>1</span><span id="ips-task">Yes, allow for this task</span></button>
    <button data-testid="inline-permission-scope-proj"><span>2</span><span id="ips-proj">Yes, always allow in this project</span></button>
   </div>
   <button data-testid="inline-permission-deny">Deny</button>
  </div>
  <div data-testid="plugin-grant-card">
   <span>DemoPlugin can now read workspace files</span>
   <span class="text-xs" id="pgc-scope">Allowed in this conversation</span>
   <button>Manage permissions</button>
  </div>
  <div data-testid="inline-card" data-inline-card-state="answered">
   <span data-testid="inline-card-settled-label">Answered in chat</span>
   <div data-testid="inline-card-freeform-answer">Settings</div>
   <input data-testid="inline-card-freeform-input" placeholder="Type your own answer" aria-label="Type your own answer">
   <button data-testid="inline-card-freeform-submit">Submit</button>
  </div>
  <section aria-label="Settings">
   <h1>Settings</h1>
   <nav><button>General</button><button>Application</button><button>Appearance</button></nav>
   <article>
    <h2>General</h2>
    <div data-testid="voice-settings-dictation-languages">
     <span>Dictation languages</span>
     <span>New</span>
     <span>Constrain voice dictation to selected languages in priority order. Leave empty to auto-detect.</span>
     <button data-testid="dictation-languages-reset">Reset to auto</button>
     <span data-testid="dictation-language-pill-en">English</span>
    </div>
    <h2>Plugin permissions</h2>
    <section data-testid="plugin-permissions-allowed">
     <div>Allowed by you</div>
     <div data-testid="plugin-permission-row">
      <span data-testid="plugin-permission-name">Settings</span>
      <span>Allowed in DemoProject</span>
     </div>
    </section>
    <section data-testid="plugin-permissions-included">
     <div>Included with plugin</div>
     <div data-testid="plugin-permission-default-row">Settings: read</div>
    </section>
   </article>
  </section>
  <div role="group" aria-label="Dictation language options" data-testid="dictation-languages-popover">
   <div role="listbox" aria-label="Available dictation languages">
    <div data-testid="dictation-language-option-en">English</div>
    <div>No matching languages for "xyz"</div>
   </div>
   <span>Click items to multi-select · Drag or ‹/› pills to reorder</span>
   <button data-testid="dictation-languages-done">Done</button>
  </div>
  <div role="dialog" id="move-dlg">
   <h2>Move Conversation</h2>
   <div>
    <p>Move this conversation to "DemoProject"?</p>
    <div>
     <button data-testid="cancel-move-conversation-project">Cancel</button>
     <button data-testid="confirm-move-conversation-project">Move</button>
    </div>
   </div>
  </div>
  <div role="dialog">
   <h2>Revoke all: DemoPlugin</h2>
   <div data-testid="plugin-permission-revoke-all-modal">
    <div>All 3 will be revoked. The plugin will ask before doing this again.</div>
    <button data-testid="confirm-revoke-all">Revoke all</button>
   </div>
  </div>
  <div data-testid="load-older-messages-button">Load older messages</div>
  <div data-testid="load-newer-status">Loading newer messages…</div>
  <div data-testid="hidden-slice-loading">Loading messages…</div>
  <div data-testid="queued-messages-card">
   <span>Queued Messages</span>
   <span data-testid="queued-messages-status" title="Sends after agent finishes working">Sends after agent finishes working</span>
   <button data-testid="queued-messages-expand-button" aria-label="Expand queued messages"></button>
   <div data-queued-msg-id="q1">Settings</div>
  </div>
  <button data-testid="plugin-theme-apply" aria-label="Applied DemoTheme">Applied</button>
  <span data-testid="plugin-detail-added-badge">Added</span>
  <div data-testid="orchestrator-picker-default">Default (Gemini Pro)</div>
 `;
 const dom = create(body);
 const w = dom.window;
 const d = w.document;
 assert.equal(d.querySelector('[data-testid="app-logo-menu-trigger"]').getAttribute('aria-label'), '应用菜单');
 assert.equal(d.querySelector('[data-testid="app-logo-menu"] span').textContent, '版本 2.35.0');
 assert.equal(d.querySelector('[data-testid="window-control-minimize"]').getAttribute('aria-label'), '最小化');
 assert.equal(d.querySelector('[data-testid="window-control-maximize"]').getAttribute('title'), '最大化');
 assert.equal(d.querySelector('[data-testid="window-control-close"]').getAttribute('aria-label'), '关闭');
 assert.equal(d.querySelector('[data-testid="coordinators-more-button"]').getAttribute('aria-label'), '协调器选项');
 assert.equal(d.querySelector('[data-testid="conversation-resolve-button"]').getAttribute('aria-label'), '解决对话');
 assert.equal(d.querySelector('[data-testid="sidebar-wsl-label"]').textContent, 'WSL: Ubuntu');
 assert.equal(d.querySelector('[data-testid="customize-inbox-mode"]').textContent, '收件箱模式');
 assert.equal(d.querySelector('[data-testid="customize-auto-resolve"] > span:first-child').textContent, '自动解决');
 assert.equal(d.querySelector('[data-testid="customize-auto-resolve"] > span:last-child').textContent, '3 天');
 assert.equal(d.querySelector('[data-testid="customize-filter-scheduled"]').textContent, '显示自动化');
 assert.equal(d.querySelector('[data-testid="customize-filter-plugins"]').textContent, '显示插件');
 assert.equal(d.querySelector('[data-testid="new-agent-personal-option"] > span:first-child').textContent, '个人使用');
 assert.equal(d.querySelector('[data-testid="new-agent-team-option"] > span:first-child').textContent, '团队共享');
 assert.equal(d.querySelector('[data-testid="coordinator-hover-card-title"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="coordinator-hover-card-description"]').textContent, 'General');
 assert.equal(d.querySelector('[data-testid="coordinator-hover-card-count"]:first-child > span:last-child').textContent, '已就绪');
 assert.equal(d.querySelector('[data-testid="coordinator-hover-card-count"]:last-child > span:last-child').textContent, '运行中');
 assert.equal(d.querySelector('[data-testid="sidebar-agent-hover-card-title"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="sidebar-agent-hover-card-status"] > span:first-child').textContent, '需要处理');
 assert.equal(d.querySelector('[data-testid="sidebar-agent-hover-card-status"] > span:nth-child(2)').textContent, '2 项待处理');
 assert.equal(d.querySelector('[data-testid="sidebar-agent-hover-card-status"] > span:last-child').textContent, 'alice@example.com');
 assert.equal(d.querySelector('[data-testid="coordinators-show-item"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="inline-permission-badge"]').textContent, '权限');
 assert.equal(d.querySelector('[data-testid="permission-trigger-command"]').textContent, '命令： rm -rf /tmp/Settings');
 assert.equal(d.querySelector('#ips-task').textContent, '是，仅在本次任务中允许');
 assert.equal(d.querySelector('#ips-proj').textContent, '是，在此项目中始终允许');
 assert.equal(d.querySelector('#pgc-scope').textContent, '在当前对话中已允许');
 assert.equal(d.querySelector('[data-testid="plugin-grant-card"] button').textContent, '管理权限');
 assert.equal(d.querySelector('[data-testid="inline-card-settled-label"]').textContent, '已在对话中回复');
 assert.equal(d.querySelector('[data-testid="inline-card-freeform-answer"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="inline-card-freeform-input"]').getAttribute('placeholder'), '输入你自己的回答');
 assert.equal(d.querySelector('[data-testid="inline-card-freeform-submit"]').textContent, '提交');
 assert.equal(d.querySelector('[data-testid="dictation-languages-reset"]').textContent, '重置为自动检测');
 assert.equal(d.querySelector('[data-testid="dictation-language-pill-en"]').textContent, 'English');
 assert.equal(d.querySelector('[data-testid="dictation-language-option-en"]').textContent, 'English');
 assert.equal(d.querySelector('[data-testid="dictation-languages-popover"]').getAttribute('aria-label'), '听写语言选项');
 assert.equal(d.querySelector('[data-testid="dictation-languages-done"]').textContent, '完成');
 assert.equal(d.querySelector('[data-testid="plugin-permission-name"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="plugin-permission-row"] > span:last-child').textContent, '已在 DemoProject 中允许');
 assert.equal(d.querySelector('[data-testid="plugin-permission-default-row"]').textContent, 'Settings: read');
 assert.equal(d.querySelector('#move-dlg h2').textContent, '移动对话');
 assert.equal(d.querySelector('#move-dlg p').textContent, '要将此对话移至“DemoProject”吗？');
 assert.equal(d.querySelector('[data-testid="confirm-move-conversation-project"]').textContent, '移动');
 assert.equal(d.querySelector('[data-testid="plugin-permission-revoke-all-modal"]').parentElement.querySelector('h2').textContent, '全部撤销：DemoPlugin');
 assert.equal(d.querySelector('[data-testid="confirm-revoke-all"]').textContent, '全部撤销');
 assert.equal(d.querySelector('[data-testid="load-older-messages-button"]').textContent, '加载更早的消息');
 assert.equal(d.querySelector('[data-testid="load-newer-status"]').textContent, '正在加载更新消息…');
 assert.equal(d.querySelector('[data-testid="hidden-slice-loading"]').textContent, '正在加载消息…');
 assert.equal(d.querySelector('[data-testid="queued-messages-card"] > span').textContent, '排队消息');
 assert.equal(d.querySelector('[data-testid="queued-messages-status"]').textContent, '将在智能体完成工作后发送');
 assert.equal(d.querySelector('[data-testid="queued-messages-expand-button"]').getAttribute('aria-label'), '展开排队消息');
 assert.equal(d.querySelector('[data-queued-msg-id="q1"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="plugin-theme-apply"]').textContent, '已应用');
 assert.equal(d.querySelector('[data-testid="plugin-detail-added-badge"]').textContent, '已添加');
 assert.equal(d.querySelector('[data-testid="orchestrator-picker-default"]').textContent, '默认 (Gemini Pro)');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('[data-testid="window-control-minimize"]').getAttribute('aria-label'), 'Minimize');
 assert.equal(d.querySelector('[data-testid="customize-inbox-mode"]').textContent, 'Inbox Mode');
 assert.equal(d.querySelector('[data-testid="coordinator-hover-card-count"]:first-child > span:last-child').textContent, 'ready');
 assert.equal(d.querySelector('#ips-task').textContent, 'Yes, allow for this task');
 assert.equal(d.querySelector('[data-testid="inline-card-settled-label"]').textContent, 'Answered in chat');
 assert.equal(d.querySelector('[data-testid="load-older-messages-button"]').textContent, 'Load older messages');
 w.__antigravity_chinese_patch__.dispose();
 dom.window.close();
});

test('v3.0.5 translates 2.35.2 model-selector tooltip notices and Version 2.35.2 while restoring cleanly', () => {
 const body = `
  <div role="menu" data-testid="app-logo-menu">
   <span>Version 2.35.2</span>
  </div>
  <div role="tooltip" id="tt-btw">Applies to /btw and messages sent after this turn</div>
  <div role="tooltip" id="tt-next">Applies to messages sent after this turn</div>
 `;
 const dom = create(body);
 const w = dom.window;
 const d = w.document;
 assert.equal(d.querySelector('[data-testid="app-logo-menu"] span').textContent, '版本 2.35.2');
 assert.equal(d.querySelector('#tt-btw').textContent, '适用于 /btw 及本轮之后发送的消息');
 assert.equal(d.querySelector('#tt-next').textContent, '适用于本轮之后发送的消息');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('[data-testid="app-logo-menu"] span').textContent, 'Version 2.35.2');
 assert.equal(d.querySelector('#tt-btw').textContent, 'Applies to /btw and messages sent after this turn');
 assert.equal(d.querySelector('#tt-next').textContent, 'Applies to messages sent after this turn');
 w.__antigravity_chinese_patch__.dispose();
 dom.window.close();
});

test('v3.0.7 translates 2.36.0 Feeds, Credentials, Settings Search, App Logo Submenus, Plan Footer, Agent Visibility, and Session Search while protecting user content', () => {
 const body = `
  <nav aria-label="Sidebar">
   <button data-testid="feeds-button" aria-label="Feeds"><span>Feeds</span></button>
   <button data-testid="settings-button" aria-label="Settings"><span>Settings</span></button>
  </nav>
  <div data-testid="feeds-view">
   <header>
    <h1>Feeds</h1>
    <button id="feed-reset">Reset (2 cleared)</button>
   </header>
   <div role="group" aria-label="Filter feed">
    <button id="ft-all">All</button>
    <button id="ft-needs">Needs you</button>
   </div>
   <div data-testid="feed-caught-up">
    <p>You're all caught up</p>
    <p>Nothing needs your attention right now. New deliverables, docs, and agent updates will appear here.</p>
   </div>
   <div data-testid="feed-card">
    <div data-testid="feed-card-body">Settings</div>
    <div data-testid="feed-card-plan">General</div>
    <span id="fc-status">Ready to review</span>
    <span id="fc-replies">3 replies</span>
    <button id="fc-done">Mark done</button>
    <button data-testid="feed-card-comment-on-plan">Comment on plan</button>
   </div>
   <aside data-testid="feed-details">
    <button data-testid="feed-details-expand" aria-label="Expand panel"></button>
    <div data-testid="feed-details-plan-content">Settings</div>
    <div data-testid="feed-reply"><textarea placeholder="Type a message to send"></textarea></div>
   </aside>
  </div>
  <div aria-label="Settings" class="settings-modal-container">
   <h1>Settings</h1>
   <button data-testid="settings-nav-item-Credentials">Credentials</button>
   <h2>Credentials</h2>
   <input data-testid="settings-search-input" aria-label="Search settings" placeholder="Search settings">
   <p data-testid="settings-search-empty"></p>
   <div role="alert" data-testid="credentials-error-banner">
    <span>Environment error</span>
    <button aria-label="Dismiss error"></button>
   </div>
   <button id="cred-add">+ Add secret</button>
  </div>
  <div role="dialog">
   <div data-testid="credential-modal">
    <span data-testid="credential-kind-option-http_secret">Network Secret</span>
    <span data-testid="credential-kind-option-raw_secret">Environment Variable</span>
    <div data-testid="credential-host-chips"><span>api.example.com</span><span>Settings</span></div>
    <button data-testid="credential-modal-save">Save Secret</button>
   </div>
  </div>
  <div data-testid="chat-credential-card">
   <span data-testid="chat-credential-card-scope">Network Secret · Bearer · $TOKEN · Global</span>
   <div data-testid="chat-credential-card-hosts"><span>Settings</span></div>
   <button data-testid="chat-credential-card-action">Add secret</button>
  </div>
  <div role="menu" data-testid="app-logo-menu">
   <div data-testid="app-logo-menu-file-trigger"><span>File</span></div>
   <div data-testid="app-logo-menu-file-submenu">
    <span>New Conversation</span>
    <span>Create Project</span>
    <span>Open Command Palette</span>
   </div>
   <div data-testid="app-logo-menu-zoom-trigger"><span>Zoom</span></div>
   <div data-testid="app-logo-menu-zoom-submenu">
    <span>Zoom In</span>
    <span>Zoom Out</span>
    <span>Reset Zoom</span>
   </div>
   <span id="ver-236">Version 2.36.0</span>
  </div>
  <div data-popover-popup="">
   <div data-testid="model-selector-plan-locked-group">
    <div data-testid="model-selector-plan-locked-header">Not available on your plan</div>
    <div data-testid="model-selector-plan-locked-item"><span><span>Gemini Ultra Pro</span></span></div>
    <button data-testid="model-selector-upgrade-for-access"><span>Upgrade for access</span></button>
   </div>
   <div data-testid="model-selector-plan-footer"><span id="plan-lbl">Your plan: Pro</span><button id="plan-view">View plan</button></div>
   <input data-testid="agents-visibility-search" aria-label="Filter agents" placeholder="Filter agents…">
   <span id="sb-show-hdr">Show in Sidebar (2/5)</span>
   <div data-testid="sidebar-agents-show-item">Settings</div>
   <button data-testid="agents-hide-non-admin-btn">Hide non-admin (3)</button>
   <button data-testid="agents-show-all-btn">Show all (3 hidden)</button>
  </div>
  <div data-testid="agent-remote-session-search">
   <input data-testid="agent-remote-session-search-input" aria-label="Search messages in this chat" placeholder="Search messages…">
   <button data-testid="agent-remote-session-search-clear" aria-label="Clear search"></button>
   <button data-testid="agent-remote-session-search-count">5+ matches</button>
   <div data-testid="agent-remote-session-search-empty"></div>
   <div data-testid="agent-remote-session-search-result">Settings</div>
  </div>
  <div data-testid="aux-pane-floating-composer">
   <button data-testid="aux-pane-floating-composer-trigger">
    <span id="aux-ph">Ask anything</span>
    <span data-testid="aux-pane-floating-composer-comment-badge">2 Comments</span>
   </button>
  </div>
 `;
 const dom = create(body);
 const w = dom.window;
 const d = w.document;
 const searchEmpty = d.querySelector('[data-testid="settings-search-empty"]');
 searchEmpty.append(d.createTextNode('No settings match “'), d.createTextNode('foo'), d.createTextNode('”'));
 const sessEmpty = d.querySelector('[data-testid="agent-remote-session-search-empty"]');
 sessEmpty.append(d.createTextNode('No messages matching “'), d.createTextNode('bar'), d.createTextNode('”'), d.createTextNode(' in loaded messages.'));
 w.__antigravity_chinese_patch__.refresh();

 assert.equal(d.querySelector('[data-testid="feeds-button"]').textContent, '动态');
 assert.equal(d.querySelector('[data-testid="feeds-view"] header h1').textContent, '动态');
 assert.equal(d.querySelector('#feed-reset').textContent, '重置（已清除 2 项）');
 assert.equal(d.querySelector('#ft-needs').textContent, '待你处理');
 assert.equal(d.querySelector('[data-testid="feed-caught-up"] p').textContent, '已全部处理完毕');
 assert.equal(d.querySelector('[data-testid="feed-card-body"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="feed-card-plan"]').textContent, 'General');
 assert.equal(d.querySelector('[data-testid="feed-details-plan-content"]').textContent, 'Settings');
 assert.equal(d.querySelector('#fc-status').textContent, '待审阅');
 assert.equal(d.querySelector('#fc-replies').textContent, '3 条回复');
 assert.equal(d.querySelector('#fc-done').textContent, '标为已完成');
 assert.equal(d.querySelector('[data-testid="feed-card-comment-on-plan"]').textContent, '对计划发表评论');
 assert.equal(d.querySelector('[data-testid="feed-details-expand"]').getAttribute('aria-label'), '展开面板');
 assert.equal(d.querySelector('[data-testid="feed-reply"] textarea').getAttribute('placeholder'), '输入要发送的消息');

 assert.equal(d.querySelector('[data-testid="settings-nav-item-Credentials"]').textContent, '凭据');
 assert.equal(d.querySelector('[data-testid="settings-search-input"]').getAttribute('placeholder'), '搜索设置');
 assert.equal(searchEmpty.textContent, '未找到与“foo”匹配的设置');
 assert.equal(d.querySelector('[data-testid="credentials-error-banner"] span').textContent, '环境错误');
 assert.equal(d.querySelector('#cred-add').textContent, '+ 添加密钥');
 assert.equal(d.querySelector('[data-testid="credential-kind-option-http_secret"]').textContent, '网络密钥');
 assert.equal(d.querySelector('[data-testid="credential-kind-option-raw_secret"]').textContent, '环境变量');
 assert.equal(d.querySelector('[data-testid="credential-host-chips"]').textContent, 'api.example.comSettings');
 assert.equal(d.querySelector('[data-testid="credential-modal-save"]').textContent, '保存密钥');
 assert.equal(d.querySelector('[data-testid="chat-credential-card-scope"]').textContent, '网络密钥 · Bearer · $TOKEN · Global');
 assert.equal(d.querySelector('[data-testid="chat-credential-card-hosts"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="chat-credential-card-action"]').textContent, '添加密钥');

 assert.equal(d.querySelector('[data-testid="app-logo-menu-file-trigger"] span').textContent, '文件');
 assert.equal(d.querySelector('[data-testid="app-logo-menu-zoom-trigger"] span').textContent, '缩放');
 assert.equal(d.querySelector('[data-testid="app-logo-menu-zoom-submenu"] span').textContent, '放大');
 assert.equal(d.querySelector('#ver-236').textContent, '版本 2.36.0');

 assert.equal(d.querySelector('[data-testid="model-selector-plan-locked-header"]').textContent, '当前套餐不可用');
 assert.equal(d.querySelector('[data-testid="model-selector-plan-locked-item"]').textContent, 'Gemini Ultra Pro');
 assert.equal(d.querySelector('[data-testid="model-selector-upgrade-for-access"]').textContent, '升级以获取访问权限');
 assert.equal(d.querySelector('#plan-lbl').textContent, '当前套餐：Pro');
 assert.equal(d.querySelector('#plan-view').textContent, '查看套餐');

 assert.equal(d.querySelector('#sb-show-hdr').textContent, '在侧边栏中显示 (2/5)');
 assert.equal(d.querySelector('[data-testid="sidebar-agents-show-item"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="agents-hide-non-admin-btn"]').textContent, '隐藏非管理员 (3)');
 assert.equal(d.querySelector('[data-testid="agents-show-all-btn"]').textContent, '显示全部（已隐藏 3 项）');

 assert.equal(d.querySelector('[data-testid="agent-remote-session-search-input"]').getAttribute('placeholder'), '搜索消息…');
 assert.equal(d.querySelector('[data-testid="agent-remote-session-search-count"]').textContent, '5+ 处匹配');
 assert.equal(sessEmpty.textContent, '在已加载消息中未找到与“bar”匹配的内容。');
 assert.equal(d.querySelector('[data-testid="agent-remote-session-search-result"]').textContent, 'Settings');
 assert.equal(d.querySelector('#aux-ph').textContent, '尽管提问');
 assert.equal(d.querySelector('[data-testid="aux-pane-floating-composer-comment-badge"]').textContent, '2 条评论');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('[data-testid="feeds-button"]').textContent, 'Feeds');
 assert.equal(d.querySelector('#feed-reset').textContent, 'Reset (2 cleared)');
 assert.equal(searchEmpty.textContent, 'No settings match “foo”');
 assert.equal(sessEmpty.textContent, 'No messages matching “bar” in loaded messages.');
 assert.equal(d.querySelector('#ver-236').textContent, 'Version 2.36.0');
 assert.equal(d.querySelector('#sb-show-hdr').textContent, 'Show in Sidebar (2/5)');
 assert.equal(d.querySelector('[data-testid="agent-remote-session-search-count"]').textContent, '5+ matches');
 w.__antigravity_chinese_patch__.dispose();
 dom.window.close();
});

test('Desktop 2.37.0: 远程自动化对话卡片、连接器、回应详情、实时思考及套餐锁定结构汉化并保护隐私内容', () => {
 const body = `
  <div data-testid="sidecars-view">
   <section data-testid="remote-automation-chat-card" aria-label="Set up remote automation in chat">
    <div>
     <p id="ra-title">Set up or change a remote automation in chat</p>
     <p id="ra-desc">Describe what should run and when — the agent will ask any follow-up questions and configure the schedule for you.</p>
    </div>
    <button data-testid="remote-automation-chat-setup">Set up in chat</button>
   </section>
  </div>
  <div data-testid="automation-detail-page">
   <button data-testid="cloud-trigger-detail-edit-in-chat">Edit in chat</button>
  </div>
  <div data-popover-popup="">
   <button data-testid="composer-connectors-browse">Browse Connectors</button>
   <button data-testid="composer-connectors-manage">Manage</button>
   <div data-testid="model-selector-plan-locked-group">
    <div data-testid="model-selector-plan-locked-header">Not available on your plan</div>
    <div data-testid="model-selector-plan-locked-item">
     <span>Gemini Ultra Pro</span>
     <span><span>Upgrade to AI Ultra</span></span>
    </div>
   </div>
   <div id="starter-quota">Antigravity Starter Quota</div>
   <div id="starter-sub">Higher limits on AI Ultra</div>
   <div data-testid="permissions-default-tag"><span>From settings</span></div>
  </div>
  <div>
   <button data-testid="session-copy-thread-link" aria-label="Copy thread link"></button>
   <button data-testid="session-message-quote-block"><span>Settings</span><span>Quoted message</span></button>
   <div data-testid="session-live-thinking" data-status="running">
    <button type="button" id="live-think-btn">Thinking for 5s…</button>
    <div data-testid="session-live-thinking-body">Settings</div>
   </div>
   <div data-testid="session-live-step" data-status="running"><span>Settings</span><span>General</span></div>
   <span data-testid="session-reaction-tooltip"><span>👍</span><span>Settings</span></span>
   <div data-popover-popup="">
    <div data-testid="session-reaction-details" data-reaction-emoji="👍">
     <ul data-testid="session-reaction-details-list">
      <li data-testid="session-reaction-reactor-row"><span>Settings</span><span>General</span></li>
      <li data-testid="session-reaction-overflow">and 2 others</li>
      <li id="rx-one" data-testid="session-reaction-overflow">1 person</li>
     </ul>
     <button data-testid="session-reaction-details-toggle">Remove your reaction</button>
     <button id="rx-add" data-testid="session-reaction-details-toggle">React with 👍</button>
    </div>
   </div>
  </div>
 `;
 const dom = create(body);
 const w = dom.window;
 const d = w.document;

 assert.equal(d.querySelector('[data-testid="remote-automation-chat-card"]').getAttribute('aria-label'), '在对话中设置远程自动化');
 assert.equal(d.querySelector('#ra-title').textContent, '在对话中设置或修改远程自动化');
 assert.equal(d.querySelector('#ra-desc').textContent, '描述需要运行的内容和时间——智能体会提出必要的补充问题并为你配置计划任务。');
 assert.equal(d.querySelector('[data-testid="remote-automation-chat-setup"]').textContent, '在对话中设置');
 assert.equal(d.querySelector('[data-testid="cloud-trigger-detail-edit-in-chat"]').textContent, '在对话中编辑');

 assert.equal(d.querySelector('[data-testid="composer-connectors-browse"]').textContent, '浏览连接器');
 assert.equal(d.querySelector('[data-testid="composer-connectors-manage"]').textContent, '管理');
 assert.equal(d.querySelector('[data-testid="model-selector-plan-locked-item"] > span:first-child').textContent, 'Gemini Ultra Pro');
 assert.equal(d.querySelector('[data-testid="model-selector-plan-locked-item"] > span:last-child').textContent, '升级至 AI Ultra');
 assert.equal(d.querySelector('#starter-quota').textContent, 'Antigravity 入门额度');
 assert.equal(d.querySelector('#starter-sub').textContent, 'AI Ultra 享更高额度');
 assert.equal(d.querySelector('[data-testid="permissions-default-tag"]').textContent, '来自设置');

 assert.equal(d.querySelector('[data-testid="session-copy-thread-link"]').getAttribute('aria-label'), '复制对话链接');
 assert.equal(d.querySelector('[data-testid="session-message-quote-block"]').textContent, 'SettingsQuoted message');
 assert.equal(d.querySelector('#live-think-btn').textContent, '正在思考（5 秒）…');
 assert.equal(d.querySelector('[data-testid="session-live-thinking-body"]').textContent, 'Settings');
 assert.equal(d.querySelector('[data-testid="session-live-step"]').textContent, 'SettingsGeneral');

 assert.equal(d.querySelector('[data-testid="session-reaction-tooltip"]').textContent, '👍Settings');
 assert.equal(d.querySelector('[data-testid="session-reaction-reactor-row"]').textContent, 'SettingsGeneral');
 assert.equal(d.querySelector('[data-testid="session-reaction-overflow"]').textContent, '以及其他 2 人');
 assert.equal(d.querySelector('#rx-one').textContent, '1 人');
 assert.equal(d.querySelector('[data-testid="session-reaction-details-toggle"]').textContent, '移除你的回应');
 assert.equal(d.querySelector('#rx-add').textContent, '使用 👍 回应');

 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('[data-testid="remote-automation-chat-card"]').getAttribute('aria-label'), 'Set up remote automation in chat');
 assert.equal(d.querySelector('[data-testid="remote-automation-chat-setup"]').textContent, 'Set up in chat');
 assert.equal(d.querySelector('[data-testid="session-copy-thread-link"]').getAttribute('aria-label'), 'Copy thread link');
 assert.equal(d.querySelector('#live-think-btn').textContent, 'Thinking for 5s…');
 assert.equal(d.querySelector('[data-testid="session-reaction-overflow"]').textContent, 'and 2 others');
 assert.equal(d.querySelector('#rx-add').textContent, 'React with 👍');
 assert.equal(d.querySelector('[data-testid="permissions-default-tag"]').textContent, 'From settings');
 w.__antigravity_chinese_patch__.dispose();
 dom.window.close();
});

test('translates conversation delete, rename, and group dialogs while preserving input values and restoring cleanly', async () => {
 const dom = create(`
  <div id="del-dlg" role="dialog">
   <div><h2>Delete Conversation</h2><button id="del-close" aria-label="Close">×</button></div>
   <div>
    <p>Are you sure you want to delete this conversation? This action cannot be undone.</p>
    <div>
     <button id="del-cancel">Cancel</button>
     <button data-testid="confirm-delete-conversation">Delete</button>
    </div>
   </div>
  </div>
  <div id="ren-dlg" role="dialog">
   <div><h2>Rename Conversation</h2><button id="ren-close" aria-label="Close">×</button></div>
   <div>
    <input data-testid="rename-conversation-input" value="Settings" placeholder="Conversation name" aria-label="Conversation name">
    <div>
     <button id="ren-cancel">Cancel</button>
     <button data-testid="rename-conversation-submit">Rename<span>↵</span></button>
    </div>
   </div>
  </div>
  <div id="grp-dlg" role="dialog">
   <div><h2>New Group</h2><button id="grp-close" aria-label="Close">×</button></div>
   <div>
    <input data-testid="group-name-input" value="General" placeholder="Group name" aria-label="Group name">
    <p id="grp-err">A group with this name already exists.</p>
    <div>
     <button data-testid="group-name-submit">Create Group</button>
    </div>
   </div>
  </div>
 `);
 const w = dom.window;
 const d = w.document;

 // 1. Delete Conversation dialog
 assert.equal(d.querySelector('#del-dlg h2').textContent, '删除对话');
 assert.equal(d.querySelector('#del-close').getAttribute('aria-label'), '关闭');
 assert.equal(d.querySelector('#del-dlg p').textContent, '确定要删除此对话吗？此操作无法撤销。');
 assert.equal(d.querySelector('#del-cancel').textContent, '取消');
 assert.equal(d.querySelector('[data-testid="confirm-delete-conversation"]').textContent, '删除');

 // 2. Rename Conversation dialog (preserve input value)
 assert.equal(d.querySelector('#ren-dlg h2').textContent, '重命名对话');
 assert.equal(d.querySelector('#ren-close').getAttribute('aria-label'), '关闭');
 const renInput = d.querySelector('[data-testid="rename-conversation-input"]');
 assert.equal(renInput.getAttribute('placeholder'), '对话名称');
 assert.equal(renInput.getAttribute('aria-label'), '对话名称');
 assert.equal(renInput.value, 'Settings');
 assert.equal(d.querySelector('#ren-cancel').textContent, '取消');
 assert.equal(d.querySelector('[data-testid="rename-conversation-submit"]').textContent, '重命名↵');

 // 3. New Group dialog (preserve input value)
 assert.equal(d.querySelector('#grp-dlg h2').textContent, '新建分组');
 const grpInput = d.querySelector('[data-testid="group-name-input"]');
 assert.equal(grpInput.getAttribute('placeholder'), '分组名称');
 assert.equal(grpInput.getAttribute('aria-label'), '分组名称');
 assert.equal(grpInput.value, 'General');
 assert.equal(d.querySelector('#grp-err').textContent, '已存在同名的分组。');
 assert.equal(d.querySelector('[data-testid="group-name-submit"]').textContent, '创建分组');

 // 4. Dynamically mounted Delete Conversation dialog via MutationObserver
 const dynDlg = d.createElement('div');
 dynDlg.setAttribute('role', 'dialog');
 dynDlg.id = 'dyn-del-dlg';
 dynDlg.innerHTML = '<div><h2>Delete Conversation</h2><button aria-label="Close">×</button></div><div><p>Are you sure you want to delete this conversation? This action cannot be undone.</p><div><button>Cancel</button><button data-testid="confirm-delete-conversation">Delete</button></div></div>';
 d.body.append(dynDlg);
 await wait();
 assert.equal(dynDlg.querySelector('h2').textContent, '删除对话');
 assert.equal(dynDlg.querySelector('p').textContent, '确定要删除此对话吗？此操作无法撤销。');
 assert.equal(dynDlg.querySelector('[data-testid="confirm-delete-conversation"]').textContent, '删除');

 // 5. Toggle off restores exact English text and attributes
 w.__antigravity_chinese_patch__.setEnabled(false);
 assert.equal(d.querySelector('#del-dlg h2').textContent, 'Delete Conversation');
 assert.equal(d.querySelector('#del-close').getAttribute('aria-label'), 'Close');
 assert.equal(d.querySelector('#del-dlg p').textContent, 'Are you sure you want to delete this conversation? This action cannot be undone.');
 assert.equal(d.querySelector('#del-cancel').textContent, 'Cancel');
 assert.equal(d.querySelector('[data-testid="confirm-delete-conversation"]').textContent, 'Delete');
 assert.equal(d.querySelector('#ren-dlg h2').textContent, 'Rename Conversation');
 assert.equal(renInput.getAttribute('placeholder'), 'Conversation name');
 assert.equal(renInput.getAttribute('aria-label'), 'Conversation name');
 assert.equal(d.querySelector('[data-testid="rename-conversation-submit"]').textContent, 'Rename↵');
 assert.equal(d.querySelector('#grp-dlg h2').textContent, 'New Group');
 assert.equal(grpInput.getAttribute('placeholder'), 'Group name');
 assert.equal(grpInput.getAttribute('aria-label'), 'Group name');
 assert.equal(d.querySelector('#grp-err').textContent, 'A group with this name already exists.');
 assert.equal(d.querySelector('[data-testid="group-name-submit"]').textContent, 'Create Group');
 assert.equal(dynDlg.querySelector('h2').textContent, 'Delete Conversation');

 w.__antigravity_chinese_patch__.dispose();
 dom.window.close();
});

test('Desktop 2.38.0 delivery indicators and inline comment tooltips restore without translating chat content', () => {
  const dom = create(`
    <p id="message">Queued</p>
    <div id="pending" data-testid="session-delivery-chip" data-delivery-state="pending" title="Queued for delivery to the agent"><span>Queued</span></div>
    <span id="delivered" data-testid="session-delivery-chip" data-delivery-state="delivered" aria-label="Delivered to agent">👀</span>
    <div data-testid="session-delivery-chip" data-delivery-state="failed"><span id="error" title="Queued">Queued</span></div>
    <button id="comment" data-testid="gutter-comment-button" title="Add inline comment"></button>
  `);
  const { document } = dom.window;
  const get = id => document.getElementById(id);
  assert.equal(get('pending').textContent, '已排队');
  assert.equal(get('pending').title, '已排队，等待发送给智能体');
  assert.equal(get('delivered').getAttribute('aria-label'), '已送达智能体');
  assert.equal(get('comment').title, '添加行内评论');
  assert.equal(get('message').textContent, 'Queued');
  assert.equal(get('error').title, 'Queued');
  assert.equal(get('error').textContent, 'Queued');
  dom.window.__antigravity_chinese_patch__.setEnabled(false);
  assert.equal(get('pending').textContent, 'Queued');
  assert.equal(get('pending').title, 'Queued for delivery to the agent');
  assert.equal(get('delivered').getAttribute('aria-label'), 'Delivered to agent');
  assert.equal(get('comment').title, 'Add inline comment');
  dom.window.close();
});

test('v3.0.10 translates Desktop 2.38.0 API keys, Banked Resets, Approved Sites, Computer Use policies & confirmation, Workspace Trust, Live Browser, Chrome Import, OAuth, Skills, Context Usage, Voice Feedback, and Onboarding errors while protecting user/agent data', async () => {
  const dom = create(`
    <section aria-label="Settings" class="settings-modal-container">
      <h1>Settings</h1>
      <h2>Approved Sites</h2>
      <p id="approved-desc">One list for all websites the agent can visit or read. Accessible from both General → Permissions and Browser.</p>
      <button id="add-site-btn">Add site</button>
      <div data-testid="api-keys-section">
        <h3 id="api-keys-title">API Keys</h3>
        <div data-testid="gemini-api-key-row">
          <span id="gemini-label">Gemini API Key</span>
          <input data-testid="gemini-api-key-input" aria-label="Gemini API key" placeholder="Enter API key" value="" />
          <button data-testid="gemini-api-key-visibility-toggle" aria-label="Show API key"></button>
        </div>
      </div>
      <div data-testid="banked-resets-section">
        <span data-testid="banked-resets-count">2 banked resets available</span>
        <span data-testid="banked-resets-covered-badge">Covered by Banked Resets</span>
        <button id="use-reset-btn">Use reset</button>
      </div>
      <div data-testid="computer-app-policies">
        <h3 id="cua-title">Computer use: app permissions</h3>
        <button data-testid="computer-app-policies-revoke-all">Revoke all Always</button>
        <span class="flex min-w-0 items-center gap-2 font-medium"><span id="cua-app-name" class="truncate">Preview</span></span>
        <button data-testid="computer-app-policy-select-com.apple.Preview" aria-label="Permission for Preview">Always</button>
      </div>
      <div data-testid="seasonal-touches-setting-row">
        <span id="seasonal-lbl">Seasonal touches</span>
        <span id="seasonal-desc">Small holiday details through Jan 1</span>
      </div>
    </section>

    <div role="dialog">
      <div data-testid="banked-reset-confirm-modal">
        <h2 id="br-title">Use 1 banked reset?</h2>
        <button data-testid="banked-reset-confirm-button">Reset Gemini usage</button>
      </div>
    </div>

    <div data-testid="computer-confirmation-card">
      <div id="cc-head" class="font-medium">Confirm before the agent continues</div>
      <div class="flex gap-1.5"><span id="cc-lbl-action">Action:</span><span id="cc-val-action">Delete</span></div>
      <div class="flex gap-1.5"><span id="cc-lbl-app">App:</span><span id="cc-val-app">Settings</span></div>
      <div data-testid="computer-confirmation-agent">
        <div id="cc-agent-hdr">Agent's description (not verified)</div>
        <div id="cc-agent-body">Settings</div>
      </div>
      <button id="cc-takeover">Take over myself</button>
      <button id="cc-deny">Deny &amp; Stop</button>
    </div>

    <div data-testid="workspace-trust-restricted-banner">
      <span data-testid="workspace-trust-banner-text">This project is in Restricted Mode</span>
      <button data-testid="workspace-trust-banner-trust-btn">Trust</button>
    </div>

    <div role="dialog">
      <h2 id="wt-title">Trust folders in my-repo?</h2>
      <div data-testid="workspace-trust-modal">
        <ul data-testid="workspace-trust-folder-list" aria-label="Untrusted folders">
          <li data-testid="workspace-trust-folder" title="/tmp/Settings">/tmp/Settings</li>
        </ul>
        <button data-testid="workspace-trust-stay-restricted-btn">Stay restricted</button>
      </div>
    </div>

    <div data-testid="live-browser-view">
      <div data-testid="live-browser-status"><span>Starting the browser…</span></div>
      <button data-testid="live-browser-take-control">Take control</button>
      <div data-testid="live-browser-tab-strip" aria-label="Browser agents">
        <button data-testid="live-browser-tab">Settings</button>
      </div>
      <div data-testid="live-browser-tab-address" title="https://example.com/settings">
        <span id="lb-page-title">Settings</span>
        <span id="lb-page-url">https://example.com/settings</span>
      </div>
      <div data-testid="live-browser-starting"><div>The page shows here once the agent opens one.</div></div>
    </div>

    <div data-testid="url-security-chrome-import">
      <button data-testid="url-security-chrome-import-button"><span id="chrome-import-span">Import cookies from Chrome (example.com)</span></button>
      <button data-testid="url-security-chrome-import-copy-debug-url" aria-label="Copy Chrome remote debugging link">Copy</button>
    </div>

    <div role="dialog">
      <div data-testid="dynamic-oauth-ready-modal">
        <p id="oauth-body">Your sign-in page was opened in a new browser tab. If your browser blocked the popup, open it directly below.</p>
        <a data-testid="dynamic-oauth-open-link">Open sign-in page</a>
      </div>
      <div data-testid="dynamic-oauth-callback-uri-hint">
        <span id="oauth-hint">If your server requires an OAuth redirect URI, register:</span>
        <button data-testid="dynamic-oauth-copy-callback-uri" aria-label="Copy OAuth redirect URI">Copy</button>
        <code data-testid="dynamic-oauth-callback-uri">http://127.0.0.1:9999/callback</code>
      </div>
    </div>

    <div data-testid="context-usage-panel">
      <div id="ctx-title">Context Window</div>
      <span id="ctx-pct">42% used</span>
      <span id="ctx-tok">12k of 128k tokens</span>
      <dt id="ctx-inst">Instructions and tools</dt>
      <dt id="ctx-free">Free</dt>
    </div>

    <div data-testid="archived-chat-banner">This chat is archived.<button data-testid="archived-chat-restore-button">Restore</button></div>
    <button data-testid="changed-files-show-more">Show 200 more (350 remaining)</button>
    <div data-testid="voice-call-feedback">
      <span id="vcf-rate">Rate call</span>
      <button data-testid="voice-call-feedback-up" aria-label="Good voice call"></button>
      <textarea data-testid="voice-call-feedback-text" aria-label="Additional voice call feedback" placeholder="What did you like about this call? (optional)"></textarea>
    </div>
    <div data-testid="sidecars-view">
      <div data-testid="automation-command">
        <span id="auto-runs-in">Runs in</span>
        <code data-testid="automation-command-text">Settings --run</code>
      </div>
      <span data-testid="schedule-editor-conversation-mode-hint">Each run continues this automation’s latest unarchived conversation, or starts one if there is none.</span>
    </div>
    <button data-testid="holiday-frost-dismiss-button" aria-label="Hide Seasonal Touches"><span>hide snow</span></button>
  `);
  const d = dom.window.document;
  const get = (id) => d.getElementById(id);

  assert.equal(d.querySelector('h2').textContent, '已批准的网站');
  assert.equal(get('add-site-btn').textContent, '添加网站');
  assert.equal(get('api-keys-title').textContent, 'API 密钥');
  assert.equal(get('gemini-label').textContent, 'Gemini API 密钥');
  assert.equal(d.querySelector('[data-testid="gemini-api-key-input"]').getAttribute('placeholder'), '输入 API 密钥');
  assert.equal(d.querySelector('[data-testid="gemini-api-key-visibility-toggle"]').getAttribute('aria-label'), '显示 API 密钥');
  assert.equal(d.querySelector('[data-testid="banked-resets-count"]').textContent, '2 次储备重置可用');
  assert.equal(d.querySelector('[data-testid="banked-resets-covered-badge"]').textContent, '支持储备额度重置');
  assert.equal(get('use-reset-btn').textContent, '使用重置');
  assert.equal(get('cua-title').textContent, '电脑操控：应用权限');
  assert.equal(d.querySelector('[data-testid="computer-app-policies-revoke-all"]').textContent, '撤销全部始终允许');
  assert.equal(get('cua-app-name').textContent, 'Preview');
  assert.equal(d.querySelector('[data-testid="computer-app-policy-select-com.apple.Preview"]').textContent, '始终允许');
  assert.equal(d.querySelector('[data-testid="computer-app-policy-select-com.apple.Preview"]').getAttribute('aria-label'), 'Preview 的权限');
  assert.equal(get('seasonal-lbl').textContent, '节日主题装饰');
  assert.equal(get('seasonal-desc').textContent, '持续至 1 月 1 日的节日小装饰');

  assert.equal(get('br-title').textContent, '使用 1 次储备重置？');
  assert.equal(d.querySelector('[data-testid="banked-reset-confirm-button"]').textContent, '重置 Gemini 用量');

  assert.equal(get('cc-head').textContent, '请先确认再让智能体继续');
  assert.equal(get('cc-lbl-action').textContent, '操作：');
  assert.equal(get('cc-val-action').textContent, 'Delete');
  assert.equal(get('cc-lbl-app').textContent, '应用：');
  assert.equal(get('cc-val-app').textContent, 'Settings');
  assert.equal(get('cc-agent-hdr').textContent, '智能体说明（未经校验）');
  assert.equal(get('cc-agent-body').textContent, 'Settings');
  assert.equal(get('cc-takeover').textContent, '由我接管');
  assert.equal(get('cc-deny').textContent, '拒绝并停止');

  assert.equal(d.querySelector('[data-testid="workspace-trust-banner-text"]').textContent, '此项目处于受限模式');
  assert.equal(d.querySelector('[data-testid="workspace-trust-banner-trust-btn"]').textContent, '信任');
  assert.equal(get('wt-title').textContent, '信任 my-repo 中的文件夹？');
  assert.equal(d.querySelector('[data-testid="workspace-trust-folder-list"]').getAttribute('aria-label'), '未受信任的文件夹');
  assert.equal(d.querySelector('[data-testid="workspace-trust-folder"]').textContent, '/tmp/Settings');
  assert.equal(d.querySelector('[data-testid="workspace-trust-folder"]').getAttribute('title'), '/tmp/Settings');
  assert.equal(d.querySelector('[data-testid="workspace-trust-stay-restricted-btn"]').textContent, '保持受限');

  assert.equal(d.querySelector('[data-testid="live-browser-status"]').textContent, '正在启动浏览器…');
  assert.equal(d.querySelector('[data-testid="live-browser-take-control"]').textContent, '接管控制');
  assert.equal(d.querySelector('[data-testid="live-browser-tab-strip"]').getAttribute('aria-label'), '浏览器智能体');
  assert.equal(d.querySelector('[data-testid="live-browser-tab"]').textContent, 'Settings');
  assert.equal(get('lb-page-title').textContent, 'Settings');
  assert.equal(get('lb-page-url').textContent, 'https://example.com/settings');
  assert.equal(d.querySelector('[data-testid="live-browser-starting"]').textContent, '智能体打开网页后将在此处显示。');

  assert.equal(d.querySelector('[data-testid="url-security-chrome-import-button"]').textContent, '从 Chrome 导入此站点数据（example.com）');
  assert.equal(d.querySelector('[data-testid="url-security-chrome-import-copy-debug-url"]').getAttribute('aria-label'), '复制 Chrome 远程调试链接');
  assert.equal(d.querySelector('[data-testid="dynamic-oauth-open-link"]').textContent, '打开登录页面');
  assert.equal(d.querySelector('[data-testid="dynamic-oauth-copy-callback-uri"]').getAttribute('aria-label'), '复制 OAuth 回调地址');
  assert.equal(d.querySelector('[data-testid="dynamic-oauth-callback-uri"]').textContent, 'http://127.0.0.1:9999/callback');

  assert.equal(get('ctx-title').textContent, '上下文窗口');
  assert.equal(get('ctx-pct').textContent, '已使用 42%');
  assert.equal(get('ctx-tok').textContent, '已用 12k / 共 128k');
  assert.equal(get('ctx-inst').textContent, '指令与工具');
  assert.equal(get('ctx-free').textContent, '剩余可用');

  assert.equal(d.querySelector('[data-testid="archived-chat-banner"]').textContent, '此对话已归档。恢复');
  assert.equal(d.querySelector('[data-testid="changed-files-show-more"]').textContent, '再显示 200 项（剩余 350 项）');
  assert.equal(get('vcf-rate').textContent, '为通话评分');
  assert.equal(d.querySelector('[data-testid="voice-call-feedback-up"]').getAttribute('aria-label'), '语音通话体验良好');
  assert.equal(d.querySelector('[data-testid="voice-call-feedback-text"]').getAttribute('placeholder'), '你喜欢这次通话的哪些方面？（可选）');
  assert.equal(get('auto-runs-in').textContent, '运行方式');
  assert.equal(d.querySelector('[data-testid="automation-command-text"]').textContent, 'Settings --run');
  assert.equal(d.querySelector('[data-testid="schedule-editor-conversation-mode-hint"]').textContent, '每次运行将接着此自动化最近一个未归档的对话继续；若不存在则新建对话。');
  assert.equal(d.querySelector('[data-testid="holiday-frost-dismiss-button"]').textContent, '隐藏雪花特效');
  assert.equal(d.querySelector('[data-testid="holiday-frost-dismiss-button"]').getAttribute('aria-label'), '隐藏节日装饰');

  // Dynamic mutation test (replace-skill-modal)
  const dynWrap = d.createElement('div');
  dynWrap.setAttribute('role', 'dialog');
  dynWrap.innerHTML = `<div data-testid="replace-skill-modal"><h2>Replace Skill</h2><button data-testid="confirm-replace-skill">Replace</button></div>`;
  d.body.appendChild(dynWrap);
  await wait();
  assert.equal(dynWrap.querySelector('h2').textContent, '替换技能');
  assert.equal(dynWrap.querySelector('[data-testid="confirm-replace-skill"]').textContent, '替换');

  // Full restore on disable
  dom.window.__antigravity_chinese_patch__.setEnabled(false);
  assert.equal(get('api-keys-title').textContent, 'API Keys');
  assert.equal(d.querySelector('[data-testid="gemini-api-key-input"]').getAttribute('placeholder'), 'Enter API key');
  assert.equal(d.querySelector('[data-testid="live-browser-take-control"]').textContent, 'Take control');
  assert.equal(d.querySelector('[data-testid="workspace-trust-banner-text"]').textContent, 'This project is in Restricted Mode');
  assert.equal(get('ctx-tok').textContent, '12k of 128k tokens');
  assert.equal(dynWrap.querySelector('h2').textContent, 'Replace Skill');
  assert.equal(d.querySelector('[data-testid="holiday-frost-dismiss-button"]').textContent, 'hide snow');
  dom.window.close();

  // Onboarding error screen protects raw backend error while translating heading and buttons
  const obDom = create(`
    <div class="w-full h-full">
      <div id="ob-title" class="text-xl font-medium mb-1">There was an unexpected issue setting up your account.</div>
      <p id="ob-err" class="my-4 text-muted-foreground">context deadline exceeded</p>
      <button id="ob-btn">Continue with different account</button>
      <button id="ob-help">Having trouble signing in?</button>
    </div>
  `, 'https://127.0.0.1:12345/onboarding');
  const obDoc = obDom.window.document;
  assert.equal(obDoc.getElementById('ob-title').textContent, '设置你的账号时遇到意外问题。');
  assert.equal(obDoc.getElementById('ob-err').textContent, 'context deadline exceeded');
  assert.equal(obDoc.getElementById('ob-btn').textContent, '改用其他账号继续');
  assert.equal(obDoc.getElementById('ob-help').textContent, '登录遇到问题？');
  obDom.window.__antigravity_chinese_patch__.setEnabled(false);
  assert.equal(obDoc.getElementById('ob-title').textContent, 'There was an unexpected issue setting up your account.');
  assert.equal(obDoc.getElementById('ob-btn').textContent, 'Continue with different account');
  obDom.window.close();
});

test('v3.0.11 translates 2.39.0 onboarding SSO, select plan, settings, user MCP servers, computer live pane, snooze, team agents, fork, status group, and topic routing while protecting user/model data', async () => {
  const body = `
    <div data-testid="onboarding-brand-shell">
      <button data-testid="onboarding-unified-sign-in" title="Continue with Google">Continue with Google</button>
      <button data-testid="onboarding-enterprise-sso-toggle"><span>Use enterprise SSO</span></button>
      <p id="sso-desc">Use this option if your administrator has provided you with a Google Cloud <a href="https://cloud.google.com">Workforce Identity Federation</a> URL</p>
      <label id="sso-lbl">Workforce Identity Federation URL</label>
      <input data-testid="onboarding-sso-input" value="Settings" placeholder="https://auth.cloud.google/signin/locations/global/workforcePools/..." />
      <button data-testid="onboarding-sso-submit">Sign in with SSO</button>
    </div>
    <div data-testid="select-plan-screen">
      <h1 id="sp-h1">Select plan</h1>
      <div data-testid="select-plan-empty">
        <span id="sp-empty-title">No plan found</span>
        <span id="sp-empty-desc">No plan found for this account. Antigravity may not be set up or available for your organization yet.</span>
        <a id="sp-org-link">Get access through my organization</a>
      </div>
      <button data-testid="select-plan-other-billing">
        <span id="sp-other-title">Other plan options</span>
        <span id="sp-other-sub">I have a Gemini Enterprise plan or a Google Cloud project</span>
      </button>
      <div data-testid="select-plan-other-options" role="radiogroup" aria-label="Other plan options">
        <div><div id="sp-ent-title">Gemini Enterprise</div><div id="sp-ent-desc">Use a Gemini Enterprise license purchased on your own Google Cloud project.</div></div>
        <div><div id="sp-api-title">Gemini platform API</div><div id="sp-api-desc">Pay only for the tokens you use, billed through Gemini platform API.</div></div>
      </div>
    </div>
    <section aria-label="Settings">
      <h1>Settings</h1>
      <nav><button>General</button><button>Application</button><button>Appearance</button></nav>
      <article>
        <h2 id="set-cu-h2">Computer Use</h2>
        <div data-testid="computer-app-policies">
          <p id="set-cu-sub">Control which apps the agent can use without asking. Terminals, code editors, password managers, and System Settings are always blocked.</p>
          <span id="set-cu-empty">No saved app permissions.</span>
          <span id="set-cu-check">Checking app identity…</span>
        </div>
        <div data-testid="agent-emotes-setting-row">
          <span id="emote-lbl">Agent emotes</span>
          <span id="emote-desc">Play hover and status emotes on agent avatars</span>
        </div>
        <div>
          <span id="hide-acct-lbl">Hide name and email</span>
          <span id="hide-acct-desc">Hide your name, email, and profile photo from the greeting, settings, and feedback screens.</span>
        </div>
        <div data-testid="api-keys-section">
          <button data-testid="gemini-api-key-relaunch-button">Relaunch</button>
          <span id="api-relaunch-note">Changes take effect after relaunching Antigravity.</span>
        </div>
      </article>
    </section>
    <div role="dialog">
      <h2 id="wt-generic-title">Trust folders in this project?</h2>
      <div data-testid="workspace-trust-modal">
        <span data-testid="workspace-trust-folder">/tmp/Settings</span>
      </div>
    </div>
    <div data-testid="user-mcp-servers">
      <h3 id="mcp-hdr">Your MCP servers</h3>
      <button data-testid="add-user-mcp-server">Add MCP server</button>
      <ul>
        <li data-testid="user-mcp-server-p1">
          <div>
            <span id="mcp-name" class="font-medium text-foreground truncate">Settings</span>
            <span id="mcp-url" class="text-sm text-muted-foreground truncate">https://mcp.example.com/mcp<!-- --> · Connected</span>
          </div>
          <button id="mcp-rm">Remove</button>
        </li>
      </ul>
    </div>
    <div role="dialog">
      <h2 id="mcp-dlg-title">Add MCP server</h2>
      <form data-testid="add-user-mcp-server-form">
        <label id="mcp-f-name">Name<input data-testid="user-mcp-server-name" value="Settings" /></label>
        <label id="mcp-f-url">Server URL<input data-testid="user-mcp-server-url" /></label>
        <fieldset><legend id="mcp-f-auth">Authentication</legend>
          <label id="mcp-f-oauth"><input type="radio" data-testid="user-mcp-server-auth-oauth" />Sign in with OAuth</label>
          <label id="mcp-f-none"><input type="radio" data-testid="user-mcp-server-auth-none" />None</label>
        </fieldset>
        <button data-testid="add-user-mcp-server-cancel">Cancel</button>
        <button data-testid="add-user-mcp-server-submit">Add</button>
      </form>
    </div>
    <aside aria-label="Sidebar">
      <button data-testid="conversation-snooze-button" aria-label="Snooze"></button>
      <button data-testid="new-team-agents-pill" title="2 new agents available" aria-label="2 new agents available"><span>2<!-- --> new</span></button>
    </aside>
    <div role="menu">
      <div data-testid="conversation-snooze-preset-one_hour"><span id="sn-1h">In 1 hour</span></div>
      <div data-testid="conversation-snooze-preset-tomorrow"><span id="sn-tmr">Tomorrow</span></div>
    </div>
    <div data-testid="new-team-agents-popover" aria-label="2 new team agents available">
      <span id="nta-hdr">2 new team agents available</span>
      <span id="nta-sub">Choose which agents to show in your sidebar.</span>
      <button data-testid="new-team-agents-close" aria-label="Close new agents popover"></button>
      <div data-testid="new-team-agent-row-a1">
        <span id="nta-agent-name" class="truncate text-compact font-medium text-foreground">Settings</span>
        <button data-testid="new-team-agent-show-a1">Show</button>
        <button data-testid="new-team-agent-hide-a1">Hide</button>
      </div>
      <button data-testid="new-team-agents-show-all">Show all (<!-- -->2<!-- -->)</button>
      <button data-testid="new-team-agents-hide-all">Hide all</button>
    </div>
    <span data-testid="conversation-hover-card-machine">
      <span data-testid="conversation-hover-card-machine-name">Settings</span>
      <span data-testid="conversation-hover-card-machine-offline"> · Offline</span>
    </span>
    <button data-testid="instance-selector-show-all">Show all (5)</button>
    <div data-testid="computer-live-pane" data-agy-agents-pane="">
      <div role="tablist" aria-label="Computer windows" data-testid="computer-live-window-strip">
        <button data-testid="computer-live-window-tab">Settings</button>
      </div>
      <div data-testid="computer-live-state-idle"><span id="cl-idle">No active computer session</span></div>
      <div data-testid="computer-live-state-locked"><span id="cl-locked">Screen is locked</span></div>
      <button data-testid="computer-live-reconnect-button">Reconnect</button>
    </div>
    <button data-testid="remote-stream-take-control-button">Take control</button>
    <button data-testid="computer-subagent-open-live"><span>Starting Computer Use</span></button>
    <button data-testid="computer-subagent-steps-earlier">Show 3 earlier steps</button>
    <div data-testid="fork-banner-deleted-parent">
      <span id="fb-lead">Forked from</span><span id="fb-del">Deleted conversation</span>
    </div>
    <div data-testid="forked-parent-deleted">
      <p id="fpd-title">Original conversation was deleted</p>
      <p id="fpd-desc">The conversation this was forked from is no longer available.</p>
      <button id="fpd-btn">Close split view</button>
    </div>
    <div data-testid="session-status-group">
      <button data-testid="session-status-group-toggle" aria-label="Expand 3 earlier updates">
        <span id="ssg-badge">Status</span>
        <span id="ssg-cnt">3 earlier updates</span>
        <span id="ssg-act">Expand</span>
      </button>
      <div data-testid="session-status-group-list"><p id="ssg-body">Settings</p></div>
    </div>
    <div data-testid="topic-route-strip-checking">
      <span data-testid="topic-route-checking-label">Checking open threads...</span>
      <button data-testid="topic-route-create-now">Create new now</button>
      <button data-testid="topic-route-cancel" aria-label="Cancel routing check">Cancel</button>
      <p data-testid="topic-route-thought-summary">Settings</p>
    </div>
    <div data-testid="topic-route-strip-match" aria-label="Existing thread match">
      <span id="trm-badge">Existing thread found</span>
      <span data-testid="topic-route-match-title">Settings</span>
      <p data-testid="topic-route-match-reason">General</p>
      <button data-testid="topic-route-create-instead">Create new instead</button>
    </div>
    <div data-testid="jetbox-access-blocked-screen">
      <div id="jab-title">Access restricted</div>
      <p data-testid="jetbox-access-blocked-message">Settings</p>
      <button data-testid="jetbox-access-blocked-reload-button">Reload</button>
      <button data-testid="jetbox-access-blocked-sign-out-button">Sign Out</button>
    </div>
    <span data-testid="image-gen-delight-pill">Neon Banana</span>
    <div data-testid="inline-permission-card">
      <span data-testid="permission-workflow-header">Settings</span>
    </div>
  `;
  const dom = create(body, 'https://127.0.0.1:12345/onboarding');
  const d = dom.window.document;
  const get = (id) => d.getElementById(id);

  assert.equal(d.querySelector('[data-testid="onboarding-unified-sign-in"]').textContent, '通过 Google 继续');
  assert.equal(d.querySelector('[data-testid="onboarding-unified-sign-in"]').getAttribute('title'), '通过 Google 继续');
  assert.equal(d.querySelector('[data-testid="onboarding-enterprise-sso-toggle"]').textContent, '使用企业 SSO');
  assert.equal(get('sso-desc').firstChild.nodeValue.trim(), '如果管理员为您提供了 Google Cloud');
  assert.equal(d.querySelector('[data-testid="onboarding-sso-input"]').value, 'Settings');
  assert.equal(d.querySelector('[data-testid="onboarding-sso-submit"]').textContent, '使用 SSO 登录');

  assert.equal(get('sp-h1').textContent, '选择套餐');
  assert.equal(get('sp-empty-title').textContent, '未找到可用套餐');
  assert.equal(get('sp-org-link').textContent, '通过组织获取访问权限');
  assert.equal(get('sp-other-title').textContent, '其他套餐选项');
  assert.equal(get('sp-other-sub').textContent, '我已有 Gemini Enterprise 套餐或 Google Cloud 项目');
  assert.equal(get('sp-api-title').textContent, 'Gemini 平台 API');

  assert.equal(get('set-cu-h2').textContent, '电脑操控');
  assert.equal(get('set-cu-empty').textContent, '暂无已保存的应用权限。');
  assert.equal(get('set-cu-check').textContent, '正在校验应用身份…');
  assert.equal(get('emote-lbl').textContent, '智能体表情动画');
  assert.equal(get('emote-desc').textContent, '在智能体头像上播放悬停与状态表情动画');
  assert.equal(get('hide-acct-lbl').textContent, '隐藏姓名和邮箱');
  assert.equal(d.querySelector('[data-testid="gemini-api-key-relaunch-button"]').textContent, '重新启动');
  assert.equal(get('api-relaunch-note').textContent, '重新启动 Antigravity 后更改生效。');
  assert.equal(get('wt-generic-title').textContent, '信任此项目中的文件夹？');
  assert.equal(d.querySelector('[data-testid="workspace-trust-folder"]').textContent, '/tmp/Settings');

  assert.equal(get('mcp-hdr').textContent, '你的 MCP 服务器');
  assert.equal(d.querySelector('[data-testid="add-user-mcp-server"]').textContent, '添加 MCP 服务器');
  assert.equal(get('mcp-name').textContent, 'Settings');
  assert.equal(get('mcp-url').textContent, 'https://mcp.example.com/mcp · 已连接');
  assert.equal(get('mcp-rm').textContent, '移除');
  assert.equal(get('mcp-dlg-title').textContent, '添加 MCP 服务器');
  assert.equal(get('mcp-f-auth').textContent, '身份验证');
  assert.equal(get('mcp-f-oauth').textContent, '使用 OAuth 登录');
  assert.equal(d.querySelector('[data-testid="user-mcp-server-name"]').value, 'Settings');

  assert.equal(d.querySelector('[data-testid="conversation-snooze-button"]').getAttribute('aria-label'), '稍后提醒');
  assert.equal(get('sn-1h').textContent, '1 小时后');
  assert.equal(get('sn-tmr').textContent, '明天');
  assert.equal(d.querySelector('[data-testid="new-team-agents-pill"]').textContent, '2 个新增');
  assert.equal(d.querySelector('[data-testid="new-team-agents-pill"]').getAttribute('aria-label'), '有 2 个新增智能体可用');
  assert.equal(get('nta-hdr').textContent, '有 2 个新增团队智能体可用');
  assert.equal(get('nta-sub').textContent, '选择要在侧边栏中显示的智能体。');
  assert.equal(get('nta-agent-name').textContent, 'Settings');
  assert.equal(d.querySelector('[data-testid="new-team-agent-show-a1"]').textContent, '显示');
  assert.equal(d.querySelector('[data-testid="new-team-agent-hide-a1"]').textContent, '隐藏');
  assert.equal(d.querySelector('[data-testid="new-team-agents-show-all"]').textContent, '全部显示（2）');
  assert.equal(d.querySelector('[data-testid="new-team-agents-hide-all"]').textContent, '全部隐藏');
  assert.equal(d.querySelector('[data-testid="conversation-hover-card-machine-name"]').textContent, 'Settings');
  assert.equal(d.querySelector('[data-testid="conversation-hover-card-machine-offline"]').textContent, ' · 离线');
  assert.equal(d.querySelector('[data-testid="instance-selector-show-all"]').textContent, '全部显示（5）');

  assert.equal(d.querySelector('[data-testid="computer-live-window-tab"]').textContent, 'Settings');
  assert.equal(get('cl-idle').textContent, '暂无活跃的电脑操控会话');
  assert.equal(get('cl-locked').textContent, '屏幕已锁定');
  assert.equal(d.querySelector('[data-testid="computer-live-reconnect-button"]').textContent, '重新连接');
  assert.equal(d.querySelector('[data-testid="remote-stream-take-control-button"]').textContent, '接管控制');
  assert.equal(d.querySelector('[data-testid="computer-subagent-open-live"]').textContent, '正在启动电脑操控');
  assert.equal(d.querySelector('[data-testid="computer-subagent-steps-earlier"]').textContent, '显示 3 个较早步骤');

  assert.equal(get('fb-lead').textContent, '分支自');
  assert.equal(get('fb-del').textContent, '已删除的对话');
  assert.equal(get('fpd-title').textContent, '原始对话已被删除');
  assert.equal(get('fpd-btn').textContent, '关闭分屏视图');

  assert.equal(get('ssg-badge').textContent, '状态');
  assert.equal(get('ssg-cnt').textContent, '3 条较早状态更新');
  assert.equal(get('ssg-act').textContent, '展开');
  assert.equal(d.querySelector('[data-testid="session-status-group-toggle"]').getAttribute('aria-label'), '展开 3 条较早状态更新');
  assert.equal(get('ssg-body').textContent, 'Settings');

  assert.equal(d.querySelector('[data-testid="topic-route-checking-label"]').textContent, '正在检查进行中的话题...');
  assert.equal(d.querySelector('[data-testid="topic-route-create-now"]').textContent, '立即新建话题');
  assert.equal(d.querySelector('[data-testid="topic-route-cancel"]').getAttribute('aria-label'), '取消话题匹配检查');
  assert.equal(d.querySelector('[data-testid="topic-route-thought-summary"]').textContent, 'Settings');
  assert.equal(get('trm-badge').textContent, '找到已有话题');
  assert.equal(d.querySelector('[data-testid="topic-route-match-title"]').textContent, 'Settings');
  assert.equal(d.querySelector('[data-testid="topic-route-match-reason"]').textContent, 'General');
  assert.equal(d.querySelector('[data-testid="topic-route-create-instead"]').textContent, '改为新建话题');

  assert.equal(get('jab-title').textContent, '访问受限');
  assert.equal(d.querySelector('[data-testid="jetbox-access-blocked-message"]').textContent, 'Settings');
  assert.equal(d.querySelector('[data-testid="jetbox-access-blocked-reload-button"]').textContent, '重新加载');
  assert.equal(d.querySelector('[data-testid="jetbox-access-blocked-sign-out-button"]').textContent, '退出登录');
  assert.equal(d.querySelector('[data-testid="image-gen-delight-pill"]').textContent, 'Neon Banana');
  assert.equal(d.querySelector('[data-testid="permission-workflow-header"]').textContent, 'Settings');

  // Dynamic mutation test (onboarding SSO toggle expanded dynamically)
  const dynSso = d.createElement('button');
  dynSso.setAttribute('data-testid', 'onboarding-sso-submit');
  dynSso.textContent = 'Sign in with SSO';
  d.body.appendChild(dynSso);
  await wait();
  assert.equal(dynSso.textContent, '使用 SSO 登录');

  // Full restore on disable
  dom.window.__antigravity_chinese_patch__.setEnabled(false);
  assert.equal(d.querySelector('[data-testid="onboarding-unified-sign-in"]').textContent, 'Continue with Google');
  assert.equal(d.querySelector('[data-testid="onboarding-enterprise-sso-toggle"]').textContent, 'Use enterprise SSO');
  assert.equal(get('mcp-url').textContent, 'https://mcp.example.com/mcp · Connected');
  assert.equal(d.querySelector('[data-testid="new-team-agents-pill"]').textContent, '2 new');
  assert.equal(get('ssg-cnt').textContent, '3 earlier updates');
  assert.equal(dynSso.textContent, 'Sign in with SSO');
  dom.window.close();
});

test('v3.0.12 translates 2.40.0-2.41.0 plan refresh, overview browser, scroll-to-top, mute tab, widget quote, binary reveal, upload limit, MCP badges, import settings, and invites while protecting user/model data', async () => {
  const html = `
    <aside aria-label="Sidebar">
      <button data-testid="plugins-nav-collapse-button" aria-label="Collapse Plugins" title="Collapse Plugins"></button>
      <button data-testid="project-invites-trigger" aria-label="2 project invitations"><span>2 invites</span></button>
    </aside>

    <div data-testid="onboarding-brand-shell"><h1 id="ob-welcome">Welcome to Antigravity</h1></div>

    <div data-testid="select-plan-screen">
      <button data-testid="select-plan-refresh" aria-label="Refresh plan and quota">Refresh</button>
    </div>

    <div aria-label="Settings" class="settings-modal-container">
      <h1>Settings</h1>
      <button data-testid="settings-nav-item-Import">Import</button>
      <button data-testid="settings-account-refresh-button" aria-label="Refresh plan and quota"></button>
      <h2 id="imp-h2">Import</h2>
      <div data-testid="settings-import-section">
        <p id="imp-desc">Bring rules, skills, MCP servers, and recent local chats from other coding apps into Antigravity.</p>
        <span id="imp-scan">Scanning for other coding apps…</span>
        <span id="imp-sel">3 items selected</span>
        <span id="imp-done">Imported 5 items into Antigravity.</span>
        <button data-testid="settings-import-submit">Import to Antigravity</button>
        <button data-testid="settings-import-again">Import more</button>
        <button data-testid="settings-import-back-home">Back to Home</button>
      </div>
    </div>

    <div data-testid="overview-panel">
      <div data-testid="overview-panel-host-header">
        <button id="ov-browser" aria-label="Workspace Browser">Browser</button>
        <button id="ov-files">Files</button>
      </div>
    </div>

    <button id="scroll-top" aria-label="Scroll to Top"></button>
    <button id="scroll-bottom" aria-label="Scroll to Bottom (3 unread)"></button>

    <button data-testid="side-panel-tab-audio-toggle" title="Mute tab"></button>
    <div data-testid="live-browser-point-to-prompt-notice">Click an element to add it to the chat. Press Esc to cancel.</div>
    <button data-testid="fg-stage-exit-split-button" title="Exit side-by-side mode and restore layout">Exit split</button>
    <div data-testid="file-viewer-reconnecting-banner">Connection lost. Showing the last loaded version while reconnecting…</div>

    <div class="agy-selection-pill">
      <button data-testid="html-selection-comment"><span>Comment</span></button>
      <button data-testid="html-selection-add-to-chat"><span>Add to Chat</span></button>
    </div>

    <div data-testid="binary-file-no-preview">
      <span id="bin-msg">Preview is not available for this file type.</span>
      <div class="flex flex-wrap">
        <span id="bin-name">Settings</span>
        <button data-testid="binary-file-no-preview-reveal">Show in File Manager</button>
      </div>
    </div>

    <div role="dialog">
      <h2 id="ul-title">Too many files to upload</h2>
      <p id="ul-body">The folder "Settings" exceeds the 1,000 file upload limit.</p>
      <span id="ul-drive-h">Use Google Drive for large uploads</span>
      <p id="ul-limits">Direct upload limits: up to 10 files and 20 MB per message, or 1,000 files per folder.</p>
      <button data-testid="upload-limit-modal-dismiss">Not now</button>
      <button data-testid="upload-limit-modal-drive-cta">Set up Google Drive</button>
    </div>

    <div data-testid="mcp-store-row">
      <div>
        <a class="group font-medium truncate" id="mcp-srv-name">Settings</a>
        <span class="inline-flex font-medium" id="mcp-approved">Approved</span>
        <span id="mcp-org">by Organization</span>
        <span id="mcp-blocked">Blocked by Organization Policy</span>
      </div>
      <div class="line-clamp-2" id="mcp-srv-desc">Settings</div>
    </div>

    <div data-testid="customizations-marketplace">
      <div data-testid="customization-card">
        <div class="font-medium"><button id="partner-plugin">Firecrawl</button></div>
      </div>
    </div>

    <div data-testid="home-migrate-card">
      <h3 id="hm-title">Migrate your stuff?</h3>
      <p id="hm-found">Found Claude Code, Cursor on this computer.</p>
      <button data-testid="home-migrate-card-yes">Yes</button>
      <button data-testid="home-migrate-card-dismiss">Dismiss</button>
    </div>

    <div data-testid="project-invites-popover">
      <p id="pi-desc">Accept an invitation to add the project to your sidebar.</p>
      <div data-testid="project-invite-row-a1">
        <span class="truncate text-compact font-medium" id="pi-name">Settings</span>
        <span id="pi-role">Admin</span>
        <span id="pi-by">Invited by @alice</span>
        <span class="truncate font-mono" id="pi-exec">Settings</span>
        <button data-testid="project-invite-decline-a1">Decline</button>
        <button data-testid="project-invite-accept-a1">Accept</button>
      </div>
    </div>

    <div data-testid="input-box-notification-card">
      <p id="plan-upd">Your models and quota now reflect your new plan.</p>
      <button data-testid="input-box-notification-card-refresh">Refresh</button>
    </div>

    <div data-testid="remote-agents-admin-disabled-banner">Hosted remote agents are disabled by your organization administrator.</div>
    <button data-testid="remote-swarm-board-pill">Open the Swarm UI</button>
    <button data-testid="rewind-request-step">Rewind to before</button>

    <div data-testid="automation-detail-page">
      <div data-testid="automation-raw-args">
        <span id="auto-args-hdr">Arguments</span>
        <span data-testid="automation-raw-args-text" id="auto-args-val">Settings</span>
      </div>
    </div>

    <div data-testid="thinking-collapsible-content" id="think-body">Settings</div>
  `;

  const dom = create(html);
  const d = dom.window.document;
  const get = (id) => d.getElementById(id);

  assert.equal(get('ob-welcome').textContent, '欢迎使用 Antigravity');
  assert.equal(d.querySelector('[data-testid="plugins-nav-collapse-button"]').getAttribute('aria-label'), '折叠插件');
  assert.equal(d.querySelector('[data-testid="project-invites-trigger"]').textContent, '2 条邀请');
  assert.equal(d.querySelector('[data-testid="project-invites-trigger"]').getAttribute('aria-label'), '2 条项目邀请');
  assert.equal(d.querySelector('[data-testid="select-plan-refresh"]').getAttribute('aria-label'), '刷新套餐与配额');
  assert.equal(d.querySelector('[data-testid="settings-account-refresh-button"]').getAttribute('aria-label'), '刷新套餐与配额');

  assert.equal(get('imp-h2').textContent, '导入');
  assert.equal(get('imp-scan').textContent, '正在扫描其他编程应用…');
  assert.equal(get('imp-sel').textContent, '已选 3 项');
  assert.equal(get('imp-done').textContent, '已将 5 项导入 Antigravity。');
  assert.equal(d.querySelector('[data-testid="settings-import-submit"]').textContent, '导入到 Antigravity');
  assert.equal(d.querySelector('[data-testid="settings-import-again"]').textContent, '继续导入');
  assert.equal(d.querySelector('[data-testid="settings-import-back-home"]').textContent, '返回首页');

  assert.equal(get('ov-browser').textContent, '浏览器');
  assert.equal(get('ov-browser').getAttribute('aria-label'), '工作区浏览器');
  assert.equal(get('scroll-top').getAttribute('aria-label'), '回到顶部');
  assert.equal(get('scroll-bottom').getAttribute('aria-label'), '回到底部（3 条未读）');

  assert.equal(d.querySelector('[data-testid="side-panel-tab-audio-toggle"]').getAttribute('title'), '静音标签页');
  assert.equal(d.querySelector('[data-testid="live-browser-point-to-prompt-notice"]').textContent, '点击页面元素将其添加到对话，按 Esc 取消。');
  assert.equal(d.querySelector('[data-testid="fg-stage-exit-split-button"]').textContent, '退出分屏');
  assert.equal(d.querySelector('[data-testid="fg-stage-exit-split-button"]').getAttribute('title'), '退出并排模式并恢复布局');
  assert.equal(d.querySelector('[data-testid="file-viewer-reconnecting-banner"]').textContent, '连接已断开，正在重连，当前显示上次加载的版本…');

  assert.equal(d.querySelector('[data-testid="html-selection-comment"]').textContent, '评论');
  assert.equal(d.querySelector('[data-testid="html-selection-add-to-chat"]').textContent, '添加到对话');

  assert.equal(get('bin-msg').textContent, '此文件类型不支持预览。');
  assert.equal(get('bin-name').textContent, 'Settings');
  assert.equal(d.querySelector('[data-testid="binary-file-no-preview-reveal"]').textContent, '在文件管理器中显示');

  assert.equal(get('ul-title').textContent, '上传文件数量过多');
  assert.equal(get('ul-body').textContent, '文件夹“Settings”超出了 1,000 个文件的上传数量限制。');
  assert.equal(get('ul-drive-h').textContent, '大文件上传请使用 Google Drive');
  assert.equal(get('ul-limits').textContent, '直接上传限制：每条消息最多 10 个文件且总计不超过 20 MB，或单个文件夹最多 1,000 个文件。');
  assert.equal(d.querySelector('[data-testid="upload-limit-modal-dismiss"]').textContent, '暂不');
  assert.equal(d.querySelector('[data-testid="upload-limit-modal-drive-cta"]').textContent, '配置 Google Drive');

  assert.equal(get('mcp-srv-name').textContent, 'Settings');
  assert.equal(get('mcp-srv-desc').textContent, 'Settings');
  assert.equal(get('mcp-approved').textContent, '已批准');
  assert.equal(get('mcp-org').textContent, '由组织提供');
  assert.equal(get('mcp-blocked').textContent, '已被组织策略阻止');
  assert.equal(get('partner-plugin').textContent, 'Firecrawl');

  assert.equal(get('hm-title').textContent, '迁移你的配置与数据？');
  assert.equal(get('hm-found').textContent, '在此电脑上检测到 Claude Code, Cursor。');
  assert.equal(get('pi-desc').textContent, '接受邀请以将该共享项目添加到侧边栏。');
  assert.equal(get('pi-name').textContent, 'Settings');
  assert.equal(get('pi-exec').textContent, 'Settings');
  assert.equal(get('pi-role').textContent, '管理员');
  assert.equal(get('pi-by').textContent, '由 @alice 邀请');

  assert.equal(get('plan-upd').textContent, '你的模型与配额已更新为新套餐。');
  assert.equal(d.querySelector('[data-testid="remote-agents-admin-disabled-banner"]').textContent, '托管远程智能体已被组织管理员禁用。');
  assert.equal(d.querySelector('[data-testid="remote-swarm-board-pill"]').textContent, '打开 Swarm 面板');
  assert.equal(d.querySelector('[data-testid="rewind-request-step"]').textContent, '回退到此前状态');

  assert.equal(get('auto-args-hdr').textContent, '参数');
  assert.equal(get('auto-args-val').textContent, 'Settings');
  assert.equal(get('think-body').textContent, 'Settings');

  // Native Electron context menu Mute Tab / Unmute Tab
  const menuOut = dom.window.__antigravity_chinese_patch__.translateMenu([
    { id: 'toggle-mute-tab', label: 'Mute Tab' },
    { id: 'toggle-unmute-tab', label: 'Unmute Tab' },
  ]);
  assert.equal(menuOut[0].label, '静音标签页');
  assert.equal(menuOut[1].label, '取消静音标签页');

  // Full restore on disable
  dom.window.__antigravity_chinese_patch__.setEnabled(false);
  assert.equal(get('ob-welcome').textContent, 'Welcome to Antigravity');
  assert.equal(get('scroll-top').getAttribute('aria-label'), 'Scroll to Top');
  assert.equal(get('scroll-bottom').getAttribute('aria-label'), 'Scroll to Bottom (3 unread)');
  assert.equal(d.querySelector('[data-testid="side-panel-tab-audio-toggle"]').getAttribute('title'), 'Mute tab');
  assert.equal(d.querySelector('[data-testid="html-selection-add-to-chat"]').textContent, 'Add to Chat');
  assert.equal(get('ul-title').textContent, 'Too many files to upload');
  assert.equal(get('mcp-approved').textContent, 'Approved');
  assert.equal(get('pi-by').textContent, 'Invited by @alice');
  dom.window.close();
});

test('2.42.0 settings layout, custom MCP wizard, plugin auto-updates, remote control pairing, browser use prompt, and upload details protect dynamic data', () => {
  const html = `
    <aside aria-label="Sidebar">
      <button id="v242-show-more">Show 185 More</button>
    </aside>
    <div role="dialog" aria-label="Settings">
      <h1>Settings</h1>
      <nav data-testid="settings-sidebar">
        <h2 id="v242-sec-pref">Preferences</h2>
        <button data-testid="settings-nav-item-General">General</button>
        <button data-testid="settings-nav-item-Appearance">Appearance</button>
        <button data-testid="settings-nav-item-Voice">Voice</button>
        <button data-testid="settings-nav-item-Shortcuts">Keyboard Shortcuts</button>
        <h2 id="v242-sec-agent">Agent</h2>
        <button data-testid="settings-nav-item-Permissions">Permissions</button>
        <h2 id="v242-sec-sys">System</h2>
        <button data-testid="settings-nav-item-Credentials">Environments</button>
      </nav>
      <section>
        <h2 id="v242-ks-h2">Keyboard Shortcuts</h2>
        <h3 id="v242-input-box">Input Box</h3>
        <span id="v242-search-settings">Search Settings</span>
        <span id="v242-side-q">Side Question Selection</span>
        <span id="v242-env-desc">Configure remote control, network secrets, environment variables, and runtime settings for your local and remote environments.</span>
        <span id="v242-device-name">Device name</span>
        <span id="v242-proxy-note">Never exposed inside your environment. Injected by the proxy only on requests to allowed hosts.</span>
        <button id="v242-theme-sys">System</button>
        <div>
          <span id="v242-lang">Language</span>
          <span id="v242-lang-desc">Display language for the application interface</span>
        </div>
        <div data-testid="dictation-settings-native-audio">
          <span id="v242-na-label">Native audio dictation</span>
          <span id="v242-na-desc">Send the recorded audio clip alongside unedited dictated text for Gemini models.</span>
        </div>
        <div data-testid="rc-settings-pair-device-row">
          <span id="v242-pair-lbl">Pair a new device</span>
          <button data-testid="rc-settings-pair-device-button">Generate new code</button>
        </div>
        <div data-testid="computer-app-policies">
          <span data-testid="computer-app-policy-path" id="v242-app-path">/Applications/Settings.app</span>
          <span data-testid="computer-app-policy-signer" id="v242-app-signer">Signed by Apple Development</span>
        </div>
      </section>
    </div>

    <div role="dialog">
      <form data-testid="custom-mcp-server-form">
        <h2 id="v242-mcp-title">Add custom MCP server</h2>
        <span data-testid="custom-mcp-server-url-readonly" id="v242-mcp-url">https://settings.example.com/mcp</span>
        <label id="v242-mcp-cid">Client ID</label>
        <label id="v242-mcp-csec">Client secret (optional)</label>
        <button data-testid="custom-mcp-server-add-header">Add extra header</button>
        <button data-testid="custom-mcp-server-cancel">Cancel</button>
        <button data-testid="custom-mcp-server-continue">Continue</button>
      </form>
    </div>

    <div data-testid="plugin-updates-popover">
      <span id="v242-pu-hdr">2 plugin updates available</span>
      <button data-testid="plugin-updates-all-button">Update all</button>
      <div data-testid="plugin-updates-row" data-plugin-name="Settings">
        <span class="font-medium truncate" id="v242-pu-name">Settings</span>
        <span id="v242-pu-ver">New version 1.2.3</span>
      </div>
      <div data-testid="plugin-auto-updates-row" data-plugin-name="Settings">
        <span class="font-medium truncate" id="v242-pau-name">Settings</span>
        <span data-testid="customization-needs-review-badge" id="v242-pau-badge">Needs review</span>
        <span id="v242-pau-status">Paused: review changes to re-enable.</span>
      </div>
    </div>

    <div role="dialog">
      <div data-testid="rc-pairing-modal">
        <h2 id="v242-rc-title">Pair a new device</h2>
        <span data-testid="rc-pairing-code-expiry" id="v242-rc-exp">Expires in 4:59</span>
        <div data-testid="rc-pairing-code" id="v242-rc-code">Settings</div>
        <p data-testid="rc-pairing-one-time-warning" id="v242-rc-warn">One-time link — don't share in chat</p>
        <button data-testid="rc-pairing-new-code-button">New code</button>
      </div>
    </div>

    <button data-testid="rc-status-pill" id="v242-rc-pill">Remote active (2)</button>

    <div data-testid="computer-browser-use-prompt">
      <span id="v242-bu-title">Browser Use suggestion</span>
      <p id="v242-bu-body">Chrome can't be controlled by Computer Use. Set up Browser Use in Browser Settings to handle web pages.</p>
      <button data-testid="computer-browser-use-primary">Open Browser Settings</button>
    </div>

    <div data-testid="chat-automation-card">
      <button data-testid="chat-automation-card-open" id="v242-auto-name">Settings</button>
      <button data-testid="chat-automation-card-enable" id="v242-auto-open">Open automation</button>
    </div>

    <div data-testid="inline-permission-card">
      <dl data-testid="permission-upload-details">
        <dt id="v242-up-dt1">Files</dt>
        <dd>
          <span data-testid="permission-upload-file-label" id="v242-up-file">Settings</span>
          <span data-testid="permission-upload-file-path" id="v242-up-path">/tmp/Settings</span>
          <span data-testid="permission-upload-scroll-hint" id="v242-up-hint">Scroll to view more files</span>
        </dd>
        <dt id="v242-up-dt2">Destination</dt>
        <dd><span data-testid="permission-upload-file-tail" id="v242-up-dest">Settings</span></dd>
      </dl>
    </div>

    <div data-testid="media-zoom-controls">
      <button data-testid="media-zoom-reset" id="v242-zoom" aria-label="Zoom 125%, reset to fit">125%</button>
    </div>
    <span data-testid="compact-media-caption" id="v242-media-cap">Settings</span>
    <p data-testid="revert-prefork-note" id="v242-prefork">File changes before the fork point can't be reverted because they belong to the original conversation.</p>
  `;

  const dom = create(html);
  const d = dom.window.document;
  const get = (id) => d.getElementById(id);

  assert.equal(get('v242-show-more').textContent, '再显示 185 项');
  assert.equal(get('v242-sec-pref').textContent, '偏好设置');
  assert.equal(get('v242-sec-agent').textContent, '智能体');
  assert.equal(get('v242-sec-sys').textContent, '系统');
  assert.equal(get('v242-theme-sys').textContent, '跟随系统');
  assert.equal(get('v242-input-box').textContent, '输入框');
  assert.equal(get('v242-search-settings').textContent, '搜索设置');
  assert.equal(get('v242-side-q').textContent, '针对选中内容发起追问');
  assert.equal(get('v242-env-desc').textContent, '配置本地和远程环境的远程控制、网络密钥、环境变量与运行环境设置。');
  assert.equal(get('v242-device-name').textContent, '设备名称');
  assert.equal(get('v242-proxy-note').textContent, '绝不会暴露在运行环境中，代理仅在向允许的主机发起请求时注入此密钥。');
  assert.equal(get('v242-ks-h2').textContent, '快捷键');
  assert.equal(get('v242-lang').textContent, '语言');
  assert.equal(get('v242-lang-desc').textContent, '应用程序界面的显示语言');
  assert.equal(get('v242-na-label').textContent, '原生音频听写');
  assert.equal(get('v242-pair-lbl').textContent, '配对新设备');
  assert.equal(d.querySelector('[data-testid="rc-settings-pair-device-button"]').textContent, '生成新配对码');
  assert.equal(get('v242-app-path').textContent, '/Applications/Settings.app');
  assert.equal(get('v242-app-signer').textContent, '签名机构：Apple Development');

  assert.equal(get('v242-mcp-title').textContent, '添加自定义 MCP 服务器');
  assert.equal(get('v242-mcp-url').textContent, 'https://settings.example.com/mcp');
  assert.equal(get('v242-mcp-cid').textContent, '客户端 ID');
  assert.equal(get('v242-mcp-csec').textContent, '客户端密钥（可选）');
  assert.equal(d.querySelector('[data-testid="custom-mcp-server-add-header"]').textContent, '添加自定义请求头');

  assert.equal(get('v242-pu-hdr').textContent, '2 个插件有可用更新');
  assert.equal(d.querySelector('[data-testid="plugin-updates-all-button"]').textContent, '全部更新');
  assert.equal(get('v242-pu-name').textContent, 'Settings');
  assert.equal(get('v242-pu-ver').textContent, '新版本 1.2.3');
  assert.equal(get('v242-pau-name').textContent, 'Settings');
  assert.equal(get('v242-pau-badge').textContent, '待审核');
  assert.equal(get('v242-pau-status').textContent, '已暂停：请审核变更以重新启用。');

  assert.equal(get('v242-rc-title').textContent, '配对新设备');
  assert.equal(get('v242-rc-exp').textContent, '剩余有效期 4:59');
  assert.equal(get('v242-rc-code').textContent, 'Settings');
  assert.equal(get('v242-rc-warn').textContent, '一次性链接——请勿在聊天中分享');
  assert.equal(d.querySelector('[data-testid="rc-pairing-new-code-button"]').textContent, '新配对码');
  assert.equal(get('v242-rc-pill').textContent, '远程已连接（2）');

  assert.equal(get('v242-bu-title').textContent, '浏览器操控建议');
  assert.equal(get('v242-bu-body').textContent, '电脑操控无法直接控制 Chrome。请在「浏览器设置」中配置浏览器操控以处理网页。');
  assert.equal(d.querySelector('[data-testid="computer-browser-use-primary"]').textContent, '打开浏览器设置');

  assert.equal(get('v242-auto-name').textContent, 'Settings');
  assert.equal(get('v242-auto-open').textContent, '打开自动化');

  assert.equal(get('v242-up-dt1').textContent, '文件');
  assert.equal(get('v242-up-dt2').textContent, '目标位置');
  assert.equal(get('v242-up-file').textContent, 'Settings');
  assert.equal(get('v242-up-path').textContent, '/tmp/Settings');
  assert.equal(get('v242-up-hint').textContent, '向下滚动查看更多文件');
  assert.equal(get('v242-up-dest').textContent, 'Settings');

  assert.equal(get('v242-zoom').getAttribute('aria-label'), '缩放 125%，点击重置为适应窗口');
  assert.equal(get('v242-media-cap').textContent, 'Settings');
  assert.equal(get('v242-prefork').textContent, '分叉点之前的文件修改属于原对话，无法回退。');

  // Full restore on disable
  dom.window.__antigravity_chinese_patch__.setEnabled(false);
  assert.equal(get('v242-show-more').textContent, 'Show 185 More');
  assert.equal(get('v242-sec-sys').textContent, 'System');
  assert.equal(get('v242-theme-sys').textContent, 'System');
  assert.equal(get('v242-input-box').textContent, 'Input Box');
  assert.equal(get('v242-search-settings').textContent, 'Search Settings');
  assert.equal(get('v242-side-q').textContent, 'Side Question Selection');
  assert.equal(get('v242-device-name').textContent, 'Device name');
  assert.equal(get('v242-ks-h2').textContent, 'Keyboard Shortcuts');
  assert.equal(get('v242-mcp-title').textContent, 'Add custom MCP server');
  assert.equal(get('v242-pu-hdr').textContent, '2 plugin updates available');
  assert.equal(get('v242-rc-pill').textContent, 'Remote active (2)');
  assert.equal(get('v242-bu-title').textContent, 'Browser Use suggestion');
  assert.equal(get('v242-up-dt1').textContent, 'Files');
  assert.equal(get('v242-zoom').getAttribute('aria-label'), 'Zoom 125%, reset to fit');
  dom.window.close();
});

test('v3.0.14 translates 2.43.0 Usage/Devices settings, light/dark toggle, holiday reset card, voice speed, conversation navigator, declared permissions, webview chooser/prompt, and add marketplace while protecting user data', async () => {
  const html = `
    <div aria-label="Settings" class="settings-modal-container">
      <h1>Settings</h1>
      <nav data-testid="settings-sidebar">
        <button data-testid="settings-nav-item-General">General</button>
        <button data-testid="settings-nav-item-Appearance">Appearance</button>
        <button data-testid="settings-nav-item-Usage" id="v243-nav-usage">Usage</button>
        <button data-testid="settings-nav-item-Devices" id="v243-nav-devices">Devices</button>
        <button data-testid="settings-nav-item-Notifications">Notifications</button>
      </nav>
      <section>
        <h2 id="v243-h2-devices">Devices</h2>
        <p id="v243-dev-paired">Paired devices</p>
        <span id="v243-dev-allow">Allow cloud conversations to access this device</span>
        <span id="v243-resp-lang">Response Language</span>
        <span id="v243-memory">Memory</span>
        <span id="v243-badge">Notification badge</span>
        <button id="v243-theme-btn" aria-label="Switch to Dark Mode" title="Dark Mode"></button>
      </section>
    </div>

    <div data-testid="holiday-hat-card-wrapper" role="region" aria-label="Holiday reset gift" id="v243-hat-wrap">
      <div data-testid="holiday-hat-card">
        <div data-testid="holiday-hat-title" id="v243-hat-title">A holiday reset, on us</div>
        <div data-testid="holiday-hat-subtitle" id="v243-hat-sub">Your Gemini usage limits have been reset!</div>
        <button data-testid="holiday-hat-close-button" id="v243-hat-close" aria-label="Hide holiday hat"></button>
      </div>
    </div>

    <div data-testid="voice-speed-panel" role="group" aria-label="Voice speed" id="v243-vs-panel">
      <div id="v243-vs-lbl">Voice speed</div>
    </div>
    <button data-testid="voice-live-pill" id="v243-v-pill" aria-label="Live chat, 01:23">Start Live Chat</button>
    <button data-testid="voice-mute-button" id="v243-v-mute" aria-label="Mute mic (Cmd+M)"></button>

    <div data-testid="conversation-navigator">
      <div data-testid="conversation-navigator-group-card">
        <button data-testid="conversation-navigator-group-card-header">
          <span id="v243-nav-chap">Settings</span>
          <span id="v243-nav-turn-meta">Turn 2 of 5</span>
        </button>
      </div>
      <button data-testid="conversation-navigator-card" id="v243-nav-card" aria-label="Go to turn 2 of 5">
        <span class="line-clamp-3" id="v243-nav-user">Settings</span>
        <span class="line-clamp-3" id="v243-nav-agent">Appearance</span>
        <span id="v243-nav-loading">Loading…</span>
      </button>
    </div>

    <div role="dialog" data-testid="declared-permissions-dialog">
      <div data-testid="declared-permissions-modal">
        <h2 id="v243-dp-title">Review permissions for MyBot</h2>
        <span id="v243-dp-grants">Access grants</span>
        <span data-testid="declared-permissions-arg-folder" id="v243-dp-empty">No folder selected</span>
        <span data-testid="declared-permissions-arg-folder" id="v243-dp-chosen">/Users/me/Settings</span>
        <input data-testid="declared-permissions-arg-input" id="v243-dp-input" value="Settings" />
        <button data-testid="declared-permissions-confirm" id="v243-dp-confirm">Confirm &amp; Save</button>
      </div>
    </div>

    <div role="dialog" data-testid="webview-device-chooser-bubble" class="z-[6000]">
      <div data-testid="webview-device-chooser-option" id="v243-dev-opt">Settings</div>
      <div id="v243-dev-empty">No compatible devices found.</div>
      <button data-testid="webview-device-chooser-connect" id="v243-dev-conn">Connect</button>
    </div>

    <div role="dialog" data-testid="webview-prompt-card" class="z-[6000]">
      <div data-testid="webview-prompt-origin" id="v243-wp-origin">https://example.com says</div>
      <div data-testid="webview-prompt-message" id="v243-wp-msg">Settings</div>
      <input data-testid="webview-prompt-input" id="v243-wp-input" aria-label="Settings" value="Settings" />
      <button data-testid="webview-prompt-ok" id="v243-wp-ok">OK</button>
      <button data-testid="webview-prompt-cancel" id="v243-wp-cancel">Cancel</button>
    </div>

    <div role="dialog" id="v243-mp-dlg">
      <h2 id="v243-mp-title">Add a marketplace</h2>
      <label for="add-marketplace-source" id="v243-mp-addr">Marketplace address</label>
      <input data-testid="add-marketplace-source" id="v243-mp-input" value="https://github.com/org/Settings" />
      <details data-testid="add-marketplace-advanced">
        <summary id="v243-mp-adv">Advanced (Git ref, sparse paths)</summary>
      </details>
      <div data-testid="add-marketplace-preview" id="v243-mp-prev">Settings</div>
      <button data-testid="add-marketplace-fetch" id="v243-mp-fetch">Fetch marketplace</button>
    </div>
  `;

  const dom = create(html);
  const d = dom.window.document;
  const get = (id) => d.getElementById(id);

  assert.equal(get('v243-nav-usage').textContent, '用量');
  assert.equal(get('v243-nav-devices').textContent, '设备');
  assert.equal(get('v243-h2-devices').textContent, '设备');
  assert.equal(get('v243-dev-paired').textContent, '已配对设备');
  assert.equal(get('v243-dev-allow').textContent, '允许云端对话访问此设备');
  assert.equal(get('v243-resp-lang').textContent, '回复语言');
  assert.equal(get('v243-memory').textContent, '记忆');
  assert.equal(get('v243-badge').textContent, '通知徽章');
  assert.equal(get('v243-theme-btn').getAttribute('aria-label'), '切换至深色模式');
  assert.equal(get('v243-theme-btn').getAttribute('title'), '深色模式');

  assert.equal(get('v243-hat-wrap').getAttribute('aria-label'), '节日额度重置礼');
  assert.equal(get('v243-hat-title').textContent, '节日专属额度重置');
  assert.equal(get('v243-hat-sub').textContent, '你的 Gemini 用量额度已重置！');
  assert.equal(get('v243-hat-close').getAttribute('aria-label'), '隐藏节日礼帽');

  assert.equal(get('v243-vs-panel').getAttribute('aria-label'), '语速');
  assert.equal(get('v243-vs-lbl').textContent, '语速');
  assert.equal(get('v243-v-pill').textContent, '开启实时语音对话');
  assert.equal(get('v243-v-pill').getAttribute('aria-label'), '实时语音对话，01:23');
  assert.equal(get('v243-v-mute').getAttribute('aria-label'), '将麦克风静音（Cmd+M）');

  // Conversation navigator translates chrome/aria-label while protecting chapter heading & turn previews
  assert.equal(get('v243-nav-chap').textContent, 'Settings');
  assert.equal(get('v243-nav-turn-meta').textContent, '第 2 轮（共 5 轮）');
  assert.equal(get('v243-nav-card').getAttribute('aria-label'), '转到第 2 轮（共 5 轮）');
  assert.equal(get('v243-nav-user').textContent, 'Settings');
  assert.equal(get('v243-nav-agent').textContent, 'Appearance');
  assert.equal(get('v243-nav-loading').textContent, '正在加载…');

  // Declared permissions dialog translates chrome while protecting user folder path & input value
  assert.equal(get('v243-dp-title').textContent, '审核 MyBot 的权限');
  assert.equal(get('v243-dp-grants').textContent, '访问授权');
  assert.equal(get('v243-dp-empty').textContent, '未选择文件夹');
  assert.equal(get('v243-dp-chosen').textContent, '/Users/me/Settings');
  assert.equal(get('v243-dp-input').value, 'Settings');
  assert.equal(get('v243-dp-confirm').textContent, '确认并保存');

  // Webview chooser & prompt protect device names, prompt message, and prompt input aria-label/value
  assert.equal(get('v243-dev-opt').textContent, 'Settings');
  assert.equal(get('v243-dev-empty').textContent, '未找到兼容设备。');
  assert.equal(get('v243-dev-conn').textContent, '连接');
  assert.equal(get('v243-wp-origin').textContent, 'https://example.com 显示');
  assert.equal(get('v243-wp-msg').textContent, 'Settings');
  assert.equal(get('v243-wp-input').getAttribute('aria-label'), 'Settings');
  assert.equal(get('v243-wp-input').value, 'Settings');
  assert.equal(get('v243-wp-ok').textContent, '确定');
  assert.equal(get('v243-wp-cancel').textContent, '取消');

  // Add marketplace modal translates chrome while protecting preview & input
  assert.equal(get('v243-mp-title').textContent, '添加插件市场');
  assert.equal(get('v243-mp-addr').textContent, '插件市场地址');
  assert.equal(get('v243-mp-adv').textContent, '高级（Git 引用、稀疏路径）');
  assert.equal(get('v243-mp-prev').textContent, 'Settings');
  assert.equal(get('v243-mp-fetch').textContent, '获取插件市场');

  // Full restore on disable
  dom.window.__antigravity_chinese_patch__.setEnabled(false);
  assert.equal(get('v243-nav-usage').textContent, 'Usage');
  assert.equal(get('v243-nav-devices').textContent, 'Devices');
  assert.equal(get('v243-theme-btn').getAttribute('aria-label'), 'Switch to Dark Mode');
  assert.equal(get('v243-hat-title').textContent, 'A holiday reset, on us');
  assert.equal(get('v243-hat-close').getAttribute('aria-label'), 'Hide holiday hat');
  assert.equal(get('v243-v-pill').getAttribute('aria-label'), 'Live chat, 01:23');
  assert.equal(get('v243-nav-card').getAttribute('aria-label'), 'Go to turn 2 of 5');
  assert.equal(get('v243-nav-turn-meta').textContent, 'Turn 2 of 5');
  assert.equal(get('v243-dp-title').textContent, 'Review permissions for MyBot');
  assert.equal(get('v243-dp-empty').textContent, 'No folder selected');
  assert.equal(get('v243-wp-origin').textContent, 'https://example.com says');
  assert.equal(get('v243-mp-title').textContent, 'Add a marketplace');
  dom.window.close();
});
