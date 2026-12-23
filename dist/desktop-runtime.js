/* Antigravity Chinese Patch Runtime v3.0.14 */
(function () {
  'use strict';
// --- module: src/shared/constants.js ---
const VERSION = '3.0.14';
const GLOBAL_KEY = '__antigravity_chinese_patch__';
const LEGACY_KEY = '__teacherxu_antigravity_zh__';
const SWARM_GLOBAL_KEY = '__antigravity_chinese_patch_swarm__';
const ORIGINALS_KEY = '__antigravity_chinese_patch_originals__';
const CUSTOM_DICT_KEY = '__agyZhCustomTranslations';
const MODE_KEY = '__AGY_ZH_MODE__';

const RUNTIME_MARKER = `/* Antigravity Chinese Patch Runtime v${VERSION} */`;
const SWARM_MARKER = `/* Antigravity Chinese Patch Swarm Runtime v${VERSION} */`;

const LANG_CHANNEL = '__antigravity_chinese_patch_lang__';
const QUERY_LANG_CHANNEL = '__antigravity_chinese_patch_query_lang__';

const STORAGE_LANG = 'agyZhLang';
const STORAGE_POS = 'agyZhBallPos';
const STORAGE_KEEP_EN = 'agyZhKeepEnglishLabels';
const CONTROL_ATTR = 'data-agy-zh-control';

const ENGLISH_OPTION_LABELS = new Set([
  'this conversation',
  'request review',
  'default',
  'auto',
  'turbo',
  'high',
  'medium',
  'low',
]);

// --- module: src/shared/translator.js ---
function normalizeWhitespace(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}

function formatLimitName(raw) {
  const lower = raw.trim().toLowerCase();
  if (lower === 'weekly' || lower === 'weekly limit') return '本周额度';
  if (lower === '5-hour' || lower === '5 hour' || lower === 'five-hour' || lower === 'five hour') return ' 5 小时额度';
  if (lower === 'daily' || lower === 'daily limit') return '今日额度';
  if (lower === 'hourly' || lower === 'hourly limit') return '每小时额度';
  if (lower === 'monthly' || lower === 'monthly limit') return '本月额度';
  return `${raw.trim()}额度`;
}

function formatDuration(raw) {
  return raw.trim()
    .replace(/less than a minute|<1m/gi, '不到 1 分钟')
    .replace(/(\d+)\s*days?/gi, '$1 天')
    .replace(/(\d+)\s*hours?/gi, '$1 小时')
    .replace(/(\d+)\s*(?:minutes?|mins?)/gi, '$1 分钟')
    .replace(/(\d+)\s*(?:seconds?|secs?)/gi, '$1 秒')
    .replace(/(\d+)d\b/gi, '$1 天')
    .replace(/(\d+)h\b/gi, '$1 小时')
    .replace(/(\d+)m\b/gi, '$1 分钟')
    .replace(/,\s*and\s+|\s+and\s+|,\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function createTranslator(options = {}) {
  const dictionary = options.dictionary || {};
  const rawPatterns = Array.isArray(options.patterns) ? options.patterns : [];
  const compiledPatterns = rawPatterns.map((item) => ({
    id: item.id || '',
    regex: new RegExp(item.regex, (item.flags || '').replace(/g/g, '')),
    replacement: item.replacement,
  }));

  const translatedValues = new Set();
  for (const val of Object.values(dictionary)) {
    if (typeof val === 'string' && val) translatedValues.add(val);
  }

  let keepEnglishLabels = Boolean(options.keepEnglishLabels);
  const customMap = new Map();
  const cache = new Map();
  const MAX_CACHE = 8000;

  function setCustomTranslations(entries) {
    customMap.clear();
    cache.clear();
    if (!Array.isArray(entries)) return;
    for (const entry of entries) {
      if (!Array.isArray(entry) || entry.length < 1) continue;
      const key = normalizeWhitespace(entry[0]).toLowerCase();
      if (!key) continue;
      const value = typeof entry[1] === 'string' ? entry[1].trim() : '';
      customMap.set(key, value);
    }
  }

  if (options.customEntries) {
    setCustomTranslations(options.customEntries);
  }

  function setKeepEnglishLabels(next) {
    const boolNext = Boolean(next);
    if (keepEnglishLabels === boolNext) return false;
    keepEnglishLabels = boolNext;
    cache.clear();
    return true;
  }

  function getKeepEnglishLabels() {
    return keepEnglishLabels;
  }

  function lookupOptionLabel(raw) {
    const key = normalizeWhitespace(raw);
    if (customMap.has(key.toLowerCase())) {
      const custom = customMap.get(key.toLowerCase());
      return custom === '' ? key : custom;
    }
    if (keepEnglishLabels && ENGLISH_OPTION_LABELS.has(key.toLowerCase())) {
      return key;
    }
    return Object.hasOwn(dictionary, key) ? dictionary[key] : key;
  }

  function cacheSet(key, val) {
    if (cache.size >= MAX_CACHE) {
      const iter = cache.keys();
      for (let i = 0; i < 800; i++) {
        const oldKey = iter.next().value;
        if (oldKey === undefined) break;
        cache.delete(oldKey);
      }
    }
    cache.set(key, val);
    return val;
  }

  function translateCompound(key) {
    let match = key.match(
      /^You(?:'ve| have) used (some|all|most|\d+%) of your ([^,]+?)(?: limit)?,\s*(?:and )?it will (?:fully )?refresh in (.+?)\.?$/i
    );
    if (match) {
      const amountMap = { some: '部分', all: '全部', most: '大部分' };
      const amount = amountMap[match[1].toLowerCase()] || ` ${match[1]} 的`;
      return `你已使用${amount}${formatLimitName(match[2])}，将于 ${formatDuration(match[3])}后完全恢复。`;
    }

    match = key.match(
      /^You(?:'ve| have) reached your ([^,]+?)(?: limit)?,\s*(?:and )?it will (?:fully )?refresh in (.+?)\.?$/i
    );
    if (match) {
      return `你已达到${formatLimitName(match[1])}上限，将于 ${formatDuration(match[2])}后完全恢复。`;
    }

    match = key.match(/^You (?:have not|haven't) used any of your ([^.]+?)(?: limit)?\.?$/i);
    if (match) {
      return `你尚未使用${formatLimitName(match[1])}。`;
    }

    match = key.match(/^Resets in (.+)$/i);
    if (match) {
      return `将于 ${formatDuration(match[1])}后重置`;
    }

    match = key.match(/^(\d+) active conversations?(?: and (\d+) archived conversations?)?$/i);
    if (match) {
      return match[2]
        ? `${match[1]} 个进行中对话和 ${match[2]} 个已归档对话`
        : `${match[1]} 个进行中对话`;
    }

    match = key.match(/^(.+) \((Experimental|Default|Preview)\)$/);
    if (match && Object.hasOwn(dictionary, match[1])) {
      const suffix = { Experimental: '实验性', Default: '默认', Preview: '预览' }[match[2]];
      return `${dictionary[match[1]]}（${suffix}）`;
    }

    match = key.match(/^(Submit|Continue) \((.+)\)$/);
    if (match) {
      return `${match[1] === 'Submit' ? '提交' : '继续'} (${match[2]})`;
    }

    match = key.match(/^Running for (.+)$/);
    if (match) {
      return `已运行 ${formatDuration(match[1])}`;
    }

    match = key.match(/^No (automations|scheduled tasks|sidecars) match [“"]([\s\S]+)[”"]\.$/);
    if (match) {
      const noun = { automations: '自动化任务', 'scheduled tasks': '计划任务', sidecars: '扩展服务' }[match[1]];
      return `没有匹配“${match[2]}”的${noun}。`;
    }

    match = key.match(/^An? (automation|scheduled task) with (?:the )?ID [“"]?(.+?)[”"]? already exists\.$/);
    if (match) {
      return `ID 为“${match[2]}”的${match[1] === 'automation' ? '自动化任务' : '计划任务'}已存在。`;
    }

    match = key.match(/^Agent permissions preset selector, current:\s*(.+)$/);
    if (match) {
      return `智能体权限预设选择器，当前：${lookupOptionLabel(match[1])}`;
    }

    match = key.match(/^Agent permissions preset:\s*([^,]+),\s*(.+)$/);
    if (match) {
      return `智能体权限预设：${lookupOptionLabel(match[1])}，${dictionary[match[2]] || match[2]}`;
    }

    match = key.match(/^(.+) needs? the terminal sandbox, which isn't available on this host\.$/);
    if (match) {
      const presets = match[1].split(/\s+and\s+/).map((p) => lookupOptionLabel(p.trim())).join(' 和 ');
      return `${presets} 需要终端沙盒，但当前主机不支持该功能。`;
    }

    match = key.match(/^(\d+)([smhd]) limit$/i);
    if (match) {
      return `${match[1]} ${{ s: '秒', m: '分钟', h: '小时', d: '天' }[match[2].toLowerCase()]}额度`;
    }

    match = key.match(/^(Daily limit|Weekly limit|\d+[smhd] limit),\s*resets in (.+)$/i);
    if (match) {
      const cap = match[1][0].toUpperCase() + match[1].slice(1).toLowerCase();
      const head = Object.hasOwn(dictionary, cap) ? dictionary[cap] : translateDynamic(match[1]);
      return `${head}，将于 ${formatDuration(match[2])}后重置`;
    }

    return null;
  }

  function translateDynamic(key) {
    const compound = translateCompound(key);
    if (compound !== null) return compound;

    for (let i = 0; i < compiledPatterns.length; i++) {
      const p = compiledPatterns[i];
      if (p.regex.test(key)) {
        return key.replace(p.regex, p.replacement);
      }
    }
    return null;
  }

  function translate(raw, context = {}) {
    if (typeof raw !== 'string' || !raw) return null;
    const key = context.normalized ? raw : normalizeWhitespace(raw);
    if (!key) return null;

    // 1. User custom translations override everything (empty string forces keeping English)
    const lower = key.toLowerCase();
    if (customMap.has(lower)) {
      const custom = customMap.get(lower);
      return custom === '' ? null : custom;
    }

    // 2. Built-in "Keep English option labels" preset
    if (keepEnglishLabels && ENGLISH_OPTION_LABELS.has(lower)) {
      return null;
    }

    // 3. Context-sensitive badge override ("New" in rounded-full pill -> "新")
    if (key === 'New' && context.isSecondaryPill) {
      return '新';
    }
    if (key === 'System' && context.isSettingsSidebarHeading) {
      return '系统';
    }

    if (cache.has(key)) {
      return cache.get(key);
    }

    // Fast O(1) short-circuit for pure punctuation / numbers / already-translated copy
    if (!/[a-zA-Z]/.test(key) || translatedValues.has(key)) {
      return cacheSet(key, null);
    }

    // 4. Exact dictionary match
    if (Object.hasOwn(dictionary, key)) {
      return cacheSet(key, dictionary[key]);
    }

    // 5. Dynamic compound formatters and pattern rules
    const dyn = translateDynamic(key);
    return cacheSet(key, dyn);
  }

  return {
    translate,
    translateDynamic,
    setCustomTranslations,
    setKeepEnglishLabels,
    getKeepEnglishLabels,
    hasExact: (key) => Object.hasOwn(dictionary, key),
    clearCache: () => cache.clear(),
  };
}

// --- module: src/runtime/guards.js ---
const SKIP_TESTIDS = new Set([
  'project-selector-item', 'ask-question-option-hover-card', 'sidecar-iframe', 'sidecar-iframe-slot',
  'automation-name', 'sidecar-project-link', 'automation-instructions-markdown',
  'automation-instructions-text', 'automation-run', 'sidecar-model-option',
  'new-sidecar-project', 'new-sidecar-model', 'diff-view-mode-detail',
  'terminal-tab-surface', 'browser-url-display', 'voice-picker-name',
  'featured-carousel-headline', 'builtin-browser-download-dir-value', 'gcp-project-combobox-list',
  'webview-device-chooser-option', 'webview-prompt-message',
  'webview-download-filename', 'webview-download-open',
  'url-security-host', 'url-security-origin',
  'lsp-symbol-hover-card', 'lsp-reference-item', 'csv-scroll-viewport',
  'coordinator-worker-card', 'coordinator-chat-header', 'resource-link',
  'ssh-host-project-item', 'project-selector-github-repo-item',
  'plugins-visibility-option', 'plugin-sidebar-item', 'plugin-sidebar-mcp-app-item',
  'branch-repo-label', 'branch-option', 'external-link-confirm-uri',
  'jj-previous-worktree-option', 'step-plan-item',
  'lsp-hover-signature', 'lsp-hover-body', 'lsp-hover-tags',
  'plugins-nav-show-item', 'subagent-permission-source', 'permission-app-header',
  'inline-card-risk',
  'coordinator-hover-card-title', 'coordinator-hover-card-description',
  'sidebar-agent-hover-card-title', 'sidebar-agent-hover-card-description',
  'coordinators-show-item', 'sidebar-wsl-label', 'running-group-title',
  'inline-card-freeform-answer', 'ask-question-entry-readonly',
  'plugin-permission-name', 'plugin-permission-default-row',
  'project-selector-clone-remote-item', 'project-selector-clone-local-item',
  'sidebar-agents-show-item', 'credential-host-chips',
  'chat-credential-card-hosts', 'credential-plugin-pill',
  'agent-remote-session-search-result', 'chat-mention-menu', 'chat-mention-chip',
  'session-ref-title', 'session-ref-snippet',
  'session-ref-hover-messages', 'session-speaker-label',
  'feed-card-body', 'feed-card-plan', 'feed-card-latest-reply',
  'feed-card-gdoc', 'feed-details-plan-content', 'feed-details-step-plan',
  'session-reaction-reactor-row', 'session-reaction-tooltip',
  'session-message-quote-block', 'session-live-thinking-body',
  'session-live-step',
  'automation-command-text', 'dynamic-oauth-callback-uri',
  'workspace-trust-folder', 'live-browser-tab-address',
  'live-browser-tab', 'mobile-back-stack-title',
  'session-message-retry-error',
  'jetbox-access-blocked-message', 'permission-workflow-header',
  'conversation-hover-card-machine-name', 'image-gen-delight-pill',
  'image-gen-delight-msg-tag', 'topic-feed-thread-summary',
  'topic-feed-thread-last-reply', 'topic-feed-thread-artifact',
  'topic-route-thought-summary', 'topic-route-error-message',
  'topic-route-match-reason', 'topic-route-match-title',
  'agent-remote-session-attachment-file', 'sidebar-agent-row-summary',
  'session-status-single', 'session-status-group-list',
  'session-status-latest',
  'automation-raw-args-text', 'permission-mcp-server-header',
  'permission-tool-summary', 'mobile-deployment-name', 'live-browser-ime-preedit',
  'compact-media-caption', 'computer-app-policy-path', 'custom-mcp-server-url-readonly',
  'permission-upload-file-label', 'permission-upload-file-path', 'permission-upload-file-stem',
  'permission-upload-file-tail', 'permission-upload-file-size', 'permission-tool-full-description',
  'rc-pairing-code', 'sidebar-header-wordmark', 'configure-branches-folder-label',
  'chat-automation-card-open', 'media-modal-video-callout', 'media-modal-video-hover-tooltip',
  'add-marketplace-preview',
]);

const SKIP_SELECTOR =
  'script,style,pre,code,textarea,input,[contenteditable],iframe,webview,' +
  '[data-no-translate],[translate="no"],[data-antigravity-zh-control],[data-agy-zh-control],[data-agy-zh-menu],.monaco-editor,' +
  '[data-sidebar-row-id],[data-tooltip-id$="-name"],[data-testid^="automation-card-"],' +
  '[data-model-base],[data-harness],[data-mention-menu],' +
  '[data-testid="diff-view-mode-option"] + span,' +
  '[data-testid="customization-card"] a,[data-testid="customization-card"] .font-medium > button,' +
  '[data-testid^="bundle-card-"] h3,[data-testid="permission-download-details"] dd,' +
  '[data-testid^="github-repo-option-"],[data-testid="ssh-connect-host-option"] > span:first-of-type,' +
  '[data-testid="ssh-connect-error"] span.font-mono,[data-testid="ssh-machine-switcher-wsl-distro"] .truncate,' +
  '[data-agy-chip],[data-agy-pill],[data-agy-window-label],[data-agy-filter-item]:not(:first-child),' +
  '[data-agy-header] > span.truncate,[data-agy-strip-row] > span.truncate,' +
  '.bg-transparent.min-w-0 > span.truncate[data-tooltip-id],' +
  '[data-testid="browser-site-data-site"] > div > span:first-of-type,' +
  '[data-testid="plugin-source-caution-modal"] span.font-medium.truncate,' +
  '[data-testid="bundle-detail"] h1,[data-testid="orchestrator-picker-row"] > span:first-child,' +
  '[data-testid="inline-card-details"] dd,[data-testid^="inline-card-option-"],' +
  '[data-testid="permission-trigger-command"] span.font-mono,' +
  '[data-testid^="dictation-language-option-"],[data-testid^="dictation-language-pill-"],' +
  '[data-testid="model-selector-plan-locked-item"] > span:first-child,' +
  '[data-testid="computer-app-policies"] span.font-medium > span.truncate,' +
  '[data-testid="computer-confirmation-card"] div.flex.gap-1\\.5 > span:last-child,' +
  '[data-testid^="user-mcp-server-"] span.font-medium.truncate,' +
  '[data-testid^="new-team-agent-row-"] span.truncate.font-medium,' +
  '[data-testid="computer-live-window-tab"],' +
  '[data-testid="mcp-store-row"] a.font-medium.truncate,[data-testid="mcp-store-row"] span.font-medium.truncate,' +
  '[data-testid="mcp-store-row"] .line-clamp-2,' +
  '[data-testid^="project-invite-row-"] span.truncate.font-medium,[data-testid^="project-invite-row-"] span.font-mono,' +
  '[data-testid="artifact-no-preview"] div.flex-wrap > span,[data-testid="binary-file-no-preview"] div.flex-wrap > span,' +
  '[data-testid="artifact-pdf-fallback"] div.flex-wrap > span,' +
  '[data-testid="plugin-updates-row"] span.font-medium.truncate,[data-testid="plugin-auto-updates-row"] span.font-medium.truncate,' +
  '[data-testid="conversation-navigator-card"] .line-clamp-3,[data-testid="conversation-navigator-group-card-header"] > span:first-child';

// Model/user data nodes, even when rendered inside a UI popup.
const CONTENT =
  '[data-testid="ask-question-header-text"],[data-testid="ask-question-option-text"],' +
  '[data-testid="planner-response-text"],[data-testid="progress-update-response-text"],[data-bubble-side="agent"],' +
  '[data-testid="user-message-content"],[data-testid="side-question-followup-user"],[data-testid="voice-transcript-summary"],' +
  '[data-testid="markdown-code-block-preview"],[data-testid="background-task-command"],' +
  '[data-testid="setup-script-output"],[data-testid="browser-subagent-thinking"],[data-testid="comment-card-text"],' +
  '[data-testid="computer-confirmation-agent"] > div:last-child,[data-testid="thinking-collapsible-content"]';

const POPUPS =
  '.z-\\[6000\\],[role="menu"],[data-select-popup],[data-popover-popup],' +
  '[data-hover-card-popup],[role="tooltip"]';

const UI_TARGET_TESTIDS = new Set([
  'project-selector-trigger', 'agent-input-box', 'cleared-step-notice',
  'interaction-skip-button', 'interaction-continue-button',
  'permission-details-toggle', 'permission-target-editor',
  'permission-download-details', 'ask-question-writein',
  'ask-question-progress', 'thinking-collapsible-trigger',
  'artifact-card-split-button', 'open-in-new-window-action',
  'overview-panel', 'cloud-triggers-view',
  'trigger-InlineCreator', 'automation-detail-view',
  'new-sidecar-modal', 'sidecars-view',
  'automation-detail-page', 'sidecar-detail',
  'bottom-terminal-panel', 'bottom-terminal-panel-title',
  'bottom-terminal-panel-starting', 'bottom-terminal-panel-empty',
  'terminal-tab-connecting', 'terminal-password-warning',
  'diff-view-mode-trigger', 'diff-view-mode-option',
  'builtin-browser-reload', 'browser-url-input',
  'webview-download-show-in-folder', 'webview-download-cancel',
  'webview-download-remove', 'webview-downloads-close',
  'conversation-telemetry-icon-button', 'conversation-telemetry-indicator',
  'voice-picker', 'customizations-search',
  'customizations-marketplace', 'customizations-installed', 'plugins-tabs',
  'selection-quote-button', 'selection-btw-button',
  'selection-comment-button', 'selection-popup-quote-button', 'selection-code-search-button',
  'comment-box', 'comment-card',
  'side-question-panel', 'confirm-delete-side-question',
  'create-coordinator-submit', 'coordinator-settings-save',
  'new-coordinator-button', 'coordinator-section-header',
  'file-tree-filter-input', 'file-tree-filter-empty', 'file-tree-vcs-dot',
  'csv-file-viewer', 'lsp-peek-references-close',
  'url-security-indicator', 'browser-cert-interstitial',
  'builtin-browser-caa-open-external', 'onboarding-auth-code-panel',
  'automation-model-unavailable',
  'computer-permissions-card', 'ssh-connect-dialog',
  'ssh-machine-switcher', 'ssh-host-label',
  'permissions-selector-trigger', 'provider-resource-filter',
  'google-drive-connect-view', 'setup-script-save-button',
  'setup-script-validate-button', 'setup-script-status',
  'setup-script-copy-button', 'plugins-section-header',
  'plugins-visibility-trigger', 'webview-url-bar-draft-capsule', 'webview-url-bar-downloads',
  'side-panel-new-tab-button', 'side-panel-pending-terminal-tab', 'agent-browser-cross-window-banner',
  'file-tree-filter-error', 'model-selector-refresh',
  'onboarding-switch-to-auth-code', 'onboarding-brand-shell',
  'project-folder-selection-step', 'cloud-resource-disclosure-modal',
  'title-menu-bar', 'title-menu-bar-item', 'title-menu-bar-option',
  'browsing-data-row', 'browser-site-data-dialog', 'browser-clear-data-confirm',
  'browser-loopback-loading-state', 'external-link-confirm-modal',
  'plugin-source-caution-modal', 'command-hook-warning',
  'jj-worktree-selector-trigger', 'jj-worktree-menu', 'jj-previous-worktrees-menu',
  'bundles-page', 'bundle-detail', 'marketplace-bundles-banner',
  'side-question-insert-to-main', 'jetbox-access-blocked-screen',
  'ssh-sign-in-subtitle', 'toolbar-text-selection-button',
  'toolbar-fit-mode-button', 'toolbar-overflow-trigger',
  'post-onboarding-terms-body', 'post-onboarding-welcome-modal',
  'home-greeting',
  'customize-sidebar-button', 'customize-sidebar-modal',
  'filter-sort-button', 'plugins-nav-more-button',
  'plugin-sidebar-more-button', 'conversation-row-draft',
  'marketplace-filter-button', 'marketplace-filter-menu',
  'marketplace-ranking-label', 'customization-new-badge',
  'model-selector-effort-header', 'model-selector-effort-info',
  'model-selector-orchestrator', 'load-more-status-pill',
  'suggested-action-row-cloud-env-setup', 'suggested-action-dismiss-cloud-env-setup',
  'terminal-selection-popup-quote-button', 'terminal-selection-popup-side-question-button',
  'vcs-commit-message', 'vcs-commit-submit',
  'coordinator-worker-stop', 'inline-permission-card',
  'inline-card',
  'app-logo-menu-trigger', 'app-logo-menu',
  'custom-window-controls', 'window-control-minimize',
  'window-control-maximize', 'window-control-close',
  'customize-sidebar-menu', 'coordinators-more-button', 'new-agent-menu',
  'conversation-resolve-button', 'confirm-move-conversation-project',
  'confirm-delete-conversation', 'rename-conversation-input', 'group-name-input',
  'coordinator-hover-card', 'sidebar-agent-hover-card',
  'inline-card-settled-label', 'inline-card-freeform-input', 'inline-card-freeform-submit',
  'permission-trigger-command', 'plugin-grant-card',
  'plugin-permission-revoke-all-modal', 'plugin-permissions-allowed',
  'plugin-permissions-included', 'plugin-permissions-row',
  'plugin-theme-apply', 'plugin-detail-added-badge',
  'voice-settings-dictation-languages', 'dictation-languages-popover',
  'project-selector-new-remote-project', 'project-selector-ssh-host-search',
  'load-older-messages-button', 'load-newer-status', 'hidden-slice-loading',
  'queued-messages-status', 'queued-messages-card',
  'orchestrator-picker-default',
  'app-logo-menu-file-submenu', 'app-logo-menu-zoom-submenu',
  'settings-search-input', 'settings-search-empty', 'settings-search-results',
  'credential-modal', 'delete-credential-modal',
  'credentials-error-banner', 'chat-credential-card',
  'feeds-view', 'feed-caught-up', 'feed-details', 'feed-reply',
  'model-selector-plan-footer', 'model-selector-plan-locked-group', 'model-quota-panel',
  'aux-pane-floating-composer', 'agent-remote-session-search',
  'agents-visibility-search', 'agents-hide-non-admin-btn', 'agents-show-all-btn',
  'marketplace-invitation', 'plugin-controls-note',
  'plugin-detail-blocked', 'plugin-detail-controls-note',
  'remote-plugin-configure', 'customizations-action-error',
  'overview-panel-overview-card',
  'chat-composer-attachments-disabled-notice', 'chat-composer-error', 'chat-composer-retry',
  'session-ref-hover-popover', 'session-card-delivery-error', 'session-card-retry',
  'rc-qr-loading-placeholder',
  'remote-automation-chat-card', 'remote-automation-chat-setup',
  'cloud-trigger-detail-edit-in-chat',
  'composer-connectors-browse', 'composer-connectors-manage',
  'session-copy-thread-link',
  'session-reaction-details-toggle', 'session-reaction-overflow',
  'permissions-default-tag',
  'api-keys-section', 'gemini-api-key-row', 'models-quota-section',
  'banked-resets-section', 'banked-reset-confirm-modal', 'banked-reset-offer-hint',
  'banked-reset-success-banner', 'banked-resets-covered-badge',
  'model-selector-api-key-note', 'model-selector-manage-api-key',
  'computer-app-policies', 'computer-confirmation-card',
  'computer-stop-all-notice', 'computer-permissions-relaunch-hint',
  'context-usage-indicator', 'context-usage-panel',
  'archived-chat-banner', 'session-message-retry',
  'chat-composer-dictation-finalizing', 'chat-composer-dictation-error-dismiss',
  'voice-call-feedback', 'voice-call-feedback-thanks', 'voice-call-feedback-details',
  'workspace-trust-restricted-banner', 'workspace-trust-modal', 'folder-trust-control',
  'live-browser-view', 'live-browser-session-reset',
  'url-security-chrome-import', 'browser-site-data-open-chrome-import',
  'dynamic-oauth-ready-modal', 'dynamic-oauth-callback-uri-hint',
  'replace-skill-modal', 'add-skill-button',
  'upload-all-local-skills-button', 'upload-local-skill-button',
  'uploading-skill-row', 'skill-location-icons',
  'plugins-submenu-error', 'plugins-submenu-retry',
  'remote-new-conversation-hint', 'remote-plugin-contents',
  'seasonal-touches-setting-row', 'holiday-frost-dismiss-button',
  'changed-files-show-more', 'schedule-editor-conversation-mode-hint',
  'automation-command', 'network-secret-description',
  'onboarding-unified-sign-in', 'onboarding-enterprise-sso-toggle',
  'onboarding-sso-input', 'onboarding-sso-submit',
  'select-plan-screen', 'select-plan-other-options', 'select-plan-other-billing',
  'select-plan-next', 'select-plan-empty', 'select-plan-lookup-error', 'select-plan-lookup-retry',
  'agent-emotes-setting-row', 'gemini-api-key-relaunch-button',
  'user-mcp-servers', 'add-user-mcp-server', 'add-user-mcp-server-form',
  'add-user-mcp-server-submit', 'add-user-mcp-server-cancel',
  'user-mcp-server-auth-oauth', 'user-mcp-server-auth-none',
  'computer-live-pane', 'computer-live-state-idle', 'computer-live-state-starting',
  'computer-live-state-redacted', 'computer-live-state-locked',
  'computer-live-state-no-preview', 'computer-live-state-error',
  'computer-live-reconnect-button', 'computer-live-stop-button',
  'remote-stream-take-control-button', 'computer-subagent-open-live',
  'computer-subagent-steps-earlier',
  'conversation-snooze-button', 'conversation-unsnooze-button',
  'new-team-agents-pill', 'new-team-agents-popover', 'new-team-agents-close',
  'new-team-agents-show-all', 'new-team-agents-hide-all',
  'sidebar-agent-hover-card-backlog', 'conversation-hover-card-machine-offline',
  'instance-selector-show-all',
  'fork-banner-deleted-parent', 'forked-parent-deleted',
  'session-message-more-actions', 'session-message-more-actions-menu',
  'session-message-copy-text', 'session-message-copy-link', 'session-message-quote-reply',
  'session-optimistic-status', 'session-status-group', 'session-status-group-toggle',
  'topic-route-strip-checking', 'topic-route-strip-match', 'topic-route-strip-ambiguous',
  'jetbox-access-blocked-reload-button', 'jetbox-access-blocked-sign-out-button',
  'select-plan-refresh', 'settings-account-refresh-button', 'model-selector-header-refresh',
  'model-selector-mode-back', 'model-selector-mode-pill', 'model-selector-mode-row',
  'model-selector-picker-effort-box', 'model-selector-picker-effort-pill', 'model-selector-picker-quota',
  'input-box-notification-card', 'input-box-notification-card-refresh',
  'update-confirm-modal-cancel', 'update-confirm-modal-confirm', 'toast-notification-dismiss',
  'upload-limit-modal-dismiss', 'upload-limit-modal-drive-cta',
  'html-selection-comment', 'html-selection-add-to-chat',
  'artifact-review-trigger', 'artifact-review-popup', 'artifact-review-submit',
  'markdown-table-expand', 'markdown-table-modal', 'markdown-table-modal-copy', 'markdown-table-modal-close',
  'artifact-no-preview', 'artifact-no-preview-reveal', 'binary-file-no-preview', 'binary-file-no-preview-reveal',
  'artifact-pdf-fallback', 'file-viewer-reconnecting-banner',
  'preview-slow-guard-banner', 'preview-switch-to-workspace', 'browser-unembeddable-open-workspace',
  'side-panel-tab-audio-toggle', 'live-browser-idle', 'live-browser-stop', 'live-browser-open-external',
  'live-browser-point-to-prompt', 'live-browser-point-to-prompt-notice',
  'fg-stage-exit-split-button', 'computer-subagent-watch-live',
  'plugins-nav-collapse-button', 'plugin-sync-note', 'plugin-hooks-caution-list', 'customization-hooks-badge',
  'customizations-add-button', 'customizations-add-menu', 'customizations-add-plugin-item',
  'customizations-add-skill-item', 'customizations-add-mcp-item',
  'customizations-environment-switcher', 'customizations-environment-menu',
  'customizations-loading-state', 'customizations-offline-state',
  'customizations-offline-switch-button', 'customizations-offline-back-button',
  'mcp-store-row', 'remote-agents-admin-disabled-banner', 'remote-swarm-board-pill',
  'project-invites-trigger', 'project-invites-popover', 'project-invites-close', 'project-invites-error',
  'home-migrate-card', 'home-migrate-card-yes', 'home-migrate-card-dismiss',
  'settings-import-section', 'settings-import-submit', 'settings-import-retry',
  'settings-import-again', 'settings-import-back-home', 'settings-import-success', 'settings-import-skipped-sessions',
  'banked-resets-use-button', 'banked-resets-vault-toggle', 'rewind-request-step',
  'title-bar-copy-link-menu-item', 'overview-panel-host-header', 'automation-raw-args',
  'add-custom-mcp-server-button', 'custom-mcp-server-form', 'custom-mcp-server-own-client',
  'custom-mcp-server-add-header', 'custom-mcp-server-back', 'custom-mcp-server-cancel',
  'custom-mcp-server-continue', 'custom-mcp-server-submit',
  'customization-needs-review-badge', 'declared-permissions-list', 'declared-permissions-arg-list',
  'plugin-auth-scopes-toggle', 'plugin-auto-updates-clear-button', 'plugin-auto-updates-review-button',
  'plugin-auto-updates-row', 'plugin-auto-updates-setup-warning', 'plugin-auto-updates-toggle',
  'plugin-card-update-button', 'plugin-detail-update-button', 'plugin-updates-all-button',
  'plugin-updates-error', 'plugin-updates-popover', 'plugin-updates-row', 'plugin-updates-trigger',
  'rc-open-settings', 'rc-pairing-code-expiry', 'rc-pairing-code-replaced-note',
  'rc-pairing-copy-code-button', 'rc-pairing-copy-link-row', 'rc-pairing-error',
  'rc-pairing-expired-banner', 'rc-pairing-fallback-panel', 'rc-pairing-generate-new-code-button',
  'rc-pairing-initializing', 'rc-pairing-loading', 'rc-pairing-modal', 'rc-pairing-new-code-button',
  'rc-pairing-one-time-warning', 'rc-pairing-qr-section', 'rc-pairing-refresh-error',
  'rc-pairing-refresh-error-dismiss', 'rc-pairing-retry-button',
  'rc-settings-pair-device-button', 'rc-settings-pair-device-row',
  'rc-status-pill', 'rc-status-popover',
  'configure-branches-dialog', 'configure-branches-trigger',
  'dictation-native-audio-prompt', 'dictation-native-audio-prompt-dismiss', 'dictation-native-audio-prompt-switch',
  'dictation-settings-native-audio',
  'computer-app-policy-signer', 'computer-browser-use-prompt', 'computer-browser-use-primary',
  'computer-browser-use-dismiss', 'computer-live-window-clear-all', 'computer-live-window-tab-dismiss',
  'computer-subagent-thinking', 'running-items-computer-subagents',
  'chat-automation-card', 'chat-automation-card-enable', 'chat-composer-context-folder',
  'chat-composer-zipping-folder', 'compact-media-show-more', 'context-usage-popover',
  'environment-selector-trigger', 'environment-selector-menu', 'file-tree-paused-notice',
  'inline-card-recommended-badge', 'mcp-elicitation-decline-button', 'mcp-elicitation-submit-button',
  'media-modal-side-panel', 'media-modal-side-panel-toggle', 'media-zoom-controls',
  'media-zoom-in', 'media-zoom-out', 'media-zoom-reset',
  'permission-upload-details', 'permission-upload-scroll-hint',
  'read-file-media-inline-resume', 'revert-prefork-note', 'suggested-input-tab-badge',
  'url-security-chrome-import-profile-ineligible',
  'webview-picked-element-actions', 'webview-picked-element-add-to-chat', 'webview-picked-element-comment',
  'holiday-hat-card-wrapper', 'holiday-hat-card', 'holiday-hat-close-button',
  'holiday-hat-celebrate-button', 'holiday-hat-blog-link', 'holiday-hat-hide-menu-item',
  'voice-speed-panel', 'voice-speed-button', 'voice-live-pill', 'voice-mute-button',
  'voice-start-button', 'voice-end-button', 'voice-error-tip',
  'conversation-navigator', 'conversation-navigator-group-card', 'conversation-navigator-card',
  'declared-permissions-dialog', 'declared-permissions-modal',
  'declared-permissions-confirm', 'declared-permissions-next',
  'webview-device-chooser-bubble', 'webview-prompt-card',
  'add-marketplace-source', 'add-marketplace-fetch', 'add-marketplace-submit',
  'add-marketplace-advanced', 'add-marketplace-error',
  'marketplace-switcher', 'marketplace-switcher-menu', 'marketplace-switcher-add',
  'marketplace-switcher-manage', 'marketplace-unsynced',
]);

const UI_TARGETS_SELECTOR =
  POPUPS + ',[aria-label="Sidebar"],[aria-label="Settings"],[role="dialog"],h1,' +
  'p.pointer-events-none,.files-changed-header,.flex-wrap,.proceed-button,.agy-selection-pill,' +
  'button > span.whitespace-nowrap,button[aria-label],span.font-medium.text-sm,' +
  '[data-agy-agents-pane],' +
  'button[data-testid="gutter-comment-button"],[data-testid="session-delivery-chip"][data-delivery-state="pending"],' +
  '[data-testid="session-delivery-chip"][data-delivery-state="delivered"],' +
  'input[placeholder="Search conversations..."]';

function matchesSkip(el) {
  if (!el || el.nodeType !== 1) return false;
  const tid = el.getAttribute('data-testid');
  return (tid !== null && SKIP_TESTIDS.has(tid)) || el.matches(SKIP_SELECTOR);
}

function hasSkippedAncestor(el) {
  for (let cur = el; cur; cur = cur.parentElement) {
    const tid = cur.getAttribute('data-testid');
    if (tid !== null && SKIP_TESTIDS.has(tid)) return true;
  }
  return Boolean(el?.closest(SKIP_SELECTOR));
}

function matchesUiTarget(el) {
  if (!el || el.nodeType !== 1) return false;
  const tid = el.getAttribute('data-testid');
  return (tid !== null && UI_TARGET_TESTIDS.has(tid)) || el.matches(UI_TARGETS_SELECTOR);
}

function hasUiTargetAncestor(el) {
  for (let cur = el; cur; cur = cur.parentElement) {
    const tid = cur.getAttribute('data-testid');
    if (tid !== null && UI_TARGET_TESTIDS.has(tid)) return true;
  }
  return Boolean(el?.closest(UI_TARGETS_SELECTOR));
}

function hasUiTargetDescendant(root, isAllowedCandidate) {
  for (const candidate of root.querySelectorAll('[data-testid]')) {
    if (UI_TARGET_TESTIDS.has(candidate.getAttribute('data-testid')) && isAllowedCandidate(candidate)) {
      return true;
    }
  }
  for (const candidate of root.querySelectorAll(UI_TARGETS_SELECTOR)) {
    if (isAllowedCandidate(candidate)) return true;
  }
  return false;
}

const settingsNavIds = new Set([
  'General', 'App', 'Appearance', 'Voice', 'Browser', 'Project 4K',
  'Interface Layout', 'Shortcuts', 'Notifications', 'Models', 'Usage', 'Permissions', 'Agents', 'AgentAccess',
  'Customizations', 'Credentials', 'Developer',
  'Running', 'Jetski Chat', 'Provide Feedback', 'Give Feedback', 'Account', 'Conversations', 'Import',
  'Projects', 'Environments', 'Devices', 'Not in Project', 'Not in Workspace',
  'Project General', 'Project Folders', 'Project Agent',
  'Workspace General', 'Workspace Folders', 'Workspace Agent',
]);

const supportedSettingsHeadings = [
  'General', 'Application', 'Appearance', 'Voice', 'Browser', 'Approved Sites',
  'Browser Actuation Permissions', 'Computer Use', 'Models & Usage', 'Usage', 'Shortcuts', 'Keyboard Shortcuts', 'Account',
  'Provide Feedback', 'Give Feedback', 'Customizations', 'Plugins', 'Credentials', 'Notifications', 'Import',
  'Project 4K', 'Interface Layout', 'Permissions', 'Permissions & domains', 'Global Permissions',
  'GitHub Permissions', 'File Permissions', 'Network Permissions',
  'Terminal Commands', 'Tool Permissions', 'Commands Outside Sandbox', 'MCP Tools', 'Add MCP Servers', 'Manage Hooks', 'Plugin permissions',
  'Build With Google Plugins', 'Select your license', 'Developer',
  'Agents', 'Agent Access', 'Jetski Chat',
  'Workspaces', 'Projects', 'Not in Project', 'Not in Workspace', 'Environments', 'Devices', 'Running (Dev only)',
  'Project General', 'Project Folders', 'Project Agent',
  'Workspace General', 'Workspace Folders', 'Workspace Agent',
];

const fallbackSettingsTexts = new Set([
  'Settings', 'Preferences', 'Agent', 'System', 'General', 'Application', 'Appearance', 'Voice', 'Browser', 'Approved Sites',
  'Browser Actuation Permissions', 'Computer Use', 'Models', 'Usage', 'Conversations', 'Shortcuts', 'Keyboard Shortcuts', 'Import',
  'Provide Feedback', 'Give Feedback', 'Customizations', 'Plugins', 'Credentials',
  'Notifications', 'Project 4K', 'Interface Layout', 'Permissions', 'Permissions & domains', 'Agents', 'Agent Access',
  'Global Permissions', 'GitHub Permissions', 'Tool Permissions', 'Commands Outside Sandbox', 'Plugin permissions', 'Developer', 'Back',
  'Workspaces', 'Projects', 'Not in Project', 'Not in Workspace', 'Environments', 'Devices',
  'Settings for conversations outside of projects.',
  'Settings for conversations outside of workspaces.',
  'Agent settings and permissions for conversations outside of projects.',
  'Agent settings and permissions for conversations outside of workspaces.',
]);

const allowedFragments = new Set([
  '(ADC)', 'Allowed Domains', 'Also includes',
  'Organization MCP Allowlist (Read-Only)', 'Powered by Gemini Live ·', 'Terms of Service',
  'This will permanently delete', 'within it.', 'including', 'Zipping', 'in the top left.',
  'menu)', 'to be installed.',
  'to be installed. The browser subagent can be invoked by typing /browser in the conversation input box.',
  'Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires',
  'For Antigravity Business consumption options, see', 'Visit',
  'to ask for content changes for legal reasons.', 'to have the agent generate a plan.',
  'when working', 'in this project', 'in these conversations', 'when working in this project.',
  'Click', 'to open macOS Privacy & Security.', 'Then create the project in its window.',
  "Couldn't connect to", 'No hosts in', 'yet. Type one above.',
  'Always open', 'links without asking',
  'Inspect live bindings or record custom key chords filtered to', 'commands.',
  'Add', 'This will restore your', 'back to 100% using your',
  'soonest-expiring banked reset', 'banked reset', 'You will have', '). You will have',
  'no banked resets', 'remaining afterwards.', 'You have', '— use it now to restore 100%.',
  'Chrome blocked cookie access while running. Open',
  'in Chrome, turn on remote debugging, then try again.',
  'A personal skill named', 'already exists. Replace it with the selected folder?',
  'Uploading', 'to approve or take over.',
  "You're in control — the agent has stopped. Finish in",
  ', then message the agent if you want it to continue.',
  'Use this option if your administrator has provided you with a Google Cloud',
  '· Connected', '· Expired', '· Not signed in', '· Offline',
]);

const navigationLabels = new Set([
  'New Conversation', 'Feeds', 'Conversation History', 'Automations',
  'Scheduled Tasks', 'Customizations', 'Plugins', 'Settings', 'Provide Feedback', 'Give Feedback',
  'Chief of Staff',
]);

const sidebarTestIds = new Set([
  'automations-button', 'settings-button', 'plugins-button', 'feeds-button',
  'new-conversation-button', 'history-button', 'customizations-button', 'concierge-button',
]);

const sidebarPlaceholders = new Set([
  'No conversations yet', 'No pinned conversations',
  'Drop to add to group', 'See all',
]);

const projectTriggerLabels = new Set([
  'No Project', 'Select Project', 'Select Workspace',
  'New Workspace', 'No Workspace',
]);

const chatInputPlaceholders = new Set([
  'Ask anything, @ to mention, / for actions',
  'Ask anything, @ to mention', 'Ask anything',
  'Message subagent, @ to mention, / for actions', 'Message subagent, @ to mention',
  'Listening. Ask anything.', 'Leave a comment', 'Edit comment',
]);

const historySafeTexts = new Set([
  'Conversation History',
  'Manage and revisit your past agent sessions.', 'Active', 'Archived', 'Select', 'Done',
  'Select all', 'Deselect all', 'Archive', 'Unarchive', 'Delete', 'Show more',
  'No matching conversations.', 'No archived conversations.', 'No conversations yet.',
  'No conversations found', 'Display Options', 'This page is going away soon',
  'Search conversations with', 'in the top left.', 'View archived in the sidebar', 'menu)',
]);

const overviewSafeTexts = new Set([
  'Overview', 'Review', 'Files', 'Terminal', 'Plugins', 'Browser', 'Workspace Browser', 'Local Chrome',
  'Subagents', 'Coordinators', 'Side Questions', 'Environments', 'Background Tasks', 'Goals',
  'Documents', 'Artifacts', 'Links', 'Modified Files', 'Uploads', 'Extensions', 'No subagents',
  'No coordinators', 'No links', 'No uploads', 'No plugins available', 'Needs attention',
  'Approve', 'Deny', 'Blocked, needs input', 'Agents', 'Chief of Staff Dashboard',
  'Customize Sections', 'Show less', 'Open in Side Panel', 'Open in Built-in Browser',
  'Open in New Tab', 'Open in External Browser',
]);

const permissionOptionSafeTexts = new Set([
  'Yes, allow', 'Yes, allow this time',
  'Yes, allow this download', 'Yes, allow for this task',
  'Yes, save rule in this conversation', 'Yes, allow in this conversation',
  'Yes, allow for this conversation',
  'Yes, and always allow in this conversation', 'Yes, save rule globally',
  'Yes, and always allow', 'Yes, always allow', 'Yes, always allow in this project',
]);

const permissionDownloadLabels = {
  File: '文件',
  Files: '文件',
  From: '来源',
  'Redirected from': '重定向自',
  Type: '类型',
  'Save to': '保存至',
  To: '目标',
  Destination: '目标位置',
};

const approvalButtonSafeTexts = new Set([
  'Allow Once', 'Always Allow', 'Deny', 'Confirm',
  'Accept', 'Reject', 'Configure', 'Try Again',
]);

const automationSafeTexts = new Set([
  'Automations', 'Scheduled Tasks', 'Scheduled', 'Always on',
  'Paused', 'Next run', 'Last run', 'Instructions', 'Runs', 'All runs', 'No runs yet',
  'No instructions.', 'No upcoming run.', 'Schedule', 'Model', 'Events', 'Run Now', 'Edit',
  'Save', 'Saved', 'Reset', 'Cancel', 'Delete', 'See less', 'Show all', 'Show less',
  'Paused. Resume it to schedule the next run.', 'Sidecar feature is not available.',
  'Runs a command', 'Could not start.', 'Starting', 'Paused.',
  'No automations configured.', 'No scheduled tasks configured.',
  'No automations matching your search', 'No scheduled tasks matching your search',
  'Back to Automations', 'Back to Scheduled Tasks', 'Loading runs…',
  'This sidecar failed to start.',
  'Same conversation each run', 'New conversation each run',
  'Runs in', 'No command.', 'Command', 'Arguments', 'No arguments.', 'Runs a command, always on.',
]);

function createGuards(state) {
  function protectedContent(element, allowPermissionOption = false) {
    for (let content = element.closest(CONTENT); content; content = content.parentElement?.closest(CONTENT)) {
      if (allowPermissionOption && content.matches('[data-testid="ask-question-option-text"]')) continue;
      if (content.matches('[data-testid="ask-question-header-text"]') &&
        element.closest('[data-testid="permission-details-toggle"]')) continue;
      return true;
    }
    return false;
  }

  function protectedNode(node, allowPermissionOption = false) {
    const element = node.nodeType === 1 ? node : node.parentElement;
    if (!element || hasSkippedAncestor(element) || protectedContent(element, allowPermissionOption)) return true;
    if (element.closest('[data-agy-header] > button:first-of-type')) return true;
    const sshConfigName = element.closest('[data-testid="ssh-config-file-name"]');
    if (sshConfigName && state.originalText(sshConfigName) !== '~/.ssh/config (default)') return true;
    const branchPill = element.closest('[data-testid="branch-pill-label"]');
    if (branchPill && !['Select branch', 'Repo default'].includes(state.originalText(branchPill))) return true;
    const worktreeLabel = element.closest('[data-testid="jj-worktree-selector-label"]');
    if (worktreeLabel && !['Local', 'New Worktree', 'Unknown Worktree'].includes(state.originalText(worktreeLabel))) return true;
    const titleMenuItem = element.closest('[data-testid="title-menu-bar-item"]');
    if (titleMenuItem && !['Workspace', 'View', 'Window'].includes(state.originalText(titleMenuItem))) return true;
    const declaredFolder = element.closest('[data-testid="declared-permissions-arg-folder"]');
    if (declaredFolder && state.originalText(declaredFolder) !== 'No folder selected') return true;
    const button = element.closest('button');
    if (!button) return false;
    if (/[^\s]+@[^\s]+/.test(button.textContent)) return true;
    const testId = button.getAttribute('data-testid');
    return !!(testId?.startsWith('settings-nav-item-') && !settingsNavIds.has(testId.slice(18)));
  }

  function skippedControl(el) {
    return el.matches('input,textarea') ? hasSkippedAncestor(el.parentElement) : hasSkippedAncestor(el);
  }

  function buttonLeadLabel(btn) {
    const first = btn.firstChild;
    if (first?.nodeType === 3) return normalizeWhitespace(state.english(first));
    const trunc = btn.querySelector('span.truncate');
    return trunc ? state.originalText(trunc) : state.originalText(btn);
  }

  function isPermissionCard(card) {
    if (!card || hasSkippedAncestor(card) || protectedContent(card)) return false;
    const header = card.querySelector('[data-testid="ask-question-header-text"]');
    const input = card.querySelector('[data-testid="ask-question-writein"]');
    if (![header, input].every((el) => el?.closest('[tabindex="-1"]') === card)) return false;
    if (card.querySelector('[data-testid="ask-question-collapse-button"]')?.closest('[tabindex="-1"]') === card) return false;
    const hasMarker = [...card.querySelectorAll(
      '[data-testid="permission-details-toggle"],[data-testid="permission-target-editor"],' +
      '[data-testid="permission-download-details"],[data-testid="ask-question-header-icon"]'
    )].some((el) => el.closest('[tabindex="-1"]') === card);
    if (!hasMarker) return false;
    const placeholder = state.placeholderRecords.get(input)?.original ?? input.getAttribute('placeholder');
    return normalizeWhitespace(placeholder || '') === '(tell the agent what to do instead)';
  }

  return {
    protectedContent,
    protectedNode,
    skippedControl,
    buttonLeadLabel,
    isPermissionCard,
  };
}

// --- module: src/runtime/menu.js ---
function createMenuTranslator(translator, isEnabled) {
  function translateMenu(items, parentId = '') {
    if (!isEnabled() || !Array.isArray(items)) return items;
    return items.map((item) => {
      if (!item || typeof item !== 'object') return item;
      const skipLabel = parentId === 'fork' || (parentId === 'move-to-group' && item.type === 'checkbox');
      const key = !skipLabel && typeof item.label === 'string' ? normalizeWhitespace(item.label) : '';
      const target = key ? translator.translate(key, { normalized: true }) : null;
      const label = target ? item.label.replace(/\S[\s\S]*\S|\S/, target) : item.label;
      const submenu = Array.isArray(item.submenu) ? translateMenu(item.submenu, item.id || '') : item.submenu;
      return label === item.label && submenu === item.submenu ? item : { ...item, label, submenu };
    });
  }

  return translateMenu;
}

// --- module: src/runtime/scanner.js ---
function createScanner(translator, options = {}) {
  const records = new Map();
  const placeholderRecords = new Map();
  const attrRecords = new Map();
  let settingsRoot = null;
  let observer = null;
  let scheduled = false;

  const isEnabled = options.isEnabled || (() => true);
  const isDisposed = options.isDisposed || (() => false);

  const english = (node) => {
    const record = records.get(node);
    return record && node.nodeValue === record.translated ? record.original : node.nodeValue;
  };

  function originalText(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let result = '';
    let node;
    while ((node = walker.nextNode())) result += english(node);
    return normalizeWhitespace(result);
  }

  const state = { records, placeholderRecords, attrRecords, english, originalText };
  const guards = createGuards(state);
  const { protectedContent, protectedNode, skippedControl, buttonLeadLabel, isPermissionCard } = guards;

  function translateNode(node, allowPermissionOption = false) {
    if (protectedNode(node, allowPermissionOption)) return;
    const current = node.nodeValue;
    const previous = records.get(node);
    if (previous && current === previous.translated) return;
    records.delete(node);
    const key = normalizeWhitespace(current);
    const prevText = node.previousSibling?.nodeType === 3 ? english(node.previousSibling) : '';
    const nextText = node.nextSibling?.nodeType === 3 ? english(node.nextSibling) : '';
    const inlineConcat = (/\s$/.test(current) && /\S/.test(nextText)) ||
      (/^\s/.test(current) && /\S/.test(prevText)) ||
      (/\S/.test(prevText) && /\s$/.test(prevText)) ||
      (/\S/.test(nextText) && /^\s/.test(nextText)) ||
      (/^[A-Z][a-z]+\s+$/.test(current) && node.nextSibling?.tagName === 'STRONG');
    if (inlineConcat && !key.endsWith(':') && !allowedFragments.has(key)) return;
    const isSecondaryPill = Boolean(
      node.parentElement?.closest('.rounded-full.bg-secondary,[data-testid="customization-new-badge"]')
    );
    const isSettingsSidebarHeading = Boolean(
      node.parentElement?.matches('h2,h3') && node.parentElement.closest('[data-testid="settings-sidebar"]')
    );
    const target = translator.translate(key, { normalized: true, isSecondaryPill, isSettingsSidebarHeading });
    if (!target) return;
    const translated = current.replace(/\S[\s\S]*\S|\S/, target);
    records.set(node, { original: current, translated });
    node.nodeValue = translated;
  }

  function setRecordedText(node, next) {
    const raw = english(node);
    if (node.nodeValue === next && records.get(node)?.original === raw) return;
    records.set(node, { original: raw, translated: next });
    node.nodeValue = next;
  }

  function translateMultiTextElement(el, allowPermissionOption = false) {
    if (el.children.length > 0 || el.childNodes.length < 2 || protectedNode(el, allowPermissionOption)) return false;
    const textNodes = [...el.childNodes].filter((n) => n.nodeType === 3);
    if (textNodes.length < 2) return false;
    const originals = textNodes.map(english);
    const raw = originals.join('');
    const key = normalizeWhitespace(raw);
    const target = translator.translate(key, { normalized: true });
    if (!target) {
      for (const n of textNodes) {
        const rec = records.get(n);
        if (rec?.multi && n.nodeValue === rec.translated) {
          n.nodeValue = rec.original;
          records.delete(n);
        }
      }
      return false;
    }
    const translated = raw.replace(/\S[\s\S]*\S|\S/, target);
    textNodes.forEach((n, i) => {
      const next = i === 0 ? translated : '';
      records.set(n, { original: originals[i], translated: next, multi: true });
      if (n.nodeValue !== next) n.nodeValue = next;
    });
    return true;
  }

  function translatePlaceholder(el) {
    if (!el || hasSkippedAncestor(el.parentElement) || protectedContent(el)) return;
    const current = el.getAttribute('placeholder');
    if (!current) return;
    const previous = placeholderRecords.get(el);
    if (previous && current === previous.translated) return;
    placeholderRecords.delete(el);
    const key = normalizeWhitespace(current);
    const target = translator.translate(key, { normalized: true });
    if (!target) return;
    const translated = current.replace(/\S[\s\S]*\S|\S/, target);
    placeholderRecords.set(el, { original: current, translated });
    el.setAttribute('placeholder', translated);
  }

  function translateAttrs(el) {
    if (!el || protectedContent(el) || skippedControl(el) ||
      (el.matches('[data-testid="title-menu-bar-item"]') && !['Workspace', 'View', 'Window'].includes(originalText(el))) ||
      el.matches('[data-testid="ssh-config-file-name"],[data-testid="ssh-connect-host-option"],[data-testid="ssh-host-label"],[data-testid="branch-pill-trigger"],[data-testid="external-link-confirm-uri"],[data-testid="webview-prompt-input"]')) return;
    let entry = attrRecords.get(el);
    for (const attr of ['title', 'aria-label']) {
      const current = el.getAttribute(attr);
      if (!current) continue;
      const prev = entry?.[attr];
      if (prev && current === prev.translated) continue;
      if (entry) delete entry[attr];
      const key = normalizeWhitespace(current);
      if (key === 'Actions') continue;
      const target = translator.translate(key, { normalized: true });
      if (!target) continue;
      const translated = current.replace(/\S[\s\S]*\S|\S/, target);
      if (!entry) { entry = {}; attrRecords.set(el, entry); }
      entry[attr] = { original: current, translated };
      el.setAttribute(attr, translated);
    }
  }

  function translateTree(root, allowPermissionOption = false) {
    if (!root || (root.nodeType === 1 && (protectedContent(root, allowPermissionOption) ||
      (!root.matches('input,textarea') && hasSkippedAncestor(root))))) return;
    if (root.nodeType === 1 && translateMultiTextElement(root, allowPermissionOption)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (node.nodeType === 1) {
          if (matchesSkip(node) || node.matches(CONTENT) || translateMultiTextElement(node, allowPermissionOption)) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_SKIP;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let node;
    while ((node = walker.nextNode())) translateNode(node, allowPermissionOption);
    if (root.nodeType === 1) {
      if (root.matches('input[placeholder],textarea[placeholder]')) translatePlaceholder(root);
      for (const el of root.querySelectorAll('input[placeholder],textarea[placeholder]')) {
        translatePlaceholder(el);
      }
    }
  }

  function findSettings() {
    if (settingsRoot?.isConnected) return settingsRoot;
    const roots = [...document.querySelectorAll('[aria-label="Settings"], [role="dialog"]')];
    for (const heading of document.querySelectorAll('h1')) {
      if (originalText(heading) !== 'Settings') continue;
      let ancestor = heading.parentElement;
      for (let i = 0; ancestor && i < 6; i++, ancestor = ancestor.parentElement) {
        if (ancestor === document.body) break;
        roots.push(ancestor);
      }
    }
    settingsRoot = roots.find((root) => {
      if (root.matches?.('[aria-label="Settings"].settings-modal-container')) return true;
      const names = [...root.querySelectorAll('button')].map(originalText);
      const hasLegacyNav = ['General', 'Application', 'Appearance'].every((name) => names.includes(name));
      const hasV242Nav = ['General', 'Appearance'].every((name) => names.includes(name)) &&
        ['Voice', 'Keyboard Shortcuts', 'Shortcuts', 'Permissions', 'Notifications'].some((name) => names.includes(name));
      return (hasLegacyNav || hasV242Nav) &&
        [...root.querySelectorAll('h1,h2')].some((h) => originalText(h) === 'Settings');
    });
    return settingsRoot;
  }

  function scanSettings() {
    const root = findSettings();
    if (!root) return;
    const headings = [...root.querySelectorAll('h2')].map(originalText);
    if (headings.some((name) => supportedSettingsHeadings.includes(name))) {
      translateTree(root);
      for (const el of root.querySelectorAll(
        'button[aria-label],input[aria-label],textarea[aria-label],[role="radio"][aria-label],' +
        '[role="radiogroup"][aria-label],[role="switch"][aria-label],[role="region"][aria-label],' +
        '[role="listbox"][aria-label],button[title]'
      )) {
        translateAttrs(el);
      }
    } else {
      for (const el of root.querySelectorAll('button,h1,h2,div')) {
        if ((el.tagName !== 'DIV' || el.children.length === 0) &&
          fallbackSettingsTexts.has(originalText(el))) {
          translateTree(el);
        }
      }
    }
  }

  function scanVoicePicker() {
    for (const vp of document.querySelectorAll(
      '[data-testid="voice-picker"],[data-testid="voice-speed-panel"],[data-testid="voice-live-pill"],' +
      '[data-testid="voice-mute-button"],[data-testid="voice-start-button"],[data-testid="voice-end-button"],' +
      '[data-testid="voice-error-tip"]'
    )) {
      translateTree(vp);
      translateAttrs(vp);
      for (const el of vp.querySelectorAll('[aria-label],[title]')) translateAttrs(el);
    }
  }

  function scanSidebar() {
    const sidebar = document.querySelector('[aria-label="Sidebar"]');
    if (!sidebar) return;
    for (const el of sidebar.querySelectorAll('button,a')) {
      const label = el.getAttribute('aria-label');
      const href = el.getAttribute('href');
      const testId = el.getAttribute('data-testid');
      const text = originalText(el);
      const knownLink = el.tagName === 'A' && ['/', '/history', '/customizations'].includes(href);
      const rowChild = el.closest('[data-sidebar-row-id],[data-testid^="conversation-row-"]');
      if ((label && navigationLabels.has(label)) || (knownLink && navigationLabels.has(text)) ||
        (testId && sidebarTestIds.has(testId)) ||
        text === 'Provide Feedback' || text === 'Give Feedback' ||
        (!rowChild && (/^See all \(\d+\)$/.test(text) || /^Show \d+ [Mm]ore$/.test(text) || text === 'See all' || text === 'See less' || text === 'Show less'))) {
        translateTree(el);
      }
    }
    for (const el of sidebar.querySelectorAll(
      '[data-testid="conversation-archive-button"],[data-testid="conversation-pin-button"],' +
      '[data-testid="conversation-resolve-button"],[data-testid="conversation-kebab"],' +
      '[data-testid="new-coordinator-button"],[data-testid="coordinators-more-button"],' +
      '[data-testid="plugins-visibility-trigger"],[data-testid="sidebar-add-project-button"],' +
      '[data-testid="customize-sidebar-button"],[data-testid="filter-sort-button"],' +
      '[data-testid="plugins-nav-more-button"],[data-testid="plugins-nav-collapse-button"],[data-testid="plugin-sidebar-more-button"],' +
      '[data-testid="conversation-row-draft"],[data-testid="conversation-snooze-button"],' +
      '[data-testid="conversation-unsnooze-button"],[data-testid="new-team-agents-pill"],' +
      '[data-testid="project-invites-trigger"]'
    )) {
      translateAttrs(el);
    }
    for (const el of sidebar.querySelectorAll('[data-testid="new-team-agents-pill"],[data-testid="project-invites-trigger"]')) {
      translateTree(el);
    }
    for (const el of sidebar.querySelectorAll(
      '[data-testid="section-header"] h2,[data-testid="coordinator-section-header"] h2,' +
      '[data-testid="plugins-section-header"] h2'
    )) {
      translateTree(el);
    }
    for (const el of sidebar.querySelectorAll('span')) {
      const text = !el.closest('[data-sidebar-row-id],[data-testid^="conversation-row-"]') ? originalText(el) : '';
      if (text && (sidebarPlaceholders.has(text) || /^See all \(\d+\)$/.test(text))) {
        translateTree(el);
      }
    }
  }

  function translateDownloadDetailTerm(dt) {
    if (!dt || dt.firstChild?.nodeType !== 3 || dt.childNodes.length !== 1 || protectedNode(dt.firstChild)) return;
    const label = permissionDownloadLabels[originalText(dt)];
    const n = dt.firstChild;
    const cur = n.nodeValue;
    if (label && records.get(n)?.translated !== cur) {
      const tr = cur.replace(/\S[\s\S]*\S|\S/, label);
      records.set(n, { original: cur, translated: tr });
      n.nodeValue = tr;
    }
  }

  function scanChatChromeAndApprovals() {
    for (const el of document.querySelectorAll('[data-testid="project-selector-trigger"]')) {
      if (projectTriggerLabels.has(originalText(el))) translateTree(el);
    }
    for (const el of document.querySelectorAll('[data-testid="agent-input-box"]')) {
      translateTree(el);
    }
    for (const el of document.querySelectorAll('p.pointer-events-none')) {
      if (chatInputPlaceholders.has(originalText(el))) translateTree(el);
    }
    for (const el of document.querySelectorAll(
      '.files-changed-header,[data-testid="cleared-step-notice"],' +
      '[data-testid="load-more-status-pill"],[data-testid="suggested-action-row-cloud-env-setup"],' +
      '[data-testid="load-older-messages-button"],[data-testid="load-newer-status"],[data-testid="hidden-slice-loading"]'
    )) {
      translateTree(el);
    }
    for (const card of document.querySelectorAll('[data-testid="queued-messages-card"]')) {
      for (const span of card.querySelectorAll('span')) {
        if (span.children.length === 0 && originalText(span) === 'Queued Messages') translateTree(span);
      }
      for (const st of card.querySelectorAll('[data-testid="queued-messages-status"]')) {
        translateTree(st);
        translateAttrs(st);
      }
      for (const btn of card.querySelectorAll('[data-testid="queued-messages-expand-button"]')) {
        translateAttrs(btn);
      }
    }
    for (const el of document.querySelectorAll('[data-testid^="suggested-action-dismiss-"]')) {
      translateAttrs(el);
    }
    for (const el of document.querySelectorAll(
      '[data-testid="interaction-skip-button"],[data-testid="interaction-continue-button"],' +
      '[data-testid="permission-details-toggle"],.proceed-button,' +
      '[data-testid="artifact-card-split-button"],[data-testid="open-in-new-window-action"]'
    )) {
      translateTree(el);
    }
    for (const span of document.querySelectorAll('button > span.whitespace-nowrap')) {
      if (span.firstChild?.nodeType === 3 && normalizeWhitespace(english(span.firstChild)) === 'Proceed') {
        translateNode(span.firstChild);
      }
    }
    for (const el of document.querySelectorAll(
      '[data-testid="ask-question-collapse-button"],[data-testid="ask-question-dismiss-button"]'
    )) {
      translateAttrs(el);
    }
    for (const el of document.querySelectorAll('[data-testid="ask-question-progress"]')) {
      for (const btn of el.parentElement?.querySelectorAll('button') ?? []) translateAttrs(btn);
    }
    for (const el of document.querySelectorAll('[data-testid="ask-question-header-text"]')) {
      const badge = el.nextElementSibling;
      if (badge && originalText(badge) === 'Multi-select') translateTree(badge);
    }
    for (const el of document.querySelectorAll('[data-testid="ask-question-writein"]')) {
      const rawPh = placeholderRecords.get(el)?.original ?? el.getAttribute('placeholder');
      translatePlaceholder(el);
      if (rawPh && normalizeWhitespace(rawPh) === '(tell the agent what to do instead)') {
        const card = el.closest('[tabindex="-1"]');
        if (isPermissionCard(card)) {
          const prev = el.previousElementSibling;
          if (prev?.firstChild?.nodeType === 3 && prev.childNodes.length === 1 &&
            !protectedNode(prev.firstChild) && originalText(prev) === 'No') {
            const n = prev.firstChild;
            const cur = n.nodeValue;
            if (records.get(n)?.translated !== cur) {
              const tr = cur.replace(/\S+/, '否');
              records.set(n, { original: cur, translated: tr });
              n.nodeValue = tr;
            }
          }
          for (const opt of card.querySelectorAll('[data-testid="ask-question-option-text"]')) {
            if (opt.closest('[tabindex="-1"]') === card && permissionOptionSafeTexts.has(originalText(opt))) {
              translateTree(opt, true);
            }
          }
          for (const ed of card.querySelectorAll('[data-testid="permission-target-editor"]')) {
            if (ed.closest('[tabindex="-1"]') === card) translateAttrs(ed);
          }
          for (const dt of card.querySelectorAll('[data-testid="permission-download-details"] dt,[data-testid="permission-upload-details"] dt')) {
            if (dt.closest('[tabindex="-1"]') === card) translateDownloadDetailTerm(dt);
          }
          for (const hint of card.querySelectorAll('[data-testid="permission-upload-scroll-hint"]')) {
            if (hint.closest('[tabindex="-1"]') === card) translateTree(hint);
          }
          for (const span of card.querySelectorAll('span')) {
            if (span.closest('[tabindex="-1"]') === card && span.children.length === 0 &&
              originalText(span) === 'Confirm the command is safe to run outside of the sandbox with full network and disk access.') {
              translateTree(span);
            }
          }
        }
      }
    }
    for (const bar of document.querySelectorAll('.flex-wrap')) {
      if (protectedNode(bar)) continue;
      const prompt = bar.querySelector(':scope > p,:scope > span > p');
      if (!prompt || protectedNode(prompt)) continue;
      const text = originalText(prompt);
      const buttons = [...bar.querySelectorAll('button')].filter((btn) => !protectedNode(btn));
      const labels = new Set(buttons.map(buttonLeadLabel));
      const commandInput = text === 'Send command input?' && labels.has('Reject') && labels.has('Accept');
      const browserPermission = /^Agent needs permission to act on .+$/.test(text) &&
        ['Configure', 'Deny', 'Always Allow'].every((label) => labels.has(label));
      if (!commandInput && !browserPermission) continue;
      translateTree(prompt);
      for (const button of buttons) {
        if (approvalButtonSafeTexts.has(buttonLeadLabel(button))) translateTree(button);
      }
    }
    for (const btn of document.querySelectorAll('button[aria-label]')) {
      const rawAria = attrRecords.get(btn)?.['aria-label']?.original ?? btn.getAttribute('aria-label');
      if (protectedNode(btn)) continue;
      if (rawAria === 'Scroll to Top' || rawAria === 'Scroll to Bottom' ||
        (rawAria && /^Scroll to Bottom \(\d+ unread\)$/.test(rawAria))) {
        translateAttrs(btn);
        continue;
      }
      if (rawAria !== 'Confirm Browser Interaction') continue;
      const bar = btn.parentElement?.parentElement;
      const prompt = bar?.querySelector(':scope > span > span');
      const deny = [...(btn.parentElement?.querySelectorAll('button') ?? [])]
        .find((button) => buttonLeadLabel(button) === 'Deny');
      if (prompt && originalText(prompt) === 'Confirmation required to execute this step' && deny) {
        translateTree(prompt);
        translateTree(deny);
        translateTree(btn);
        translateAttrs(btn);
      }
    }
    for (const el of document.querySelectorAll('[data-testid="thinking-collapsible-trigger"]')) {
      if (originalText(el) !== 'Thinking') {
        translateTree(el);
        translateAttrs(el);
      }
    }
    for (const card of document.querySelectorAll('[data-testid="inline-permission-card"]')) {
      if (protectedNode(card)) continue;
      for (const el of card.querySelectorAll(
        '[data-testid="inline-permission-badge"],[data-testid="inline-permission-unsandboxed-warning"],' +
        '[data-testid="inline-permission-add-note"],[data-testid="inline-permission-in-chat"],' +
        '[data-testid="inline-permission-deny"],[data-testid="inline-permission-allow"],' +
        '[data-testid="permission-trigger-command"]'
      )) {
        translateTree(el);
      }
      for (const el of card.querySelectorAll('[data-testid="permission-target-editor"],[role="radiogroup"]')) {
        translateAttrs(el);
      }
      for (const dt of card.querySelectorAll('[data-testid="permission-download-details"] dt,[data-testid="permission-upload-details"] dt')) {
        translateDownloadDetailTerm(dt);
      }
      for (const hint of card.querySelectorAll('[data-testid="permission-upload-scroll-hint"]')) {
        translateTree(hint);
      }
      for (const opt of card.querySelectorAll('[data-testid^="inline-permission-scope-"]')) {
        const spans = [...opt.querySelectorAll('span')].filter(
          (s) => s.children.length === 0 && permissionOptionSafeTexts.has(originalText(s))
        );
        if (spans.length > 0) {
          for (const s of spans) translateTree(s, true);
        } else {
          const labelSpan = opt.querySelector('span:last-child') || opt;
          if (permissionOptionSafeTexts.has(originalText(labelSpan))) translateTree(labelSpan, true);
        }
      }
      for (const inp of card.querySelectorAll('[data-testid="inline-permission-deny-note"]')) {
        translatePlaceholder(inp);
      }
    }
    for (const card of document.querySelectorAll('[data-testid="plugin-grant-card"]')) {
      if (protectedNode(card)) continue;
      for (const btn of card.querySelectorAll('button')) {
        if (originalText(btn) === 'Manage permissions') translateTree(btn);
      }
      for (const span of card.querySelectorAll('span.text-xs')) {
        const txt = originalText(span);
        if (txt === 'Allowed in this conversation' || txt === 'Always allowed in this project' || txt === 'Always allowed') {
          translateTree(span);
        }
      }
    }
    for (const card of document.querySelectorAll('[data-testid="inline-card"]')) {
      if (protectedNode(card)) continue;
      for (const el of card.querySelectorAll(
        '[data-testid="inline-card-add-note"],[data-testid="inline-card-in-chat"],' +
        '[data-testid="inline-card-skip"],[data-testid="inline-card-next"],' +
        '[data-testid="inline-card-submit"],[data-testid="inline-card-retry"],' +
        '[data-testid="inline-card-settled-label"],[data-testid="inline-card-freeform-submit"],' +
        '[data-testid="inline-card-recommended-badge"],' +
        '[data-testid="mcp-elicitation-decline-button"],[data-testid="mcp-elicitation-submit-button"]'
      )) {
        translateTree(el);
      }
      for (const inp of card.querySelectorAll('[data-testid="inline-card-approval-note"],[data-testid="inline-card-freeform-input"]')) {
        translatePlaceholder(inp);
        translateAttrs(inp);
      }
      for (const ta of card.querySelectorAll('[data-testid="inline-card-write-in"]')) {
        translatePlaceholder(ta);
        translateAttrs(ta);
      }
      const stateVal = card.getAttribute('data-inline-card-state');
      if (stateVal === 'superseded' || stateVal === 'expired') {
        for (const span of card.querySelectorAll('span')) {
          if (span.children.length === 0 &&
            ['Skipped', 'Replaced by newer request', 'Expired · Action not taken'].includes(originalText(span))) {
            translateTree(span);
          }
        }
      } else if (stateVal === 'answered') {
        const lead = card.querySelector(':scope > span:first-of-type');
        if (lead && originalText(lead) === 'Answered:') translateTree(lead);
      }
    }
    for (const el of document.querySelectorAll(
      '[data-testid="chat-composer-attachments-disabled-notice"],[data-testid="chat-composer-error"],' +
      '[data-testid="chat-composer-retry"],[data-testid="session-card-delivery-error"],' +
      '[data-testid="session-card-retry"],[data-testid="composer-connectors-browse"],' +
      '[data-testid="composer-connectors-manage"],[data-testid="session-copy-thread-link"],' +
      'button[data-testid="gutter-comment-button"],[data-testid="session-delivery-chip"][data-delivery-state="pending"],' +
      '[data-testid="session-delivery-chip"][data-delivery-state="delivered"],' +
      '[data-testid="session-reaction-details-toggle"],[data-testid="session-reaction-overflow"],' +
      '[data-testid="permissions-default-tag"],[data-testid="session-live-thinking"] > button,' +
      '[data-testid="archived-chat-banner"],[data-testid="session-message-retry"],' +
      '[data-testid="chat-composer-dictation-finalizing"],[data-testid="chat-composer-dictation-error-dismiss"],' +
      '[data-testid="context-usage-indicator"],[data-testid="context-usage-panel"],' +
      '[data-testid="workspace-trust-restricted-banner"],[data-testid="computer-confirmation-card"],' +
      '[data-testid="computer-stop-all-notice"],[data-testid="voice-call-feedback"],' +
      '[data-testid="voice-call-feedback-thanks"],[data-testid="changed-files-show-more"],' +
      '[data-testid="fork-banner-deleted-parent"],[data-testid="forked-parent-deleted"],' +
      '[data-testid="computer-subagent-open-live"],[data-testid="computer-subagent-steps-earlier"],' +
      '[data-testid="session-optimistic-status"],[data-testid="session-status-group-toggle"],' +
      '[data-testid="topic-route-strip-checking"],[data-testid="topic-route-strip-match"],' +
      '[data-testid="topic-route-strip-ambiguous"],[data-testid="input-box-notification-card"],' +
      '[data-testid="remote-agents-admin-disabled-banner"],[data-testid="remote-swarm-board-pill"],' +
      '[data-testid="home-migrate-card"],[data-testid="rewind-request-step"],' +
      '[data-testid="computer-subagent-watch-live"],[data-testid="toast-notification-dismiss"],' +
      '.agy-selection-pill,[data-testid="html-selection-comment"],[data-testid="html-selection-add-to-chat"],' +
      '[data-testid="artifact-review-trigger"],[data-testid="artifact-review-popup"],' +
      '[data-testid="markdown-table-expand"],' +
      '[data-testid="chat-automation-card"],[data-testid="chat-composer-context-folder"],' +
      '[data-testid="chat-composer-zipping-folder"],[data-testid="compact-media-show-more"],' +
      '[data-testid="context-usage-popover"],[data-testid="computer-browser-use-prompt"],' +
      '[data-testid="computer-subagent-thinking"],[data-testid="running-items-computer-subagents"],' +
      '[data-testid="dictation-native-audio-prompt"],[data-testid="environment-selector-trigger"],' +
      '[data-testid="environment-selector-menu"],[data-testid="configure-branches-trigger"],' +
      '[data-testid="inline-card-recommended-badge"],[data-testid="mcp-elicitation-decline-button"],' +
      '[data-testid="mcp-elicitation-submit-button"],[data-testid="read-file-media-inline-resume"],' +
      '[data-testid="revert-prefork-note"],[data-testid="suggested-input-tab-badge"],' +
      '[data-testid="webview-picked-element-actions"],[data-testid="webview-picked-element-add-to-chat"],' +
      '[data-testid="webview-picked-element-comment"],[data-testid="rc-status-pill"],' +
      '[data-testid="holiday-hat-card-wrapper"],[data-testid="holiday-hat-card"],[data-testid="holiday-hat-hide-menu-item"],' +
      '[data-testid="conversation-navigator"],[data-testid="conversation-navigator-group-card"],[data-testid="conversation-navigator-card"]'
    )) {
      translateTree(el);
      translateAttrs(el);
      for (const sub of el.querySelectorAll('[aria-label],[title]')) translateAttrs(sub);
    }
    for (const el of document.querySelectorAll('[data-testid="session-message-more-actions"]')) {
      translateAttrs(el);
    }
    for (const ta of document.querySelectorAll('[data-testid="voice-call-feedback-text"]')) {
      translatePlaceholder(ta);
      translateAttrs(ta);
    }
    for (const trigger of document.querySelectorAll('[data-testid="aux-pane-floating-composer-trigger"]')) {
      for (const span of trigger.querySelectorAll('span')) {
        if (span.children.length === 0 && originalText(span) === 'Ask anything') {
          translateTree(span);
        }
      }
      for (const badge of trigger.querySelectorAll(
        '[data-testid="aux-pane-floating-composer-comment-badge"],[data-testid="aux-pane-floating-composer-attachment-badge"]'
      )) {
        translateTree(badge);
      }
    }
    for (const searchBar of document.querySelectorAll('[data-testid="agent-remote-session-search"]')) {
      for (const inp of searchBar.querySelectorAll('[data-testid="agent-remote-session-search-input"]')) {
        translatePlaceholder(inp);
        translateAttrs(inp);
      }
      for (const el of searchBar.querySelectorAll(
        '[data-testid="agent-remote-session-search-clear"],[data-testid="agent-remote-session-search-close"],' +
        '[data-testid="agent-remote-session-search-prev"],[data-testid="agent-remote-session-search-next"],' +
        '[data-testid="agent-remote-session-search-count"],[data-testid="agent-remote-session-search-retry"],' +
        '[data-testid="agent-remote-session-search-empty"],[data-testid="agent-remote-session-search-error"],' +
        '[data-testid="agent-remote-session-search-loading"],[data-testid="agent-remote-session-search-older-banner"],' +
        '[data-testid="agent-remote-session-search-load-more"],[data-testid="agent-remote-session-search-load-older"]'
      )) {
        translateTree(el);
        translateAttrs(el);
      }
    }
  }

  function scanPopupsAndOverview() {
    for (const el of document.querySelectorAll(POPUPS)) {
      translateTree(el);
      for (const sub of el.querySelectorAll(
        '[data-testid="permissions-override-info-icon"],[data-testid="model-selector-effort-info"]'
      )) {
        translateAttrs(sub);
      }
    }
    for (const panel of document.querySelectorAll('[data-testid="overview-panel"],[data-testid="overview-panel-overview-card"]')) {
      for (const el of panel.querySelectorAll('span,button,div')) {
        if (el.children.length === 0 && overviewSafeTexts.has(originalText(el))) {
          translateTree(el);
        }
      }
    }
    for (const header of document.querySelectorAll('[data-testid="overview-panel-host-header"]')) {
      for (const el of header.querySelectorAll('button,[aria-label],[title]')) {
        if (el.matches('button') && el.children.length === 0 && overviewSafeTexts.has(originalText(el))) {
          translateTree(el);
        }
        translateAttrs(el);
      }
    }
  }

  function scanAutomationsAndSidecars() {
    for (const el of document.querySelectorAll(
      '[data-testid="cloud-triggers-view"],[data-testid="trigger-InlineCreator"],[data-testid="automation-detail-view"],' +
      '[data-testid="new-sidecar-modal"]'
    )) {
      const rootEl = el.matches('[data-testid="new-sidecar-modal"]') ? (el.closest('[role="dialog"]') || el) : el;
      translateTree(rootEl);
      for (const b of rootEl.querySelectorAll('[aria-label],[title]')) translateAttrs(b);
    }
    for (const view of document.querySelectorAll(
      '[data-testid="sidecars-view"],[data-testid="automation-detail-page"],[data-testid="sidecar-detail"]'
    )) {
      for (const sub of view.querySelectorAll(
        '[data-testid="sidecar-list-empty"],[data-testid="automation-group"],' +
        '[data-testid="cloud-trigger-renew-all-credentials"],[data-testid="sidecar-create-with-prompt"],' +
        '[data-testid="sidecar-new-button"],[data-testid="sidecar-detail-run-now"],' +
        '[data-testid="cloud-trigger-detail-run-now"],[data-testid="cloud-trigger-detail-edit-in-chat"],' +
        '[data-testid="remote-automation-chat-card"],[data-testid="remote-automation-chat-setup"],' +
        '[data-testid="automation-instructions-edit"],' +
        '[data-testid="automation-settings-edit"],[data-testid="automation-settings-save"],' +
        '[data-testid="automation-settings-cancel"],[data-testid="automation-runs-all"],' +
        '[data-testid="schedule-editor-panel"],[data-testid="cloud-trigger-editor-panel"],' +
        '[data-testid="automation-command"],[data-testid="automation-raw-args"],' +
        '[data-testid="schedule-editor-conversation-mode-hint"]'
      )) {
        translateTree(sub);
        translateAttrs(sub);
      }
      for (const inp of view.querySelectorAll('input[placeholder],textarea[placeholder]')) {
        translatePlaceholder(inp);
      }
      for (const b of view.querySelectorAll(
        'button[aria-label],[data-testid="automation-untrusted-warning"],[data-testid="automation-error"],' +
        '[data-testid="automation-next-run"]'
      )) {
        translateAttrs(b);
      }
      for (const leaf of view.querySelectorAll('h1,h2,p,span,button,label,div')) {
        const text = leaf.children.length === 0 ? originalText(leaf) : '';
        if (text && (automationSafeTexts.has(text) || /^Task "[\s\S]+" not found\.$/.test(text))) {
          translateTree(leaf);
        }
      }
    }
  }

  function scanPanelsAndBrowser() {
    for (const el of document.querySelectorAll(
      '[data-testid="bottom-terminal-panel-title"],[data-testid="bottom-terminal-panel-starting"],' +
      '[data-testid="bottom-terminal-panel-empty"],[data-testid="terminal-tab-connecting"],' +
      '[data-testid="terminal-password-warning"]'
    )) {
      translateTree(el);
      translateAttrs(el);
    }
    for (const el of document.querySelectorAll(
      '[data-testid="bottom-terminal-panel-new"],[data-testid="bottom-terminal-panel-close"],' +
      '[data-testid="terminal-add-button"],[data-testid^="bottom-terminal-panel-split-"],' +
      '[data-testid^="bottom-terminal-panel-kill-"]'
    )) {
      translateAttrs(el);
    }
    for (const span of document.querySelectorAll('span.font-medium.text-sm')) {
      if (originalText(span) === 'Terminals') {
        translateTree(span);
        const scopeBtn = span.parentElement?.querySelector('button');
        if (scopeBtn && ['Conversation', 'Project'].includes(originalText(scopeBtn))) translateTree(scopeBtn);
      }
    }
    for (const el of document.querySelectorAll(
      '[data-testid="diff-view-mode-trigger"],[data-testid="diff-view-mode-option"]'
    )) {
      translateTree(el);
      const header = el.closest('.flex.items-center.text-sm');
      if (header) {
        for (const s of header.querySelectorAll(':scope > span.font-medium')) {
          if (originalText(s) === 'Review') translateTree(s);
        }
      }
    }
    for (const btn of document.querySelectorAll('button')) {
      const rawAria = attrRecords.get(btn)?.['aria-label']?.original ?? btn.getAttribute('aria-label');
      if (rawAria === 'Clear filter') {
        translateAttrs(btn);
        const turnChip = btn.parentElement;
        const header = turnChip?.parentElement;
        if (turnChip?.firstElementChild && originalText(turnChip.firstElementChild) === 'For Turn') {
          translateTree(turnChip.firstElementChild);
        }
        if (header?.firstElementChild && originalText(header.firstElementChild) === 'Review') {
          translateTree(header.firstElementChild);
        }
      }
    }
    for (const reloadBtn of document.querySelectorAll('[data-testid="builtin-browser-reload"]')) {
      const bar = reloadBtn.parentElement;
      for (const btn of bar ? bar.querySelectorAll('button') : [reloadBtn]) translateAttrs(btn);
    }
    for (const inp of document.querySelectorAll('[data-testid="browser-url-input"]')) {
      translatePlaceholder(inp);
      translateAttrs(inp);
    }
    for (const btn of document.querySelectorAll(
      '[data-testid="webview-download-show-in-folder"],[data-testid="webview-download-cancel"],' +
      '[data-testid="webview-download-remove"],[data-testid="webview-downloads-close"],' +
      '[data-testid="webview-url-bar-downloads"],' +
      '[data-testid="conversation-telemetry-icon-button"],[data-testid="conversation-telemetry-indicator"],' +
      '[data-testid="toolbar-text-selection-button"],[data-testid="toolbar-fit-mode-button"],[data-testid="toolbar-overflow-trigger"]'
    )) {
      translateAttrs(btn);
    }
    for (const el of document.querySelectorAll('[data-testid="browser-loopback-loading-state"]')) {
      translateTree(el);
    }
    for (const el of document.querySelectorAll(
      '[data-testid="live-browser-view"],[data-testid="url-security-chrome-import"],' +
      '[data-testid="holiday-frost-dismiss-button"],[data-testid="computer-live-pane"],' +
      '[data-testid="remote-stream-take-control-button"],[data-testid="side-panel-tab-audio-toggle"],' +
      '[data-testid="live-browser-idle"],[data-testid="live-browser-stop"],[data-testid="live-browser-open-external"],' +
      '[data-testid="live-browser-point-to-prompt"],[data-testid="live-browser-point-to-prompt-notice"],' +
      '[data-testid="fg-stage-exit-split-button"],[data-testid="file-viewer-reconnecting-banner"],' +
      '[data-testid="preview-slow-guard-banner"],[data-testid="preview-switch-to-workspace"],' +
      '[data-testid="browser-unembeddable-open-workspace"],[data-testid="artifact-no-preview"],' +
      '[data-testid="binary-file-no-preview"],[data-testid="artifact-pdf-fallback"],' +
      '[data-testid="computer-live-window-clear-all"],[data-testid="computer-live-window-tab-dismiss"],' +
      '[data-testid="file-tree-paused-notice"],[data-testid="media-modal-side-panel"],' +
      '[data-testid="media-modal-side-panel-toggle"],[data-testid="media-zoom-controls"],' +
      '[data-testid="url-security-chrome-import-profile-ineligible"]'
    )) {
      translateTree(el);
      translateAttrs(el);
      for (const sub of el.querySelectorAll('[aria-label],[title]')) translateAttrs(sub);
    }
  }

  function scanCustomizationsAndHistory() {
    for (const search of document.querySelectorAll('[data-testid="customizations-search"]')) {
      const panel = search.closest('.overflow-y-auto') || search.closest('.max-w-4xl')?.parentElement?.parentElement || search.parentElement;
      if (panel) {
        translateTree(panel);
        for (const el of panel.querySelectorAll('[aria-label],[title]')) {
          if (!el.matches('[data-testid="featured-carousel-member-tile"],[data-testid="featured-carousel-description"]')) {
            translateAttrs(el);
          }
        }
      }
    }
    for (const el of document.querySelectorAll(
      '[data-testid="bundles-page"],[data-testid="bundle-detail"],[data-testid="marketplace-bundles-banner"],' +
      '[data-testid="marketplace-filter-button"],[data-testid="marketplace-filter-menu"],' +
      '[data-testid="marketplace-ranking-label"],[data-testid="customization-new-badge"],' +
      '[data-testid="marketplace-invitation"],[data-testid="plugin-controls-note"],' +
      '[data-testid="plugin-detail-blocked"],[data-testid="plugin-detail-controls-note"],' +
      '[data-testid="remote-plugin-configure"],[data-testid="customizations-action-error"],' +
      '[data-testid="add-skill-button"],[data-testid="upload-all-local-skills-button"],' +
      '[data-testid="upload-local-skill-button"],[data-testid="uploading-skill-row"],' +
      '[data-testid="skill-location-icons"],[data-testid="remote-new-conversation-hint"],' +
      '[data-testid="remote-plugin-contents"],[data-testid="plugins-submenu-error"],' +
      '[data-testid="plugins-submenu-retry"],[data-testid="user-mcp-servers"],' +
      '[data-testid="add-user-mcp-server"],[data-testid="plugin-sync-note"],' +
      '[data-testid="plugin-hooks-caution-list"],[data-testid="customization-hooks-badge"],' +
      '[data-testid="customizations-add-button"],[data-testid="customizations-add-menu"],' +
      '[data-testid="customizations-environment-switcher"],[data-testid="customizations-environment-menu"],' +
      '[data-testid="customizations-loading-state"],[data-testid="customizations-offline-state"],' +
      '[data-testid="mcp-store-row"],[data-testid="add-custom-mcp-server-button"],' +
      '[data-testid="customization-needs-review-badge"],[data-testid="declared-permissions-list"],' +
      '[data-testid="declared-permissions-arg-list"],[data-testid="plugin-auth-scopes-toggle"],' +
      '[data-testid="plugin-card-update-button"],[data-testid="plugin-detail-update-button"],' +
      '[data-testid="plugin-updates-trigger"],[data-testid="plugin-updates-popover"],' +
      '[data-testid="marketplace-switcher"],[data-testid="marketplace-switcher-menu"],[data-testid="marketplace-unsynced"]'
    )) {
      translateTree(el);
      for (const attrEl of el.querySelectorAll('[aria-label],[title]')) translateAttrs(attrEl);
      translateAttrs(el);
      for (const inp of el.querySelectorAll('input[placeholder]')) translatePlaceholder(inp);
    }
    if (location.pathname.startsWith('/customizations')) {
      for (const h2 of document.querySelectorAll('h2')) {
        if (originalText(h2) === 'Customizations') {
          const panel = h2.closest('.max-w-2xl')?.parentElement || h2.parentElement;
          if (panel) translateTree(panel);
        }
      }
    }
    for (const input of document.querySelectorAll('input[placeholder]')) {
      const record = placeholderRecords.get(input);
      const rawPlaceholder = record ? record.original : input.getAttribute('placeholder');
      if (rawPlaceholder && normalizeWhitespace(rawPlaceholder) === 'Search conversations...') {
        translatePlaceholder(input);
        const container = input.closest('.max-w-3xl,.max-w-2xl') || input.parentElement?.parentElement?.parentElement;
        if (container) {
          for (const el of container.querySelectorAll('h1,p,button,span')) {
            if (!el.closest('[role="button"]') && historySafeTexts.has(originalText(el))) {
              translateTree(el);
            }
          }
        }
      }
    }
  }

  function scanDialogsAndWizards() {
    for (const marker of document.querySelectorAll(
      '[data-testid="create-coordinator-submit"],[data-testid="coordinator-settings-save"],[data-testid="confirm-delete-side-question"],' +
      '[data-testid="browser-site-data-dialog"],[data-testid="browser-clear-data-confirm"],[data-testid="external-link-confirm-modal"],' +
      '[data-testid="plugin-source-caution-modal"],[data-testid="command-hook-warning"],' +
      '[data-testid="post-onboarding-terms-body"],[data-testid="post-onboarding-welcome-modal"],' +
      '[data-testid="customize-sidebar-modal"],[data-testid="vcs-commit-message"],' +
      '[data-testid="confirm-move-conversation-project"],[data-testid="confirm-delete-conversation"],' +
      '[data-testid="rename-conversation-input"],[data-testid="group-name-input"],' +
      '[data-testid="plugin-permission-revoke-all-modal"],' +
      '[data-testid="dictation-languages-popover"],[data-testid="credential-modal"],[data-testid="delete-credential-modal"],' +
      '[data-testid="banked-reset-confirm-modal"],[data-testid="workspace-trust-modal"],' +
      '[data-testid="dynamic-oauth-ready-modal"],[data-testid="dynamic-oauth-callback-uri-hint"],' +
      '[data-testid="replace-skill-modal"],[data-testid="add-user-mcp-server-form"],' +
      '[data-testid="new-team-agents-popover"],[data-testid="select-plan-screen"],' +
      '[data-testid="upload-limit-modal-dismiss"],[data-testid="upload-limit-modal-drive-cta"],' +
      '[data-testid="update-confirm-modal-cancel"],[data-testid="update-confirm-modal-confirm"],' +
      '[data-testid="markdown-table-modal"],[data-testid="project-invites-popover"],' +
      '[data-testid="custom-mcp-server-form"],[data-testid="configure-branches-dialog"],' +
      '[data-testid="rc-pairing-modal"],[data-testid="rc-status-popover"],' +
      '[data-testid="declared-permissions-dialog"],[data-testid="declared-permissions-modal"],' +
      '[data-testid="webview-device-chooser-bubble"],[data-testid="webview-prompt-card"],' +
      '[data-testid="add-marketplace-source"]'
    )) {
      const dialog = marker.closest('[role="dialog"],[role="group"]') || marker;
      if (dialog) {
        translateTree(dialog);
        for (const el of dialog.querySelectorAll('[aria-label],[title]')) {
          if (!el.matches('[data-testid^="coordinator-icon-option-"],[data-testid^="coordinator-color-option-"]')) {
            translateAttrs(el);
          }
        }
        translateAttrs(dialog);
      }
    }
    for (const el of document.querySelectorAll(
      '[data-testid="plugin-permissions-allowed"],[data-testid="plugin-permissions-included"],' +
      '[data-testid="plugin-theme-apply"],[data-testid="plugin-detail-added-badge"],' +
      '[data-testid="credentials-error-banner"],[data-testid="rc-qr-loading-placeholder"],' +
      '[data-testid="folder-trust-control"],[data-testid="banked-reset-offer-hint"],' +
      '[data-testid="banked-reset-success-banner"],[data-testid="banked-resets-covered-badge"],' +
      '[data-testid="model-selector-api-key-note"],[data-testid="model-selector-manage-api-key"],' +
      '[data-testid="seasonal-touches-setting-row"],[data-testid="api-keys-section"],' +
      '[data-testid="banked-resets-section"],[data-testid="computer-app-policies"],' +
      '[data-testid="computer-permissions-relaunch-hint"],[data-testid="network-secret-description"],' +
      '[data-testid="agent-emotes-setting-row"],[data-testid="gemini-api-key-relaunch-button"],' +
      '[data-testid="instance-selector-show-all"],[data-testid="conversation-hover-card-machine-offline"],' +
      '[data-testid="settings-account-refresh-button"],[data-testid="settings-import-section"],' +
      '[data-testid="banked-resets-use-button"],[data-testid="banked-resets-vault-toggle"],' +
      '[data-testid="model-selector-header-refresh"],[data-testid="model-selector-mode-back"],' +
      '[data-testid="model-selector-mode-pill"],[data-testid="model-selector-mode-row"],' +
      '[data-testid="model-selector-picker-effort-box"],[data-testid="model-selector-picker-effort-pill"],' +
      '[data-testid="model-selector-picker-quota"],[data-testid="title-bar-copy-link-menu-item"],' +
      '[data-testid="computer-app-policy-signer"],[data-testid="dictation-settings-native-audio"],' +
      '[data-testid="rc-settings-pair-device-row"],[data-testid="rc-open-settings"]'
    )) {
      translateTree(el);
      for (const sub of el.querySelectorAll('[aria-label],[title]')) translateAttrs(sub);
      translateAttrs(el);
    }
    for (const card of document.querySelectorAll('[data-testid="chat-credential-card"]')) {
      for (const el of card.querySelectorAll(
        '[data-testid="chat-credential-card-scope"],[data-testid="chat-credential-card-action"]'
      )) {
        translateTree(el);
      }
    }
    for (const el of document.querySelectorAll(
      '[data-testid="selection-quote-button"],[data-testid="selection-btw-button"],' +
      '[data-testid="selection-comment-button"],[data-testid="selection-popup-quote-button"],' +
      '[data-testid="terminal-selection-popup-quote-button"],[data-testid="terminal-selection-popup-side-question-button"],' +
      '[data-testid="side-panel-pending-terminal-tab"],[data-testid="agent-browser-cross-window-banner"],' +
      '[data-testid="side-question-waiting-status"],[data-testid="side-question-followup-thinking"],' +
      '[data-testid="file-tree-filter-empty"],[data-testid="csv-file-viewer"],' +
      '[data-testid="builtin-browser-caa-open-external"],[data-testid="onboarding-auth-code-panel"],' +
      '[data-testid="automation-model-unavailable"],[data-testid="browser-cert-interstitial"] h1,' +
      '[data-testid="browser-cert-advanced-button"],[data-testid="browser-cert-back-button"],' +
      '[data-testid="jetbox-access-blocked-screen"]'
    )) {
      translateTree(el);
    }
    for (const inp of document.querySelectorAll(
      '[data-testid="side-question-reply-input"],[data-testid="file-tree-filter-input"],[data-testid="csv-filter-input"]'
    )) {
      translatePlaceholder(inp);
      translateAttrs(inp);
    }
    for (const el of document.querySelectorAll(
      '[data-testid="side-question-reply-send"],[data-testid="side-question-popout"],' +
      '[data-testid="side-question-tab-stop"],[data-testid="side-question-tab-promote"],' +
      '[data-testid="side-question-tab-delete"],[data-testid="side-question-resize-handle"],' +
      '[data-testid="side-question-insert-to-main"],' +
      '[data-testid="selection-code-search-button"],[data-testid="side-panel-new-tab-button"],' +
      '[data-testid="comment-card-delete"],[data-testid="comment-card-edit"],' +
      '[data-testid="coordinator-worker-card"] + button,[data-testid="coordinator-worker-stop"],' +
      '[data-testid="file-tree-filter-clear"],' +
      '[data-testid="file-tree-vcs-dot"],[data-testid="csv-filter-clear"],' +
      '[data-testid="lsp-peek-references-close"],[data-testid="url-security-indicator"]'
    )) {
      translateTree(el);
      translateAttrs(el);
    }
    for (const marker of document.querySelectorAll(
      '[data-testid="ssh-connect-dialog"],[data-testid="provider-resource-filter"],' +
      '[data-testid="google-drive-connect-view"],[data-testid="project-folder-selection-step"],' +
      '[data-testid="cloud-resource-disclosure-modal"]'
    )) {
      const dialog = marker.closest('.z-\\[6000\\],[role="dialog"]') || marker;
      translateTree(dialog);
      for (const el of dialog.querySelectorAll('[aria-label],[title]')) translateAttrs(el);
    }
    for (const btn of document.querySelectorAll('[data-testid="project-folder-selection-step"] button')) {
      if (originalText(btn) !== 'project') continue;
      const prev = btn.previousElementSibling;
      const next = btn.nextElementSibling;
      const pNode = prev?.firstChild;
      const bNode = btn.firstChild;
      const nNode = next?.firstChild;
      if ([prev, btn, next].some((el) => el?.childNodes.length !== 1) ||
        [pNode, bNode, nNode].some((n) => n?.nodeType !== 3)) continue;
      const zhPrefix = {
        'A|exists': '已存在相同的',
        'A similar|exists': '已存在相似的',
        'A|with the same folder exists': '已存在使用相同文件夹的',
        'A|with the same folders exists': '已存在使用相同文件夹组合的',
      }[`${originalText(prev)}|${originalText(next)}`];
      if (!zhPrefix) continue;
      setRecordedText(pNode, zhPrefix);
      setRecordedText(bNode, '项目');
      setRecordedText(nNode, '');
    }
    for (const dialog of document.querySelectorAll('[role="dialog"]')) {
      const h2 = dialog.querySelector('h2');
      const title = h2 ? originalText(h2) : '';
      if (title === 'Set Project Name') {
        const inp = dialog.querySelector('form input[type="text"]');
        const rawPh = inp ? (placeholderRecords.get(inp)?.original ?? inp.getAttribute('placeholder')) : '';
        if (rawPh && normalizeWhitespace(rawPh) === 'Enter project name...') {
          translateTree(dialog);
          for (const el of dialog.querySelectorAll('[aria-label],[title]')) translateAttrs(el);
        }
      } else if (title === 'Project already exists') {
        const btnTexts = new Set([...dialog.querySelectorAll('button')].map(originalText));
        if (['Back', 'Create New', 'Use Existing'].every((t) => btnTexts.has(t))) {
          translateTree(h2);
          for (const el of dialog.querySelectorAll('button')) {
            translateTree(el);
            translateAttrs(el);
          }
          const body = [...dialog.querySelectorAll('div')].find((d) =>
            d.children.length === 1 && d.firstElementChild?.matches('span.font-semibold'));
          const nodes = body ? [...body.childNodes] : [];
          if (nodes.length === 5 && nodes[0].nodeType === 3 && nodes[1].nodeType === 1 &&
            nodes[2].nodeType === 3 && nodes[3].nodeType === 3 && nodes[4].nodeType === 3 &&
            english(nodes[0]) === 'Project ' && english(nodes[2]) === ' already exists for this ' &&
            english(nodes[4]) === '. Would you like to continue using it or make a new one?') {
            const scope = english(nodes[3]);
            if (scope === 'folder' || scope === 'combination of folders') {
              setRecordedText(nodes[0], '项目 ');
              setRecordedText(nodes[2], scope === 'folder'
                ? ' 已关联此文件夹。要继续使用该项目，还是创建一个新项目？'
                : ' 已关联此文件夹组合。要继续使用该项目，还是创建一个新项目？');
              setRecordedText(nodes[3], '');
              setRecordedText(nodes[4], '');
            }
          }
        }
      }
    }
  }

  function scanMultiAgentAndMenuBar() {
    for (const greeting of document.querySelectorAll('[data-testid="onboarding-brand-shell"] p.entrance-step')) {
      const node = greeting.firstChild;
      if (node?.nodeType !== 3 || node.nextSibling || protectedNode(node)) continue;
      const raw = english(node);
      if (/^Hey .+!$/u.test(raw)) setRecordedText(node, raw.replace(/^Hey (.+)!$/u, '你好，$1！'));
    }
    for (const rootEl of document.querySelectorAll(
      '[data-testid="computer-permissions-card"],[data-agy-agents-pane],' +
      '[data-testid="webview-url-bar-draft-capsule"],[data-testid="comment-box"],' +
      '[data-testid="title-menu-bar"],[data-testid="onboarding-brand-shell"],' +
      '[data-testid="onboarding-unified-sign-in"],[data-testid="onboarding-enterprise-sso-toggle"],' +
      '[data-testid="onboarding-sso-submit"]'
    )) {
      translateTree(rootEl);
      translateAttrs(rootEl);
      for (const el of rootEl.querySelectorAll('[aria-label],[title]')) translateAttrs(el);
    }
    for (const el of document.querySelectorAll(
      '[data-testid="ssh-machine-switcher"],[data-testid="permissions-selector-trigger"],' +
      '[data-testid="model-selector-refresh"],[data-testid="setup-script-save-button"],' +
      '[data-testid="setup-script-validate-button"],[data-testid="setup-script-status"],' +
      '[data-testid="setup-script-copy-button"],[data-testid="jj-worktree-selector-trigger"],' +
      '[data-testid="jj-worktree-menu"],[data-testid="jj-previous-worktrees-menu"],' +
      '[data-testid="ssh-sign-in-subtitle"]'
    )) {
      translateTree(el);
      translateAttrs(el);
    }
    for (const el of document.querySelectorAll(
      '[data-testid="ssh-host-label"],[data-testid="file-tree-filter-error"],' +
      '[data-testid="onboarding-switch-to-auth-code"],[data-testid="home-greeting"],' +
      '[data-testid="orchestrator-picker-default"]'
    )) {
      translateTree(el);
    }
    for (const el of document.querySelectorAll(
      '[data-testid="app-logo-menu-trigger"],[data-testid="custom-window-controls"] button,' +
      '[data-testid="window-control-minimize"],[data-testid="window-control-maximize"],[data-testid="window-control-close"]'
    )) {
      translateAttrs(el);
    }
    const coordHoverLabels = { blocked: '已阻塞', ready: '已就绪', running: '运行中', failed: '已失败' };
    for (const el of document.querySelectorAll('[data-testid="coordinator-hover-card-count"] > span:last-child')) {
      const node = el.firstChild;
      if (node?.nodeType === 3 && !node.nextSibling && !protectedNode(node)) {
        const label = coordHoverLabels[originalText(el)];
        if (label) setRecordedText(node, label);
      }
    }
    for (const card of document.querySelectorAll('[data-testid="sidebar-agent-hover-card"]')) {
      const status = card.querySelector('[data-testid="sidebar-agent-hover-card-status"] > span:first-child');
      if (status) translateTree(status);
      for (const backlog of card.querySelectorAll('[data-testid="sidebar-agent-hover-card-backlog"]')) {
        translateTree(backlog);
      }
      for (const sp of card.querySelectorAll('[data-testid="sidebar-agent-hover-card-status"] span')) {
        const txt = sp.children.length === 0 ? originalText(sp) : '';
        if (txt && (txt === 'Mentioned' || /^\d+\s+waiting$/.test(txt))) translateTree(sp);
      }
    }
    if (location.pathname.startsWith('/onboarding')) {
      const onboardingSafeTexts = new Set([
        'There was an unexpected issue setting up your account.',
        'We apologize for the inconvenience. Please try again later.',
        'Continue with different account',
        'Having trouble signing in?',
        'Having trouble? Let us know',
        'Use enterprise SSO',
        'Workforce Identity Federation URL',
        'Sign in with SSO',
        'Select plan',
        'Other plan options',
        'No plan found',
        'Get access through my organization',
        'Request access',
        'Sign in again',
        'Submit Appeal',
        'Verify',
      ]);
      for (const el of document.querySelectorAll('div,p,button,a')) {
        if (el.children.length === 0 && onboardingSafeTexts.has(originalText(el))) {
          translateTree(el);
        }
      }
    }
  }

  const feedSafeTexts = new Set([
    'All', 'Needs you', 'Working', 'Unread', 'Done', 'Earlier',
    'Waiting on you', 'In progress', 'Ready to review', 'Ready for your review.',
    'Ready for your review and sign-off.', 'Waiting for your input', 'Deliverable',
    'Deliverable ready to review.', 'Document created and ready to review.', 'Doc reviewed',
    'Published site ready to view.', 'Mark done', 'Marked done', 'Open conversation',
    'Open doc', 'Open link', 'Open thread', 'Open parent', 'Open parent conversation',
    'Inspect', 'Respond', 'Review details', 'Needs permission to continue.',
    'Question waiting', 'Subagent needs approval',
    'Subagent is blocked and needs your decision.',
    'Subagent stopped with an error before finishing.',
    'Scheduled run', 'Scheduled run finished.', 'Scheduled run is waiting for your input.',
    'Scheduled automation is running now.', 'Comment on plan',
    'Expand full view', 'Back to split view', 'Close details',
  ]);

  function scanFeeds() {
    for (const view of document.querySelectorAll('[data-testid="feeds-view"]')) {
      for (const h1 of view.querySelectorAll('header h1')) translateTree(h1);
      for (const btn of view.querySelectorAll('header button')) translateTree(btn);
      for (const filterGroup of view.querySelectorAll('[role="group"][aria-label="Filter feed"]')) {
        translateAttrs(filterGroup);
        for (const btn of filterGroup.querySelectorAll('button')) translateTree(btn);
      }
      for (const caughtUp of view.querySelectorAll('[data-testid="feed-caught-up"]')) {
        translateTree(caughtUp);
      }
      for (const el of view.querySelectorAll(
        '[data-testid="feed-card-comment-on-plan"],[data-testid="feed-details-expand"],' +
        '[data-testid="feed-details-comment-on-plan"],[data-testid="feed-details-resize-handle"]'
      )) {
        translateTree(el);
        translateAttrs(el);
      }
      for (const reply of view.querySelectorAll('[data-testid="feed-reply"],[data-testid="feed-reply-placeholder"]')) {
        translateTree(reply);
        for (const inp of reply.querySelectorAll('textarea,input')) translatePlaceholder(inp);
        for (const btn of reply.querySelectorAll('[aria-label],[title]')) translateAttrs(btn);
      }
      for (const el of view.querySelectorAll('[data-testid="feed-card"] span, [data-testid="feed-card"] button, [data-testid="feed-details"] span, [data-testid="feed-details"] button')) {
        const text = el.children.length === 0 ? originalText(el) : '';
        if (text && (feedSafeTexts.has(text) || /^\d+ (?:reply|replies)$/.test(text))) {
          translateTree(el);
        }
        translateAttrs(el);
      }
    }
  }

  const scanners = [
    scanSettings,
    scanVoicePicker,
    scanSidebar,
    scanChatChromeAndApprovals,
    scanPopupsAndOverview,
    scanAutomationsAndSidecars,
    scanPanelsAndBrowser,
    scanCustomizationsAndHistory,
    scanDialogsAndWizards,
    scanMultiAgentAndMenuBar,
    scanFeeds,
  ];

  function observe() {
    if (!isDisposed() && isEnabled() && document.body && observer) {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['aria-label', 'title', 'placeholder'],
      });
    }
  }

  function scan() {
    if (isDisposed() || !isEnabled() || !document.body) return;
    observer?.disconnect();
    try {
      for (const node of records.keys()) if (!node.isConnected) records.delete(node);
      for (const el of placeholderRecords.keys()) if (!el.isConnected) placeholderRecords.delete(el);
      for (const el of attrRecords.keys()) if (!el.isConnected) attrRecords.delete(el);
      for (let i = 0; i < scanners.length; i++) {
        scanners[i]();
      }
    } finally {
      observe();
    }
  }

  function restore() {
    observer?.disconnect();
    for (const [node, record] of records) {
      if (node.isConnected && node.nodeValue === record.translated) node.nodeValue = record.original;
    }
    records.clear();
    for (const [el, record] of placeholderRecords) {
      if (el.isConnected && el.getAttribute('placeholder') === record.translated) {
        el.setAttribute('placeholder', record.original);
      }
    }
    placeholderRecords.clear();
    for (const [el, entry] of attrRecords) {
      if (!el.isConnected) continue;
      for (const [attr, record] of Object.entries(entry)) {
        if (el.getAttribute(attr) === record.translated) el.setAttribute(attr, record.original);
      }
    }
    attrRecords.clear();
  }

  function schedule() {
    if (scheduled || isDisposed() || !isEnabled()) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      scan();
    });
  }

  function onMutations(mutations) {
    if (mutations.some((m) => {
      const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      if (!el) return false;
      const protectedElement = m.type === 'attributes' && el.matches('input,textarea') ? el.parentElement : el;
      if (hasSkippedAncestor(protectedElement)) return false;
      if (protectedContent(el)) {
        return !!el.closest('[data-testid="ask-question-option-text"]') &&
          isPermissionCard(el.closest('[tabindex="-1"]'));
      }
      if (hasUiTargetAncestor(el) || isPermissionCard(el.closest('[tabindex="-1"]'))) return true;
      if (m.type !== 'childList') return false;
      return [...m.addedNodes, ...m.removedNodes].some((node) => {
        if (node.nodeType !== 1 || skippedControl(node) || protectedContent(node)) return false;
        if (matchesUiTarget(node)) return true;
        return hasUiTargetDescendant(node, (candidate) =>
          !skippedControl(candidate) && !protectedContent(candidate));
      });
    })) schedule();
  }

  function startObserver() {
    if (!observer && typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(onMutations);
    }
  }

  function dispose() {
    restore();
    observer = null;
  }

  return {
    startObserver,
    observe,
    scan,
    restore,
    dispose,
  };
}

// --- module: src/runtime/floating-ball.js ---
function loadPref(key) {
  try {
    return window.localStorage?.getItem(key) ?? null;
  } catch (_) {
    return null;
  }
}

function savePref(key, value) {
  try {
    window.localStorage?.setItem(key, value);
  } catch (_) {
    /* ignore unavailable storage (e.g. data: URLs) */
  }
}

function clampPosition(left, top, elWidth, elHeight) {
  const vw = window.innerWidth || document.documentElement?.clientWidth || 1024;
  const vh = window.innerHeight || document.documentElement?.clientHeight || 768;
  const w = elWidth > 0 ? elWidth : 84;
  const h = elHeight > 0 ? elHeight : 28;
  const margin = 8;
  const maxLeft = Math.max(margin, vw - w - margin);
  const maxTop = Math.max(margin, vh - h - margin);
  return {
    left: Math.min(Math.max(margin, Math.round(left)), maxLeft),
    top: Math.min(Math.max(margin, Math.round(top)), maxTop),
  };
}

function createFloatingBall(options) {
  const {
    mode = 'static',
    getEnabled,
    onToggleEnabled,
    getKeepEnglishLabels,
    onToggleKeepEnglishLabels,
  } = options;

  let control = null;
  let menu = null;
  let menuOpen = false;
  let keepEnCheckbox = null;
  let zhItemBtn = null;
  let enItemBtn = null;
  let dragging = false;
  let moved = false;
  let suppressClick = false;
  let startX = 0;
  let startY = 0;
  let startLeft = 0;
  let startTop = 0;

  function broadcastToFrames() {
    const payload = {
      channel: LANG_CHANNEL,
      enabled: getEnabled(),
      keepEnglishLabels: getKeepEnglishLabels(),
    };
    try {
      for (const frame of document.querySelectorAll('iframe')) {
        frame.contentWindow?.postMessage(payload, '*');
      }
    } catch (_) { /* cross-origin or detached */ }
  }

  function applyStoredPosition() {
    if (!control) return;
    const raw = loadPref(STORAGE_POS);
    if (!raw) {
      control.style.left = '';
      control.style.top = '';
      control.style.right = '14px';
      control.style.bottom = '14px';
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed?.left === 'number' && typeof parsed?.top === 'number') {
        const rect = control.getBoundingClientRect();
        const clamped = clampPosition(parsed.left, parsed.top, rect.width, rect.height);
        control.style.right = 'auto';
        control.style.bottom = 'auto';
        control.style.left = `${clamped.left}px`;
        control.style.top = `${clamped.top}px`;
      }
    } catch (_) { /* ignore malformed pos */ }
  }

  function updateControlUI() {
    if (!control) return;
    const enabled = getEnabled();
    control.textContent = enabled ? '中文 · 开' : '中文 · 关';
    control.setAttribute('aria-pressed', String(enabled));
    if (keepEnCheckbox) {
      keepEnCheckbox.checked = getKeepEnglishLabels();
    }
    if (zhItemBtn && enItemBtn) {
      zhItemBtn.style.fontWeight = enabled ? '600' : '400';
      enItemBtn.style.fontWeight = !enabled ? '600' : '400';
      zhItemBtn.textContent = `${enabled ? '✓ ' : '  '}简体中文`;
      enItemBtn.textContent = `${!enabled ? '✓ ' : '  '}English (原文)`;
    }
  }

  function positionMenu() {
    if (!menu || !control) return;
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    const rect = control.getBoundingClientRect();
    const ctrlLeft = rect.width > 0 ? rect.left : (parseFloat(control.style.left) || (vw - 98));
    const ctrlTop = rect.height > 0 ? rect.top : (parseFloat(control.style.top) || (vh - 42));
    const menuWidth = 228;
    const menuHeight = 148;
    const left = Math.min(Math.max(8, ctrlLeft - menuWidth + (rect.width || 84)), vw - menuWidth - 8);
    const top = ctrlTop > menuHeight + 16 ? ctrlTop - menuHeight - 8 : Math.min(ctrlTop + (rect.height || 28) + 8, vh - menuHeight - 8);
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
  }

  function setMenuOpen(next) {
    menuOpen = Boolean(next);
    if (!menu) return;
    if (menuOpen) {
      updateControlUI();
      positionMenu();
      menu.style.display = 'block';
    } else {
      menu.style.display = 'none';
    }
  }

  function buildMenu() {
    menu = document.createElement('div');
    menu.setAttribute('data-agy-zh-menu', 'true');
    menu.setAttribute('data-no-translate', 'true');
    menu.setAttribute('role', 'menu');
    menu.style.cssText =
      'display:none;position:fixed;z-index:2147483647;width:228px;padding:6px;' +
      'background:#fff;color:#1f2937;border:1px solid #d1d5db;border-radius:10px;' +
      'box-shadow:0 8px 24px rgba(0,0,0,.16);font:12px/1.4 system-ui,-apple-system,sans-serif;';

    const makeAction = (label, onClick) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.style.cssText =
        'display:block;width:100%;text-align:left;padding:6px 8px;border:0;border-radius:6px;' +
        'background:transparent;color:inherit;cursor:pointer;font:inherit;';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onClick();
        setMenuOpen(false);
      });
      return btn;
    };

    zhItemBtn = makeAction('✓ 简体中文', () => {
      savePref(STORAGE_LANG, 'zh');
      onToggleEnabled(true);
      updateControlUI();
      broadcastToFrames();
    });
    enItemBtn = makeAction('  English (原文)', () => {
      savePref(STORAGE_LANG, 'en');
      onToggleEnabled(false);
      updateControlUI();
      broadcastToFrames();
    });

    const divider = document.createElement('div');
    divider.style.cssText = 'height:1px;background:#e5e7eb;margin:5px 2px;';

    const keepEnRow = document.createElement('label');
    keepEnRow.style.cssText =
      'display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:6px;cursor:pointer;user-select:none;';
    keepEnCheckbox = document.createElement('input');
    keepEnCheckbox.type = 'checkbox';
    keepEnCheckbox.setAttribute('data-agy-zh-keep-en', 'true');
    keepEnCheckbox.checked = getKeepEnglishLabels();
    keepEnCheckbox.addEventListener('change', (e) => {
      const checked = Boolean(e.target.checked);
      savePref(STORAGE_KEEP_EN, checked ? '1' : '0');
      onToggleKeepEnglishLabels(checked);
      updateControlUI();
      broadcastToFrames();
    });
    const keepEnLabel = document.createElement('span');
    keepEnLabel.textContent = '选项名保留英文';
    keepEnRow.append(keepEnCheckbox, keepEnLabel);

    const footer = document.createElement('div');
    footer.style.cssText = 'padding:4px 8px 2px;font-size:11px;color:#6b7280;';
    footer.textContent = `v${VERSION} · ${mode === 'cdp' ? 'CDP 动态' : '静态补丁'}`;

    menu.append(zhItemBtn, enItemBtn, divider, keepEnRow, footer);
    document.body.appendChild(menu);
  }

  function onMouseDown(e) {
    if (e.button !== 0 || !control) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    const rect = control.getBoundingClientRect();
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    startLeft = rect.width > 0 ? rect.left : (parseFloat(control.style.left) || (vw - 98));
    startTop = rect.height > 0 ? rect.top : (parseFloat(control.style.top) || (vh - 42));
  }

  function onMouseMove(e) {
    if (!dragging || !control) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!moved && Math.abs(dx) + Math.abs(dy) <= 4) return;
    moved = true;
    const rect = control.getBoundingClientRect();
    const clamped = clampPosition(startLeft + dx, startTop + dy, rect.width, rect.height);
    control.style.right = 'auto';
    control.style.bottom = 'auto';
    control.style.left = `${clamped.left}px`;
    control.style.top = `${clamped.top}px`;
    if (menuOpen) positionMenu();
  }

  function onMouseUp() {
    if (!dragging || !control) return;
    dragging = false;
    if (moved) {
      suppressClick = true;
      const left = parseFloat(control.style.left);
      const top = parseFloat(control.style.top);
      if (Number.isFinite(left) && Number.isFinite(top)) {
        savePref(STORAGE_POS, JSON.stringify({ left, top }));
      }
      setTimeout(() => { suppressClick = false; }, 0);
    }
  }

  function onResize() {
    if (!control || !control.style.left || !control.style.top) return;
    const left = parseFloat(control.style.left);
    const top = parseFloat(control.style.top);
    if (!Number.isFinite(left) || !Number.isFinite(top)) return;
    const rect = control.getBoundingClientRect();
    const clamped = clampPosition(left, top, rect.width, rect.height);
    control.style.left = `${clamped.left}px`;
    control.style.top = `${clamped.top}px`;
    if (menuOpen) positionMenu();
  }

  function onDocumentClick(e) {
    if (!menuOpen) return;
    if (menu?.contains(e.target) || control?.contains(e.target)) return;
    setMenuOpen(false);
  }

  function onStorage(e) {
    if (!e || e.storageArea !== window.localStorage) return;
    if (e.key === STORAGE_LANG) {
      onToggleEnabled(e.newValue !== 'en', { persist: false });
      updateControlUI();
      broadcastToFrames();
    } else if (e.key === STORAGE_KEEP_EN) {
      onToggleKeepEnglishLabels(e.newValue === '1', { persist: false });
      updateControlUI();
      broadcastToFrames();
    } else if (e.key === STORAGE_POS) {
      applyStoredPosition();
    }
  }

  function onMessage(e) {
    if (e?.data?.channel === QUERY_LANG_CHANNEL && e.source && typeof e.source.postMessage === 'function') {
      try {
        e.source.postMessage({
          channel: LANG_CHANNEL,
          enabled: getEnabled(),
          keepEnglishLabels: getKeepEnglishLabels(),
        }, '*');
      } catch (_) { /* ignore */ }
    }
  }

  function mount() {
    if (!document.body) return;
    control = document.createElement('button');
    control.type = 'button';
    control.setAttribute(CONTROL_ATTR, VERSION);
    control.setAttribute('data-no-translate', 'true');
    control.title = 'Antigravity 中文补丁：单击切换中英文，拖拽调整位置，右键或双击打开选项';
    control.setAttribute('aria-label', '切换界面汉化');
    control.style.cssText =
      'position:fixed;right:14px;bottom:14px;z-index:2147483647;' +
      'font:12px system-ui,-apple-system,sans-serif;padding:6px 10px;' +
      'border:1px solid rgba(170,170,170,.75);border-radius:20px;' +
      'background:rgba(255,255,255,.9);color:#222;cursor:pointer;' +
      'backdrop-filter:blur(6px);box-shadow:0 2px 8px rgba(0,0,0,.14);user-select:none;';

    control.addEventListener('click', () => {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      const next = !getEnabled();
      savePref(STORAGE_LANG, next ? 'zh' : 'en');
      onToggleEnabled(next);
      updateControlUI();
      broadcastToFrames();
    });
    control.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      setMenuOpen(!menuOpen);
    });
    control.addEventListener('dblclick', (e) => {
      e.preventDefault();
      setMenuOpen(!menuOpen);
    });
    control.addEventListener('mousedown', onMouseDown);

    document.body.appendChild(control);
    buildMenu();
    applyStoredPosition();
    updateControlUI();

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('resize', onResize);
    window.addEventListener('storage', onStorage);
    window.addEventListener('message', onMessage);
    document.addEventListener('click', onDocumentClick);
  }

  function readInitialPrefs() {
    const langPref = loadPref(STORAGE_LANG);
    const keepEnPref = loadPref(STORAGE_KEEP_EN);
    return {
      enabled: langPref !== 'en',
      keepEnglishLabels: keepEnPref === '1',
    };
  }

  function syncState(opts = {}) {
    if (opts.persistLang !== undefined) savePref(STORAGE_LANG, opts.persistLang ? 'zh' : 'en');
    if (opts.persistKeepEn !== undefined) savePref(STORAGE_KEEP_EN, opts.persistKeepEn ? '1' : '0');
    updateControlUI();
    broadcastToFrames();
  }

  function unmount() {
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('message', onMessage);
    document.removeEventListener('click', onDocumentClick);
    control?.remove();
    menu?.remove();
    control = null;
    menu = null;
    keepEnCheckbox = null;
    zhItemBtn = null;
    enItemBtn = null;
  }

  return {
    mount,
    unmount,
    readInitialPrefs,
    syncState,
    broadcastToFrames,
  };
}

// --- module: src/runtime/index.js ---
function mountDesktopRuntime(bundleData, buildOptions = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return null;

  // Never touch sign-in sites or external origins; only localhost / loopback / data: pages.
  const isAllowedOrigin =
    ['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname) ||
    window.location.protocol === 'data:';
  if (!isAllowedOrigin) return null;

  const fingerprint =
    window.__AGY_ZH_REQUESTED_FINGERPRINT__ ||
    buildOptions.fingerprint ||
    `${VERSION}-dev`;

  // Clean up legacy v2 global instance if present
  const hadPrevious = Boolean(
    (window[LEGACY_KEY] && typeof window[LEGACY_KEY].dispose === 'function') ||
    (window[GLOBAL_KEY] && typeof window[GLOBAL_KEY].dispose === 'function')
  );
  if (window[LEGACY_KEY] && typeof window[LEGACY_KEY].dispose === 'function') {
    try { window[LEGACY_KEY].dispose(); } catch (_) { /* ignore */ }
  }

  // Idempotency & hot-reload protection
  const existing = window[GLOBAL_KEY];
  if (existing && existing.document === document && existing.fingerprint === fingerprint) {
    return existing;
  }
  if (existing && typeof existing.dispose === 'function') {
    try { existing.dispose(); } catch (_) { /* ignore */ }
  }

  let disposed = false;
  let enabled = true;
  let lastCustomRef = window[CUSTOM_DICT_KEY];

  const translator = createTranslator({
    dictionary: bundleData.exact || {},
    patterns: bundleData.patterns || [],
    customEntries: Array.isArray(lastCustomRef) ? lastCustomRef : [],
  });

  const scanner = createScanner(translator, {
    isEnabled: () => enabled,
    isDisposed: () => disposed,
  });

  const translateMenu = createMenuTranslator(translator, () => enabled && !disposed);

  const mode = window[MODE_KEY] === 'cdp' ? 'cdp' : 'static';

  function syncCustomTranslationsIfChanged() {
    const currentCustom = window[CUSTOM_DICT_KEY];
    if (currentCustom !== lastCustomRef) {
      lastCustomRef = currentCustom;
      translator.setCustomTranslations(Array.isArray(currentCustom) ? currentCustom : []);
      scanner.restore();
      return true;
    }
    return false;
  }

  function setEnabled(value, opts = {}) {
    if (disposed) return;
    enabled = Boolean(value);
    if (enabled) {
      syncCustomTranslationsIfChanged();
      scanner.scan();
      scanner.observe();
    } else {
      scanner.restore();
    }
    floatingBall.syncState({
      persistLang: opts.persist === false ? undefined : enabled,
    });
  }

  function setKeepEnglishLabels(value, opts = {}) {
    if (disposed) return;
    const changed = translator.setKeepEnglishLabels(value);
    if (changed) {
      scanner.restore();
      if (enabled) {
        scanner.scan();
        scanner.observe();
      }
    }
    floatingBall.syncState({
      persistKeepEn: opts.persist === false ? undefined : Boolean(value),
    });
  }

  const floatingBall = createFloatingBall({
    mode,
    getEnabled: () => enabled,
    onToggleEnabled: (next, opts) => setEnabled(next, opts),
    getKeepEnglishLabels: () => translator.getKeepEnglishLabels(),
    onToggleKeepEnglishLabels: (next, opts) => setKeepEnglishLabels(next, opts),
  });

  function refresh() {
    if (disposed) return;
    syncCustomTranslationsIfChanged();
    if (enabled) {
      scanner.scan();
      scanner.observe();
    }
  }

  function init() {
    if (disposed || !document.body) return;
    const prefs = floatingBall.readInitialPrefs();
    enabled = prefs.enabled;
    translator.setKeepEnglishLabels(prefs.keepEnglishLabels);
    scanner.startObserver();
    floatingBall.mount();
    setEnabled(enabled, { persist: false });
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    scanner.dispose();
    floatingBall.unmount();
    document.removeEventListener('DOMContentLoaded', init);
    if (window[GLOBAL_KEY] === api) {
      delete window[GLOBAL_KEY];
    }
  }

  const api = Object.freeze({
    marker: RUNTIME_MARKER,
    version: VERSION,
    fingerprint,
    mode,
    document,
    isEnabled: () => enabled,
    setEnabled,
    getKeepEnglishLabels: () => translator.getKeepEnglishLabels(),
    setKeepEnglishLabels,
    refresh,
    translateMenu,
    dispose,
  });

  window[GLOBAL_KEY] = api;

  if (document.readyState === 'loading' && !hadPrevious) {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  return api;
}

  const __BUNDLE_DATA__ = {"version":"3.0.14","exact":{"(ADC)":"（应用默认凭据 ADC）","(tell the agent what to do instead)":"（告诉智能体改用什么方式处理）","). You will have":"）。使用后你将剩余","+ Add Hook":"+ 添加钩子","+ Add Organization policy":"+ 添加组织策略","+ Add Repository policy":"+ 添加仓库策略","+ Add branch policy":"+ 添加分支策略","+ Add issue policy":"+ 添加 Issue 策略","+ Add pull request policy":"+ 添加拉取请求策略","+ Add secret":"+ 添加密钥","+ Add variable":"+ 添加变量","+ Add workflow run policy":"+ 添加工作流运行策略",", then message the agent if you want it to continue.":"中完成操作；如需继续，请向智能体发送消息。","1 Draft":"1 条草稿","1 MCP server failed to start":"1 个 MCP 服务器启动失败","1 banked reset":"1 次储备重置","1 day":"1 天","1 earlier update":"1 条较早状态更新","1 hidden host":"1 台已隐藏主机","1 new agent available":"有 1 个新增智能体可用","1 new team agent available":"有 1 个新增团队智能体可用","1 person":"1 人","1. Accessibility":"1. 辅助功能","10-digit pairing code":"10 位配对码","14 days":"14 天内","2. Screen Recording":"2. 屏幕录制","21 days":"21 天内","3 days":"3 天","7 days":"7 天内","A Google Cloud project is required to use Antigravity.":"需要关联 Google Cloud 项目才能使用 Antigravity。","A bash script run in your cloud environment after cloning repositories (or configure interactively in chat with /env-setup).":"克隆代码仓库后在云端环境中运行的 Bash 脚本（也可在对话中输入 /env-setup 进行交互式配置）。","A comma-separated list like org-a, org-b, or * for all.":"以逗号分隔的列表（如 org-a, org-b），输入 * 表示全部。","A comma-separated list like repo-a, repo-b, or * for all.":"以逗号分隔的列表（如 repo-a, repo-b），输入 * 表示全部。","A few things to know, and a couple settings to review.":"了解几项重要说明，并确认相关设置。","A group with this name already exists.":"已存在同名的分组。","A high-risk mode that disables all safety barriers. The agent operates with full system access, auto-executes all terminal commands, and reads or writes to all local files without review prompts.":"关闭所有安全防护的高风险模式。智能体拥有完整系统访问权限，会自动执行所有终端命令并读写任意本地文件，且不弹出审核提示。","A holiday reset, on us":"节日专属额度重置","A host can't contain spaces.":"主机名不能包含空格。","A label for this computer when you connect from another device. Changing it reconnects.":"从其他设备连接时显示的本机名称，修改后会重新连接。","A license or project selection is required to use Antigravity.":"需要选择许可证或项目才能使用 Antigravity。","A nickname for identifying this application in the companion website. Changing this will restart the connection.":"用于在配套网页端识别此应用的昵称，修改后将重新建立连接。","A password or secure field is on screen.":"屏幕上包含密码或安全字段。","A personal skill named":"名为","A project with this name already exists.":"已存在同名的项目。","A remote device connected to this computer.":"有 1 台远程设备已连接到此电脑。","A sensitive action is waiting.":"有一项敏感操作等待确认。","A shell setup script run before every command the agent executes in this project. Overrides the global script.":"智能体在此项目中执行每条命令前运行的 Shell 初始化脚本，将覆盖全局脚本。","A shell setup script run before every command the agent executes.":"在智能体执行每条命令前运行的 Shell 初始化脚本。","A workspace with this name already exists.":"已存在同名的工作区。","AI Credits are used when you've exceeded your model quota.":"当超出模型配额时，将消耗 AI 点数。","API Keys":"API 密钥","API key deleted.":"API 密钥已删除。","API key reset.":"API 密钥已重置。","API key saved.":"API 密钥已保存。","About embedding":"关于内嵌预览","About thinking effort":"关于思考力度","Absolute path to the Chrome/Chromium executable":"Chrome/Chromium 可执行文件的绝对路径","Accent":"强调色","Accept":"接受","Accept Step":"接受步骤","Accept an invitation to add the project to your sidebar.":"接受邀请以将该共享项目添加到侧边栏。","Accept an invitation to add the shared agent to your sidebar.":"接受邀请以将该共享智能体添加到侧边栏。","Accept suggestion (Tab)":"接受建议 (Tab)","Access denied: couldn't load your conversations. Check that your account has an active Gemini Enterprise license for this project, or contact your organization administrator.":"访问被拒绝：无法加载你的对话。请检查你的账号是否具有此项目的有效 Gemini Enterprise 许可证，或联系你的组织管理员。","Access grants":"访问授权","Access restricted":"访问受限","Access rules":"访问规则","Accessibility":"无障碍","Accessibility settings":"辅助功能设置","Account":"账号","Accounts":"关联账号","Action:":"操作：","Actions":"快捷指令 (/)","Active":"进行中","Active Skills":"已启用技能","Active Tasks & Conversations:":"活动任务与对话：","Active now":"当前活跃","Actual behavior":"实际行为","Add":"添加","Add Comment":"添加评论","Add Context":"添加上下文","Add Environment Variable":"添加环境变量","Add Folder":"添加文件夹","Add Handler":"添加处理器","Add Hook Card":"添加钩子卡片","Add MCP":"添加 MCP","Add MCP Server":"添加 MCP 服务器","Add MCP Servers":"添加 MCP 服务器","Add MCP server":"添加 MCP 服务器","Add Model":"添加模型","Add Network Secret":"添加网络密钥","Add Resource":"添加资源","Add Shortcut":"添加快捷键","Add Skill":"添加技能","Add Terminal":"添加终端","Add Workspace":"添加工作区","Add a marketplace":"添加插件市场","Add a note or condition...":"添加备注或条件...","Add a page element to chat":"将页面元素添加到对话","Add a plugin":"添加插件","Add a skill":"添加技能","Add account":"添加账号","Add an optional message, ⏎ to submit comments":"添加可选说明，按 ⏎ 提交评论","Add anyway":"仍然添加","Add automation":"添加自动化任务","Add bundle":"添加套装","Add context":"添加上下文","Add custom MCP server":"添加自定义 MCP 服务器","Add custom server":"添加自定义服务器","Add env secret":"添加环境变量密钥","Add extra header":"添加自定义请求头","Add filter":"添加筛选条件","Add inline comment":"添加行内评论","Add label":"添加标签","Add marketplace":"添加插件市场","Add marketplace…":"添加插件市场…","Add note":"添加备注","Add schedule":"添加定时规则","Add scheduled task":"添加计划任务","Add screenshot to conversation":"添加截图到对话","Add secret":"添加密钥","Add site":"添加网站","Add to Chat":"添加到对话","Add to Chat/Quote":"添加到对话 / 引用","Add trigger":"添加触发器","Add your API key or configuration to use this plugin.":"添加你的 API 密钥或配置以使用此插件。","Add your Google AI Studio key to use Gemini models at API pricing for chats on this computer.":"添加你的 Google AI Studio 密钥，以按 API 价格在此电脑的对话中使用 Gemini 模型。","Added":"已添加","Added (Staged)":"已添加（已暂存）","Added by you":"由你添加","Added plugins are available in new conversations":"已添加的插件将在新对话中生效","Added plugins are available in new conversations and sync with Antigravity app.":"已添加的插件将在新对话中生效，并与 Antigravity 应用同步。","Added plugins are available on your next message":"已添加的插件将在下次发送消息时生效","Added plugins are available on your next message and sync with Antigravity app.":"已添加的插件将在下次发送消息时生效，并与 Antigravity 应用同步。","Added plugins sync with Antigravity app.":"已添加的插件会同步至 Antigravity 应用。","Added plugins sync with Antigravity remote.":"已添加的插件会同步至 Antigravity 远程环境。","Adding a marketplace installs nothing. It only makes its plugins browsable. It has not been reviewed.":"添加插件市场不会安装任何内容，仅使其中的插件可供浏览。该市场尚未经过审核。","Adding...":"添加中...","Additional voice call feedback":"语音通话补充反馈","Address bar":"地址栏","Address bar suggestions":"地址栏建议","Adds an Autonomous Mode switch to the modes dropdown below the input box. Turns sent with it on run non-interactively: the agent does not ask questions or request new permissions.":"在输入框下方的模式菜单中添加“自主模式”开关。开启后发送的对话将以非交互方式运行：智能体不会提问或请求新权限。","Admin":"管理员","Advanced":"高级","Advanced (Git ref, sparse paths)":"高级（Git 引用、稀疏路径）","Advanced Settings":"高级设置","Agent":"智能体","Agent Access":"智能体访问权限","Agent Auto-Fix Lints":"自动修复代码检查（Lint）错误","Agent Behavior":"智能体行为","Agent Edits":"智能体修改","Agent Hooks Configuration":"智能体钩子配置","Agent Non-Workspace File Access":"工作区外文件访问权限","Agent Settings":"智能体设置","Agent always asks for review.":"智能体始终请求审核。","Agent can":"允许智能体","Agent can run":"允许智能体运行","Agent emotes":"智能体表情动画","Agent finished. Queued messages send after background work finishes.":"智能体已完成。排队消息将在后台任务完成后发送。","Agent never asks for review. This maximizes the autonomy of the Agent, but also has the highest risk of the Agent operating over unsafe or injected Artifact content.":"智能体从不请求审核。这可最大化智能体的自主性，但基于不安全或被注入的产物内容继续操作的风险也最高。","Agent paused — interact directly with the browser tab, then click Resume when done.":"智能体已暂停——请直接在浏览器标签页中操作，完成后点击「继续」。","Agent settings and permissions for conversations outside of projects.":"针对不属于任何项目的对话配置智能体设置与权限。","Agent settings and permissions for conversations outside of workspaces.":"针对不属于任何工作区的对话配置智能体设置与权限。","Agent will always ask for your permission before running terminal commands locally and will always request for a review when making changes.":"智能体在本地运行终端命令前始终请求你的许可，并在修改内容时始终请求审阅。","Agent will always be able to run terminal commands locally and will never request for a review when making changes.":"智能体始终可在本地直接运行终端命令，且修改内容时不再请求审阅。","Agent's description (not verified)":"智能体说明（未经校验）","Agent-driven development":"智能体主导开发","Agents":"智能体","Agents created by this automation run in a dedicated project with its own permissions. You can change the permissions in the project settings page.":"此自动化任务创建的智能体会在具有独立权限的专用项目中运行。你可以在项目设置页面更改权限。","Agents created by this automation run in a dedicated workspace with its own permissions. You can change the permissions in the workspace settings page.":"此自动化任务创建的智能体会在具有独立权限的专用工作区中运行。你可以在工作区设置页面更改权限。","Airtable REST API via curl. Records CRUD, filters, upserts.":"通过 curl 调用 Airtable REST API：记录增删改查、筛选与更新插入。","All":"全部","All Workspaces":"所有工作区","All active Antigravity shortcuts and user keybinding overrides are managed directly by VS Code.":"所有生效的 Antigravity 快捷键与用户自定义按键绑定均由 VS Code 直接管理。","All agents":"全部智能体","All caught up":"已全部处理","All changes since the branch point":"自切出分支以来的所有变更","All marketplaces":"所有插件市场","All plugins in this bundle are blocked by organization policy.":"此合集中的所有插件均已被组织策略阻止。","All plugins updated":"所有插件均已更新","All runs":"全部运行记录","All terminal commands require review. The agent can read or write to any file in the machine.":"所有终端命令均需审核，但智能体可以读写本机上的任意文件。","All tools (*)":"所有工具 (*)","Allow":"允许","Allow List Terminal Commands":"终端命令白名单","Allow Once":"仅允许本次","Allow cloud conversations to access this device":"允许云端对话访问此设备","Allow creating issues and grant access to specific issues.":"允许创建 Issue，并授予对特定 Issue 的访问权限。","Allow for conversation":"在此对话中允许","Allow full browser script execution without prompting.":"允许直接执行所有浏览器脚本，无需提示。","Allow in project":"在此项目中允许","Allow in workspace":"在此工作区中允许","Allow microphone access to start Voice":"允许访问麦克风以启用语音功能","Allow once":"仅允许本次","Allow opening pull requests and grant access to specific PRs.":"允许发起拉取请求（PR），并授予对特定 PR 的访问权限。","Allow or block sites from saving files to your computer through the built-in browser.":"允许或阻止网站通过内置浏览器将文件保存到你的电脑。","Allow reading workflow runs (list, view, watch) across the whole repository.":"允许在整个仓库范围内读取工作流运行记录（列出、查看、监听）。","Allow sandboxed commands to make network requests.":"允许沙盒内的命令发起网络请求。","Allow the agent to automatically view and edit files outside the current workspace. Use with caution: this gives the agent access to additional potentially-relevant information, but also allows the agent to access credential files, secrets, and other files outside of the workspace that could be targeted in prompt injection attacks or other exploits by malicious actors.":"允许智能体自动查看和编辑当前工作区以外的文件。请谨慎开启：这虽能让智能体获取更多相关信息，但也允许其访问工作区外的凭据、密钥及其他敏感文件，可能增加提示词注入或恶意利用风险。","Allow the browser agent to download a file?":"是否允许浏览器智能体下载文件？","Allow, ask, or block websites the agent can visit in the browser or read directly (same list as General → Permissions). Browser subagent requires Google Chrome.":"允许、询问或阻止智能体在浏览器中访问或直接读取的网站（与「通用 → 权限」列表同步）。浏览器子智能体需要 Google Chrome。","Allow, ask, or block websites the agent can visit in the browser or read directly (same list as General → Permissions). Browser subagent runs in the built-in browser, so no separate browser install is needed.":"允许、询问或阻止智能体在浏览器中访问或直接读取的网站（与「通用 → 权限」列表同步）。浏览器子智能体运行在内置浏览器中，无需单独安装浏览器。","Allow, ask, or block websites the agent can visit in the browser or read directly (same list as Permissions). Browser subagent requires Google Chrome.":"允许、询问或阻止智能体在浏览器中访问或直接读取的网站（与「权限」设置共用同一列表）。浏览器子智能体需要 Google Chrome。","Allow, ask, or block websites the agent can visit in the browser or read directly (same list as Permissions). Browser subagent runs in the built-in browser, so no separate browser install is needed.":"允许、询问或阻止智能体在浏览器中访问或直接读取的网站（与「权限」设置共用同一列表）。浏览器子智能体在内置浏览器中运行，无需额外安装浏览器。","Allow/deny agent browser actuation access to specific URLs.":"允许或禁止智能体在特定网址上执行浏览器操作。","Allow/deny agent browser file downloads from specific sites.":"允许或禁止智能体从指定网站下载文件。","Allow/deny agent command execution outside the sandbox.":"允许或禁止智能体在沙盒外执行命令。","Allow/deny agent read access to specific URLs or domains.":"允许或禁止智能体读取特定网址或域名。","Allow/deny agent read access to specific files or directories.":"允许或禁止智能体读取特定文件或目录。","Allow/deny agent write access to specific files or directories.":"允许或禁止智能体写入特定文件或目录。","Allow/deny specific terminal commands.":"允许或禁止执行特定终端命令。","Allowed Domains":"允许的域名","Allowed by you":"由你允许","Allowed hosts":"允许的主机","Allowed in this conversation":"在当前对话中已允许","Already answered — nothing was performed.":"已作答——未执行任何操作。","Also includes":"同时应用","Always":"始终允许","Always Allow":"始终允许","Always Ask":"始终询问","Always Proceed":"始终自动执行","Always allow":"始终允许","Always allowed":"始终允许","Always allowed in this project":"在此项目中始终允许","Always isn't available for this app.":"此应用不支持设为“始终允许”。","Always on":"常驻运行","Always open":"始终打开","Amber":"琥珀色","An agent is using the built-in browser. Clearing its data signs the agent out of sites and may interrupt its task.":"当前有智能体正在使用内置浏览器。清除数据会使智能体退出站点登录，并可能中断其任务。","An automation with this name already exists on this computer. Run it remotely, or go back and rename it.":"此电脑上已存在同名自动化任务。请改为远程运行，或返回修改名称。","An embedded page on this page says":"此页面上的嵌入页面显示","An error occurred while submitting your feedback. Please try again.":"提交反馈时出错，请重试。","An scheduled task with this name already exists on this computer. Run it remotely, or go back and rename it.":"此电脑上已存在同名计划任务。请改为远程运行，或返回修改名称。","Analyzing open threads...":"正在分析进行中的话题...","Answered":"已回答","Answered in chat":"已在对话中回复","Answered:":"已回答：","Antigravity Starter Quota":"Antigravity 入门额度","Antigravity would like to use the browser.":"Antigravity 请求使用浏览器。","Antigravity’s agents are powerful and will help you get a lot done better and faster than before, but still make sure to verify the actions taken by the agent.":"Antigravity 的智能体功能强大，能帮你更快、更好地完成大量工作，但仍请务必核实智能体执行的操作。","Any error messages":"相关报错信息","Any error messages seen when trying to log in":"尝试登录时看到的任何报错信息","Any relevant information":"其他相关信息","Any time":"不限时间","App identity check is taking longer than expected":"应用身份校验耗时超出预期","App permissions are unavailable right now.":"当前无法读取应用权限。","App permissions were reset. Every app asks again.":"应用权限已重置，所有应用都将重新询问。","App permissions were reset: every app asks again.":"应用权限已重置：所有应用都将重新询问。","App update required":"需要更新应用","App version":"应用版本","App:":"应用：","Appearance":"外观","Apple Reminders via remindctl: add, list, complete.":"通过 remindctl 管理 Apple 提醒事项：添加、列出和完成提醒。","Application":"应用","Application Menu":"应用菜单","Applied":"已应用","Applies to /btw and messages sent after this turn":"适用于 /btw 及本轮之后发送的消息","Applies to messages sent after this turn":"适用于本轮之后发送的消息","Apply":"应用","Approve":"批准","Approve isn’t available for this action.":"此操作不支持直接批准。","Approve isn’t available: there is no screenshot of the target.":"无法直接批准：缺少目标区域截图。","Approved":"已批准","Approved Sites":"已批准的网站","Approved — continuing":"已批准——正在继续","Approximate; may start a few minutes later":"时间仅供参考，可能会延迟几分钟启动","Apps":"应用","Apps set to Always can be used in the background without asking; the agent still asks before deleting or sending. Terminals, code editors, password managers and system settings are always blocked.":"设为“始终允许”的应用可在后台无需询问直接使用；但在执行删除或发送操作前智能体仍会询问。终端、代码编辑器、密码管理器与系统设置始终禁止访问。","Archive":"归档","Archive / Restore":"归档 / 恢复","Archive Cloud Conversation":"归档云端对话","Archive Conversation":"归档对话","Archive This Conversation":"归档此对话","Archive conversation":"归档对话","Archived":"已归档","Archived Only":"仅已归档","Archiving stops any running work and hides this conversation from your active list. You can restore it later to view history, though once its cloud environment is cleared after inactivity, uncommitted files are lost and the conversation may become read-only.":"归档会停止正在运行的工作，并将此对话从活跃列表中隐藏。你稍后可恢复查看历史记录；但云端环境在闲置清除后，未提交文件会丢失且对话可能变为只读。","Are you sure you want to delete this conversation? Its cloud environment and any uncommitted files will no longer be accessible and may be permanently deleted. This action cannot be undone.":"确定要删除此对话吗？其云端环境与所有未提交文件将无法再访问，且可能被永久删除。此操作无法撤销。","Are you sure you want to delete this conversation? This action cannot be undone.":"确定要删除此对话吗？此操作无法撤销。","Are you sure you want to delete this side question? This action cannot be undone.":"确定要删除这条旁路提问吗？此操作无法撤销。","Arguments":"参数","Artifact Review Policy":"产物审核策略","Artifact image":"产物图片","Artifacts":"产物","Ask":"询问","Ask /btw":"顺便问 (/btw)","Ask anything":"尽管提问","Ask anything, @ to mention":"尽管提问，输入 @ 引用内容","Ask anything, @ to mention, / for actions":"尽管提问，输入 @ 引用内容，输入 / 执行操作","Ask before sensitive operations.":"在执行敏感操作前询问。","Ask for a follow-up…":"继续追问…","Ask questions, report issues, and discuss features":"提问交流、反馈问题与讨论功能建议","Ask the agent to diagnose and fix this server":"让智能体诊断并修复此服务器","Ask the agent to view, update, or delete saved memories.":"可让智能体查看、更新或删除已保存的记忆。","Ask to retry":"请求重试","At least one allowed host is required.":"至少需要填写一个允许的主机。","At least one exact DNS hostname is required (comma-separated; wildcards are not supported). Leaving this empty does not allow all hosts.":"必须提供至少一个确切的 DNS 主机名（以逗号分隔；不支持通配符）。留空并不表示允许所有主机。","At minute":"分钟","Attach Antigravity server logs":"附带 Antigravity 服务日志","Attach a screenshot (optional)":"添加截图（可选）","Attach image":"附加图片","Attaching logs requires an email address":"附带日志需要勾选发送邮箱","Attachments are currently disabled":"当前已禁用附件","Audio player":"音频播放器","Auth and Billing":"账号与计费","Auth format":"认证格式","Authenticate":"身份验证","Authenticated via Enterprise Gateway":"已通过企业网关认证","Authentication":"身份验证","Authorization code":"授权码","Authorization code was rejected. Paste a fresh code and try again.":"授权码被拒绝，请粘贴新的授权码后重试。","Authorize":"授权","Auto":"自动","Auto (Default)":"自动（默认）","Auto (Preview)":"自动（预览）","Auto (detected)":"自动（已检测）","Auto Pin":"自动置顶","Auto-Expand Changes Overview":"自动展开变更概览","Auto-Open Edited Files":"自动打开已编辑文件","Auto-Resolve":"自动解决","Auto-assignment not configured":"未配置自动分配","Auto-updated":"已自动更新","Automated safeguards help to protect your conversations from insecure or unsafe content. That being said, users should be aware of potential agentic risks, including data exfiltration.":"自动化安全防护有助于保护你的对话免受不安全内容侵害。尽管如此，仍请留意潜在的智能体安全风险（包括数据外泄风险）。","Automatic":"自动","Automatic Check for Updates":"自动检查更新","Automatic check for updates":"自动检查更新","Automatically decide if commands run.":"自动决定是否运行命令。","Automatically expand the Changes Overview toolbar when the agent finishes generating a response.":"智能体完成回复后自动展开变更概览工具栏。","Automatically migrate legacy workflows to modern skills across global and workspace configurations. Scans for existing workflows, creates target SKILL.md files, and safely archives old workflow files.":"在全局和工作区配置中自动将旧版工作流（Workflows）迁移为新版技能（Skills）。扫描现有工作流，生成对应的 SKILL.md 文件，并安全归档旧工作流文件。","Automatically pin conversations when you send a message. Unpin as needed to keep your Pinned list focused.":"发送消息时自动置顶对话。可按需取消置顶以保持置顶列表精简。","Automatically prompt you to restart the app when a new update is available. When disabled, you can check for updates manually from the app menu.":"发现新版本时，自动提示重启应用。关闭后，可从应用菜单手动检查更新。","Automations":"自动化","Autonomous Mode":"自主模式","Available AI Credits:":"可用 AI 点数：","Available Locally":"本地可用","Available dictation languages":"可用听写语言","Available directly inside your environment. Code running in the environment can read these values.":"在环境中直接可用，环境内运行的代码可以读取这些值。","Available in Remote":"云端可用","Available in new conversations":"在新对话中生效","Available licenses":"可用许可证","Available on your next message":"下次发送消息时生效","Available to your cloud conversations":"可供你的云端对话使用","Back":"返回","Back to Automations":"返回自动化","Back to Browser":"返回浏览器设置","Back to Cookies by Site":"返回按站点管理 Cookie","Back to Customizations":"返回自定义配置","Back to General":"返回通用设置","Back to Home":"返回首页","Back to Permissions":"返回权限设置","Back to Plugins":"返回插件","Back to Scheduled Tasks":"返回计划任务","Back to all agents":"返回全部智能体","Back to chat":"返回对话","Back to safety":"返回安全页面","Back to split view":"返回分栏视图","Background":"背景","Background Tasks":"后台任务","Background tasks and terminals agents left running, across all conversations.":"所有对话中由智能体保留运行的后台任务和终端。","Bad Response":"回答欠佳","Bad voice call":"语音通话体验不佳","Banked Resets":"储备额度重置","Banked resets cannot be used right now.":"当前无法使用储备重置。","Banked resets vault":"储备重置库","Basic auth":"基础认证","Best of N":"多路优选 (Best of N)","Best of N Models":"多路优选模型","Beta":"Beta 版","Billing for voice dictation needs attention. Ask your admin to check your organization's billing settings.":"语音听写的账单状态异常，请联系管理员检查组织的计费设置。","Billing model":"计费模式","Block all browser JavaScript execution.":"禁止执行所有浏览器 JavaScript 脚本。","Blocked":"已拦截","Blocked by Organization Policy":"已被组织策略阻止","Blocked by organization policy":"已被组织策略拦截","Blocked external navigation":"已拦截外部跳转","Blocked, needs input":"已暂停，等待输入","Bottom Panel":"底部面板","Branch":"分支","Branch Changes":"分支变更","Bring rules, skills, MCP servers, and recent local chats from other coding apps into Antigravity.":"将其他编程应用中的规则、技能、MCP 服务器和近期本地对话导入 Antigravity。","Browse":"浏览","Browse Connectors":"浏览连接器","Browse and enable plugins from the Build With Google catalog.":"浏览并启用 Build with Google 目录中的插件。","Browse the Marketplace":"浏览插件市场","Browser":"浏览器","Browser Actuation Permissions":"浏览器操作权限","Browser Actuation Rules":"浏览器操作规则","Browser CDP Port":"浏览器 CDP 端口","Browser Configuration Required":"需要配置浏览器","Browser File Downloads":"浏览器文件下载","Browser JavaScript execution policy":"浏览器 JavaScript 执行策略","Browser Javascript Execution Policy":"浏览器 JavaScript 执行策略","Browser Subagent":"浏览器子智能体","Browser Use":"浏览器操控","Browser Use suggestion":"浏览器操控建议","Browser Use unavailable":"浏览器操控不可用","Browser User Profile Path":"浏览器用户配置目录路径","Browser actuation rules":"浏览器操作规则","Browser agents":"浏览器智能体","Browser allowlist begins with localhost and can be updated through the settings page.":"浏览器白名单默认包含 localhost，可在设置页面中更新。","Browser control is gated in remote sessions.":"远程会话中已限制浏览器控制。","Browser downloads":"浏览器下载","Browser is currently being operated by this conversation in another Hub window":"当前对话正在另一个主窗口中操作内置浏览器","Browser is working":"浏览器正在运行","Browser tools (browser_.*)":"浏览器工具 (browser_.*)","Browser tools are disabled in the Antigravity Android desktop app.":"浏览器工具在 Antigravity Android 桌面应用中已停用。","Browser tools are disabled in the Gemini app.":"浏览器工具在 Gemini 应用中已停用。","Browser tools are disabled in this conversation.":"浏览器工具在此对话中已停用。","Browser tools are not available in the Antigravity Android desktop app.":"浏览器工具在 Antigravity Android 桌面应用中不可用。","Browser tools are not available in the Gemini app.":"浏览器工具在 Gemini 应用中不可用。","Browser tools aren't available in this conversation.":"浏览器工具在此对话中不可用。","Browser tools run on the SSH host this window is connected to, and Chrome there isn't accepting remote debugging. Complete these steps on the SSH host, not on this computer:":"浏览器工具运行在此窗口连接的 SSH 主机上，但该主机的 Chrome 未开启远程调试。请在 SSH 主机（而非本机）上完成以下步骤：","Browsing Data":"浏览数据","Browsing History":"浏览历史","Browsing data":"浏览数据","Browsing history":"浏览历史记录","Bug Report":"问题反馈（Bug）","Build With Google Plugins":"Build with Google 插件","Build With Google plugins":"Google 官方共建插件","Build on Google's developer platforms, including Android, Chrome, Gemini, and Google Cloud.":"基于 Android、Chrome、Gemini 和 Google Cloud 等 Google 开发者平台进行构建。","Build with Google":"使用 Google 技术构建","Build with one agent or a team":"使用单个智能体或智能体团队进行构建","Built In":"内置","Built to help, not hurt":"旨在助力，而非添乱","Built-in Browser":"内置浏览器","Built-in marketplace":"内置插件市场","Bundle contents updated":"合集内容已更新","Bundle installation is not available.":"套装安装不可用。","Bundle membership updates are not available.":"套装成员更新不可用。","Bundled With the App":"应用内置","Bundles":"插件套装","Business Account Sign In":"企业账号登录","By default, agents work in folders you choose and ask before sensitive changes. Adjust this anytime in Settings.":"默认情况下，智能体仅在你选择的文件夹内工作，并在执行敏感更改前征求你的同意。你可随时在“设置”中调整。","By using this app, you agree to its":"使用本应用即表示你同意其","Cache":"缓存","Can't import cookies from this Chrome profile while it isn't the active, most recently used profile or while a work or managed profile is open. Close any work or managed Chrome windows, switch to this profile in Chrome, then try again.":"当此 Chrome 配置文件不是当前活跃/最近使用的配置文件，或有工作/受管配置文件窗口处于打开状态时，无法导入 Cookie。请关闭所有工作或受管 Chrome 窗口，在 Chrome 中切换至此配置文件后再试。","Cancel":"取消","Cancel Generation":"取消生成","Cancel Questionnaire":"取消问卷","Cancel Sending Message":"取消发送消息","Cancel active turn and send now":"取消当前轮次并立即发送","Cancel download":"取消下载","Cancel questionnaire":"取消问卷","Cancel recording":"取消录制","Cancel routing check":"取消话题匹配检查","Canceled":"已取消","Cannot parse folder URI.":"无法解析文件夹 URI。","Cannot revert messages from before this conversation was forked":"无法回退此对话分叉之前的消息","Carries out the plan: searches, edits, builds, and tests. Pick a faster, cheaper model.":"负责执行计划：搜索、编辑、构建与测试，建议选择更快速、更经济的模型。","Category":"分类","Certificate details":"证书详情","Change":"更改","Change model":"更换模型","Change permissions on the remote computer":"在远程电脑上更改权限","Change schedule":"修改定时规则","Changes":"变更","Changes plugins can make without asking.":"插件无需询问即可执行的更改。","Change…":"更改…","Chat":"对话","Chat Input":"对话输入","Chat Layout":"对话布局","Chat Settings":"聊天设置","Chat Width":"对话宽度与布局","Check again":"重新检查","Check availability, schedule events, and RSVP.":"查看空闲时间、安排日程并回复邀请。","Check for Updates":"检查更新","Checking Chrome profiles...":"正在检查 Chrome 配置文件...","Checking Remote Control…":"正在检查远程控制…","Checking access...":"正在检查访问权限...","Checking active workstreams and references...":"正在检查活跃工作流与关联引用...","Checking app identity…":"正在校验应用身份…","Checking open threads...":"正在检查进行中的话题...","Checking...":"正在检查...","Checking…":"正在检查…","Chief of Staff":"幕僚长（Chief of Staff）","Chief of Staff Dashboard":"幕僚长面板","Chime volume":"提示音音量","Choice already saved":"选择已保存","Choose Antigravity's Voice":"选择 Antigravity 的音色","Choose File…":"选择文件…","Choose Region":"选择区域","Choose a Subscription":"选择订阅","Choose between non-colliding VS Code defaults or standalone Antigravity chords.":"在无冲突的 VS Code 默认快捷键与独立 Antigravity 组合键之间选择。","Choose between the Default and Project 4K experience.":"在默认完整体验与 Project 4K 精简体验之间切换。","Choose how much detail is shown during a conversation.":"选择对话过程中展示的执行细节详略程度。","Choose icon and color":"选择图标与颜色","Choose matching thread":"选择匹配的话题","Choose model":"选择模型","Choose plugins environment":"选择插件环境","Choose sites to sign into using your Chrome sessions. Nothing is selected until you choose it.":"选择要使用 Chrome 会话登录的网站。在你手动勾选前，不会选中任何站点。","Choose the experience that fits how you work.":"选择适合你工作方式的界面体验。","Choose the models Orchestrator uses. A larger, smarter orchestrator model with a faster, cheaper executor gives high quality for fewer tokens.":"选择编排器使用的模型。使用更强大、更聪明的编排模型搭配更快速、更经济的执行模型，可在减少 Token 消耗的同时保持高质量。","Choose the preferred language for agent responses. Code, identifiers, and commands stay in their project language.":"选择智能体回复的首选语言。代码、标识符和命令保持其项目原语言。","Choose what to clear from the built-in browser. It can't be undone.":"选择要从内置浏览器中清除的内容。此操作无法撤销。","Choose where links open by default when clicked.":"选择点击链接时的默认打开位置。","Choose where terminal sessions appear.":"选择终端会话面板的显示位置。","Choose which agents to show in your sidebar.":"选择要在侧边栏中显示的智能体。","Choose which key sends a message in the chat composer.":"选择在对话输入框中发送消息的按键方式。","Choose which marketplace to browse":"选择要浏览的插件市场","Choose your preferred terminal and review policies.":"选择你偏好的终端执行与审阅策略。","Choose…":"请选择…","Chrome Binary Path":"Chrome 可执行文件路径","Chrome blocked cookie access while running. Open":"Chrome 运行期间阻止了 Cookie 访问。请在 Chrome 中打开","Chrome on the machine you are controlling is not accepting remote debugging. Complete these steps on that machine, not in this tab:":"你正在控制的机器上的 Chrome 未开启远程调试。请在该机器（而非当前标签页）上完成以下步骤：","Chrome profile":"Chrome 配置文件","CitC Clone":"CitC 克隆","CitC Workspace Type":"CitC 工作区类型","CitC workspace paths are world-readable and permanently snapshotted. Choose a local folder outside CitC.":"CitC 工作区路径对所有人可读且会永久生成快照，请选择 CitC 以外的本地文件夹。","CitC workspace type":"CitC 工作区类型","Claude and GPT models":"Claude 和 GPT 模型","Clear":"清除","Clear Browsing Data?":"清除浏览数据？","Clear all":"全部清除","Clear and friendly":"清晰友好","Clear auto-updated plugins":"清除已自动更新的插件记录","Clear category":"清除分类","Clear cookies and site data":"清除 Cookie 和站点数据","Clear file filter":"清除文件筛选","Clear filter":"清除筛选","Clear history, cookies and site data from the built-in browser, or manage cookies for each site.":"清除内置浏览器的历史记录、Cookie 和站点数据，或按站点管理 Cookie。","Clear row filter":"清除行筛选","Clear search":"清除搜索","Clear visited URLs and autocomplete suggestions from side panel preview.":"清除侧边面板预览中的已访问网址和自动补全记录。","Clear visited URLs and autocomplete suggestions from the built-in browser.":"清除内置浏览器中的已访问网址和自动补全记录。","Cleared built-in browser data":"已清除内置浏览器数据","Cleared built-in browser history":"已清除内置浏览器历史记录","Click":"点击","Click an element to add it to the chat. Press Esc to cancel.":"点击页面元素将其添加到对话，按 Esc 取消。","Click items to multi-select · Drag or ‹/› pills to reorder":"点击项目以多选 · 拖动标签或按 ‹/› 调整顺序","Click to copy URL":"点击复制 URL","Click to disable tool":"点击禁用工具","Click to enable tool":"点击启用工具","Click to learn more about sources":"点击了解有关来源的更多信息","Click to load audio":"点击加载音频","Click to load image":"点击加载图片","Click to load video":"点击加载视频","Click to resume":"点击恢复","Click to view more":"点击查看更多","Client ID":"客户端 ID","Client secret (optional)":"客户端密钥（可选）","Clone current workspace into a new independent workspace":"将当前工作区克隆到新的独立工作区","Clone from Remote":"从远程克隆","Clone from This Computer":"从此电脑克隆","Clone locally":"克隆到本地","Cloning locally…":"正在克隆到本地…","Close":"关闭","Close (Esc)":"关闭（Esc）","Close Logs Modal":"关闭日志弹窗","Close Other Tabs":"关闭其他标签页","Close Panel":"关闭面板","Close Sidebar":"关闭侧边栏","Close Tab":"关闭标签页","Close Tabs to the Left":"关闭左侧标签页","Close Tabs to the Right":"关闭右侧标签页","Close Terminal Tab":"关闭终端标签页","Close details":"关闭详情","Close downloads":"关闭下载列表","Close expanded screenshot":"关闭展开的截图","Close invitations popover":"关闭邀请浮层","Close new agents popover":"关闭新增智能体浮层","Close project invitations popover":"关闭项目邀请浮层","Close references":"关闭引用列表","Close search":"关闭搜索","Close split view":"关闭分屏视图","Close split view and go to forked conversation":"关闭分屏视图并前往分支对话","Cloud Conversation":"云端对话","Cloud Permissions":"云端权限","Cloud automation":"云端自动化","Cloud automation credentials expire soon — renew to keep runs going.":"云端自动化凭据即将过期——请续期以保持运行。","Cloud automation credentials expired — re-authorize to resume scheduled runs.":"云端自动化凭据已过期——请重新授权以恢复定时运行。","Cloud conversation":"云端对话","Cloud trigger":"云端触发器","Code Search":"代码搜索","Code in the environment can read this value directly. Use Network Secrets for API keys instead.":"环境中的代码可直接读取此值。API 密钥请改用网络密钥。","Collapse":"收起","Collapse All Folders":"折叠所有文件夹","Collapse Diffs":"收起所有差异","Collapse Plugins":"折叠插件","Collapse Questionnaire":"收起问卷","Collapse panel":"收起面板","Collapse questionnaire":"收起问卷","Collapse queued messages":"收起排队消息","Color of unread count badges in the sidebar":"侧边栏中未读计数徽章的颜色","Command":"命令","Command Palette":"命令面板","Command Setup Script":"命令初始化脚本","Command is required":"命令不能为空","Command setup script":"命令初始化脚本","Command:":"命令：","Commands Outside Sandbox":"沙盒外命令","Commands and files these agents can use.":"这些智能体可使用的命令和文件。","Commands outside sandbox":"沙盒外命令","Commands the agent can run outside the sandbox in this workspace.":"智能体在此工作区内可在沙盒外运行的命令。","Commands the agent can run outside the sandbox.":"智能体可以在沙盒外运行的命令。","Comment":"评论","Comment on Selection":"评论选中内容","Comment on plan":"对计划发表评论","Comment on the plan before your agent starts, and get a walkthrough when it finishes.":"在智能体开始执行前对计划发表评论，并在完成后获取详细总结。","Commit":"提交","Compacted since the last response; counts update after the next one.":"上次回复后已执行压缩；具体用量将在下次回复后更新。","Complete Onboarding Step":"完成新手引导步骤","Completed":"已完成","Comprehensive guide and reference for the Antigravity Customization System. Use to explain how customizations work, their loading priority, discovery mechanisms, and to guide the creation of skills, rules, plugins, hooks, and MCP servers.":"Antigravity 自定义系统的完整指南与参考手册。用于说明自定义项的工作原理、加载优先级与发现机制，并指导创建技能（Skills）、规则（Rules）、插件（Plugins）、钩子（Hooks）和 MCP 服务器。","Computer Use":"电脑操控","Computer is working":"智能体正在操作电脑","Computer steps":"电脑操控步骤","Computer use: app permissions":"电脑操控：应用权限","Computer windows":"电脑窗口","Confident and clear":"自信清晰","Configuration":"配置详情","Configuration saved successfully!":"配置保存成功！","Configuration saved.":"配置已保存。","Configure":"配置","Configure Branches":"配置分支","Configure GitHub access policies.":"配置 GitHub 访问策略。","Configure MCP Server":"配置 MCP 服务器","Configure agent execution, queued message delivery, and permissions.":"配置智能体执行、排队消息的发送方式和权限。","Configure allowed and denied URLs for browser actuation.":"配置允许和禁止浏览器操作的网址。","Configure allowed and denied URLs for reading.":"配置允许和禁止读取的网址。","Configure allowed and denied URLs for the browser subagent (invoked with /browser). Requires":"配置浏览器子智能体允许和禁止访问的网址（输入 /browser 调用），需要安装","Configure allowed and denied URLs for the browser subagent. It runs in the built-in browser, so no separate browser install is needed.":"配置浏览器子智能体允许和禁止访问的网址。子智能体在内置浏览器中运行，无需额外安装浏览器。","Configure allowed and denied paths for file reads and writes.":"配置允许和禁止读写的文件路径。","Configure allowed and denied resource permissions for this project.":"配置此项目中允许和禁止访问的资源。","Configure allowed commands outside the sandbox.":"配置允许在沙盒外执行的命令。","Configure allowed terminal commands.":"配置允许执行的终端命令。","Configure built-in browser, link opening, and browser subagent preferences.":"配置内置浏览器、链接打开方式和浏览器子智能体偏好设置。","Configure default behaviors, skills, and MCP servers.":"配置默认行为、技能（Skills）和 MCP 服务器。","Configure external tools via Model Context Protocol.":"配置通过模型上下文协议（MCP）调用的外部工具。","Configure global allowed and denied resource permissions.":"配置全局允许和禁止访问的资源。","Configure global network secrets and environment variables for your remote environments.":"为你的远程环境配置全局网络密钥和环境变量。","Configure global network secrets for your remote environments.":"为你的远程环境配置全局网络密钥。","Configure hooks that run on agent lifecycle events.":"配置在智能体生命周期事件触发时运行的钩子脚本。","Configure link opening and built-in browser preferences.":"配置链接打开方式和内置浏览器偏好设置。","Configure model selection and orchestrator routing.":"配置模型选择与编排器路由。","Configure model selection, orchestrator routing, and API keys.":"配置模型选择、编排器路由与 API 密钥。","Configure remote control, network secrets, environment variables, and runtime settings for your local and remote environments.":"配置本地和远程环境的远程控制、网络密钥、环境变量与运行环境设置。","Configure the agent's visual theme and display preferences.":"配置智能体界面的主题和显示偏好。","Configure the browser subagent. It requires":"配置浏览器子智能体，需要安装","Configure the default width of markdown artifacts.":"设置 Markdown 产物的默认显示宽度。","Configure the maximum width of the conversation panel.":"设置对话面板的最大宽度。","Configure the websites the agent can visit or read.":"配置智能体可以访问或读取的网站。","Configure voice mode and speech dictation preferences.":"配置语音模式和语音听写偏好设置。","Configure what the agent can do in local and remote conversations.":"配置智能体在本地和远程对话中可执行的操作。","Configure when follow-up messages are sent.":"设置后续消息何时发送。","Configure workspace-specific permissions, resources, and customizations.":"配置工作区专属的权限、资源和自定义项。","Configure workspace-specific permissions, resources, and plugins.":"配置工作区专属权限、资源和插件。","Configure your interface layout, chat input, application behavior, and workspace defaults.":"配置界面布局、对话输入、应用行为和默认工作区设置。","Configured servers":"已配置的服务器","Configures how the agent tries to access files outside of its working folders.":"配置智能体访问工作目录以外文件时的策略。","Confirm":"确认","Confirm & Save":"确认并保存","Confirm Browser Interaction":"确认浏览器操作","Confirm Selection":"确认选择","Confirm Undo":"确认撤销","Confirm before the agent continues":"请先确认再让智能体继续","Confirm the command is safe to run outside of the sandbox with full network and disk access.":"请确认该命令可安全地在沙盒外运行（将拥有完整网络与磁盘访问权限）。","Confirmation required to execute this step":"执行此步骤需要你的确认","Confirming this undo action will make the following changes:":"确认此撤销操作将产生以下更改：","Connect":"连接","Connect GitHub":"连接 GitHub","Connect Google Drive":"连接 Google 云端硬盘","Connect a tool that isn't in the store, like your company's own software or a server you're building.":"连接商店中未收录的工具，例如公司内部系统或你正在开发的服务器。","Connect to Google Workspace, including Docs, Sheets, Slides, Drive, and Calendar.":"连接 Google Workspace，包括 Docs、Sheets、Slides、Drive 和 Calendar。","Connect to SSH Host":"连接 SSH 主机","Connect to SSH Host…":"连接 SSH 主机…","Connected":"已连接","Connected Google Drive and GitHub resources":"已关联的 Google Drive 与 GitHub 资源","Connected account":"已关联账号","Connected just now":"刚刚连接","Connecting to language server...":"正在连接语言服务器...","Connecting to terminal...":"正在连接终端...","Connecting to the live preview…":"正在连接到实时预览…","Connecting to your cloud conversations...":"正在连接到你的云端对话...","Connecting to your device…":"正在连接到你的设备…","Connecting...":"正在连接...","Connecting…":"正在连接…","Connection is secure":"连接安全","Connection lost. Showing the last loaded version while reconnecting…":"连接已断开，正在重连，当前显示上次加载的版本…","Connections":"连接管理","Console Telemetry":"控制台遥测日志","Constrain voice dictation to selected languages in priority order. Leave empty to auto-detect.":"按优先级顺序将语音听写限制为所选语言。留空则自动检测。","Contact your Workspace admin to upgrade for the highest rate limits.":"请联系你的 Workspace 管理员进行升级以获享最高速率限额。","Contact your administrator to set up Gemini Enterprise for this project":"请联系管理员为此项目配置 Gemini Enterprise","Contents":"仓库内容","Context Menus":"右键菜单","Context Providers":"上下文提供方","Context Window":"上下文窗口","Context and Quota Indicator":"上下文与配额指示器","Context and quota indicator":"上下文与配额指示器","Context usage":"上下文占用","Context window indicator":"上下文窗口指示器","Continue":"继续","Continue \"Explain and Fix\" actions in the current conversation instead of starting a new one.":"在当前对话中继续执行“解释并修复”操作，而不是新建对话。","Continue Response":"继续生成回复","Continue Task →":"继续执行任务 →","Continue as a New Conversation":"作为新对话继续","Continue as a new conversation":"作为新对话继续","Continue in Current Workspace":"在当前工作区中继续","Continue in New Workspace":"在新工作区中继续","Continue in Shared Workspace":"在共享工作区中继续","Continue to Sign In":"继续登录","Continue with Google":"通过 Google 继续","Continue with Google Cloud":"通过 Google Cloud 继续","Continue with SSO":"通过 SSO 继续","Continue with different account":"改用其他账号继续","Continue your work from another device with Remote Control. Scan the QR code or open the link below.":"使用远程控制在另一台设备上继续工作。请扫描二维码或打开下方链接。","Contrast":"对比度","Control":"控制","Control went back to the agent: no input for two minutes.":"控制权已交还智能体：两分钟内无操作。","Control went back to the agent: the time limit was reached.":"控制权已交还智能体：已达到时间上限。","Control what the agent can access and run without asking for approval.":"控制智能体无需询问确认即可访问和执行的操作。","Control which apps the agent can use without asking. Password managers, web browsers, system authentication prompts, and Terminal are always blocked.":"控制智能体无需询问即可使用的应用。密码管理器、网页浏览器、系统身份验证提示和终端始终处于阻止状态。","Control which apps the agent can use without asking. Terminals, code editors, password managers, and System Settings are always blocked.":"控制智能体无需询问即可使用的应用。终端、代码编辑器、密码管理器与系统设置始终禁止访问。","Controlled elsewhere":"正在他处控制","Controls how much time and quota the model spends reasoning before responding. Higher effort improves accuracy on hard problems, at the cost of slower responses and higher quota use.":"控制模型在回复前用于推理的时间与配额。较高的思考强度可提升复杂问题的准确度，但响应会更慢且消耗更多配额。","Controls permissions for remote conversations.":"控制远程对话的权限设置。","Controls the actions the agent can take.":"控制智能体可以执行的操作。","Controls whether terminal commands require your approval before running.":"控制运行终端命令前是否需要你的批准。","Controls whether terminal commands require your approval before running. Note: A change to this setting will only apply to new messages sent to the agent. In-progress responses will use the previous setting value.":"控制终端命令运行前是否需要你的批准。注意：修改此设置仅对新发送给智能体的消息生效，正在生成的回复仍沿用之前的设置。","Controls whether the agent can run custom JavaScript to automate complex browser actions.":"控制智能体是否可以运行自定义 JavaScript 来自动完成复杂的浏览器操作。","Conversation":"对话","Conversation Archived":"对话已归档","Conversation History":"对话历史","Conversation ID":"对话 ID","Conversation Link":"对话链接","Conversation Name":"对话名称","Conversation Steps":"对话执行步骤","Conversation Telemetry":"当前对话遥测","Conversation Unarchived":"对话已取消归档","Conversation Width":"对话宽度","Conversation name":"对话名称","Conversation resolved":"对话已解决","Conversation snoozed":"已设置稍后提醒","Conversation steps":"对话执行步骤","Conversation unavailable":"对话不可用","Conversation width":"对话宽度","Conversations":"对话","Conversations (Archived)":"对话（已归档）","Cookie name":"Cookie 名称","Cookies and other site data":"Cookie 及其他站点数据","Cookies and site data":"Cookie 和站点数据","Cookies by Site":"按站点管理 Cookie","Cookies the built-in browser stores for each site. Deleting a site's cookies usually signs you out of it. Other site data (local storage, IndexedDB, cache) is cleared only by Browsing Data → Clear.":"内置浏览器为各站点存储的 Cookie。删除站点的 Cookie 通常会使你退出该站点的登录状态。其他站点数据（本地存储、IndexedDB、缓存）只能通过“浏览数据 → 清除”进行清理。","Cookies the built-in browser stores for each site. Deleting a site's cookies usually signs you out of it. Other site data (local storage, IndexedDB, cache) is cleared only by Browsing data → Clear.":"内置浏览器为每个站点保存的 Cookie。删除某站点的 Cookie 通常会退出该站点登录。其他站点数据（本地存储、IndexedDB、缓存）仅在「浏览数据 → 清除」时清理。","Cookies, site storage and cache. Signs you out of all sites in the built-in browser and reloads its open tabs.":"Cookie、站点存储与缓存。将退出内置浏览器中所有站点的登录状态，并重新加载已打开的标签页。","Coordinator goal":"协调器目标","Coordinator instructions":"协调器指令","Coordinator name":"协调器名称","Coordinator settings":"协调器设置","Coordinators":"协调器","Coordinators Options":"协调器选项","Copied":"已复制","Copied Chrome remote debugging link":"已复制 Chrome 远程调试链接","Copied thread link":"已复制对话链接","Copied to clipboard":"已复制到剪贴板","Copied version details":"已复制版本详情","Copy":"复制","Copy Chrome remote debugging link":"复制 Chrome 远程调试链接","Copy Content":"复制内容","Copy Conversation ID":"复制对话 ID","Copy Conversation Markdown":"复制对话 Markdown","Copy Image":"复制图片","Copy Image Address":"复制图片地址","Copy Link":"复制链接","Copy Link Address":"复制链接地址","Copy Message":"复制消息","Copy OAuth redirect URI":"复制 OAuth 回调地址","Copy Path":"复制路径","Copy Trajectory ID":"复制轨迹 ID","Copy as Markdown":"复制为 Markdown","Copy error messages":"复制错误信息","Copy link":"复制链接","Copy output":"复制输出","Copy path":"复制路径","Copy sign-in link":"复制登录链接","Copy thread link":"复制对话链接","Copy to clipboard":"复制到剪贴板","Copy version details":"复制版本详情","Could not apply the selected permissions: organization permission policy is unavailable":"无法应用所选权限：组织权限策略不可用","Could not apply the selected permissions: remote computer permissions are unavailable":"无法应用所选权限：远程电脑权限不可用","Could not check Chrome profiles.":"无法检查 Chrome 配置文件。","Could not determine MCP config file path":"无法确定 MCP 配置文件路径","Could not determine MCP config file path. Please check your home directory settings.":"无法确定 MCP 配置文件路径，请检查主目录设置。","Could not disable cloud device access":"无法停用云端设备访问权限","Could not enable cloud device access":"无法启用云端设备访问权限","Could not find the MCP config file.":"找不到 MCP 配置文件。","Could not load plugin panels":"无法加载插件面板","Could not load the plugin panel.":"无法加载该插件面板。","Could not read MCP config file":"无法读取 MCP 配置文件","Could not reset quota right now. Please try again in a moment.":"当前无法重置配额，请稍后再试。","Could not scan local configurations. Try again.":"无法扫描本地配置，请重试。","Could not start.":"无法启动。","Could not verify app identity":"无法校验应用身份","Could not verify update status after bundle update. Retry to update.":"合集更新后无法验证更新状态，请重试更新。","Couldn't clear browsing data. Try again.":"无法清除浏览数据，请重试。","Couldn't connect to":"无法连接到","Couldn't connect to the SSH host. See the app log.":"无法连接到 SSH 主机，请查看应用日志。","Couldn't create the coordinator. Try again.":"无法创建协调器，请重试。","Couldn't delete your data. Try again.":"无法删除你的数据，请重试。","Couldn't edit queued message":"无法编辑排队消息","Couldn't generate a new pairing code. Try again.":"无法生成新配对码，请重试。","Couldn't load Chrome profiles.":"无法加载 Chrome 配置文件。","Couldn't load Chrome sites.":"无法加载 Chrome 站点。","Couldn't load Google Drive link title":"无法加载 Google 云端硬盘链接标题","Couldn't load branches":"无法加载分支","Couldn't load cookies.":"无法加载 Cookie。","Couldn't load message":"无法加载消息","Couldn't load older messages · Retry":"无法加载更早的消息 · 重试","Couldn't load older messages — retry":"无法加载更早的消息 — 重试","Couldn't load older messages, retry":"无法加载更早的消息，请重试","Couldn't load older messages. Try again.":"无法加载更早的消息，请重试。","Couldn't load plugin configuration.":"无法加载插件配置。","Couldn't load your SSH hosts":"无法加载你的 SSH 主机列表","Couldn't load your SSH hosts. You can still type one.":"无法加载你的 SSH 主机列表，你仍可直接输入主机地址。","Couldn't prepare a pairing code. Try again.":"无法准备配对码，请重试。","Couldn't save this change. Try again.":"无法保存此更改，请重试。","Couldn't search files":"无法搜索文件","Couldn't start signing in. Try again.":"无法启动登录流程，请重试。","Couldn't trust these folders. Try again.":"无法信任这些文件夹，请重试。","Couldn't trust this folder.":"无法信任此文件夹。","Couldn't trust this project. Try again.":"无法信任此项目，请重试。","Couldn't unpair the device. Try again, or turn off Remote Control in Settings.":"无法取消配对此设备。请重试，或在设置中关闭远程控制。","Couldn't untrust this folder.":"无法取消信任此文件夹。","Couldn’t read that element. Try again.":"无法读取该元素，请重试。","Couldn’t verify this app with the host. Allow stays disabled — deny this request.":"无法通过宿主验证此应用。「允许」已禁用——请拒绝此请求。","Couldn’t verify this app with the host. Allow stays disabled — retry or deny.":"无法通过宿主验证此应用。「允许」已禁用——请重试或拒绝。","Covered by Banked Resets":"支持储备额度重置","Create":"创建","Create Agent":"创建智能体","Create Coordinator":"创建协调器","Create Group":"创建分组","Create New":"创建新项目","Create New Project":"新建项目","Create Project":"创建项目","Create Workspace":"创建工作区","Create a Fig shared workspace":"创建 Fig 共享工作区","Create a JJ worktree":"创建 JJ 工作树","Create a Plugin with the Agent":"通过智能体创建插件","Create a new project from one or more folders.":"从一个或多个文件夹创建新项目。","Create a new project using normal folders and/or citc workspaces.":"使用普通文件夹或 CitC 工作区创建新项目。","Create a new project.":"创建新项目。","Create a new workspace from your first message.":"根据你的第一条消息创建新工作区。","Create a plugin":"创建插件","Create a project first.":"请先创建项目。","Create a project on a machine you reach over SSH. It opens in that host's own window.":"在通过 SSH 连接的机器上创建项目，并将在该主机的独立窗口中打开。","Create a project on this computer or remotely.":"在此电脑或云端远程创建项目。","Create an automation to run an agent on a schedule or when events happen.":"创建自动化任务，让智能体按计划时间或在事件发生时自动运行。","Create automation":"创建自动化任务","Create new instead":"改为新建话题","Create new now":"立即新建话题","Create plugin":"创建插件","Create scheduled task":"创建计划任务","Create with Prompt":"通过提示词创建","Creates a git worktree of this repository, with a working copy of its own.":"为此仓库创建一个拥有独立工作副本的 Git 工作树。","Creates a local automation that runs on this computer":"创建一个在此电脑上运行的本地自动化任务","Creating Fork...":"正在创建分支...","Creating git worktree for the forked conversation...":"正在为分叉对话创建 Git 工作树...","Creating project…":"正在创建项目…","Creating workspace…":"正在创建工作区…","Creating...":"创建中...","Creating…":"正在创建…","Credential storage is not available.":"凭据存储不可用。","Credentials":"凭据","Credentials are only sent to the domains listed.":"凭据只会发送至所列域名。","Credentials stay on this machine and are only sent to the domains listed.":"凭据仅保存在本机，且只会发送至所列域名。","Cron expression":"Cron 表达式","Cumulative Total":"累计总计","Curated sets of plugins for common workflows and roles.":"面向常见工作流与角色精选的插件组合。","Currently installed":"当前已安装","Custom":"自定义","Custom (cron)":"自定义（Cron）","Custom Agents":"自定义智能体","Custom Context Menus":"自定义右键菜单","Custom Flags":"自定义实验开关（Flags）","Custom Header":"自定义请求头","Custom Language":"自定义语言","Custom Order":"自定义顺序","Custom configuration":"自定义配置","Custom context menus":"自定义右键菜单","Custom flag to turn on":"要开启的实验开关","Custom models are only supported on Linux machines.":"自定义模型仅在 Linux 设备上受支持。","Custom path for the browser user profile directory. Leave empty for default (~/.gemini/antigravity-browser-profile).":"自定义浏览器用户配置目录路径，留空则使用默认路径（~/.gemini/antigravity-browser-profile）。","Custom...":"自定义…","Customization token budget exceeded. Large customizations are excluded from context.":"自定义项 Token 超出预算上限，体积较大的自定义项已从上下文中排除。","Customizations":"自定义配置","Customizations views":"自定义配置视图","Customize":"自定义","Customize Global Skills":"自定义全局技能","Customize Sections":"自定义模块","Customize Shortcuts":"自定义快捷键","Customize Sidebar":"自定义侧边栏","Customize your experience across the agent, plugins, and product from the settings and marketplace. We won’t show you ads or let advertisers influence what Antigravity says.":"在设置和插件市场中全方位定制你的智能体、插件与产品体验。我们不会向你展示广告，也不会让广告商影响 Antigravity 的回答。","Custom…":"自定义…","Cut":"剪切","Daily Limit Remaining":"每日剩余限额","Daily limit":"今日额度","Daily voice dictation limit reached. Try again later.":"已达到每日语音听写限额，请稍后再试。","Danger Zone":"危险操作区","Dark":"深色","Dark Mode":"深色模式","Dark Theme":"深色主题","Data & Analytics":"数据与分析","Day":"日期","Decline":"拒绝","Declining…":"正在拒绝…","Decorations":"状态图标","Deep and velvety":"低沉柔和","Default":"默认","Default (Gemini Pro)":"默认 (Gemini Pro)","Default (Mendel)":"默认 (Mendel)","Default Cog Branch / Ref":"默认 Cog 分支 / 引用","Default Cog Repository":"默认 Cog 仓库","Default Cog branch / ref":"默认 Cog 分支 / 引用","Default Cog repository":"默认 Cog 仓库","Default Customizations":"默认自定义项","Default Dark":"默认深色","Default Light":"默认浅色","Default Plugins":"默认插件","Default Workspace VCS":"默认工作区版本控制（VCS）","Default uses server-managed routing and Orchestrator quota. Custom pins specific models for orchestration and execution.":"“默认”使用服务端路由与协调器配额；“自定义”可为协调与执行分别指定模型。","Default workspace VCS":"默认工作区版本控制（VCS）","Default · Connected":"默认 · 已连接","Delete":"删除","Delete All Data":"删除所有数据","Delete All Remote Agents Data":"删除所有远程智能体数据","Delete All Remote Agents Data?":"确定删除所有远程智能体数据？","Delete Comment":"删除评论","Delete Conversation":"删除对话","Delete Environment Variable":"删除环境变量","Delete Handler":"删除处理器","Delete Hook":"删除钩子","Delete Network Secret":"删除网络密钥","Delete Permanently":"永久删除","Delete Project":"删除项目","Delete Side Question":"删除旁路提问","Delete Terminal":"删除终端","Delete Workspace":"删除工作区","Delete agent":"删除智能体","Delete all":"全部删除","Delete all Remote Agents data":"删除全部远程智能体数据","Delete all recordings?":"确定删除所有录音记录？","Delete automation":"删除自动化任务","Delete comment":"删除评论","Delete key":"删除密钥","Delete plugin":"删除插件","Delete server":"删除服务器","Deleted":"已删除","Deleted conversation":"已删除的对话","Deleted environment variables cannot be recovered.":"已删除的环境变量无法恢复。","Deleted secrets cannot be recovered.":"已删除的密钥无法恢复。","Deleting...":"删除中...","Deliverable":"交付物","Deliverable ready to review.":"交付物已就绪，请审阅。","Delivered to agent":"已送达智能体","Demoted":"已降级","Deny":"禁止","Deny & Stop":"拒绝并停止","Deny List Terminal Commands":"终端命令黑名单","Deny with note":"附言拒绝","Deprecated":"已弃用","Describe the bug you encountered...":"描述你遇到的问题...","Describe the feature you would like to see...":"描述你希望看到的功能...","Describe what should run and when — the agent will ask any follow-up questions and configure the schedule for you.":"描述需要运行的内容和时间——智能体会提出必要的补充问题并为你配置计划任务。","Describe what the agent should do when this automation runs...":"描述此自动化任务触发时智能体需要执行的操作...","Describe what you want. Your agent plans and builds it, and brings in other agents when needed.":"描述你的需求，智能体会自主规划并完成构建，并在需要时协同其他智能体。","Describe your Remote Control issue...":"描述你的远程控制问题...","Describe your auth or billing issue...":"描述你的认证或计费问题...","Describe your changes":"描述你的变更","Describe your changes, or leave empty to auto-generate":"描述你的变更，留空则自动生成","Description":"详细描述","Deselect all":"取消全选","Design":"设计","Desktop":"桌面","Details":"详情","DevTools port is still closed. Please make sure Chrome is running with remote debugging enabled.":"DevTools 端口仍未开放。请确保 Chrome 已启用远程调试运行。","Developer":"开发者选项","Developer-only tools. These settings are stored locally in this browser and do not affect other users.":"仅供开发者使用的调试工具。这些设置仅保存在当前本地环境中，不影响其他用户。","Developer-only tools. These settings do not affect other users.":"仅供开发者使用的调试工具，这些设置不影响其他用户。","Developer: Reset NUX":"开发者：重置新手引导","Developer: Reset Onboarding":"开发者：重置初始引导","Device Name":"设备名称","Device name":"设备名称","Device unpaired.":"设备已取消配对。","Devices":"设备","Dictation language options":"听写语言选项","Dictation languages":"听写语言","Did restarting the desktop app help?":"重启桌面应用后是否有所缓解？","Disable":"禁用","Disable Text Selection":"禁用文本选择","Disabled":"已禁用","Disabled by organization policy":"已被组织策略禁用","Disabled by your organization":"已被你的组织禁用","Disabled until you review and enable this plugin.":"需先审核并启用此插件，目前处于禁用状态。","Disabled. Open Details to finish setup or enable.":"已禁用。打开“详情”以完成设置或启用。","Disables all safety barriers for maximal iteration velocity.":"关闭所有安全防护栏，以获得最快的迭代速度。","Disabling or removing this bundle doesn't affect it.":"禁用或移除此套装不会影响该项。","Discard":"放弃更改","Discard comment draft":"丢弃评论草稿","Discard unstaged changes":"放弃未暂存的更改","Disconnect":"断开连接","Disconnect account":"断开账号连接","Disconnected":"已断开连接","Discover UI plugin panels relevant to the current task and surface a one-click pill in chat to open (toggle) them in the side pane. Use when a running UI plugin's panel would help with what the user is doing, or right after the user enables a new UI plugin pane and a shortcut to open it is handy.":"发现在当前任务中有用的 UI 插件面板，并在对话中提供一键打开侧边栏面板的快捷入口。适用于正在运行的 UI 插件面板有助于当前操作，或刚启用新 UI 插件面板时。","Dismiss":"关闭","Dismiss Tip":"关闭提示","Dismiss app":"关闭应用标签","Dismiss artifact update notice":"关闭产物更新通知","Dismiss attachment error":"关闭附件错误提示","Dismiss conversation open elsewhere warning":"忽略“对话已在别处打开”警告","Dismiss error":"关闭错误提示","Dismiss microphone warning":"关闭麦克风警告","Dismiss notification":"忽略通知","Dismiss service announcement":"关闭服务公告","Dismiss suggestion":"关闭建议","Dismiss voice dictation error":"关闭语音听写错误提示","Dismissed":"已忽略","Display":"显示","Display Options":"显示选项","Display and preserve intermediate thinking steps.":"显示并保留中间思考步骤。","Display language for the application interface":"应用程序界面的显示语言","Doc reviewed":"文档已审阅","Document created and ready to review.":"文档已创建，请审阅。","Documents":"文档","Domains:":"域名：","Don't enter corp passwords":"请勿输入企业密码","Done":"完成","Download":"下载","Download Diagnostics":"下载诊断信息","Download File":"下载文件","Download Location":"下载保存位置","Download files":"下载文件","Download location":"下载保存位置","Downloading...":"下载中...","Downloads":"下载","Downloads, in progress":"下载（进行中）","Drag to resize, double-click to reset":"拖动调整大小，双击重置","Drop to add to group":"拖放到此处以加入分组","Duplicate project name":"项目名称重复","E.g. locations/global/workforcePools...":"例如：locations/global/workforcePools...","Each header name can be used only once.":"每个请求头名称只能使用一次。","Each rule lets the agent run the listed workflow files on the listed refs — each a comma-separated list like ci.yml, deploy.yml and main, dev (glob patterns like fix-* allowed), or * for all. Both fields must be set for a rule to grant anything.":"每条规则允许智能体在指定分支引用上运行所列工作流文件——均以逗号分隔（如 ci.yml, deploy.yml 与 main, dev，支持 fix-* 通配符），输入 * 表示全部。两个字段均需填写方能生效。","Each run continues this automation’s latest unarchived conversation, or starts one if there is none.":"每次运行将接着此自动化最近一个未归档的对话继续；若不存在则新建对话。","Earlier":"更早","Edit":"编辑","Edit Automation":"编辑自动化任务","Edit Comment":"编辑评论","Edit Config":"编辑配置","Edit Conversation Title":"编辑对话标题","Edit Model":"编辑模型","Edit Shortcut":"编辑快捷键","Edit automation":"编辑自动化任务","Edit comment":"编辑评论","Edit config":"编辑配置","Edit in chat":"在对话中编辑","Edit permission target":"编辑授权目标","Edit project name":"编辑项目名称","Edit schedule and model":"编辑定时规则与模型","Edit task title":"编辑任务标题","Edit title":"编辑标题","Edit workspace name":"编辑工作区名称","Element:":"元素：","Email":"电子邮箱","Embedded web preview":"内嵌网页预览","Empty table":"空表格","Enable":"启用","Enable AI Credit Overages":"配额用尽后允许使用 AI 点数","Enable AI credit overages":"启用 AI 点数超额计费","Enable Browser Agent":"启用浏览器智能体","Enable Browser Tools":"启用浏览器工具","Enable Notifications for Agent":"启用智能体通知","Enable Remote Control":"启用远程控制","Enable Sandbox Mode":"启用沙盒模式","Enable Sandbox Mode (Preview)":"启用沙盒模式（预览）","Enable Shell Integration":"启用 Shell 集成","Enable Sounds for Agent":"启用智能体提示音","Enable Telemetry":"启用遥测数据收集","Enable Terminal Sandbox":"启用终端沙盒","Enable Text Selection":"启用文本选择","Enable browser agent":"启用浏览器智能体","Enable fine-grained GitHub permissions and define the org, repository, and resource-level access the agent is allowed to use.":"启用细粒度 GitHub 权限，并定义允许智能体使用的组织、仓库及资源级访问范围。","Enable macOS Permissions":"启用 macOS 权限","Enable notifications for agent":"启用智能体通知","Enable sandbox mode":"启用沙盒模式","Enable sounds for agent":"启用智能体提示音","Enable telemetry":"启用遥测","Enable telemetry in Settings before changing per-conversation telemetry.":"请先在设置中启用遥测，再修改单对话遥测设置。","Enable terminal sandbox":"启用终端沙盒","Enable the plugin to sign in.":"请先启用插件再登录。","Enable this plugin to manage its accounts.":"启用此插件以管理其关联账号。","Enabled":"已启用","Enabling...":"正在启用...","End Voice mode":"结束语音模式","Enforce settings that prevent the agent from autonomously running targeted exploits and require human review for all agent actions. Visit antigravity.google/docs/strict-mode for details.":"强制启用安全限制，防止智能体自主运行高风险操作，并要求所有智能体操作均经过人工审核。详情请访问 antigravity.google/docs/strict-mode。","Enjoy the reset!":"尽情享用重置额度！","Enjoy the reset! Happy holidays.":"尽情享用重置额度！节日快乐。","Enter API key":"输入 API 密钥","Enter URL pattern...":"输入网址匹配规则...","Enter [user@]host[:port], or pick a host from your SSH config.":"输入 [user@]host[:port]，或从 SSH 配置文件中选择主机。","Enter [user@]host[:port], or pick a host from your SSH config. Then create the project in its window.":"输入 [user@]host[:port]，或从 SSH 配置文件中选择主机，随后可在其窗口中创建项目。","Enter a URL (e.g. http://localhost:8080)":"输入网址（例如 http://localhost:8080）","Enter a URL above to open a tab here, attach an open tab from this window, or place it side-by-side with Split View.":"在上方输入 URL 以在此打开标签页、附加当前窗口中的已打开标签页，或使用分屏并排显示。","Enter a name for each header.":"请为每个请求头填写名称。","Enter a prompt for the agent to run...":"输入要让智能体运行的提示词...","Enter a public domain name. IP addresses, localhost, and internal hostnames are not supported.":"请输入公网域名，不支持 IP 地址、localhost 或内网主机名。","Enter a side question after /btw":"在 /btw 后输入追问内容","Enter a valid URL that starts with https://":"请输入以 https:// 开头的有效 URL","Enter a valid public domain name without wildcards (for example, company.example.com).":"请输入不含通配符的有效公网域名（例如 company.example.com）。","Enter a valid public https:// server URL without credentials, backslashes, or \"..\" path segments (for example, https://server.example.com/mcp).":"请输入有效的公网 https:// 服务器 URL，不能包含凭据、反斜杠或 \"..\" 路径段（例如 https://server.example.com/mcp）。","Enter always submits. This adds a second shortcut.":"Enter 键始终用于发送消息，此项可添加第二个发送快捷键。","Enter authorization code...":"输入授权码...","Enter automation name...":"输入自动化任务名称...","Enter command (e.g., git, blaze)...":"输入命令（例如 git、blaze）...","Enter command...":"输入命令...","Enter device name...":"输入设备名称...","Enter directory path...":"输入目录路径...","Enter file or directory path...":"输入文件或目录路径...","Enter only the domain name without https://, a port, a path, or query parameters (for example, company.example.com).":"请仅输入域名，不要包含 https://、端口、路径或查询参数（例如 company.example.com）。","Enter project name...":"输入项目名称...","Enter scheduled task name...":"输入计划任务名称...","Enter target...":"输入目标...","Enter the configuration values this MCP server needs. Saving restarts the server with them.":"输入此 MCP 服务器所需的配置项，保存后将使用新配置重启服务器。","Enter the required configuration values to install this MCP server.":"输入安装此 MCP 服务器所需的配置项。","Enter to Send":"按 Enter 发送","Enter to send":"按 Enter 发送","Enter tool name or server...":"输入工具名称或服务器...","Enter value":"输入值","Enter your feedback here...":"在此输入你的反馈...","Enterprise":"企业版","Enterprise Gateway":"企业网关","Env var":"环境变量","Environment":"运行环境","Environment Setup Script":"环境初始化脚本","Environment Variable":"环境变量","Environment error":"环境错误","Environment variables":"环境变量","Environments":"运行环境","Equalize Split Panes":"均分拆分面板","Error fetching MCP prompt":"获取 MCP 提示词出错","Europe":"欧洲","Event":"事件","Event-driven":"事件触发","Events":"事件","Every command requires approval.":"每条命令都需要你的批准。","Every day":"每天","Every hour":"每小时","Every marketplace you can browse. Removing one leaves anything you installed from it installed.":"这里列出你可以浏览的所有插件市场。移除某个市场不会卸载你已从中安装的内容。","Every week":"每周","Everything here is handled. Switch back to All to see the rest of your stream.":"此处事项已全部处理。切回“全部”可查看其余动态。","Excluded":"已排除","Execute URLs":"执行操作的网址","Execution":"执行","Execution Identity":"执行身份","Executor Model":"执行模型","Existing thread found":"找到已有话题","Existing thread match":"匹配到已有话题","Exit inspect element mode (Esc)":"退出元素选择模式 (Esc)","Exit side-by-side mode and restore layout":"退出并排模式并恢复布局","Exit split":"退出分屏","Expand":"展开","Expand 1 earlier update":"展开 1 条较早状态更新","Expand All Folders":"展开所有文件夹","Expand Diffs":"展开所有差异","Expand Plugins":"展开插件","Expand Questionnaire":"展开问卷","Expand final result screenshot":"展开最终结果截图","Expand full view":"展开完整视图","Expand media (i)":"展开媒体 (i)","Expand message":"展开消息","Expand panel":"展开面板","Expand questionnaire":"展开问卷","Expand queued messages":"展开排队消息","Expand table":"展开表格","Expand video":"展开视频","Expanded table":"已展开表格","Expected behavior":"预期行为","Experimental":"实验性","Expired · Action not taken":"已过期 · 未执行操作","Explain and Fix in Current Conversation":"在当前对话中解释并修复","Explore other marketplace customizations":"探索市场中的其他自定义配置","Explore other marketplace plugins":"探索更多市场插件","Export artifact":"导出产物","Extensions":"扩展","External":"外部用户","External Browser":"外部浏览器","External tools the agent can call via Model Context Protocol.":"智能体可通过模型上下文协议（MCP）调用的外部工具。","Extra":"超高","Extra High":"极高","Failed":"已失败","Failed to accept invitation.":"接受邀请失败。","Failed to add bundle.":"添加插件套装失败。","Failed to add bundle. Please try again.":"添加插件套装失败，请重试。","Failed to cancel task":"取消任务失败","Failed to decline invitation.":"拒绝邀请失败。","Failed to delete API key. Please try again.":"删除 API 密钥失败，请重试。","Failed to delete credential.":"删除凭据失败。","Failed to fetch diffs":"获取代码差异失败","Failed to fetch events":"获取事件失败","Failed to load MCP servers":"加载 MCP 服务器失败","Failed to load audio":"音频加载失败","Failed to load diff contents.":"加载差异内容失败。","Failed to load marketplace bundles. Please try again.":"加载市场插件套装失败，请重试。","Failed to load media.":"加载媒体失败。","Failed to load more plugins. Please try again.":"加载更多插件失败，请重试。","Failed to load plugin. Please try again.":"加载插件失败，请重试。","Failed to load plugins":"加载插件失败","Failed to load plugins. Please try again.":"加载插件失败，请重试。","Failed to load video":"视频加载失败","Failed to load your customizations. Please try again.":"加载自定义配置失败，请重试。","Failed to load your plugins. Please try again.":"加载插件失败，请重试。","Failed to open MCP config file":"打开 MCP 配置文件失败","Failed to parse settings. Fix and restart.":"解析设置失败，请修复后重启。","Failed to refresh credentials":"刷新凭据失败","Failed to reset API key. Please try again.":"重置 API 密钥失败，请重试。","Failed to reveal file in native file manager":"无法在系统文件管理器中显示文件","Failed to save API key. Please try again.":"保存 API 密钥失败，请重试。","Failed to save configuration.":"保存配置失败。","Failed to save credential.":"保存凭据失败。","Failed to start sign-in":"发起登录失败","Failed to update permissions. Please try again.":"更新权限失败，请重试。","Failed to update the bundle.":"更新插件套装失败。","Failed to update the bundle. Please try again.":"更新插件套装失败，请重试。","Fast":"快速","Feature Environment Override":"功能环境模拟覆盖","Feature Request":"功能建议","Featured":"精选推荐","Feedback Type":"反馈类型","Feeds":"动态","Fetch marketplace":"获取插件市场","Fetching...":"正在获取...","Fewer than 100 users":"少于 100 名用户","Fig share":"Fig 共享","File":"文件","File Access Rules":"文件访问规则","File Permissions":"文件权限","File Picker":"文件选择器","File Reads":"文件读取","File Writes":"文件写入","File access rules":"文件访问规则","File attachments are not supported in this conversation. Remove attached files to send.":"此对话不支持文件附件，请移除已添加的文件后再发送。","File changes before the fork point can't be reverted because they belong to the original conversation.":"分叉点之前的文件修改属于原对话，无法回退。","File reads":"文件读取","File writes":"文件写入","Files":"文件","Files Changed":"已修改文件","Files and resources in cloud workspaces":"云端工作区中的文件与资源","Files modified by the agent in this conversation":"当前对话中由智能体修改的文件","Files, folders, and repositories you connect are accessible to your agent in this project, including during background or scheduled runs.":"你关联的文件、文件夹和代码仓库可供此项目中的智能体访问（包括后台任务或定时运行期间）。","Fill":"铺满","Filter":"筛选","Filter agents":"筛选智能体","Filter agents…":"筛选智能体…","Filter and Sort":"筛选与排序","Filter feed":"筛选动态","Filter files":"筛选文件","Filter files...":"筛选文件...","Filter plugins":"筛选插件","Filter resources...":"筛选资源...","Filter rows":"筛选行","Filter rows...":"筛选行...","Filters":"筛选","Final result":"最终结果","Final result screenshot":"最终结果截图","Finalizing transcription...":"正在完成语音转写...","Finalizing transcription…":"正在完成语音转写…","Finalizing...":"正在完成...","Finalizing…":"正在收尾…","Find References":"查找引用","Find in Conversation":"在对话中查找","Find in Pane":"在面板中查找","Finish signing in in your browser":"请在浏览器中完成登录","Finish signing in in your browser.":"请在浏览器中完成登录。","Fires after a tool step completes.":"在工具步骤完成后触发。","Fires after tool calls finish.":"在工具调用结束后触发。","Fires before a tool step executes.":"在工具步骤执行前触发。","Fires before the model is called.":"在调用模型前触发。","Fires when the execution loop terminates.":"在执行循环结束时触发。","Fit to Page":"适应页面","Fit to Width":"适应宽度","Five Hour Limit Remaining":"五小时剩余额度","Fix with Agent":"通过智能体修复","Flags come from Mendel experiments and from the host app. Overrides are local to this browser and change how every feature gated on the flag resolves. Some features are only read at startup — reload the window if a change does not take effect.":"实验开关来自 Mendel 实验和宿主应用。覆盖项仅在当前客户端本地生效，并会改变依赖该开关的所有功能行为。部分功能仅在启动时读取配置——若修改未生效，请重新加载窗口。","Floating chat input":"悬浮对话输入框","Focus Input":"聚焦输入框","Focus this tile":"放大此视图","Folder":"文件夹","Folder doesn't exist":"文件夹不存在","Folder is nested too deeply":"文件夹嵌套层级过深","Folder where files downloaded in the built-in browser are saved.":"内置浏览器下载文件的保存文件夹。","Folders":"文件夹","Folders cannot be attached":"无法附加文件夹","Folders these agents can access.":"这些智能体可访问的文件夹。","Font":"字体","Font Size":"字体大小","Font size":"字体大小","For Antigravity Business consumption options, see":"有关 Antigravity 企业版用量计费选项，请参阅","For Me":"个人使用","For My Team":"团队共享","For Turn":"按轮次","For example: Morning bug summary":"例如：晨间缺陷汇总","For example: every morning, summarize new bugs assigned to me and anything that changed overnight.":"例如：每天早上汇总新指派给我的缺陷以及夜间发生的所有变更。","Foreground":"前景","Foreground action":"前台操作","Fork":"创建分支 (Fork)","Fork Conversation":"创建对话分支","Fork in Current Folder":"在当前文件夹中分叉","Fork in New Git Worktree":"在新的 Git 工作树中分叉","Fork in New Sandbox":"在新沙盒中分叉","Forked conversation":"分支对话","Forked from":"分支自","Forward":"前进","Forwards Antigravity lifecycle hooks to Vibe Island.":"将 Antigravity 生命周期钩子转发至 Vibe Island。","Found in This Workspace":"在此工作区中发现","Free":"剩余可用","Free users and Google AI Plus users receive the minimum base limits on Antigravity. You can upgrade to Google AI Pro or above to receive higher rate limits.":"免费用户和 Google AI Plus 用户在 Antigravity 上享有最低基础限额。你可以升级至 Google AI Pro 或更高方案以获享更高速率限额。","Frequency":"执行频率","Friday":"周五","From a plugin":"来自插件","From settings":"来自设置","Full Logs":"完整日志","Full interface for coding, developer tools, and managing agents.":"面向编程、开发者工具与智能体管理的完整界面。","Full machine":"整机访问","Gemini API Key":"Gemini API 密钥","Gemini API key":"Gemini API 密钥","Gemini API key status is unavailable.":"Gemini API 密钥状态不可用。","Gemini Enterprise":"Gemini Enterprise","Gemini Enterprise Quota":"Gemini Enterprise 配额","Gemini Models":"Gemini 模型","Gemini limits":"Gemini 配额","Gemini platform API":"Gemini 平台 API","Gemini quota reset":"Gemini 配额重置","General":"通用","General Feedback":"一般反馈","Generate a one-time pairing code or QR link to connect another device.":"生成一次性配对码或二维码链接，以连接另一台设备。","Generate new code":"生成新配对码","Generates or edits images from a brief and replies with the saved file paths.":"根据描述生成或编辑图片，并返回保存后的文件路径。","Generations":"生成次数","Get API key":"获取 API 密钥","Get More AI Credits":"获取更多 AI 点数","Get access through my organization":"通过组织获取访问权限","Get started":"开始使用","Getting started with Google Antigravity":"Google Antigravity 入门指南","Git ref":"Git 引用","Git-on-Borg repository used when creating a new Cog workspace from your initial prompt (e.g., chromium/src or android/platform/superproject).":"根据初始提示词创建新 Cog 工作区时使用的 Git-on-Borg 仓库（例如 chromium/src 或 android/platform/superproject）。","GitHub Permissions":"GitHub 权限","GitHub Policies":"GitHub 策略","Give Feedback":"提交反馈","Give each Best of N fork a full clone of your workspace, including its local commit history. Choosing a winner then gives your workspace that fork's state, so the commits it made are kept. Forks take longer to create than the default CitC clone.":"为每个 Best of N 分支提供包含本地提交历史的完整工作区克隆。选择胜出分支后将保留其状态与提交记录，但创建耗时比默认的 CitC 克隆更长。","Give each Best of N fork its own clone of your Git repository instead of a copy-on-write overlay. Each fork is then a real repository, so commits it makes are kept when you choose it as the winner. Forks take longer to create, and the wait grows with the size of your repository.":"为每个 Best of N 分支提供独立的完整 Git 仓库克隆，而非写时复制覆盖层。选择胜出分支后会保留其提交记录，但创建耗时随仓库大小增加。","Give each Best of N fork its own clone of your Git repository instead of a copy-on-write overlay. Each fork is then a real repository, so commits it makes are kept when you choose it as the winner. Forks take longer to create, and the wait grows with the size of your repository. See go/jetski-best-of-n.":"为每个 Best of N 分支提供独立的完整 Git 仓库克隆，而非写时复制覆盖层。选择胜出分支后会保留其提交记录，但创建耗时随仓库大小增加。","Give the agent awareness of lint errors created by its edits so it can fix them without explicit prompting.":"让智能体感知其编辑引入的 Lint 错误，并在无需提示的情况下自动修复。","Global":"全局","Global Permissions":"全局权限","Go Back":"后退","Go Back in Pane":"在面板中后退","Go Forward":"前进","Go Forward in Pane":"在面板中前进","Go to Accounts":"前往账号设置","Goals":"目标","Good Response":"回答不错","Good to see you. What's next?":"很高兴见到你，接下来做什么？","Good voice call":"语音通话体验良好","Google (internal)":"Google（内部）","Google AI Plus users receive the minimum base limits on Antigravity. You can upgrade to Google AI Pro or above to receive higher rate limits.":"Google AI Plus 用户在 Antigravity 上享有最低基础限额。你可以升级至 Google AI Pro 或更高方案以获享更高速率限额。","Google Antigravity Terms of Service":"Google Antigravity 服务条款","Google Cloud Project ID":"Google Cloud 项目 ID","Google Drive":"Google 云端硬盘","Google One Referral":"Google One 推荐计划","Google Privacy Policy":"Google 隐私权政策","Google3 Configuration":"Google3 配置","Got it":"知道了","Grand Total":"总计","Grant create, update, or delete access to specific branches.":"授予对特定分支的创建、更新或删除权限。","Grant one-time administrator access":"授予一次性管理员权限","Grant permission":"授予权限","Grant read access to workflow runs and allow dispatching workflows on specific files and refs.":"授予工作流运行记录的读取权限，并允许在指定文件和分支引用上触发工作流。","Grant the selected actions on the listed branch names — a comma-separated list like main, dev, prod (glob patterns like fix-* allowed), or * for all.":"对所列分支名称授予选定操作权限——以逗号分隔（如 main, dev, prod，支持 fix-* 等通配符），输入 * 表示全部。","Grant the selected actions on the listed issue numbers — a comma-separated list like 1, 2, 3, or * for all.":"对所列 Issue 编号授予选定操作权限——以逗号分隔（如 1, 2, 3），输入 * 表示全部。","Grant the selected actions on the listed pull request numbers — a comma-separated list like 1, 2, 3, or * for all.":"对所列 PR 编号授予选定操作权限——以逗号分隔（如 1, 2, 3），输入 * 表示全部。","Granted ✓":"已授权 ✓","Grid":"网格","Group By":"分组方式","Group name":"分组名称","Guidelines for interacting with GitHub and request permissions from the user when commands fail due to restrictions in the agent environment.":"与 GitHub 交互的指南，当命令因智能体环境限制而失败时向用户请求权限。","HTML viewer":"HTML 查看器","Happy holidays.":"节日快乐。","Having trouble signing in?":"登录遇到问题？","Having trouble? Let us know":"遇到问题？请告诉我们","Header name":"请求头名称","Header names can't contain spaces or characters like : ( ) or @.":"请求头名称不能包含空格或 : ( ) @ 等字符。","Help us improve Antigravity.":"帮助我们改进 Antigravity。","Here's how uploaded files, attachments, and connected resources work in your cloud environment":"上传的文件、附件与已关联资源在云端环境中的工作方式如下","Here's how you and your agents work together":"了解你与智能体的协作方式","Hey there, what should we build today?":"你好，今天我们要构建什么？","Hidden by policy":"已按策略隐藏","Hidden by the preview policy.":"已按预览策略隐藏。","Hidden hosts":"已隐藏的主机","Hide":"隐藏","Hide API key":"隐藏 API 密钥","Hide Seasonal Touches":"隐藏节日装饰","Hide advanced":"隐藏高级信息","Hide all":"全部隐藏","Hide breakdown":"收起明细","Hide dismissed options":"隐藏已关闭的选项","Hide earlier steps":"隐藏较早步骤","Hide from Sidebar":"从侧边栏隐藏","Hide from this list":"从此列表中隐藏","Hide holiday hat":"隐藏节日礼帽","Hide link previews":"隐藏链接预览","Hide matching messages list":"隐藏匹配消息列表","Hide name and email":"隐藏姓名和邮箱","Hide snow":"隐藏雪花特效","Hide tools":"收起工具","Hide your name, email, and profile photo from the greeting, settings, and feedback screens.":"在问候语、设置和反馈界面中隐藏你的姓名、邮箱和头像。","High":"高","High-stakes browser action":"高风险浏览器操作","Higher limits on AI Pro":"AI Pro 享更高额度","Higher limits on AI Ultra":"AI Ultra 享更高额度","Holiday gift":"节日好礼","Holiday reset gift":"节日额度重置礼","Honors standard VS Code shortcuts without collisions (e.g. Ctrl+L Focus Input, Ctrl+Shift+L New Conversation, Ctrl+Shift+A Picker, Ctrl+Shift+, Settings).":"保留无冲突的标准 VS Code 快捷键（例如 Ctrl+L 聚焦输入框、Ctrl+Shift+L 新建对话、Ctrl+Shift+A 选择器、Ctrl+Shift+, 设置）。","Honors standard VS Code shortcuts without collisions (e.g. ⌘L Focus Input, ⌘⇧L New Conversation, ⌘⇧A Picker, ⌘⇧, Settings).":"保留无冲突的标准 VS Code 快捷键（例如 ⌘L 聚焦输入框、⌘⇧L 新建对话、⌘⇧A 选择器、⌘⇧, 设置）。","Hook commands could not be loaded for preview.":"无法加载钩子命令以供预览。","Hook will only trigger if the tool name matches run_command or view_file.":"仅当工具名称匹配 run_command 或 view_file 时触发钩子。","Hook will only trigger if the tool name matches run_command.":"仅当工具名称匹配 run_command 时触发钩子。","Hook will only trigger if the tool name starts with browser_.":"仅当工具名称以 browser_ 开头时触发钩子。","Hook will trigger if any tool is executed.":"执行任意工具时均触发钩子。","Hook with this name already exists":"已存在同名钩子","Hooks":"钩子（Hooks）","Hooks run local commands automatically during agent lifecycle events with access to conversation context.":"钩子会在智能体生命周期事件中自动运行本地命令，并可访问对话上下文。","Hooks run local commands automatically during agent lifecycle events with access to conversation context. Review commands before installing.":"钩子会在智能体生命周期事件中自动运行本地命令，并可访问对话上下文。请在安装前仔细审查命令。","Host":"主机","Host Endpoint":"主机端点","Host Environment":"宿主环境","Hosted remote agents are disabled by your organization administrator.":"托管远程智能体已被组织管理员禁用。","Hosted remote agents are temporarily unavailable because your organization policy could not be verified. Please try again.":"由于无法验证组织策略，托管远程智能体暂时不可用，请重试。","How loud Antigravity's voice is.":"调节 Antigravity 语音的音量大小。","How should it start?":"触发方式","How this feature would help you and other users":"该功能将如何帮助你和其他用户","How this server appears in your list of MCP servers. You can change the suggested name.":"此服务器在 MCP 服务器列表中的显示名称，你可以修改建议名称。","How to manage and create plugins — namespaced bundles of skills, agents, rules, MCP servers and hooks that install, enable and disable as a single unit. Use this skill when the user wants to enable, disable, install or uninstall a plugin, when they want to create a new plugin, or when a new customization should be packaged into a plugin rather than left loose. Also triggered by the /plugin slash command. Don't use for the underlying customization system itself — discovery roots, loading priority, or authoring a standalone skill, agent, rule, hook or MCP server outside a plugin; see the customizations guide skill for those.":"管理和创建插件（Plugins）的指南——插件是将技能、智能体、规则、MCP 服务器和钩子打包为统一命名空间的扩展包，可整体安装、启用和禁用。当需要启用/禁用/安装/卸载插件或打包新插件时使用，也可通过 /plugin 命令触发。","How to render rich interactive HTML widgets inline in the chat or as standalone artifacts. Use this skill when you want to show the user diagrams, data visualizations, interactive controls, educational walkthroughs, or any rich visual content beyond plain text and markdown.":"在对话内嵌或作为独立产物渲染丰富交互式 HTML 组件的指南。适用于展示图表、数据可视化、交互控件、交互式演示以及超出纯文本与 Markdown 的可视化内容。","How to write and run a dynamic workflow script with the `run_workflow` tool: a Python script that orchestrates many agents with `agent`, `parallel`, `pipeline`, and `phase`. Use when a task splits into many independent or staged pieces of agent work (fan out over files, modules, bugs, or review angles, then aggregate), or when the user asks for a workflow. Don't use for a single delegated task (use a subagent) or for legacy workflow files (see migrate-workflows).":"如何使用 `run_workflow` 工具编写并运行动态工作流脚本：通过 Python 脚本使用 `agent`、`parallel`、`pipeline` 和 `phase` 编排多个智能体。适用于将任务拆分为多个独立或分阶段的子任务并发执行后汇总的场景。","I have a Gemini Enterprise plan or a Google Cloud project":"我已有 Gemini Enterprise 套餐或 Google Cloud 项目","Idle":"空闲","Idle Conversations":"空闲对话","If you add multiple accounts, MCP servers use the one marked Default.":"如果添加了多个账号，MCP 服务器将使用标记为“默认”的账号。","If your server requires an OAuth redirect URI, register:":"如果服务器需要配置 OAuth 回调地址（Redirect URI），请登记：","Image viewer":"图片查看器","Import":"导入","Import complete":"导入完成","Import could not be completed. Review your selection and try again.":"无法完成导入。请检查所选内容后重试。","Import from Chrome":"从 Chrome 导入","Import from another AI app":"从其他 AI 应用导入","Import more":"继续导入","Import selected":"导入所选项","Import to Antigravity":"导入到 Antigravity","Importing…":"正在导入…","Imports recent local chats from the last 30 days (up to 50).":"导入过去 30 天内的近期本地对话（最多 50 个）。","In 1 hour":"1 小时后","In 3 hours":"3 小时后","In chat":"在对话中查看","In progress":"进行中","In thread":"在话题中","Inbox":"收件箱","Inbox Mode":"收件箱模式","Include Jetski Default Customizations":"包含默认自定义项","Include default customizations, such as default skills.":"包含默认自定义配置（例如内置技能）。","Include default plugins, such as default skills.":"包含默认插件（如默认技能）。","Included with plugin":"随插件附带","Inherit Editor":"跟随编辑器","Inherit Global":"继承全局设置","Inherits your Global Permissions when working in these conversations.":"在这些对话中工作时继承全局权限设置。","Inherits your Global Permissions when working in this project.":"在此项目中工作时继承全局权限设置。","Initializing...":"正在初始化...","Inline Actions":"内联快捷操作","Input":"输入","Input Box":"输入框","Input device for voice mode and dictation.":"用于语音模式和语音听写的输入设备。","Insert emoji":"插入表情","Insert into main conversation":"插入主对话","Inspect":"查看","Inspect element to comment":"选择页面元素添加评论","Inspect live bindings or record custom key chords filtered to":"查看实时按键绑定，或录制筛选为","Install":"安装","Install this plugin to see the commands it adds, along with its skills, agents and MCP servers.":"安装此插件即可查看其添加的命令，以及包含的技能、智能体和 MCP 服务器。","Installed":"已安装","Installed MCP Servers":"已安装的 MCP 服务器","Installed plugins sync with Antigravity app.":"已安装的插件将与 Antigravity 应用同步。","Installed plugins sync with Antigravity remote.":"已安装的插件将与 Antigravity 远程环境同步。","Installed separately":"已单独安装","Installing":"正在安装","Installing...":"正在安装...","Instructions":"执行指令","Instructions and tools":"指令与工具","Interactive guide to design and create a scheduled background automation. Use this skill when the user wants to create an automated or recurring scheduled task (e.g. \"summarize my emails every morning\", \"every Monday send me a to-do list\"). Also triggered by the /automation slash command.":"设计和创建后台定时自动化任务的交互式指南。当你需要创建自动运行或周期性计划任务（例如“每天早上汇总邮件”、“每周一发送待办列表”）时使用，也可通过 /automation 命令触发。","Interface Layout":"界面布局","Interrupt":"立即中断","Interrupt the agent and send immediately.":"中断智能体当前操作并立即发送。","Interrupted":"已中断","Invalid Media":"无效的媒体文件","Invite a Friend":"邀请好友","Issue creation":"创建 Issue","Issues":"议题（Issues）","It was already sent or couldn't be removed from the queue.":"该消息已发送或无法从队列中移除。","JJ worktree":"JJ 工作树","Join the Google Chat space":"加入 Google Chat 交流空间","Joining…":"正在加入…","Jump to Next Prompt":"跳转到下一条提示词","Jump to Previous Prompt":"跳转到上一条提示词","Keep In Menu Bar":"保留在菜单栏","Keep Open":"保持打开","Keep in menu bar":"保留在菜单栏","Keep running conversations in a separate Working section instead of in the Inbox.":"将运行中的对话保留在独立的“进行中”分组中，而不放在收件箱里。","Keep the app accessible from the menu bar and running in the background when all windows are closed.":"关闭所有窗口后，应用仍在后台运行，可从菜单栏访问。","Keeps your checkout untouched":"保持当前检出目录不受影响","Kept outside your environment and sent only on requests to allowed hosts.":"保存在环境之外，仅在向允许的主机发起请求时附带发送。","Key is required.":"键名为必填项。","Keybinding Scheme":"快捷键方案","Keyboard Shortcuts":"快捷键","Keyboard shortcuts":"键盘快捷键","Keyboard shortcuts for quick navigation and control.":"用于快速导航和控制的键盘快捷键。","Kill Terminal":"终止终端","Knowledge Work":"知识工作","Labs":"实验室功能","Language":"语言","Last Activity":"最近活动","Last Prompt":"最近提问","Last Updated":"最近更新","Last Used":"上次使用","Last Workspace":"上次使用的工作区","Last run":"上次运行","Launching the browser...":"正在启动浏览器...","Layout":"布局","Layout Controls":"布局控制","Learn more":"了解更多","Learn more about":"进一步了解","Learn more.":"了解更多。","Leave a comment":"添加评论","Leaving Soon":"即将停用","Legacy Dark":"经典深色","Legacy Light":"经典浅色","Legal Help":"法律帮助","Let the agent access past conversations to inform its responses.":"允许智能体参考过往对话记录以提供更准确的回复。","Let the agent use browser tools to open URLs, read web pages, and interact with browser content. This gives the agent access to important (and often critical) knowledge and methods of validation, but any browser integration does increase exposure to external malicious parties for security exploits.":"允许智能体使用浏览器工具打开网址、读取网页并与页面内容交互。这能让智能体获取关键信息并验证结果，但浏览器集成也会增加潜在的外部安全风险。","Let your remote agent conversations run commands on this computer using your local terminal permissions and sandbox settings.":"允许你的远程智能体对话使用本地终端权限和沙箱设置在此电脑上运行命令。","Let's tailor the experience for you. What best describes your work?":"我们想根据你的工作调整使用体验。哪一项最符合你的工作？","License Required":"需要许可证","Light":"浅色","Light Mode":"浅色模式","Light Theme":"浅色主题","Light and precise":"轻快精准","Link Settings":"链接设置","Link copied to clipboard":"链接已复制到剪贴板","Links":"链接","Listed in Your Config":"已在配置文件中列出","Listening. Ask anything.":"正在聆听，尽管提问。","Live":"实时画面","Live browser":"实时浏览器","Live preview unavailable":"实时预览不可用","Load more results":"加载更多结果","Load older":"加载更早消息","Load older messages":"加载更早的消息","Loaded older messages":"已加载更早的消息","Loading Chrome profiles…":"正在加载 Chrome 配置文件…","Loading Chrome sites…":"正在加载 Chrome 站点…","Loading Hosts…":"正在加载主机…","Loading MCP servers...":"正在加载 MCP 服务器...","Loading PDF viewer":"正在加载 PDF 查看器","Loading Remote Control QR code…":"正在加载远程控制二维码…","Loading Repositories…":"正在加载代码仓库…","Loading apps...":"正在加载应用...","Loading available plugins...":"正在加载可用插件...","Loading branches…":"正在加载分支…","Loading bundles...":"正在加载插件套装...","Loading connectors…":"正在加载连接器…","Loading cookies…":"正在加载 Cookie…","Loading custom agents...":"正在加载自定义智能体...","Loading customizations...":"正在加载自定义配置...","Loading events...":"正在加载事件...","Loading hooks...":"正在加载钩子...","Loading hosts…":"正在加载主机…","Loading installed plugins...":"正在加载已安装插件...","Loading licenses...":"正在加载许可证...","Loading logs...":"正在加载日志...","Loading marketplaces…":"正在加载插件市场…","Loading media…":"正在加载媒体…","Loading messages…":"正在加载消息…","Loading models...":"正在加载模型...","Loading more results…":"正在加载更多结果…","Loading newer messages…":"正在加载更新消息…","Loading older messages…":"正在加载更早的消息…","Loading open threads and recent activity...":"正在加载进行中的话题和近期动态...","Loading plugins...":"正在加载插件...","Loading preview…":"正在加载预览…","Loading remote computer permissions…":"正在加载远程电脑权限…","Loading resources...":"正在加载资源...","Loading runs…":"正在加载运行记录…","Loading skills…":"正在加载技能…","Loading subagent...":"正在加载子智能体...","Loading token usage...":"正在加载 Token 占用...","Loading what the agent wants to do…":"正在加载智能体计划执行的操作…","Loading workspace customizations...":"正在加载工作区自定义配置...","Loading workspace plugins...":"正在加载工作区插件...","Loading worktrees...":"正在加载工作树...","Loading...":"正在加载...","Loading…":"正在加载…","Local":"本地","Local Checkout":"本地检出目录","Local Chrome":"本地 Chrome","Local Permissions":"本地权限","Local Windows environment":"本地 Windows 环境","Local agents are disabled by your organization administrator.":"本地智能体已被你的组织管理员禁用。","Local chats":"本地对话","Local only":"仅限本地","Location:":"区域：","Locked while grouped by Status":"按状态分组时已锁定","Logs each telemetry event to the browser's DevTools console as it fires, with the click or key that caused it. Stays on across reloads until you turn it off.":"在每个遥测事件触发时将其连同触发点击或按键打印到 DevTools 控制台，重新加载后依然保持开启。","Low":"低","MCP Authentication Error:":"MCP 身份验证错误：","MCP Configuration Error:":"MCP 配置错误：","MCP Install Error:":"MCP 安装错误：","MCP Restart Error:":"MCP 重启错误：","MCP Servers":"MCP 服务器","MCP Servers Disabled":"MCP 服务器已禁用","MCP Tools":"MCP 工具","MCP config file already exists. Try again.":"MCP 配置文件已存在，请重试。","MCP config file contains invalid JSON. Fix the file and try again.":"MCP 配置文件包含无效的 JSON，请修复后重试。","MCP server error":"MCP 服务器错误","MCP servers":"MCP 服务器","MCP servers are disabled by your organization's administrator.":"MCP 服务器已被组织管理员禁用。","MCP servers are unavailable until your organization's policy loads.":"在组织策略加载完成前，MCP 服务器暂不可用。","Machine":"运行机器","Make default":"设为默认","Manage":"管理","Manage API Key":"管理 API 密钥","Manage Antigravity app settings.":"管理 Antigravity 应用设置。","Manage Hooks":"管理钩子（Hooks）","Manage License":"管理许可证","Manage Skills":"管理技能","Manage and delete your data anytime":"随时管理和删除你的数据","Manage and revisit your past agent sessions.":"管理和回顾过往的智能体对话记录。","Manage fine-grained permissions for GitHub.":"管理 GitHub 的细粒度访问权限。","Manage hooks":"管理钩子","Manage marketplaces…":"管理插件市场…","Manage permissions":"管理权限","Manage project agent settings and permissions.":"管理项目智能体设置与权限。","Manage project folders and settings.":"管理项目文件夹与设置。","Manage project folders, agent settings, and permissions.":"管理项目文件夹、智能体设置与权限。","Manage project resources and settings.":"管理项目资源与设置。","Manage project resources, agent settings, and permissions.":"管理项目资源、智能体设置与权限。","Manage project settings.":"管理项目设置。","Manage workspace agent settings and permissions.":"管理工作区智能体设置与权限。","Manage workspace folders and settings.":"管理工作区文件夹与设置。","Manage workspace folders, agent settings, and permissions.":"管理工作区文件夹、智能体设置与权限。","Manage workspace resources and settings.":"管理工作区资源与设置。","Manage workspace resources, agent settings, and permissions.":"管理工作区资源、智能体设置与权限。","Manage workspace settings.":"管理工作区设置。","Manage your conversations from the companion website.":"从配套网页端管理你的对话。","Manage your keybinding scheme and customize shortcuts in VS Code.":"管理快捷键方案并在 VS Code 中自定义快捷键。","Manage your model quota and credits.":"管理模型配额和点数。","Manage your notification preferences.":"管理你的通知偏好设置。","Manage your plan, credentials, and general preferences.":"管理你的套餐、凭据和通用偏好设置。","Manage your plan, model quota, and credits.":"管理你的订阅方案、模型配额与 AI 点数。","Managed by Enterprise Gateway":"由企业网关管理","Managed by application menu":"由应用菜单管理","Managed by plugin":"由插件管理","Managed by the Memory plugin. Disable the plugin to turn off or switch to built-in Memory.":"当前由 Memory 插件管理。禁用该插件后可关闭或切换至内置记忆。","Managed by your organization.":"由你的组织管理。","Manager Error":"管理器错误","Manifest Changes":"清单变更","Manual Order":"手动排序","Manually customize individual settings.":"手动自定义各项设置。","Mark All as Read":"全部标为已读","Mark Read":"标为已读","Mark This Conversation as Read":"将此对话标为已读","Mark This Conversation as Unread":"将此对话标为未读","Mark Unread":"标为未读","Mark as Read":"标为已读","Mark as Unread":"标为未读","Mark done":"标为已完成","Markdown Artifact Width":"Markdown 产物宽度","Markdown artifact width":"Markdown 产物宽度","Marked 1 conversation as read":"已将 1 个对话标为已读","Marked done":"已标为已完成","Marketing Emails":"营销邮件","Marketing emails":"营销邮件","Marketplace":"插件市场","Marketplace address":"插件市场地址","Marketplace installs aren't available remotely. Open this chat on the paired computer to add this plugin.":"远程端暂不支持从市场安装插件。请在已配对的电脑上打开此对话以添加该插件。","Marketplaces":"插件市场","Matcher:":"匹配规则：","Max":"最高","Maximize":"最大化","Maximize Width":"最大化宽度","Mcp Tools":"MCP 工具","Media":"媒体文件","Media details":"媒体详情","Medium":"中","Member":"成员","Memory":"记忆","Mentioned":"提及了你","Mentions":"提及 (@)","Merge Conflict":"合并冲突","Message delivery failed":"消息发送失败","Message link copied":"已复制消息链接","Message not sent":"消息未发送","Message subagent, @ to mention":"向子智能体发送消息，输入 @ 引用内容","Message subagent, @ to mention, / for actions":"向子智能体发送消息，输入 @ 引用内容，输入 / 执行操作","Messages now send immediately. Configure in settings. Instead of queueing, try asking the agent to do something after the current task.":"消息现改为立即发送（可在设置中配置）。如需延后执行，可改在提示词中要求智能体在当前任务完成后处理。","Microphone":"麦克风","Microphone blocked":"麦克风已被禁用","Microphone blocked in browser site settings.":"已在浏览器站点设置中禁用麦克风。","Microphone blocked in system settings.":"已在系统设置中禁用麦克风。","Microphone didn't respond.":"麦克风无响应。","Microphone is in use or unavailable.":"麦克风正在被占用或不可用。","Microphone off in Settings > Privacy & security > Microphone.":"麦克风已在「设置 › 隐私与安全性 › 麦克风」中关闭。","Microphone off in System Settings > Privacy & Security > Microphone.":"麦克风已在「系统设置 › 隐私与安全性 › 麦克风」中关闭。","Middle Click":"中键点击","Migrate your stuff?":"迁移你的配置与数据？","Minimize":"最小化","Minimize Width":"最小化宽度","Minimize side question":"最小化追问","Minimized":"已最小化","Missing":"未授权","Missing a repository? Configure on GitHub":"找不到仓库？前往 GitHub 配置","Model":"模型","Model Credits":"模型点数","Model Quota":"模型配额","Model cannot be changed while the agent is running":"智能体运行时无法切换模型","Model selection":"模型选择","Models":"模型","Models & Usage":"模型与用量","Modes":"模式","Modified":"已修改","Modified Files":"已修改文件","Modify permissions for file and terminal tools.":"修改文件和终端工具的权限。","Modify permissions for file, terminal, and MCP tools.":"修改文件、终端和 MCP 工具的权限。","Monday":"周一","More":"更多","More Actions":"更多操作","More Plugins":"更多插件","More actions":"更多操作","More options":"更多选项","More send options":"更多发送选项","More toolbar actions":"更多工具栏操作","Most popular first":"按最受欢迎排序","Most popular matches first":"按匹配热度排序","Move":"移动","Move Conversation":"移动对话","Move Conversation Down":"下移对话","Move Conversation Up":"上移对话","Move Down":"下移","Move Up":"上移","Move idle Inbox conversations to Resolved automatically after the selected time.":"在选定时间后自动将空闲的收件箱对话移至“已解决”。","Move to Group":"移至分组","Move to New Group":"移至新分组","Moved to Resolved.":"已移至“已解决”。","Multi-select":"多选","Multiple matching threads":"找到多个匹配话题","Must be positive":"必须为正数","Mute Tab":"静音标签页","Mute Voice Mic":"静音语音麦克风","Mute Voice Speaker":"静音语音扬声器","Mute audio":"音频静音","Mute mic":"静音麦克风","Mute tab":"静音标签页","Mute video":"视频静音","Name":"名称","Name is required.":"名称为必填项。","Narrow":"窄","Native audio dictation":"原生音频听写","Navigation":"导航","Needs Input":"等待输入","Needs attention":"需要处理","Needs permission to continue.":"需要权限才能继续。","Needs re-auth":"需要重新授权","Needs reconnect":"需要重新连接","Needs relaunch":"需重启应用","Needs review":"待审核","Needs you":"待你处理","Network Access Rules":"网络访问规则","Network Permissions":"网络权限","Network Secret":"网络密钥","Network access rules":"网络访问规则","Network secrets":"网络密钥","Never":"从不","Never exposed inside your environment. Injected by the proxy only on requests to allowed hosts.":"绝不会暴露在运行环境中，代理仅在向允许的主机发起请求时注入此密钥。","Never exposed inside your environment. The proxy injects this secret only on requests to allowed hosts.":"绝不会暴露在运行环境中，代理仅在向允许的主机发起请求时注入此密钥。","Never used":"从未使用","New":"新建","New Agent":"新建智能体","New Automation":"新建自动化任务","New Conversation":"新建对话","New Conversation Button":"新建对话按钮行为","New Conversation in Project":"在项目中新建对话","New Conversation in Separate Cloud Environment":"在独立云端环境中新建对话","New Conversation in Workspace":"在工作区中新建对话","New Coordinator":"新建协调器","New Editor Window":"新建编辑器窗口","New Fig Workspace":"新建 Fig 工作区","New Group":"新建分组","New Personal Agent":"新建个人智能体","New Project":"新建项目","New Remote Project":"新建远程项目","New Side Question":"新建旁路提问","New Tab":"新建标签页","New Team Agent":"新建团队智能体","New Terminal":"新建终端","New Terminal Tab":"新建终端标签页","New Window":"新建窗口","New Workspace":"新建工作区","New Worktree":"新建工作树","New agent":"新建智能体","New automation":"新建自动化任务","New code":"新配对码","New conversation button":"新建对话按钮行为","New conversation each run":"每次运行新建对话","New coordinator":"新建协调器","New hook name":"新钩子名称","New personal agent":"新建个人智能体","New project":"新建项目","New scheduled task":"新建计划任务","New secret value":"新密钥值","New tab":"新建标签页","New team agent":"新建团队智能体","New value":"新值","New workspace":"新建工作区","New: Gemini can listen to your voice directly. Turn this on to attach your recording so the model hears it natively, not just the transcript.":"新功能：Gemini 可直接聆听你的语音。开启此项后将附带录音片段，让模型直接理解原声而不仅仅是转写文本。","Next":"下一步","Next Aux Pane Tab":"下一个辅助面板标签页","Next Pane Tab":"下一个面板标签页","Next Side Panel Tab":"下一个侧边面板标签页","Next match":"下一匹配项","Next question":"下一题","Next run":"下次运行","Next side question":"下一个追问","Next voice":"下一个音色","Next week":"下周","Next: Review Permissions":"下一步：检查权限","Nickname":"设备昵称","No Custom Agents or Plugins":"暂无自定义智能体或插件","No MCP servers are currently allowed by your organization.":"你的组织当前未允许任何 MCP 服务器。","No MCP servers installed":"暂未安装 MCP 服务器","No MCP servers yet. Use Add to browse the store.":"暂无 MCP 服务器。点击“添加”浏览商店。","No Model Selected":"未选择模型","No Plugins Available":"暂无可用插件","No Project":"未选择项目","No Workspace":"无工作区","No active browser session":"当前没有活动的浏览器会话","No active computer session":"暂无活跃的电脑操控会话","No active terminals":"暂无活动终端","No agent is working right now.":"当前没有正在工作的智能体。","No agents":"暂无智能体","No answer provided":"未提供回答","No apps are set to Always or Never. Choose one when the agent asks to control an app.":"暂无设为“始终允许”或“从不”的应用。智能体请求操控应用时可在此处或弹窗中选择。","No archived conversations":"暂无已归档对话","No archived conversations.":"暂无已归档对话。","No arguments.":"无参数。","No automations configured.":"尚未配置自动化任务。","No automations matching your search":"没有匹配搜索条件的自动化任务","No automations yet":"暂无自动化任务","No branches":"无分支","No branches found":"未找到分支","No bundles available.":"暂无可用插件套装。","No command.":"暂无命令。","No commits yet":"尚无提交","No compatible devices found.":"未找到兼容设备。","No connectors available in this project":"此项目中无可用连接器","No conversations found":"未找到对话","No conversations yet":"暂无对话","No conversations yet.":"暂无对话。","No cookies found for the selected sites in Chrome.":"未在 Chrome 中找到所选站点的 Cookie。","No coordinators":"暂无协调器","No custom agents yet.":"暂无自定义智能体。","No custom flag matches your search.":"没有匹配搜索条件的实验开关。","No customizations match your search.":"没有匹配搜索条件的自定义配置。","No description available.":"暂无描述。","No disabled automations":"暂无已禁用的自动化任务","No enabled automations":"暂无已启用的自动化任务","No environment variables saved for this project yet.":"此项目尚未保存环境变量。","No event-driven automations":"暂无事件触发自动化任务","No events recorded":"暂无事件记录","No events recorded.":"暂无事件记录。","No file changes":"暂无文件变更","No folder selected":"未选择文件夹","No folders added yet.":"暂未添加任何文件夹。","No global environment variables saved yet.":"尚未保存全局环境变量。","No global network secrets saved yet.":"尚未保存全局网络密钥。","No hosts in":"此文件中尚无主机：","No hosts in ~/.ssh/config yet":"~/.ssh/config 中尚无主机","No instructions.":"暂无执行指令。","No keyboard shortcuts found matching your filter.":"未找到匹配筛选条件的键盘快捷键。","No license available for this project and location":"该项目和区域下没有可用的许可证","No links":"暂无链接","No local Chrome profile available. Managed and work profiles are excluded.":"暂无可用的本地 Chrome 配置文件（已排除受管配置文件和工作配置文件）。","No local Claude Code, OpenAI Codex, or Cursor configurations were found on this machine.":"未在此设备上找到本地 Claude Code、OpenAI Codex 或 Cursor 配置。","No logs available.":"暂无可用日志。","No longer available":"已下架","No matches":"无匹配结果","No matches on this page.":"当前页无匹配结果。","No matching conversations":"没有匹配的对话","No matching conversations.":"没有匹配的对话。","No matching files":"无匹配文件","No matching flags":"没有匹配的实验开关","No matching hosts":"无匹配的主机","No matching items":"无匹配项","No matching plugins found.":"未找到匹配的插件。","No matching project folders. Apply to use the custom URI.":"无匹配的项目文件夹，点击应用可使用自定义 URI。","No matching repositories":"无匹配的代码仓库","No matching resources found.":"未找到匹配的资源。","No matching results":"没有匹配的结果","No message text":"无消息文本","No method available to open MCP config file":"无法打开 MCP 配置文件","No microphone found. Connect one.":"未检测到麦克风，请连接麦克风设备。","No models are enabled by your organization policy. Contact your administrator to allow models.":"组织策略未启用任何模型。请联系管理员以允许使用模型。","No models available":"暂无可用模型","No more older messages":"没有更早的消息了","No network secrets saved for this project yet.":"此项目尚未保存网络密钥。","No organization-approved MCP servers are available":"暂无组织批准的 MCP 服务器可用","No pinned conversations":"暂无置顶对话","No plan found":"未找到可用套餐","No plan found for this account. Antigravity may not be set up or available for your organization yet.":"未找到该账号关联的套餐。您的组织可能尚未配置或开通 Antigravity。","No plugins available":"暂无可用插件","No plugins available in the marketplace.":"插件市场中暂无可用插件。","No plugins available.":"暂无可用插件。","No plugins match your search.":"没有匹配搜索条件的插件。","No previous worktrees":"暂无历史工作树","No project selected":"未选择项目","No project selected or project management not available.":"未选择项目，或项目管理功能不可用。","No projects created":"尚未创建项目","No quota information available.":"暂无配额信息。","No rate card for this model; showing comparable rates.":"暂无此模型的费率表，当前显示相近模型的参考费率。","No recent downloads":"暂无近期下载","No recordings":"暂无录音","No remote devices are currently connected.":"当前没有已连接的远程设备。","No repositories found":"未找到代码仓库","No resources added yet.":"暂未添加任何资源。","No runs yet":"暂无运行记录","No saved app permissions.":"暂无已保存的应用权限。","No scheduled automations":"暂无定时自动化任务","No scheduled tasks configured.":"尚未配置计划任务。","No scheduled tasks matching your search":"没有匹配搜索条件的计划任务","No scheduled tasks yet":"暂无计划任务","No sidecars yet":"暂无扩展服务","No sign-in needed":"无需登录","No sign-in required. This app is ready to use.":"无需登录，此应用已就绪。","No sites have cookies in the built-in browser.":"内置浏览器中暂无存储 Cookie 的站点。","No sites have cookies in this Chrome profile.":"此 Chrome 配置文件中暂无存储 Cookie 的站点。","No skills or rules match this filter.":"没有符合筛选条件的技能或规则。","No skills or rules yet.":"暂无技能或规则。","No subagents":"暂无子智能体","No token data available.":"暂无 Token 占用数据。","No upcoming run.":"暂无即将执行的运行计划。","No uploads":"暂无上传文件","None":"不分组","Not Signed In":"未登录","Not available on your plan":"当前套餐不可用","Not configured":"未配置","Not connected":"未连接","Not in Project":"未归入项目","Not in Workspace":"未归入工作区","Not included in base quota. Usage is billed pay-as-you-go. Contact your administrator for access.":"不包含在基础配额中，用量按随用随付计费。如需访问权限，请联系管理员。","Not installed here":"未在此处安装","Not now":"暂不","Not running":"未运行","Not secure":"不安全","Not set":"未设置","Not signed in":"未登录","Not synced yet":"尚未同步","Not trusted":"未信任","Notebook viewer":"Notebook 查看器","Nothing in this view":"此视图中暂无内容","Nothing is always allowed. You'll be asked before this plugin makes changes.":"尚未设置始终允许项。此插件进行更改前会向你询问。","Nothing is running right now":"当前没有正在运行的项目","Nothing needs your attention right now. New deliverables, docs, and agent updates will appear here.":"当前没有需要你处理的事项。新的交付物、文档和智能体动态将显示在这里。","Notice":"提示","Notification Settings":"通知设置","Notification badge":"通知徽章","Notification settings":"通知设置","Notifications":"通知","Number of responses":"生成回复数量","OAuth client":"OAuth 客户端","OK":"确定","Off":"关闭","Off until reviewed":"审阅前保持关闭","Offline":"离线","Offloads routine steps to a faster executor. Same quality, fewer tokens used.":"将常规步骤交由更快速的执行模型处理，在保持相同质量的同时减少 Token 消耗。","On a schedule":"定时执行","One last thing before getting started…":"开始使用前的最后一步…","One list for all websites the agent can visit or read. Accessible from both General → Permissions and Browser.":"统一管理智能体可访问或读取的所有网站列表，可从“通用 → 权限”和“浏览器”进入。","One list for all websites the agent can visit or read. Accessible from both Permissions and Browser.":"统一管理智能体可访问或读取的所有网站列表，可在「权限」和「浏览器」设置中同步查看。","One or more, comma-separated":"一个或多个，用逗号分隔","One-time Remote Control pairing link":"一次性远程控制配对链接","One-time link — don't share in chat":"一次性链接——请勿在聊天中分享","Only Archived":"仅已归档","Only Automations":"仅自动化","Only Unread":"仅未读","Only applies when grouped by status":"仅在按状态分组时生效","Only for":"仅适用于","Only stored on your machine.":"仅保存在你的本机上。","Only this conversation uses this preset.":"仅当前对话使用此预设。","Only use MCP servers from developers you trust. Google does not control which tools developers make available and cannot verify that they will work as intended or that they won't change.":"请仅使用来自可信开发者的 MCP 服务器。Google 无法控制开发者提供的工具，也无法保证其行为符合预期或不会发生变更。","Only your Google One family plan manager can redeem banked resets.":"仅 Google One 家庭方案管理员可兑换储备重置。","Open":"打开","Open Accessibility settings":"打开辅助功能设置","Open Agent on Reload":"重新加载时打开智能体","Open Appearance":"打开外观设置","Open Browser Settings":"打开浏览器设置","Open Command Palette":"打开命令面板","Open Commit Graph":"打开提交历史图","Open Conversation":"打开对话","Open Conversation History":"打开对话历史","Open Conversation Picker":"打开对话选择器","Open Conversation in New Tab":"在新标签页中打开对话","Open File":"打开文件","Open File Search":"打开文件搜索","Open Folder":"打开文件夹","Open Image in New Tab":"在新标签页中打开图片","Open In":"打开方式","Open Keyboard Shortcuts":"打开键盘快捷键","Open Link in External Browser":"在外部浏览器中打开链接","Open Link in New Tab":"在新标签页中打开链接","Open Links In":"链接默认打开位置","Open MCP Config":"打开 MCP 配置文件","Open Plugins":"打开插件","Open Projects":"打开项目","Open SSH Host":"打开 SSH 主机","Open Screen Recording settings":"打开屏幕录制设置","Open Search":"打开搜索","Open Settings":"打开设置","Open System Preferences":"打开系统设置","Open Trajectory Debug View":"打开轨迹调试视图","Open Workspace":"打开工作区","Open Workspace Selector":"打开工作区选择器","Open Workspaces":"打开工作区","Open and control tabs from your own Chrome with your sign-ins, security key, and Split View.":"从你自己的 Chrome 中打开并控制标签页，保留你的登录状态、安全密钥和分屏视图。","Open any web app or dev server in an isolated browser tab shared with the agent.":"在与智能体共享的隔离浏览器标签页中打开任意 Web 应用或开发服务器。","Open audio":"打开音频","Open automation":"打开自动化","Open conversation":"打开对话","Open doc":"打开文档","Open files in the background if the agent creates or edits them":"当智能体创建或编辑文件时在后台打开它们","Open image preview":"打开图片预览","Open in Built-in Browser":"在内置浏览器中打开","Open in Cider":"在 Cider 中打开","Open in Code Search":"在代码搜索中打开","Open in External Browser":"在外部浏览器中打开","Open in New Tab":"在新标签页中打开","Open in New Window":"在新窗口中打开","Open in Notebook View":"在 Notebook 视图中打开","Open in Remote":"在远程打开","Open in Remote Control":"在远程控制中打开","Open in Side Pane":"在侧边面板中打开","Open in Side Panel":"在侧边面板中打开","Open in external browser":"在外部浏览器中打开","Open in full conversation":"在完整对话中打开","Open in new tab":"在新标签页中打开","Open in tab":"在标签页中打开","Open link":"打开链接","Open linked conversation":"打开关联对话","Open links in":"链接默认打开位置","Open parent":"打开父对话","Open parent conversation":"打开父对话","Open plugin page":"打开插件页面","Open project settings":"打开项目设置","Open settings menu":"打开设置菜单","Open side-by-side view":"打开并排视图","Open sign-in page":"打开登录页面","Open skill page":"打开技能页面","Open the Swarm UI":"打开 Swarm 面板","Open the agent panel on window reload":"重新加载窗口时打开智能体面板","Open the page in system browser":"在系统浏览器中打开页面","Open thread":"打开话题","Open video":"打开视频","Open video preview":"打开视频预览","Open ↗":"打开 ↗","Opens the New Conversation screen for this project":"打开此项目的新建对话界面","Opens the New Conversation screen for this workspace":"打开此工作区的新建对话界面","Operating System":"操作系统","Optimize the interface and terminal output for screen readers.":"针对屏幕阅读器优化界面与终端输出。","Optimized for you":"为你量身优化","Optional branch or ref used when creating a new Cog workspace (defaults to main if unset).":"创建新 Cog 工作区时使用的可选分支或引用（未设置时默认为 main）。","Options":"选项","Orchestrator":"编排器（Orchestrator）","Orchestrator Model":"编排模型","Orchestrator Settings":"编排器（Orchestrator）设置","Orchestrator model selection":"协调器模型选择","Org recommended":"组织推荐","Org required":"组织必需","Organization Allowed Domains (Read-Only)":"组织允许的域名（只读）","Organization MCP Allowlist (Read-Only)":"组织 MCP 白名单（只读）","Organization prepaid wallet is empty":"组织预付钱包余额不足","Organizations":"组织","Original conversation":"原始对话","Original conversation was deleted":"原始对话已被删除","Other":"其他","Other (write your answer)":"其他（请填写你的回答）","Other Customizations":"其他自定义项","Other License":"其他许可证","Other answer":"其他回答","Other credentials stay on this machine.":"其他凭据仅保存在本机。","Other options":"其他选项","Other plan options":"其他套餐选项","Other sign-in options":"其他登录方式","Out of quota":"配额已用尽","Outside of Project":"项目之外","Outside of folders file access policy":"工作目录外文件访问策略","Override feature environment":"覆盖功能运行环境","Overview":"概览","PDF viewer":"PDF 查看器","Paid Pro":"付费 Pro","Paid plan":"付费方案","Pair a new device":"配对新设备","Paired devices":"已配对设备","Pairing code expired":"配对码已过期","Parent conversation":"父对话","Parent thread":"父话题","Parse .env":"解析 .env","Paste":"粘贴","Paste .env":"粘贴 .env","Paste .env entries":"粘贴 .env 条目","Paste a code instead":"改用粘贴授权码登录","Paste a single KEY=VALUE line or fill fields below":"粘贴单行 KEY=VALUE，或在下方填写字段","Paste auth code":"粘贴授权码","Paste authorization code":"粘贴授权码","Paste code":"粘贴授权码","Paste key":"粘贴密钥","Paste new key":"粘贴新密钥","Paste the code shown after you sign in.":"粘贴登录完成后显示的授权码。","Path copied!":"路径已复制！","Path to the Chrome/Chromium executable. Leave empty for auto-detection.":"Chrome/Chromium 可执行文件的路径，留空则自动检测。","Path unavailable":"路径不可用","Paths the agent can modify inside this workspace.":"智能体在此工作区内可修改的路径。","Paths the agent can modify.":"智能体可以修改的路径。","Paths the agent can read inside this workspace.":"智能体在此工作区内可读取的路径。","Paths the agent can read.":"智能体可以读取的路径。","Pause":"暂停","Pause audio":"暂停音频","Pause automation":"暂停自动化任务","Pause this agent; it keeps its place and streams. Resume to continue.":"暂停此智能体；它将保留当前位置与画面流，点击“恢复”可继续运行。","Pause video":"暂停视频","Paused":"已暂停","Paused.":"已暂停。","Paused. Resume it to schedule the next run.":"已暂停。恢复后将安排下次运行。","Paused: review changes to re-enable.":"已暂停：请审核变更以重新启用。","Paused: setup required to re-enable.":"已暂停：需完成设置以重新启用。","Pay As You Go":"按量计费","Pay only for the tokens you use, billed through Gemini platform API.":"仅按实际使用的 Token 付费，通过 Gemini 平台 API 计费。","Pay-as-you-go":"随用随付","Pay-as-you-go enabled.":"按量付费已启用。","Pending message cancelled":"待发消息已取消","Permanently delete":"永久删除","Permanently delete your remote conversations, projects, scheduled tasks, connected plugins and settings. Data in the desktop app and your Google account are not affected.":"永久删除你的远程对话、项目、计划任务、已连接插件和设置。桌面应用中的数据和你的 Google 账号不受影响。","Permission":"权限","Permission Details":"权限详情","Permission Preset":"权限预设","Permission Settings":"权限设置","Permission approval scope":"权限审批范围","Permission decision":"权限决定","Permission preset":"权限预设","Permissions":"权限","Permissions & domains":"权限与域名","Permissions cannot be changed while the agent is running":"智能体运行时无法更改权限","Personal Agents":"个人智能体","Personal agent running as you":"以你的身份运行的个人智能体","Pick a model to change it.":"请选择其他模型进行替换。","Pick a page element. Arrow keys move the pointer, Enter adds the element under it to the chat, and Escape cancels.":"选择一个页面元素。方向键移动指针，Enter 将所指元素添加到对话，Esc 取消。","Pick an emoji":"选择表情","Pick one of these themes under Preset in Settings > Appearance.":"可在「设置 → 外观 → 预设主题」中选择启用这些主题。","Pick this back up…":"从这里继续…","Pin":"置顶","Pin / Unpin Conversation":"置顶 / 取消置顶对话","Pin Tab":"固定标签页","Pin This Conversation":"置顶此对话","Pin conversation":"置顶对话","Pinned":"已置顶","Pinned Conversations":"置顶对话","Placeholder env var":"占位环境变量名","Placeholder env var is required.":"占位环境变量名为必填项。","Plan":"订阅套餐","Plan Review Policy":"计划审核策略","Plans the work, makes design decisions, and reviews the result. Pick a top-tier model. You can also pick one per conversation from the Orchestrator row in the model menu.":"负责规划工作、做出设计决策并审阅结果，建议选择顶级模型。你也可以在模型菜单的“编排器”行中为单个对话单独选择。","Play":"播放","Play a sound when the agent finishes generating a response.":"当智能体完成回复生成时播放提示音。","Play a sound when your action is needed or the agent finishes.":"当需要你操作或智能体完成任务时播放提示音。","Play audio":"播放音频","Play hover and status emotes on agent avatars":"在智能体头像上播放悬停与状态表情动画","Play video":"播放视频","Playground":"演练场","Please describe the feature you'd like to see. The more detailed the requirements, the easier it will be for our team to incorporate your ideas. Some helpful information includes:":"请描述你希望新增的功能。需求描述越详细，团队就越容易评估和采纳你的想法。建议包含以下信息：","Please describe the issue in detail. The more actionable your feedback, the quicker our team can address your request. Some helpful information includes:":"请详细描述你遇到的问题。反馈越具体，团队就能越快定位并解决。建议包含以下信息：","Please describe your auth or billing issue. More details will help our support team resolve your issue quicker. Some helpful information includes:":"请描述你的登录验证或计费问题。提供更多细节有助于支持团队更快解决你的问题。建议包含以下信息：","Please fill out all required values to continue.":"请填写所有必填值以继续。","Please list the steps to reproduce the issue":"请列出复现该问题的具体步骤","Please provide a more detailed description (at least 10 characters).":"请提供更详细的描述（至少 10 个字符）。","Please provide more detailed steps to reproduce (at least 5 characters).":"请提供更详细的复现步骤（至少 5 个字符）。","Plugin":"插件","Plugin Operation Error:":"插件操作错误：","Plugin contents updated":"插件内容已更新","Plugin details":"插件详情","Plugin disabled":"插件已禁用","Plugin installation is not available.":"插件安装不可用。","Plugin operations are not supported in this environment.":"当前环境不支持插件操作。","Plugin permissions":"插件权限","Plugin removal is not available.":"插件卸载不可用。","Plugin update required":"需要更新插件","Plugin view unavailable":"插件视图不可用","Plugins":"插件（Plugins）","Plugins Options":"插件选项","Plugins are disabled by your organization.":"你的组织已禁用插件。","Plugins are disabled by your organization. Built-in plugins remain active.":"组织已禁用插件，内置插件仍保持启用。","Plugins are unavailable until your organization's policy loads.":"在组织策略加载完成前，插件暂不可用。","Plugins views":"插件视图","Policy":"策略","Port number for Chrome DevTools Protocol remote debugging. Leave empty for default (9222).":"Chrome DevTools 协议远程调试端口号，留空则使用默认端口（9222）。","Post Invocation":"模型调用后","Post Tool Use":"工具调用后","Powered by Gemini Live ·":"由 Gemini Live 提供支持 ·","Pre Invocation":"模型调用前","Pre Tool Use":"工具调用前","Preferences":"偏好设置","Preparing pairing code…":"正在准备配对码…","Preparing tool calls":"正在准备工具调用","Preset":"预设","Press Cmd+Enter to send, Enter for a new line.":"按 Cmd+Enter 发送，按 Enter 换行。","Press Ctrl+Enter to send, Enter for a new line.":"按 Ctrl+Enter 发送，按 Enter 换行。","Press Enter to send, Shift+Enter for a new line.":"按 Enter 发送，按 Shift+Enter 换行。","Press keys...":"请按下快捷键...","Prevent Sleep":"防止休眠","Prevent sleep":"防止休眠","Prevent the computer from sleeping while the app is running.":"应用运行时，防止电脑进入休眠。","Preview":"预览","Preview is not available for this file type.":"此文件类型不支持预览。","Previous 10-digit code was replaced. Earlier unused QR links stay valid until they expire.":"先前的 10 位配对码已失效。此前未使用的二维码链接在过期前仍然有效。","Previous Aux Pane Tab":"上一个辅助面板标签页","Previous Pane Tab":"上一个面板标签页","Previous Side Panel Tab":"上一个侧边面板标签页","Previous Worktrees":"历史工作树","Previous match":"上一匹配项","Previous question":"上一题","Previous side question":"上一个追问","Previous voice":"上一个音色","Previously used in this run":"本次运行中曾使用","Pricing is based on public API pricing":"费用按公开 API 定价估算","Print telemetry to the console":"在控制台输出遥测事件","Privacy Settings":"隐私设置","Proceed":"继续执行","Proceed Anyway":"仍然继续","Proceed Decisively":"果断执行","Proceed Within Sandbox":"在沙盒内自动执行","Proceed in Sandbox":"在沙盒中自动执行","Proceed with Plan":"按计划继续执行","Proceed with implementation plan":"继续执行实施计划","Process Error":"进程错误","Process exited with an error":"进程异常退出","Project":"项目","Project + Worktree":"项目 + 工作树","Project 4K":"精简模式（Project 4K）","Project 4K interface without developer tooling.":"不含开发者工具栏的精简界面。","Project Agent":"项目智能体","Project Folders":"项目文件夹","Project General":"项目常规","Project ID:":"项目 ID：","Project Name":"项目名称","Project Required":"需要选择项目","Project Settings":"项目设置","Project already exists":"项目已存在","Project archived":"项目已归档","Project location":"项目位置","Project options":"项目选项","Projects":"项目","Projects (Archived)":"项目（已归档）","Prompt":"提示词（Prompt）","Prompt for approval before running browser scripts.":"运行浏览器脚本前提示并请求批准。","Prompt to run when triggered...":"触发时要执行的提示词...","Prototype":"原型","Prototype, build & run modern apps that users love with Firebase's backend, AI, and operational infrastructure.":"借助 Firebase 的后端、AI 与运维基础设施，快速构建、运行并迭代深受用户喜爱的现代应用。","Provide Feedback":"提交反馈","Provide Google Cloud Project":"提供 Google Cloud 项目","Provides a comprehensive guide, quick reference, and sitemap for Google Antigravity (AGY), including the Antigravity CLI (agy), Antigravity 2.0, Antigravity IDE, Python SDK, slash commands, keybindings, and customizations (skills, rules, MCP, sidecars). Activate this skill when the user asks questions about how to use, configure, or customize Antigravity, AGY, the agy CLI, the Antigravity IDE, or Antigravity 2.0.":"提供 Google Antigravity（AGY）的完整指南、速查表和文档地图，涵盖 Antigravity CLI（agy）、Antigravity 2.0、Antigravity IDE、Python SDK、斜杠命令、快捷键及自定义项配置。当询问如何使用、配置或定制 Antigravity 时启用此技能。","Provisioning":"正在准备","Published site ready to view.":"已发布站点可供查看。","Pull request creation":"创建拉取请求","Pull requests":"拉取请求（PR）","Purchase":"购买","Put large folders or batches of files in Google Drive, then set up the Google Drive plugin to reference them directly with @drive.":"将大型文件夹或批量文件放入 Google Drive，然后配置 Google Drive 插件以直接使用 @drive 引用。","Put large folders or batches of files in Google Drive, then sign in to your Google Drive account to reference them directly with @drive.":"将大型文件夹或批量文件放入 Google Drive，然后登录你的 Google Drive 账号以直接使用 @drive 引用。","Query param":"查询参数","Question waiting":"待回答问题","Queue":"排队等待","Queue message":"加入发送队列","Queue until after the current turn.":"排队等待当前轮次结束后发送。","Queued":"已排队","Queued Messages":"排队消息","Queued for delivery to the agent":"已排队，等待发送给智能体","Queued message loaded into editor":"已将排队消息加载到输入框","Queued messages":"排队消息","Quota":"配额","Quote":"引用","Quote Selection":"引用选中内容","Rate call":"为通话评分","Read Files":"读取文件","Read URLs":"读取网址","Read access":"读取权限","Read access to code, refs, commits, and other repository contents.":"对代码、引用、提交记录及其他仓库内容的读取权限。","Read, draft, and edit docs.":"读取、起草和编辑文档。","Read, edit, and export presentations.":"读取、编辑和导出幻灯片演示文稿。","Read, write, and format spreadsheets.":"读取、编写和设置电子表格格式。","Reading candidate thread messages...":"正在读取候选话题消息...","Ready":"已就绪","Ready for your review and sign-off.":"已就绪，请审阅并确认。","Ready for your review.":"已就绪，请审阅。","Ready to review":"待审阅","Receive product updates, tips, and promotions from Google Antigravity via email.":"通过电子邮件接收来自 Google Antigravity 的产品更新、使用技巧和优惠信息。","Recent":"最近使用","Recent Conversations":"最近对话","Recent Events":"最近事件","Recent chats":"近期对话","Recent files":"最近文件","Recommended":"推荐","Reconnect":"重新连接","Reconnect account":"重新连接账号","Reconnect this machine to view or manage its plugins, skills, and servers.":"请重新连接此机器以查看或管理其插件、技能和服务器。","Recordings":"录音记录","Red":"红色","References":"引用列表","Refill your Gemini limits to 100%. The soonest-expiring reset is used first.":"将你的 Gemini 配额重置恢复至 100%，优先消耗最早到期的重置次数。","Refresh":"刷新","Refresh MCP servers":"刷新 MCP 服务器","Refresh all credentials":"刷新全部凭据","Refresh gcert Credentials":"刷新 gcert 凭据","Refresh models":"刷新模型","Refresh plan and quota":"刷新套餐与配额","Refresh quota and credits data":"刷新配额与点数数据","Refreshed credentials for all automations.":"已刷新所有自动化任务的凭据。","Refreshing...":"正在刷新...","Register this redirect URI on your OAuth client:":"请在你的 OAuth 客户端中注册此回调 URI：","Reject":"拒绝","Reject Step":"拒绝步骤","Relaunch":"重新启动","Relaunch the app once to activate Screen Recording.":"重启一次应用即可激活屏幕录制权限。","Relaunch ↻":"重启应用 ↻","Relaunches the app":"将重启应用","Relaunching...":"正在重新启动...","Reload":"重新加载","Reload Window":"重新加载窗口","Remaining plugins in this bundle are blocked by organization policy.":"此合集中的其余插件已被组织策略阻止。","Remember your preferences across local chats. Uses your quota.":"在本地对话间记住你的偏好设置（会消耗配额）。","Remote":"云端远程","Remote Agents":"远程智能体","Remote Agents Data":"远程智能体数据","Remote Computer Permissions":"远程电脑权限","Remote Control":"远程控制","Remote Control Issue":"远程控制问题","Remote Control is still starting up. Try again in a moment.":"远程控制仍在启动中，请稍后再试。","Remote Control settings":"远程控制设置","Remote Conversations":"远程对话","Remote Execution":"远程执行","Remote Permissions":"远程权限","Remote Project":"远程项目","Remote branches":"远程分支","Remote computer permissions are unavailable":"远程电脑权限不可用","Remote computer setting":"远程电脑设置","Remote device":"远程设备","Remote device connected":"已连接远程设备","Remote devices connected":"已连接多台远程设备","Remote only":"仅限远程","Remote skill storage limit reached.":"远程技能存储空间已达上限。","Remove":"移除","Remove From Split":"移出分屏","Remove Shortcut":"移除快捷键","Remove attachments before sending":"发送前请先移除附件","Remove bundle":"移除套装","Remove from Group":"移出分组","Remove from Project":"从项目中移除","Remove from Recent":"从最近使用中移除","Remove from Split":"移出分屏","Remove from Workspace":"从工作区中移除","Remove from list":"从列表中移除","Remove individual uploaded files or connected resources in Project Settings, or delete a project or conversation to remove its stored files.":"可在项目设置中移除单个上传文件或已关联资源，也可删除整个项目或对话以清除其存储的文件。","Remove or retry failed attachments before sending":"发送前请先移除或重试失败的附件","Remove resource":"移除资源","Remove this conversation from its project?":"要将此对话从所属项目中移除吗？","Remove this conversation from its workspace?":"要将此对话从所属工作区中移除吗？","Remove trigger":"移除触发器","Remove your reaction":"移除你的回应","Removed":"已移除","Removed from the marketplace. Stays installed until you uninstall it.":"已从市场移除。在手动卸载前仍会保持已安装状态。","Removing the message from the queue…":"正在从队列中移除消息…","Removing...":"移除中...","Rename":"重命名","Rename Conversation":"重命名对话","Rename Group":"重命名分组","Rename This Conversation":"重命名此对话","Reopen Closed Tab":"重新打开已关闭的标签页","Reopen Locally":"在本地重新打开","Replace":"替换","Replace Secret":"替换密钥","Replace Skill":"替换技能","Replace Variable":"替换变量","Replace With New":"替换为新对话","Replace the default browser right-click menu with quick actions.":"使用快捷操作菜单替换默认的右键菜单。","Replace with New":"替换为新对话","Replaced by newer request":"已被新请求替代","Replacing removes the currently installed plugin and installs the new one in its place.":"替换将移除当前已安装的插件，并在原位置安装新插件。","Reply in Thread":"在话题中回复","Reply in thread":"在话题中回复","Reply to /help":"回复 /help","Reply to /help... (Esc to minimize)":"回复 /help...（按 Esc 最小化）","Reply, or approve with changes…":"回复，或附带修改意见批准…","Repo":"代码仓库","Repo default":"仓库默认分支","Repositories":"仓库","Request Review":"请求审核","Request access":"申请访问权限","Request an upgrade from your Workspace administrator for higher limits and uninterrupted access.":"请向你的 Workspace 管理员申请升级，以获享更高用量限额及不间断的访问权限。","Request upgrade":"请求升级","Require Review":"需要审核","Required by your organization":"由你的组织强制启用","Requires manual confirmation.":"需要手动确认。","Requires manual review for all terminal commands and file accesses outside of the working folders.":"所有终端命令以及工作目录外的文件访问均需人工审核。","Research subagent with read-only tools for exploring the codebase, searching the web, and reading files. Delegate to this agent when you need to run a task in a separate conversation context but with the same capabilities as the current agent, when a research task requires many search and file-reading steps that would clutter your context, or when you need a broad survey of the codebase or documentation. Prefer doing research yourself for quick, targeted lookups.":"配备只读工具的调研子智能体，用于探索代码库、搜索网页和读取文件。适用于需要大量搜索和读取步骤、避免占用主对话上下文的广泛调研任务。","Research subagent with read-only tools for exploring the codebase, searching the web, and reading files. Delegate to this agent when you need to run a task in a separate conversation context, when a research task requires many search and file-reading steps that would clutter your context, or when you need a broad survey of the codebase or documentation. Prefer doing research yourself for quick, targeted lookups. This agent runs in a read-only sandbox with no network access.":"配备只读工具的调研子智能体，用于探索代码库、搜索网页和读取文件。适用于需要独立上下文、包含大量搜索和文件读取步骤以免占用主对话上下文，或需要广泛梳理代码库与文档的调研任务；简单定向查找建议直接自行完成。该智能体运行在无网络访问的只读沙盒中。","Reset":"重置","Reset All to Defaults":"全部恢复默认","Reset Gemini usage":"重置 Gemini 用量","Reset Zoom":"重置缩放","Reset all shortcuts to defaults":"将所有快捷键恢复为默认设置","Reset overrides":"重置覆盖项","Reset to Default":"恢复默认","Reset to auto":"重置为自动检测","Reset to preset":"重置为预设","Resetting...":"正在重置...","Resize details panel":"调整详情面板宽度","Resize side question panel":"调整追问面板大小","Resolve":"解决","Resolve / Return to Inbox":"解决 / 退回收件箱","Resolve conversation":"解决对话","Resolved":"已解决","Resolved in chat":"已在对话中处理","Resolving permissions...":"正在解析权限...","Resolving...":"正在解析...","Resources":"资源","Respond":"回应","Response (incl. tool calls)":"响应（含工具调用）","Response Language":"回复语言","Restart Main Language Server":"重启主语言服务器","Restart sign-in":"重新开始登录","Restore":"恢复","Restore Conversation":"恢复对话","Restricts agent tools to a secure, isolated local sandbox.":"将智能体工具限制在安全隔离的本地沙盒中运行。","Resume":"恢复","Resume 1 comment draft":"继续编辑 1 条评论草稿","Resume automation":"恢复自动化任务","Resume comment draft":"继续编辑评论草稿","Resume environment to load media":"恢复环境以加载媒体","Resume it to browse this folder.":"恢复环境以浏览此文件夹。","Resume it to browse workspace files.":"恢复环境以浏览工作区文件。","Resume it to load this PDF.":"恢复环境以加载此 PDF。","Resume it to load this artifact.":"恢复环境以加载此产物。","Resume it to load this audio file.":"恢复环境以加载此音频文件。","Resume it to load this image.":"恢复环境以加载此图片。","Resume it to load this media.":"恢复环境以加载此媒体。","Resume it to load this recording.":"恢复环境以加载此录音。","Resume this agent where it paused":"从暂停处恢复此智能体","Resume to load":"恢复以加载","Resuming environment to load media":"正在恢复环境以加载媒体","Resuming this chat's environment to load media.":"正在恢复此对话的环境以加载媒体。","Resuming…":"正在恢复…","Retry":"重试","Retry loading media":"重试加载媒体","Retry requested":"已请求重试","Retrying…":"正在重试…","Return to Inbox":"移回收件箱","Returned conversation to Inbox":"已将对话移回收件箱","Reuse your last workspace.":"继续使用上一次的工作区。","Reveal in Finder":"在访达中显示","Revert":"还原","Revert file changes":"还原文件更改","Review":"审查变更","Review Policy":"审核策略","Review available items before importing":"导入前检查可用项目","Review bundle before adding":"添加前请先审查插件套装","Review contents":"查看内容","Review details":"查看详情","Review hooks before enabling":"启用前请审核 Hooks","Review hooks before installing":"安装前审阅钩子（Hooks）","Review plans and walkthroughs":"审阅计划与执行总结","Review plugin before installing":"安装前请先审查插件","Review policy":"审阅策略","Review skill before installing":"安装前请先审查技能","Review-driven development":"审阅主导开发","Revoke all":"全部撤销","Revoke all Always":"撤销全部始终允许","Rewind":"回退","Rewind to before":"回退到此前状态","Rewinds the conversation in a new sandbox from the repository state.":"基于仓库状态在新沙盒中回溯并继续对话。","Rule":"规则","Rules":"规则（Rules）","Rules and customization token budgets exceeded. Large rules are demoted to path pointers and large customizations are excluded from context.":"规则和自定义项 Token 均超出预算上限，体积较大的规则已降级为路径引用，体积较大的自定义项已从上下文中排除。","Rules token budget exceeded. Large rules are demoted to path pointers.":"规则 Token 超出预算上限，体积较大的规则已降级为路径引用。","Rules, skills, plugins, and MCP servers":"规则、技能、插件和 MCP 服务器","Run Now":"立即运行","Run a prompt on a schedule, like a morning summary of yesterday's changes. Runs show up here.":"按计划定时运行提示词（例如每天早上汇总昨日变更），运行记录会显示在这里。","Run all commands without restrictions.":"无限制地运行所有命令。","Run an agent on a schedule or in response to events.":"按计划时间或响应特定事件运行智能体。","Run history":"运行记录","Run in a new git worktree":"在新的 Git 工作树中运行","Run in a new jj workspace or Fig share":"在新的 jj 工作区或 Fig 共享中运行","Run in a new worktree":"在新的工作树中运行","Run in your current workspace":"在当前工作区中运行","Run now":"立即运行","Run terminal commands with sandbox restrictions.":"在沙盒限制下运行终端命令。","Run the app against a Linux environment. Connecting relaunches the app into the selected WSL distro.":"在 Linux 环境中运行应用，连接后将重启并进入所选的 WSL 发行版。","Run visibility":"运行记录可见性","Running (Dev only)":"运行中（仅限开发者）","Running processes are killed. This cannot be undone.":"运行中的进程将被终止，此操作无法撤销。","Running...":"运行中...","Runs":"运行记录","Runs a command":"运行命令","Runs a command, always on.":"运行命令，常驻运行。","Runs after every agent turn":"在每轮智能体响应后运行","Runs after tool calls":"在工具调用后运行","Runs as":"运行身份","Runs before every agent turn":"在每轮智能体响应前运行","Runs before tool calls":"在工具调用前运行","Runs even when your computer is off. Schedules and events.":"即使电脑关机也能运行。支持定时和事件触发。","Runs even when your computer is off. Schedules only.":"即使电脑关机也能运行。仅支持定时触发。","Runs in":"运行方式","Runs in a cloud environment":"在云端环境中运行","Runs on every user prompt":"在每次用户提问时运行","Runs on this machine":"在本机运行","Runs when a session ends":"在会话结束时运行","Runs when a session starts":"在会话开始时运行","Runtime permission":"运行时权限","SSH Config":"SSH 配置","SSH Host":"SSH 主机","SSH Host…":"SSH 主机…","SSH config:":"SSH 配置文件：","SSH host":"SSH 主机","Same conversation each run":"每次运行复用同一对话","Sandbox Allow Network":"允许沙盒访问网络","Saturday":"周六","Save":"保存","Save Comment":"保存评论","Save Configuration":"保存配置","Save Secret":"保存密钥","Save Variable":"保存变量","Save audio":"保存音频","Save audio recordings":"保存录音文件","Save video":"保存视频","Saved":"已保存","Saved Gemini API key":"已保存的 Gemini API 密钥","Saved in unavailable projects":"保存在不可用的项目中","Saved memories":"已保存的记忆","Saved securely. Secret values are hidden after saving.":"已安全保存。密钥值在保存后将被隐藏。","Saving your choice":"正在保存你的选择","Saving...":"保存中...","Saving…":"正在保存…","Scan again":"重新扫描","Scan the QR code or enter the one-time code on your other device to pair automatically.":"在另一台设备上扫描二维码或输入一次性配对码即可自动配对。","Scan the code to open this device in Remote Control, or":"扫码在远程控制中打开此设备，或","Scanning for other AI apps…":"正在扫描其他 AI 应用…","Scanning for other coding apps…":"正在扫描其他编程应用…","Schedule":"定时规则","Schedule type":"计划类型","Scheduled":"定时触发","Scheduled Tasks":"计划任务","Scheduled automation is running now.":"定时自动化正在运行。","Scheduled run":"定时运行","Scheduled run finished.":"定时运行已完成。","Scheduled run is waiting for your input.":"定时运行正在等待你的输入。","Science":"科学研究","Scopes:":"权限范围：","Screen Reader Mode":"屏幕阅读器模式","Screen Recording":"屏幕录制","Screen Recording settings":"屏幕录制设置","Screen is locked":"屏幕已锁定","Screen locked: agents can't use this Mac until you unlock it":"屏幕已锁定：解锁前智能体无法操作此 Mac","Screen reader mode":"屏幕阅读器模式","Screenshot must be under 10 MB":"截图大小不能超过 10 MB","Scroll to Bottom":"回到底部","Scroll to Top":"回到顶部","Scroll to view more files":"向下滚动查看更多文件","Search":"搜索","Search Chrome sites":"搜索 Chrome 站点","Search Conversations":"搜索对话","Search Hosts…":"搜索主机…","Search MCP servers by name":"按名称搜索 MCP 服务器","Search Projects…":"搜索项目…","Search Remote…":"搜索远程项目…","Search Repositories…":"搜索代码仓库…","Search Settings":"搜索设置","Search Workspaces…":"搜索工作区…","Search automations...":"搜索自动化任务...","Search branches":"搜索分支","Search by name or identity…":"按名称或身份搜索…","Search connectors":"搜索连接器","Search conversations and commands...":"搜索对话和命令...","Search conversations with":"请使用左上角的","Search conversations, commands, and code...":"搜索对话、命令和代码...","Search conversations, commands, and settings...":"搜索对话、命令和设置...","Search conversations, commands, settings, and code...":"搜索对话、命令、设置和代码...","Search conversations...":"搜索对话...","Search customizations...":"搜索自定义配置...","Search failed":"搜索失败","Search file contents...":"搜索文件内容...","Search files...":"搜索文件...","Search filters…":"搜索筛选条件…","Search flags":"搜索实验开关","Search for MCP servers to add to your configuration":"搜索要添加到配置中的 MCP 服务器","Search for commands...":"搜索命令...","Search for conversations...":"搜索对话...","Search for files in the project...":"在项目中搜索文件...","Search messages in this chat":"在此对话中搜索消息","Search messages…":"搜索消息…","Search plugins...":"搜索插件...","Search projects...":"搜索项目...","Search settings":"搜索设置","Search shortcuts":"搜索快捷键","Search shortcuts...":"搜索快捷键...","Search sites":"搜索站点","Search sites...":"搜索站点...","Search tasks...":"搜索任务...","Search triggers…":"搜索触发器…","Search, upload, download, and share files.":"搜索、上传、下载和共享文件。","Search...":"搜索...","Searching":"搜索中","Searching messages…":"正在搜索消息…","Searching older messages…":"正在搜索更早的消息…","Searching...":"搜索中...","Searching…":"搜索中…","Seasonal touches":"节日主题装饰","Secret value":"密钥值","Secret value is required.":"密钥值为必填项。","Security":"安全性","Security Preset":"安全预设","Security agent decides if commands run.":"由安全智能体决定是否运行命令。","Security preset":"安全预设","See Activity":"查看明细","See all":"查看全部","See less":"收起","See less in Bundles":"收起部分套装","See less in Plugins":"收起部分插件","See more":"查看更多","See more in Bundles":"在套装中查看更多","See more in Plugins":"在插件中查看更多","See more results":"查看更多结果","Seek audio":"调整音频进度","Seek video":"调整视频进度","Select":"选择","Select All":"全选","Select Billing Model":"选择计费模式","Select Chrome profile":"选择 Chrome 配置文件","Select Environment":"选择运行环境","Select Folder(s)":"选择文件夹","Select Google Drive files or folders":"选择 Google Drive 文件或文件夹","Select License":"选择许可证","Select Model":"选择模型","Select Next Conversation":"选择下一个对话","Select Previous Conversation":"选择上一个对话","Select Project":"选择项目","Select Resource(s)":"选择资源","Select Workspace":"选择工作区","Select Worktree":"选择工作树","Select a folder.":"选择一个文件夹。","Select all":"全选","Select branch":"选择分支","Select category to search...":"选择搜索分类...","Select element":"选取元素","Select environment":"选择环境","Select items to import":"选择要导入的内容","Select or enter a workspace URI":"选择或输入工作区 URI","Select plan":"选择套餐","Select text in the artifact to add a comment":"选中产物中的文本以添加评论","Select the workspace type that will be used for new conversations started with the New Workspace option.":"选择通过“新建工作区”发起新对话时使用的工作区类型。","Select your license":"选择许可证","Select...":"请选择...","Send Feedback":"发送反馈","Send Immediately":"立即发送","Send after current turn finishes":"在当前轮次结束后发送","Send command input?":"是否向命令发送输入？","Send immediately":"立即发送","Send message":"发送消息","Send messages with the keyboard's Enter key instead of starting a new line.":"按键盘 Enter 键直接发送消息，而非换行。","Send reply":"发送回复","Send the recorded audio clip alongside unedited dictated text for Gemini models.":"为 Gemini 模型在发送未编辑的听写文本时同时附带原始录音片段。","Send to:":"发送到：","Sending is currently disabled":"当前已禁用发送","Sending message":"正在发送消息","Sending transcribed message...":"正在发送转写消息...","Sending…":"正在发送…","Sends after agent finishes working":"将在智能体完成工作后发送","Sends after agent finishes working.":"将在智能体完成工作后发送。","Sends after background work finishes.":"将在后台任务完成后发送。","Sent!":"已发送！","Server URL":"服务器 URL","Server URL is too long. Enter a shorter https:// URL.":"服务器 URL 过长，请输入更短的 https:// URL。","Server URL must not include query parameters or fragments.":"服务器 URL 不能包含查询参数或锚点片段。","Server URL must start with https:// (for example, https://server.example.com/mcp).":"服务器 URL 必须以 https:// 开头（例如 https://server.example.com/mcp）。","Server URL must use the default HTTPS port (443).":"服务器 URL 必须使用默认 HTTPS 端口（443）。","Services this plugin connects to on your behalf.":"此插件代表你连接的外部服务。","Services this plugin connects to on your behalf. Credentials are only sent to the domains listed. Other credentials stay on this machine.":"此插件代表你连接的外部服务。凭据只会发送至所列域名，其他凭据仅保存在本机。","Services this plugin connects to on your behalf. Credentials stay on this machine and are only sent to the domains listed.":"此插件代表你连接的外部服务。凭据仅保存在本机，且只会发送至所列域名。","Set Project Name":"设置项目名称","Set the rules, define the boundaries.":"设定规则，明确边界。","Set the volume of agent sounds.":"设置智能体提示音的音量。","Set up Google Drive":"配置 Google Drive","Set up authentication":"配置身份验证","Set up in chat":"在对话中设置","Set up my environment":"配置我的运行环境","Set up or change a remote automation in chat":"在对话中设置或修改远程自动化","Set up remote automation in chat":"在对话中设置远程自动化","Sets the `workspaceUri` URL parameter and reloads, repointing the active workspace. Pick a folder from an existing project or enter a custom URI (e.g. file:///path/to/workspace).":"设置 `workspaceUri` URL 参数并重新加载，以切换当前活动工作区。可从现有项目中选择文件夹，或输入自定义 URI（例如 file:///path/to/workspace）。","Settings":"设置","Settings Unavailable":"设置不可用","Settings for conversations outside of projects.":"未归入项目的对话设置。","Settings for conversations outside of workspaces.":"未归入工作区的对话设置。","Settings search results":"设置搜索结果","Settings → Browser → Browser Subagent":"设置 → 浏览器 → 浏览器子智能体","Settings → General → Permissions":"设置 → 通用 → 权限","Settings → Permissions":"设置 → 权限","Settings ↗":"设置 ↗","Setup required":"需要配置","Setup script":"初始化脚本","Setup script failed.":"初始化脚本运行失败。","Setup script ran successfully.":"初始化脚本运行成功。","Share":"分享","Share your referral link with friends":"与好友分享你的专属推荐链接","Shared agent for your team":"供团队共享的智能体","Shared control":"共享控制","Shared team agent":"共享团队智能体","Shortcuts":"快捷键","Show":"显示","Show 1 earlier step":"显示 1 个较早步骤","Show 10":"显示 10 条","Show 5":"显示 5 条","Show API key":"显示 API 密钥","Show All":"显示全部","Show Automation Conversations":"显示自动化对话","Show Automations":"显示自动化","Show Less":"收起","Show Plugin Conversations":"显示插件对话","Show Plugins":"显示插件","Show Remote Control QR code":"显示远程控制二维码","Show Whitespace Changes":"显示空白字符变更","Show a floating input bar at the bottom when the side panel is maximized.":"侧边面板最大化时，在底部显示悬浮输入框。","Show a floating notification card when background conversations need your input. Answer questions, approve commands, and grant permissions without leaving your current conversation. Share feedback at go/inline-actions-feedback.":"当后台对话需要你输入时显示浮动通知卡片，无需离开当前对话即可回答问题、批准命令和授予权限。","Show all":"显示全部","Show browser notifications when your action is needed or execution finishes.":"当需要你操作或执行完成时显示通知。","Show details":"显示详情","Show details (i)":"显示详情 (i)","Show dismissed options":"显示已关闭的选项","Show how full the context window is next to the send button. Click it for a breakdown and to see your model quota.":"在发送按钮旁显示上下文窗口占用比例，点击可查看占用明细与模型配额。","Show how full the context window is next to the send button. Click it for a breakdown.":"在发送按钮旁显示上下文窗口使用占比，点击可查看明细。","Show in File Explorer":"在文件资源管理器中显示","Show in File Manager":"在文件管理器中显示","Show in Sidebar":"在侧边栏中显示","Show in folder":"在文件夹中显示","Show in the list again":"重新在列表中显示","Show less":"收起","Show link previews":"显示链接预览","Show matching messages list":"显示匹配消息列表","Show more":"显示更多","Show or Hide Extensions":"显示或隐藏扩展","Show or Hide Plugins":"显示或隐藏插件","Show system notifications when your action is needed or the agent finishes.":"当需要你操作或智能体完成任务时显示系统通知。","Show tool arguments":"显示工具参数","Side Pane UI Available":"可在侧边面板中打开","Side Panel":"侧边面板","Side Panel Preview":"侧边面板预览","Side Question":"旁路提问","Side Question Selection":"针对选中内容发起追问","Side Questions":"旁路提问","Side panel":"侧边栏","Side question message":"追问消息","Sidecar error":"扩展服务错误","Sidecar feature is not available.":"自动化扩展功能当前不可用。","Sign In":"登录","Sign In with SSO":"使用 SSO 登录","Sign Out":"退出登录","Sign in":"登录","Sign in again":"重新登录","Sign in directly on Google.":"请直接在 Google 上登录。","Sign in from the Antigravity panel.":"请在 Antigravity 面板中登录。","Sign in in your browser, then paste the authorization code shown on the callback page.":"请在浏览器中完成登录，然后粘贴回调页面显示的授权码。","Sign in needed":"需要登录","Sign in required":"需要登录","Sign in required.":"需要登录。","Sign in to Google Drive":"登录 Google Drive","Sign in to an app once and your agent can use it on any device. Newly connected apps are available on your next message. Open an app to see the account it uses or to disconnect it.":"登录应用一次后，智能体即可在任意设备上使用。新连接的应用将在下次发送消息时生效。打开应用可查看当前登录账号或断开连接。","Sign in to finish setting up this plugin.":"请登录以完成此插件的设置。","Sign in to use Antigravity!":"登录以使用 Antigravity！","Sign in with OAuth":"使用 OAuth 登录","Sign in with SSO":"使用 SSO 登录","Sign out":"退出登录","Sign-in is currently unavailable.":"当前无法登录。","Sign-in method":"登录方式","Sign-in required":"需要登录","Signed in":"已登录","Signed in here · Available in Chrome":"已在此登录 · 可在 Chrome 中使用","Signed in in Chrome":"已在 Chrome 中登录","Signed in on this computer":"已在此电脑登录","Signed in to Gemini Enterprise":"已登录 Gemini Enterprise","Signed in with Google":"已通过 Google 登录","Signed-in accounts":"已登录账号","Signing Out...":"正在退出...","Signing out…":"正在退出…","Simplified interface for research, writing, and everyday tasks.":"面向调研、写作与日常任务的精简界面。","Simulate a different host (Electron, desktop or mobile Web, Extension, remote control, or installed PWA).":"模拟不同的宿主环境（Electron、桌面或移动网页端、扩展、远程控制或已安装的 PWA）。","Simulate a different user cohort (Google, External, Enterprise).":"模拟不同的用户群体（Google、外部用户、企业版）。","Simulate running on a different OS.":"模拟在不同操作系统上运行。","Single-use for one device; using either the code or QR link expires both. Requests without a valid code or link are automatically denied.":"仅限单台设备一次性使用；使用配对码或二维码链接中的任一项后，两者均立即失效。未携带有效配对码或链接的请求将被自动拒绝。","Site Access":"网站访问权限","Site:":"网站：","Sites in Chrome":"Chrome 中的站点","Sites with cookies":"包含 Cookie 的站点","Skill":"技能","Skill Custom Paths":"自定义技能路径","Skills":"技能（Skills）","Skills & MCP":"技能与 MCP","Skills & Rules":"技能与规则","Skip":"跳过","Skipped":"已跳过","Small holiday details through Jan 1":"持续至 1 月 1 日的节日小装饰","Snooze":"稍后提醒","Software Engineering":"软件工程","Some sites block embedding (via X-Frame-Options or CSP) and will show a fallback message. Blocked-page detection is best-effort (based on a load timeout), so it may occasionally be wrong. Use \"Open in new tab\" if a page doesn't load.":"部分网站禁止内嵌显示（通过 X-Frame-Options 或 CSP）并会显示回退提示。拦截检测基于加载超时尽力判断，偶发可能不准确；如页面未加载，请使用「在新标签页中打开」。","Someone else is controlling this tab.":"其他人正在控制此标签页。","Something went wrong":"出错了","Sort By":"排序方式","Sort Conversations":"对话排序","Sort and filter conversations":"排序与筛选对话","Sound":"声音","Sources":"参考来源","Sparse paths":"稀疏路径","Specifies the agent's behavior when asking for review on artifacts, which are documents it creates to enable a richer conversation experience.":"设置智能体对其创建的产物（用于丰富对话体验的文档）请求审核的方式。","Split":"分屏打开","Split Conversation Horizontally":"水平拆分对话","Split Conversation Vertically":"垂直拆分对话","Split Down":"向下分屏","Split Right":"向右分屏","Split Terminal":"拆分终端","Stage":"舞台","Staged Changes":"已暂存的变更","Staged index changes and working tree changes":"暂存区与工作区的所有变更","Stalled":"已停滞","Start":"启动","Start Automation":"启动自动化任务","Start Live Chat":"开启实时语音对话","Start Plugin":"启动插件","Start Voice Recording":"开始语音输入","Start Voice mode":"开启语音模式","Start a conversation to open this view":"请先发起对话以打开此视图","Start without a workspace, for general questions.":"在无工作区状态下开始，适合日常通用提问。","Started Browser Use":"已启动浏览器操控","Started Computer Use":"已启动电脑操控","Starter Quota":"入门额度","Starting":"正在启动","Starting Browser Use":"正在启动浏览器操控","Starting Computer Use":"正在启动电脑操控","Starting browser…":"正在启动浏览器…","Starting computer view…":"正在启动电脑实时画面…","Starting preview…":"正在启动预览…","Starting terminal…":"正在启动终端…","Starting the browser…":"正在启动浏览器…","Starting the conversation…":"正在启动对话…","Starts a new sandbox, copying artifacts and uncommitted edits when the current sandbox is running.":"启动一个新沙盒，若当前沙盒正在运行，将一并复制产物和未提交的更改。","Status":"状态","Stay restricted":"保持受限","Stay up to date.":"获取最新动态。","Steer while it works…":"在执行时补充引导…","Steps":"步骤","Steps to Reproduce":"复现步骤","Steps to reproduce the issue":"问题的复现步骤","Still running":"仍在运行","Stop":"停止","Stop & send":"停止并发送","Stop Editing":"完成编辑","Stop Execution":"停止执行","Stop SSH Server…":"停止 SSH 服务…","Stop Subagent":"停止子智能体","Stop Voice Recording":"停止语音输入","Stop all":"全部停止","Stop all agents":"停止所有智能体","Stop current turn and send now":"停止当前轮次并立即发送","Stop execution":"停止执行","Stop side question":"停止追问","Stop this agent":"停止此智能体","Stopped":"已停止","Stopping…":"正在停止…","Stored and mounted in your cloud environment":"存储并挂载至你的云端环境","Stream ended":"画面流已结束","Strict Mode":"严格模式","Strong":"高对比度","Subagent ended":"子智能体已结束","Subagent is blocked and needs your decision.":"子智能体已阻塞，需要你的决定。","Subagent needs approval":"子智能体需要审批","Subagent stopped with an error before finishing.":"子智能体在完成前因错误停止。","Subagent that inherits the parent agent's full configuration including tools, system prompt, and model. Use this when you need to run a task in a separate conversation context but with the same capabilities as the current agent.":"继承父智能体全部配置（包括工具、系统提示词和模型）的子智能体。适用于需要在独立对话上下文中执行任务且具备与当前智能体相同能力的场景。","Subagents":"子智能体","Submit":"提交","Submit Appeal":"提交申诉","Submit Prompt (Alternate to Enter)":"发送提示词（Enter 的备用快捷键）","Submit comment":"提交评论","Submit comments":"提交评论","Submitting...":"提交中...","Subscription":"订阅制","Subtitle":"副标题","Subtitles":"副标题","Subtle":"柔和","Summarizing call…":"正在总结调用…","Summary":"摘要","Sunday":"周日","Switch To":"切换到","Switch mic":"切换麦克风","Switch to Dark Mode":"切换至深色模式","Switch to Light Mode":"切换至浅色模式","Switch to RTL text direction":"切换为从右到左文本方向","Switch to This Computer":"切换到此电脑","Switch to default text direction":"切换为默认文本方向","Switched to Custom Order":"已切换为自定义排序","Switched to Manual Order":"已切换为手动排序","Sync JJ Worktrees to Head":"将 JJ 工作树同步至最新提交（Head）","Sync JJ worktrees to head":"将 JJ 工作树同步至最新提交（Head）","Sync newly created JJ worktrees to head when starting a conversation.":"开始新对话时，将新创建的 JJ 工作树同步至最新提交（Head）。","Synced":"已同步","System":"跟随系统","System Settings":"系统设置","System default":"系统默认","TAR.GZ file uploads are not currently supported in remote mode":"云端远程模式暂不支持上传 TAR.GZ 文件","Table options":"表格选项","Take control":"接管控制","Take over myself":"由我接管","Taking longer than usual to load":"加载耗时比平时更长","Target preview unavailable. This action can’t be allowed.":"目标预览不可用，无法允许此操作。","Task":"任务","Task Log":"任务日志","Task Logs":"任务日志","Team Agents":"团队智能体","Telemetry":"遥测","Telemetry is disabled for enterprise and Google Cloud plans.":"企业版和 Google Cloud 套餐已禁用遥测。","Telemetry is disabled in Settings":"已在设置中禁用遥测","Telemetry is off for all conversations.":"已关闭所有对话的遥测。","Telemetry is off for this conversation.":"已关闭当前对话的遥测。","Telemetry is turned off for your account.":"你的账号已关闭遥测功能。","Telemetry is turned off in settings":"已在设置中关闭遥测","Telemetry will be disabled for this conversation; click to enable.":"当前对话已禁用遥测，点击可开启。","Telemetry will be enabled for this conversation; click to disable.":"当前对话已启用遥测，点击可关闭。","Tell the agent what to do instead...":"告诉智能体改用什么方式处理...","Tell us anything else here (optional)":"欢迎在此补充其他意见（可选）","Terminal":"终端","Terminal & Tooling Permissions":"终端与工具权限","Terminal Command Auto Execution":"终端命令自动执行策略","Terminal Commands":"终端命令","Terminal Placement":"终端位置","Terminal command auto execution":"终端命令自动执行策略","Terminal command automatically proceeds if the command runs inside the sandbox. Otherwise, it requests review.":"若终端命令在沙盒内运行则自动执行，否则将请求你审核。","Terminal commands":"终端命令","Terminal commands automatically proceed inside the sandbox. A command that needs to leave the sandbox proceeds only if an agent judges it reversible, and otherwise requests review.":"沙盒内的终端命令会自动执行；需要脱离沙盒的命令仅在智能体判断可逆时自动执行，否则将请求你审核。","Terminal commands the agent can execute in this workspace.":"智能体在此工作区内可执行的终端命令。","Terminal commands the agent can execute.":"智能体可以执行的终端命令。","Terminal execution policy":"终端执行策略","Terminal placement":"终端位置","Terminal sandbox is not supported in this environment":"当前环境不支持终端沙盒","Terminal: Add to Chat":"终端：添加到对话","Terminal: Select All":"终端：全选","Terminals":"终端","Terms of Service":"服务条款","Text to send:":"发送文本：","Text to type:":"输入文本：","Text viewer":"文本查看器","Thank you! Your feedback has been submitted successfully.":"感谢反馈！你的反馈已成功提交。","Thanks for the feedback":"感谢你的反馈","The Hub sent an unexpected response.":"客户端返回了意外响应。","The Orchestrator's own planner":"使用编排器自身的规划模型","The agent always asks for confirmation before executing terminal commands (except those in the Allow list).":"智能体在执行终端命令前始终请求确认（白名单中的命令除外）。","The agent always asks for review.":"智能体始终请求审核。","The agent never asks for confirmation before executing terminal commands (except those in the Deny list). This provides the agent with the maximum ability to operate over long periods without intervention, but also has the highest risk of the agent executing an unsafe terminal command.":"智能体在执行终端命令前从不请求确认（黑名单中的命令除外）。这能让智能体长时间自主运行而无需人工干预，但执行不安全终端命令的风险也最高。","The agent never asks for review. This maximizes the autonomy of the agent, but also has the highest risk of the agent operating over unsafe or injected artifact content.":"智能体从不请求审核。这可最大化智能体的自主性，但基于不安全或被注入的产物内容继续操作的风险也最高。","The agent will frequently ask for review.":"智能体将频繁请求审阅。","The agent will never request for review.":"智能体将不再请求审阅。","The agent will wait for you to install the browser extension.":"智能体将等待你安装浏览器扩展。","The agent works with autonomy-enhancing features and does not ask questions or request new permissions.":"智能体将启用自主增强特性运行，期间不会向你提问或请求新权限。","The breakdown below shows token usage from customizations like rules, skills, and MCP. If a budget is exceeded, large rules are demoted to path pointers and large customizations are excluded automatically.":"下方展示了规则、技能和 MCP 等自定义项的 Token 占用明细。超出预算上限时，体积较大的规则会自动降级为路径引用，体积较大的自定义项会自动从上下文中排除。","The browser has not started yet":"浏览器尚未启动","The browser subagent can be invoked by typing /browser in the conversation input box.":"在对话输入框中输入 /browser 可调用浏览器子智能体。","The browser subagent has been disabled by your administrator. Contact your administrator to enable browser use.":"管理员已禁用浏览器子智能体，请联系管理员以启用浏览器功能。","The browser view is not available for this conversation":"当前对话无法使用浏览器视图","The browser was restarted. Pages that were open, text typed into them and sign-ins from before are gone.":"浏览器已重启。此前打开的页面、输入的内容及登录状态均已清除。","The conversation this was forked from is no longer available.":"此分支所源自的原始对话已不可用。","The conversation was compacted to fit within the context window.":"对话已压缩以适应上下文窗口。","The conversation was compacted while generating this response.":"生成此回复期间对话已被压缩。","The environment is not running":"运行环境未启动","The full developer experience.":"完整的开发者体验。","The list of remote devices is not available right now. Devices may still be connected.":"暂时无法获取远程设备列表，设备可能仍处于连接状态。","The main conversation's input isn't available right now.":"主对话输入框当前不可用。","The page shows here once the agent opens one.":"智能体打开网页后将在此处显示。","The plugin marketplace is disabled by your organization.":"你的组织已禁用插件市场。","The tab was closed.":"此标签页已关闭。","The voice dictation quota for this account is used up. Try again later.":"此账号的语音听写配额已用完，请稍后再试。","The voice used in Voice mode. Powered by Gemini Live.":"语音模式使用的音色，由 Gemini Live 提供支持。","The window title matches a privacy rule.":"窗口标题触发了隐私规则。","Theme":"主题","Themes":"主题","Then create the project in its window.":"随后可在其窗口中创建项目。","There are no customizations enabled.":"当前未启用任何自定义项。","There was an unexpected issue setting up your account.":"设置你的账号时遇到意外问题。","These MCP allowlist rules are enforced by your organization's administrator.":"这些 MCP 白名单规则由所在组织的管理员强制执行。","These allowed domain rules are set by your organization's administrator and cannot be removed.":"这些允许的域名规则由组织管理员设置，无法移除。","These come with the plugin and can't be revoked.":"这些权限随插件附带，无法撤销。","These servers need you to sign in before the agent can use their tools.":"这些服务器需要你先完成登录，智能体才能使用其工具。","These settings can only be changed on the computer running the app, not from a remote session.":"这些设置只能在运行应用的本机上修改，无法在远程会话中修改。","Thinking":"思考深度","Thinking effort":"思考强度","Thinking...":"思考中...","Thinking…":"思考中…","Third-Party Models":"第三方模型","Third-party models use pay-as-you-go billing. Contact your administrator for access.":"第三方模型采用随用随付计费。如需访问权限，请联系管理员。","This Computer":"此电脑","This Conversation":"当前对话","This MCP server can no longer be configured.":"此 MCP 服务器已无法配置。","This account is ineligible for higher rate limits in your region at this time.":"此账号目前在你所在地区不符合获享更高速率限额的资格。","This account is ineligible for higher rate limits through a Google AI plan at this time.":"此账号目前不符合通过 Google AI 方案获享更高速率限额的资格。","This action can’t be allowed.":"无法允许此操作。","This app is blocked for computer use.":"此应用已被禁止用于电脑操控。","This app is not allowed in previews.":"此应用不允许在预览中显示。","This automation is currently stopped. Events and stdout streams will appear here once started.":"此自动化任务当前已停止，启动后将在此显示事件与标准输出流。","This chat is archived.":"此对话已归档。","This chat's environment is paused. Click to resume and load media.":"此对话的环境已暂停，点击恢复并加载媒体。","This chat's environment is paused. Click to resume and load this image.":"此对话的环境已暂停，点击恢复并加载此图片。","This chat's environment is paused. Close this preview and click a tile to resume.":"此对话的环境已暂停，请关闭此预览并点击缩略图卡片以恢复。","This client was started with no custom flags.":"当前客户端启动时未附带实验开关。","This computer":"此电脑","This conversation grew too large, so the history before this point may be missing or incomplete.":"此对话内容过长，此位置之前的历史记录可能缺失或不完整。","This conversation is also open in another app. Sending messages from both may cause conflicts.":"此对话同时在另一个应用中打开，在两端发送消息可能会导致冲突。","This environment is unavailable.":"此环境不可用。","This extension has no declared permissions requiring user input.":"此扩展程序没有需要用户输入的已声明权限。","This file type is not currently supported in remote mode":"云端远程模式暂不支持上传此文件类型","This host cannot create a workspace there.":"此主机无法在该位置创建工作区。","This link wants to open an app on your device.":"此链接希望打开你设备上的应用程序。","This page is going away soon":"此页面即将下线","This page is not allowed in previews.":"此页面不允许在预览中显示。","This page is taking longer than expected to load, or it may be blocking embedded views (via X-Frame-Options or CSP).":"此页面加载耗时超出预期，或者可能禁止内嵌显示（通过 X-Frame-Options 或 CSP）。","This page is taking longer than expected to load, or it may be blocking embedded views (via X-Frame-Options or CSP). We'll keep waiting, or you can open it directly in a new tab.":"此页面加载耗时超出预期，或者可能禁止内嵌显示（通过 X-Frame-Options 或 CSP）。系统将继续等待，你也可以直接在新标签页中打开。","This page isn’t working":"此页面无法正常工作","This page says":"此页面显示","This permanently deletes all of your Remote Agents conversations, projects, scheduled tasks, connected plugins and settings, and stops any running remote agents. It can't be undone. Data in the desktop app and your Google account are not affected, and you can keep using Remote Agents afterwards.":"这将永久删除你所有的远程智能体对话、项目、计划任务、已连接插件及设置，并停止所有正在运行的远程智能体。此操作无法撤销。桌面应用中的数据和你的 Google 账号不受影响，之后仍可继续使用远程智能体。","This plugin is currently stopped. Events and stdout streams will appear here once started.":"此插件当前已停止，启动后将在此显示事件与标准输出流。","This plugin may be uninstalled, disabled, or unavailable in your current conversation.":"此插件可能已卸载、已禁用，或在当前对话中不可用。","This plugin requires authentication before the agent can use its tools.":"此插件需要你先完成身份验证，智能体才能使用其工具。","This plugin view runs inside a conversation. Start a new conversation, then open it again.":"此插件视图需在对话内运行。请新建对话后重新打开。","This plugin was force disabled.":"此插件已被强制禁用。","This project is in Restricted Mode":"此项目处于受限模式","This project is in Restricted Mode because it contains an untrusted folder. Customizations from this project (MCP servers, hooks, agents, plugins, environment variables) are blocked until all of its folders are trusted.":"此项目包含未受信任的文件夹，因此处于受限模式。在信任其所有文件夹之前，该项目的自定义配置（MCP 服务器、钩子、智能体、插件、环境变量）将被阻止。","This project overrides your global permission settings.":"此项目已覆盖你的全局权限设置。","This request is no longer available.":"此请求已失效。","This request requires approval in the desktop app.":"此请求需要在桌面应用中审批。","This server needs you to sign in before the agent can use its tools.":"此服务器需要你先完成登录，智能体才能使用其工具。","This service is disabled by your organization administrator.":"此服务已被组织管理员禁用。","This setting is turned off for your account.":"你的账号已关闭此项设置。","This shortcut is reserved by browser tabs and may not trigger in Web mode. It works in the Desktop Hub or installed PWA.":"此快捷键已被浏览器标签页占用，在网页模式下可能无法触发；在桌面端或已安装的 PWA 中可正常使用。","This side question isn't available in this conversation.":"此追问在当前对话中不可用。","This sidecar failed to start.":"此扩展服务启动失败。","This site can’t be reached":"无法访问此网站","This site’s server IP address could not be found.":"找不到此网站的服务器 IP 地址。","This skill was force disabled.":"此技能已被强制禁用。","This undo action will not make any code changes.":"此撤销操作不会更改任何代码。","This will permanently delete":"这将永久删除其中的","This will restore your":"这将恢复你的","This workspace overrides your global permission settings.":"此工作区已覆盖你的全局权限设置。","Thought Process":"思考过程","Thread link copied":"对话链接已复制","Thread reply":"话题回复","Thursday":"周四","Time":"时间","Time Zone":"时区","Timeout:":"超时：","To modify notification settings, open your operating system's system preferences.":"要修改通知设置，请打开操作系统的系统设置。","To:":"发送至：","Today":"今天","Toggle Auxiliary Pane":"切换辅助面板","Toggle Between Light/Dark Themes":"切换浅色 / 深色主题","Toggle Editor":"切换编辑器","Toggle Environment Selector":"切换运行环境选择器","Toggle File Viewer":"切换文件查看器","Toggle Google Cloud projects":"切换 Google Cloud 项目列表","Toggle Maximize Side Panel":"最大化 / 还原侧边面板","Toggle Model Selector":"切换模型选择器","Toggle Overview Panel":"切换概览面板","Toggle Project Selector":"切换项目选择器","Toggle Side Panel":"切换侧边面板","Toggle Sidebar":"切换侧边栏","Toggle Terminal":"切换终端","Toggle Terminal Panel":"切换终端面板","Toggle Voice Recording":"切换语音输入","Toggle Word Wrap":"切换自动换行","Toggle loop":"切换循环播放","Toggle this on to allow creating new issues.":"开启后允许创建新的 Issue。","Toggle this on to allow creating new pull requests.":"开启后允许创建新的拉取请求。","Toggle this on to enable read access on contents.":"开启后允许读取仓库内容。","Token Usage":"Token 占用","Tomorrow":"明天","Too many apps are set. Remove one first.":"已配置的应用数量过多，请先移除一个。","Too many files to upload":"上传文件数量过多","Tool Permissions":"工具权限","Tool permissions":"工具权限","Tools & setup categories":"工具与配置类别","Transcribing audio…":"正在转录音频…","Trigger":"触发方式","Trigger multiple response variants from the same prompt.":"基于同一提示词同时生成多个候选回复。","Triggers that run an agent on a schedule or when events happen.":"按计划时间或特定事件触发智能体自动运行。","Trouble signing in? Enter authorization code":"登录遇到问题？输入授权码","True changes vs the parent workspace":"相对于父工作区的实际变更","Trust":"信任","Trust folders in this project?":"信任此项目中的文件夹？","Trusted":"已信任","Trusted (inherited)":"已信任（继承）","Trusting a folder also allows customizations in its parent folders, up to the root of its repository.":"信任文件夹也会同时允许其父目录（直至代码仓库根目录）中的自定义配置。","Trusting applies from your next message.":"信任设置将从你的下一条消息开始生效。","Try Again":"重试","Try again":"重试","Try attaching fewer files at once or splitting large folders into smaller uploads.":"请尝试减少单次附加的文件数，或将大型文件夹拆分为较小批次上传。","Try out early-stage features before they ship. These may be changed or removed at any time. These features are experimental, and we make no guarantees about performance or functionality.":"抢先体验尚未正式发布的早期实验性功能。这些功能随时可能变更或移除，我们不对其性能或稳定性作保证。","Tuesday":"周二","Turbo":"极速模式（Turbo）","Turbo mode":"极速模式（Turbo）","Turn":"本轮","Turn on Memory to manage saved memories.":"开启「记忆」以管理已保存的记忆。","Turn on a flag you don't have":"输入要开启的实验开关名称","Turned off by your admin":"已由管理员关闭","Type":"输入","Type a message or attach an image to send":"输入消息或附加图片以发送","Type a message to send":"输入要发送的消息","Type a voice variant name, such as rev27.":"输入语音变体名称，例如 rev27。","Type your own answer":"输入你自己的回答","Typing your corp password here may trigger a Password Alert reset.":"在此输入企业密码可能会触发密码安全警报重置。","UI Plugins":"UI 插件","UI plugins":"UI 插件","URLs the agent can actuate on in this workspace.":"智能体在此工作区内可进行交互操作的网址。","URLs the agent can actuate on using the browser.":"智能体可以使用浏览器执行操作的网址。","URLs the agent can read or open in the browser.":"智能体可以在浏览器中读取或打开的网址。","URLs the agent can read or open in this workspace.":"智能体在此工作区内可读取或打开的网址。","Unable to load PDF viewer.":"无法加载 PDF 查看器。","Unable to load sandboxed HTML preview.":"无法加载沙盒 HTML 预览。","Unable to verify organization policy":"无法验证组织策略","Unarchive":"取消归档","Unarchive the main conversation to insert":"取消归档主对话后即可插入","Unavailable":"不可用","Unavailable computer":"不可用的电脑","Uncommitted":"未提交的变更","Undo":"撤销","Undo restores your entire workspace to its state at this point.":"撤销会将整个工作区恢复到此刻的状态。","Undo to Here":"撤销到此处","Undo to this point":"撤销到此处","United States":"美国","Unknown":"未知","Unknown Server":"未知服务器","Unknown Worktree":"未知工作树","Unmute Tab":"取消静音标签页","Unmute audio":"取消音频静音","Unmute mic":"取消静音麦克风","Unmute tab":"取消静音标签页","Unmute video":"取消视频静音","Unnamed":"未命名","Unnamed rule":"未命名规则","Unpair":"取消配对","Unpair this device? It will be disconnected and will need to pair again to connect.":"确定要取消配对此设备吗？取消后设备将断开连接，下次连接需重新配对。","Unpairing…":"正在取消配对…","Unpin":"取消置顶","Unpin Tab":"取消固定标签页","Unpin This Conversation":"取消置顶此对话","Unpin conversation":"取消置顶对话","Unread":"未读","Unsent draft":"未发送的草稿","Untitled":"未命名","Untitled Conversation":"未命名对话","Untitled conversation":"未命名对话","Untitled project":"未命名项目","Untitled thread":"未命名话题","Untracked":"未跟踪","Untrust":"取消信任","Untrusted folders":"未受信任的文件夹","Untrusted sidecar":"未受信任的扩展服务","Unverified signature (may be unsigned or ad-hoc)":"未验证签名（可能未签名或为临时签名）","Update":"更新","Update Anyway":"仍然更新","Update Available":"有可用更新","Update all":"全部更新","Update required":"需要更新","Updated":"已更新","Updater":"更新","Updates also apply automatically on next restart.":"更新也会在下次重启时自动应用。","Updating":"正在更新","Updating all plugins":"正在更新所有插件","Updating will restart the server and apply the latest changes.":"更新将重启服务并应用最新更改。","Updating...":"正在更新...","Updating…":"正在更新…","Upgrade":"升级","Upgrade for access":"升级以获取访问权限","Upgrade for higher limits and uninterrupted access.":"升级即可获享更高用量限额及不间断的访问权限。","Upgrade for highest rate limits":"升级以获取最高速率额度","Upgrade to AI Ultra":"升级至 AI Ultra","Upgrade to AI Ultra Access to receive the highest rate limits.":"升级至 AI Ultra Access 以获享最高速率限额。","Upgrade to AI Ultra for Business to receive the highest rate limits.":"升级至 AI Ultra for Business 以获享最高速率限额。","Upload":"上传","Upload Debug Bundle":"上传调试包","Upload Files":"上传文件","Upload exceeds size limit":"上传大小超出限制","Upload failed":"上传失败","Upload large folders or batches of files to Google Drive, then reference them directly in your prompt with @drive.":"将大型文件夹或批量文件上传至 Google Drive，然后在提示词中直接使用 @drive 引用。","Upload skill":"上传技能","Upload to Remote":"上传至云端","Uploaded files and connected resources are mounted in your cloud environment.":"上传的文件与已关联资源已挂载至你的云端环境。","Uploaded project files and in-chat attachments are stored on Google servers and mounted into your cloud sandbox so your agent can read and work with them.":"上传的项目文件和对话附件会存储在 Google 服务器上，并挂载到你的云端沙盒中，以便智能体读取和处理。","Uploading":"正在上传","Uploading to Drive…":"正在上传至 Drive…","Uploading to Google Drive…":"正在上传至 Google Drive…","Uploading...":"正在上传...","Uploads":"上传文件","Uptime":"运行时长","Usage":"用量","Usage past limits draws from prepaid AI credits.":"超出限额的用量将从预付 AI 额度中扣除。","Use":"使用","Use 1 banked reset?":"使用 1 次储备重置？","Use @drive":"使用 @drive","Use Add MCP to browse the store, or add a custom server via the MCP config.":"点击“添加 MCP”浏览商店，或通过 MCP 配置文件添加自定义服务器。","Use Add MCP to browse the store.":"点击“添加 MCP”浏览商店。","Use Advanced SSO Config":"使用高级 SSO 配置","Use Browser Use for web pages":"使用浏览器操控处理网页","Use Business Account":"使用企业账号","Use Default":"使用默认配置","Use Existing":"使用现有项目","Use Global Settings":"使用全局设置","Use Google Drive for large uploads":"大文件上传请使用 Google Drive","Use a Gemini Enterprise license purchased on your own Google Cloud project.":"使用在您自己的 Google Cloud 项目中购买的 Gemini Enterprise 许可证。","Use enterprise SSO":"使用企业 SSO","Use full Git clones for Best of N":"为 Best of N 使用完整 Git 克隆","Use full VCS clones for Best of N":"为 Best of N 使用完整 VCS 克隆","Use reset":"使用重置","Use the IDE's shell integration to detect and report terminal command execution. When disabled, the agent uses its own shell. Restart the application for this to take effect.":"使用 IDE 的 Shell 集成来检测和报告终端命令执行情况。禁用时，智能体将使用自带 Shell。重启应用后生效。","Use this form if you cannot connect to Remote Control. If your instance is already connected and you are experiencing issues in the browser, report directly from the Remote Control web page so that relevant logs are included. Some helpful information includes:":"如果无法连接远程控制，请使用此表单反馈。若实例已连接但在浏览器中遇到问题，请直接从远程控制网页端提交反馈以自动附带相关日志。建议包含以下信息：","Use this if your admin gave you a WIF config. Paste it below to sign in.":"如果你的管理员提供了 WIF 配置，请在下方粘贴以登录。","Use this option if your administrator has provided you with a Google Cloud":"如果管理员为您提供了 Google Cloud","Used as this server's ID in mcp_config.json, in lowercase with hyphens (for example, \"My Server\" becomes \"my-server\").":"将作为此服务器在 mcp_config.json 中的 ID（小写字母加连字符，例如 \"My Server\" 会变为 \"my-server\"）。","Used for:":"用途：","Useful for tasks that require file access across your full machine. The agent has full read and write access to all local files, but all proposed terminal commands require manual review and approval before running.":"适用于需要跨全盘访问文件的任务。智能体拥有本机所有文件的完整读写权限，但所有终端命令在运行前仍需人工审核批准。","Useful for typical development with an emphasis on security. It prioritizes safety over speed by requiring manual approval for all terminal commands and files outside the project directory.":"适用于注重安全性的常规开发场景。所有终端命令和项目目录外的文件操作均需人工批准，安全性优先于速度。","User Type":"用户类型","Uses standalone Antigravity chords (e.g. Ctrl+I Focus Input, Ctrl+Shift+O New Conversation, Ctrl+K Picker in chat, Ctrl+, Settings, Ctrl+[/] History). Replaces Go to Symbol (Ctrl+Shift+O) and Trigger Suggest (Ctrl+I), and rebinds VS Code Settings to Ctrl+Alt+,.":"使用独立 Antigravity 组合键（例如 Ctrl+I 聚焦输入框、Ctrl+Shift+O 新建对话、Ctrl+K 对话内选择器、Ctrl+, 设置、Ctrl+[/] 历史记录）。将替换“转到符号”(Ctrl+Shift+O) 与“触发建议”(Ctrl+I)，并将 VS Code 设置重绑为 Ctrl+Alt+,。","Uses standalone Antigravity chords (e.g. ⌘I Focus Input, ⌘⇧O New Conversation, ⌘K Picker in chat, ⌘, Settings, ⌘[/] History). Replaces Go to Symbol (⌘⇧O) and Trigger Suggest (⌘I), and rebinds VS Code Settings to ⌘⌥,.":"使用独立 Antigravity 组合键（例如 ⌘I 聚焦输入框、⌘⇧O 新建对话、⌘K 对话内选择器、⌘, 设置、⌘[/] 历史记录）。将替换“转到符号”(⌘⇧O) 与“触发建议”(⌘I)，并将 VS Code 设置重绑为 ⌘⌥,。","Uses your local files and tools. Schedules only.":"使用本机文件与工具。仅支持定时触发。","Using browser and computer":"正在使用浏览器和电脑","Using your Gemini API key":"正在使用你的 Gemini API 密钥","VCS used when creating a new workspace, including workspaces generated based off your initial prompt.":"创建新工作区（包括根据初始提示词自动生成的工作区）时使用的版本控制系统。","VS Code Default":"VS Code 默认","VS Code Keyboard Shortcuts":"VS Code 键盘快捷键","VS Code keyboard shortcuts":"VS Code 快捷键","Validate":"验证","Validating setup script…":"正在验证初始化脚本…","Value is required.":"值为必填项。","Verbose":"详细","Verbose Agent Chat":"显示详细执行过程","Verified":"已核验","Verify":"前往验证","Verify that these licenses were provided by your administrator and that you trust the project ID before proceeding. Account activity and data may be logged by your organization.":"继续前请确认这些许可证由你的管理员提供，且你信任该项目 ID。账号活动和数据可能会被所在组织记录。","Version":"版本","Version Info":"版本信息","Vetted (Preview)":"安全审查（预览）","Video player":"视频播放器","View":"视图","View Debug":"查看调试信息","View Diff":"查看差异","View File":"查看文件","View Logs":"查看日志","View MCP servers":"查看 MCP 服务器","View Split Diff":"左右分栏对比视图","View Stacked Diff":"上下对比视图","View Usage":"查看用量","View archived in the sidebar":"可在侧边栏的筛选菜单中查看已归档对话","View network requests":"查看网络请求","View plan":"查看套餐","View plans":"查看订阅方案","View site information":"查看站点信息","Visit":"前往","Visited URLs and autocomplete suggestions.":"已访问的网址与自动补全建议。","Voice":"语音","Voice Mode":"语音模式","Voice Speed":"语速","Voice dictation error":"语音听写出错","Voice dictation is busy right now. Try again in a few minutes.":"语音听写服务当前繁忙，请几分钟后再试。","Voice dictation isn't available for this account. If your organization manages your account, ask your admin to check your license.":"此账号暂不支持语音听写。若你的账号由组织管理，请联系管理员检查许可证状态。","Voice engine":"语音引擎","Voice engine address":"语音引擎地址","Voice mode":"语音模式","Voice mode in progress":"正在进行语音对话","Voice speed":"语速","Voice transcript":"语音转写记录","Voice volume":"语音音量","Voices":"音色列表","Volume":"音量","WIF Config":"WIF 配置","Wait for Idle":"等待空闲","Wait for the current response to finish before sending a message.":"请等待当前回复完成后再发送消息。","Waiting for app identity verification":"正在等待应用身份校验","Waiting for approval":"等待批准","Waiting for approval to grant administrator access":"等待批准授予管理员权限","Waiting for attachments to finish uploading…":"正在等待附件上传完成…","Waiting for folders to finish zipping…":"正在等待文件夹压缩完成…","Waiting for response... (Esc to minimize)":"正在等待回复...（按 Esc 最小化）","Waiting for subagent":"正在等待子智能体","Waiting for the SSH connection to finish":"正在等待 SSH 连接完成","Waiting for the agents’ windows…":"正在等待智能体窗口…","Waiting for tool permission approval — click Open in full conversation (↗) to approve":"正在等待工具权限审批 — 点击「在完整对话中打开」(↗) 进行批准","Waiting for user input":"等待用户输入","Waiting for video…":"正在等待视频…","Waiting for you to finish signing in…":"正在等待你完成登录…","Waiting for your answer":"等待你的回答","Waiting for your input":"等待你的输入","Waiting on you":"等待你的操作","Wake now":"立即唤醒","Warm and approachable":"温和平易","Warm and engaging":"温暖亲切","Watch live":"实时观看","We apologize for the inconvenience. Please try again later.":"很抱歉给你带来不便，请稍后再试。","We couldn't load your available plans. Please try again.":"无法加载你的可用套餐，请重试。","We recommend attaching logs. Attaching logs will help the Antigravity team act on and prioritize your feedback.":"建议附带日志，这有助于 Antigravity 团队更快定位并优先处理你的反馈。","Web browsers can't be controlled by Computer Use. Browser Use is disabled by your organization's administrator.":"电脑操控无法直接控制网页浏览器。浏览器操控功能已被你的组织管理员禁用。","Web browsers can't be controlled by Computer Use. Browser Use isn't available to handle web pages right now.":"电脑操控无法直接控制网页浏览器。浏览器操控功能当前暂不可用。","Web browsers can't be controlled by Computer Use. Set up Browser Use in Browser Settings to handle web pages.":"电脑操控无法直接控制网页浏览器。请在「浏览器设置」中配置浏览器操控以处理网页。","Websites allowed, asked, or blocked for the agent. Clicking \"Always allow\" on a prompt adds the site here.":"为智能体配置允许、询问或禁止的网站。在提示中点击“始终允许”会将站点添加到此处。","Wednesday":"周三","Weekdays (Mon–Fri)":"工作日（周一至周五）","Weekly":"每周","Weekly Limit Remaining":"本周剩余额度","Weekly limit":"本周额度","Welcome back. Where should we pick up?":"欢迎回来，我们从哪里继续？","Welcome to Antigravity":"欢迎使用 Antigravity","Welcome to Antigravity!":"欢迎使用 Antigravity！","What did you like about this call? (optional)":"你喜欢这次通话的哪些方面？（可选）","What did you like? Select any that apply (optional).":"你满意哪些方面？可多选（可选）。","What functionality you expect your account tier to have available that is missing":"你认为当前账号等级应当具备但缺失的功能","What is missing in your workflow":"当前工作流中缺少什么功能","What quota or feature is being incorrectly limited":"哪些配额或功能被错误限制","What should it do?":"它应该执行什么任务？","What should the agent do on each run?":"每次运行时智能体应执行什么操作？","What should the agent do on each run? For example: summarize new bugs assigned to me and anything that changed overnight.":"每次运行时智能体应执行什么操作？例如：汇总新指派给我的缺陷以及夜间发生的所有变更。","What should this coordinator accomplish?":"希望该协调器完成什么目标？","What to import":"导入内容","What was off? Select any that apply (optional).":"哪里不太对劲？可多选（可选）。","What you would like to see to address this gap in your workflow":"你希望通过怎样的功能来填补这一空缺","What's in this bundle":"套装包含内容","Whatever the voice-engine-addr flag serves you.":"使用 voice-engine-addr 开关下发的默认地址。","When":"何时运行","When an event happens":"事件触发","When enabled, the agent will include default customizations, including default skills.":"启用后，智能体将包含默认自定义配置（包括内置技能）。","When enabled, the agent will include default plugins, including default skills.":"启用后，智能体将包含默认插件（含默认技能）。","When enabled, the values below replace the auto-detected OS, host, and user type used for feature gating.":"启用后，下方配置将覆盖用于功能开关判定的自动检测操作系统、宿主环境和用户类型。","When it runs":"运行时间","When should it run?":"应在何时运行？","When something happens":"当特定事件发生时","When toggled on, Antigravity collects usage data to help Google enhance performance and features.":"开启后，Antigravity 会收集使用数据，以帮助 Google 改进性能和功能。","When toggled on, Antigravity will use your AI credits to fulfill model requests once you're out of model quota. Antigravity will always use your model quota first before using AI credits.":"开启后，模型配额用尽时，Antigravity 会使用你的 AI 点数继续处理请求。始终优先使用模型配额，再使用 AI 点数。","When you need a browser, read this Skill by default. Use it to open and operate websites, fill forms, click buttons, take screenshots, extract page data, sign in, and perform other browser automation tasks, as well as web app testing, dogfooding, QA, bug investigation, and app-quality review. ego-browser (ego-lite) is a Chromium browser designed for both human users and AI Agents. Agents can use the user's logged-in websites and personal context to complete tasks and collaborate smoothly with the user through the browser interface. Therefore, prefer ego-browser over built-in browsers or other web tools.":"需要使用浏览器时默认读取此技能。可用于打开和操作网页、填写表单、点击按钮、截图、提取页面数据、登录及执行各类浏览器自动化、Web 应用测试、QA 和问题排查。ego-browser 是专为人类用户与 AI 智能体设计的 Chromium 浏览器，可复用已登录站点与个人上下文协同完成任务。","Where":"运行位置","Where it runs":"运行位置","Where should it run?":"应在哪里运行？","Whether it never connects or is intermittent/flaky":"是始终无法连接，还是连接不稳定/偶发断开","Whether the agent asks you to review its documents.":"设置智能体是否请你审核其文档。","Which workspace the New Conversation button and keyboard shortcut start you in.":"设置“新建对话”按钮及快捷键默认进入的工作区。","Wide":"宽","Window":"窗口","Window hidden for privacy":"为保护隐私已隐藏窗口","Window:":"窗口：","Windows Subsystem for Linux":"适用于 Linux 的 Windows 子系统（WSL）","Work in a New Worktree":"在新工作树中工作","Work with local agents from another device.":"从其他设备使用本机智能体。","Workflow runs":"工作流运行（Workflows）","Workforce Identity Federation URL":"Workforce Identity Federation URL","Working":"工作中","Working Section":"进行中分组","Workspace":"工作区","Workspace + Worktree":"工作区 + 工作树","Workspace Agent":"工作区智能体","Workspace Browser":"工作区浏览器","Workspace Command Access":"工作区命令访问","Workspace Creation":"工作区创建","Workspace File Access":"工作区文件访问","Workspace Folders":"工作区文件夹","Workspace General":"工作区通用设置","Workspace Name":"工作区名称","Workspace Settings":"工作区设置","Workspace Trust is not available":"工作区信任不可用","Workspace Trust is off":"工作区信任已关闭","Workspace URI Switcher":"工作区 URI 切换器","Workspace URI query parameter":"工作区 URI 查询参数","Workspace URI to switch to":"要切换到的工作区 URI","Workspace Web Access":"工作区网络访问","Workspace archived":"工作区已归档","Workspace folder suggestions":"工作区文件夹建议","Workspaces":"工作区","Workspaces (Archived)":"工作区（已归档）","Worktree":"工作树 (Worktree)","Worktree Branches":"工作树分支","Worktree Name":"工作树名称","Worktrees are a git feature. This folder is shared as is.":"工作树是 Git 功能，此文件夹将按原样共享。","Write Files":"写入文件","Yes, allow":"是，仅允许本次","Yes, allow for this conversation":"是，在此对话中允许","Yes, allow for this task":"是，仅在本次任务中允许","Yes, allow in this conversation":"是，在当前对话中允许","Yes, allow this download":"是，仅允许本次下载","Yes, allow this time":"是，仅允许本次","Yes, always allow":"是，始终允许","Yes, always allow in this project":"是，在此项目中始终允许","Yes, and always allow":"是，并在全局始终允许","Yes, and always allow in this conversation":"是，并在此对话中始终允许","Yes, save rule globally":"是，保存为全局规则","Yes, save rule in this conversation":"是，在此对话中保存规则","Yesterday":"昨天","You are in control":"始终由你掌控","You are logged in using Application Default Credentials (ADC). To log out, undo any changes to ~/.gemini/config/config.json (or unset AGY_ADC_AUTH if launched from terminal) and restart the application.":"当前使用应用默认凭据 (ADC) 登录。如需退出登录，请还原对 ~/.gemini/config/config.json 的修改（若从终端启动请取消设置 AGY_ADC_AUTH），然后重启应用。","You are logged in using environment credentials and cannot sign out from the application.":"当前使用环境凭据登录，无法在应用内退出登录。","You are subscribed to the best Google AI plan.":"你已订阅最高等级的 Google AI 套餐。","You are subscribed to the best Google Workspace plan.":"你已订阅最高级别的 Google Workspace 方案。","You are subscribed to the best plan.":"你已订阅最高级别的方案。","You can always change this in Settings.":"你随时可以在设置中更改此项。","You can change this in":"你可以稍后在","You can upgrade to a Google AI Pro plan to receive higher rate limits.":"升级到 Google AI Pro 套餐可获得更高的使用额度。","You can upgrade to a Google AI Ultra plan to receive higher rate limits.":"升级到 Google AI Ultra 套餐可获得更高的使用额度。","You can upgrade to a higher Google AI Ultra plan to receive the highest rate limits.":"你可以升级至更高级别的 Google AI Ultra 方案以获享最高速率限额。","You can view or manage plugins, skills, and servers once this machine is connected and available.":"此机器连接并可用后，即可查看或管理插件、技能和服务器。","You cannot sign out from Remote Control. Please sign out on your local application.":"无法在远程控制端退出登录，请在本机应用中退出。","You don't have any custom agents or plugins configured. Create agent scripts in the agents/ directory or add plugins to the plugins/ directory inside your Gemini configuration folder.":"当前未配置任何自定义智能体或插件。你可以在 Gemini 配置目录下的 agents/ 目录中创建智能体脚本，或在 plugins/ 目录中添加插件。","You have":"你拥有","You have a banked reset":"你拥有 1 次储备重置","You have a banked reset — use it now to restore 100%.":"你有可用的储备重置——立即使用以恢复至 100%。","You have a conversation in progress. Updating will cancel it and you'll need to manually restart it.":"当前有 1 个进行中的对话。更新将取消对话，之后需要手动重新启动。","You have a conversation in progress. Updating will interrupt it, and it will automatically resume once the update completes.":"当前有 1 个进行中的对话。更新将暂时中断对话，并在更新完成后自动恢复。","You have exhausted your capacity on this model.":"你在此模型上的容量已用尽。","You have exhausted your quota on this model.":"你在此模型上的配额已用尽。","You still have at least 20% quota remaining. Unused quota won't carry over.":"你当前仍剩余至少 20% 的配额，未使用的配额不会结转。","You're all caught up":"已全部处理完毕","You're in control — the agent has stopped. Finish in":"当前由你接管——智能体已停止。请在","Your Antigravity use will be associated with provided project.":"你的 Antigravity 使用情况将关联至所提供的项目。","Your Antigravity use will be associated with provided project. Make sure you trust the project ID before proceeding. Account activity and data may be logged by your organization.":"你的 Antigravity 使用情况将关联至所提供的项目。继续前请确认你信任该项目 ID，账号活动和数据可能会被所在组织记录。","Your Chrome tabs":"你的 Chrome 标签页","Your Gemini usage does not need a reset right now (all covered limits are already at 100%).":"你的 Gemini 用量目前无需重置（所有涵盖的限额均已为 100%）。","Your Gemini usage draws from your quota, with optional pay-as-you-go overages managed by your administrator. Contact your administrator for usage details.":"你的 Gemini 用量从配额中扣除，可选的随用随付超额用量由管理员管理。如需用量详情，请联系管理员。","Your Gemini usage limits have been reset!":"你的 Gemini 用量额度已重置！","Your Google AI Pro trial has lower rate limits and fewer models than paid Pro. You can upgrade to a paid Google AI Pro or Ultra plan for full access.":"你的 Google AI Pro 试用版比付费 Pro 的速率限额更低、可用模型更少。可升级至付费 Google AI Pro 或 Ultra 方案以获得完整访问权限。","Your MCP servers":"你的 MCP 服务器","Your Plan":"当前套餐","Your Plan:":"当前套餐：","Your Remote setting":"你的远程设置","Your This Computer setting":"你的此电脑设置","Your administrator has disabled MCP servers for this workspace.":"管理员已在此工作区禁用 MCP 服务器。","Your agent’s ability to execute commands is also controlled by enterprise security policies.":"智能体执行命令的能力同时受企业安全策略管控。","Your banked reset was applied. You can continue your conversation immediately.":"储备重置已生效，你可以立即继续对话。","Your browser blocked the sign-in page. Select Sign in on the bundle's page to try again.":"浏览器拦截了登录页面。请在合集页面选择「登录」重试。","Your changes were not saved. Please try again.":"更改未保存，请重试。","Your connection is not private":"你的连接不是私密连接","Your connection to this site is not secure":"你与此网站的连接不安全","Your environment gets a fake placeholder value under this name. The proxy swaps in the real secret only on requests to allowed hosts.":"运行环境会在此变量名下获得一个占位假值，代理仅在向允许的主机发起请求时替换为真实密钥。","Your marketplaces":"你的插件市场","Your models and quota now reflect your new plan.":"你的模型与配额已更新为新套餐。","Your network blocked voice dictation. Ask your admin to allow HTTP/2 to the voice dictation service and exempt it from TLS inspection.":"你的网络阻止了语音听写。请联系管理员放行至语音听写服务的 HTTP/2 连接并将其排除在 TLS 审查之外。","Your organization has run out of Antigravity funds. Prompt generation is paused until your administrator adds funds.":"你所在组织的 Antigravity 余额已耗尽。在管理员充值前，提示词生成将暂停。","Your organization's AI spending limit was reached. Ask your admin to raise it.":"已达到组织的 AI 消费上限，请联系管理员提高限额。","Your organization's allowlist controls which MCP servers can be installed.":"你的组织白名单控制允许安装哪些 MCP 服务器。","Your own OAuth client":"使用你自己的 OAuth 客户端","Your plan":"当前套餐","Your plan:":"当前套餐：","Your previous custom project order was replaced.":"已替换你之前的项目自定义排序。","Your previous custom workspace order was replaced.":"已替换你之前的工作区自定义排序。","Your previous manual project order was replaced.":"已替换你之前的项目手动排序。","Your previous manual workspace order was replaced.":"已替换你之前的工作区手动排序。","Your project's weekly Gemini Enterprise base quota.":"你的项目每周的 Gemini Enterprise 基础配额。","Your quota for this model has been reached.":"已达到此模型的配额上限。","Your quota for this model is running low.":"该模型的剩余配额较低。","Your sign-in needs an update. Sign in again to use Voice.":"登录状态需要更新，请重新登录以使用语音功能。","Your sign-in page was opened in a new browser tab. If your browser blocked the popup, open it directly below.":"登录页面已在新浏览器标签页中打开。若浏览器拦截了弹窗，请点击下方按钮直接打开。","Your usage is billed through your organization's pay-as-you-go AI credits managed by your administrator. Contact your administrator for usage and billing details.":"你的用量通过组织管理员管理的随用随付 AI 点数结算。如需用量与计费详情，请联系管理员。","You’re in control":"由你控制中","Zipping":"正在打包压缩","Zoom":"缩放","Zoom In":"放大","Zoom Out":"缩小","Zoom final result":"缩放最终结果","allow":"允许","already exists. Replace it with the selected folder?":"的个人技能已存在。要用所选文件夹替换它吗？","and select":"并选择","ask":"询问","at ref":"分支/引用：","back to 100% using your":"至 100%，并消耗你的","banked reset":"储备重置","by Google":"由 Google 提供","by Organization":"由组织提供","commands.":"命令的自定义组合键。","copy link":"复制链接","cumulative total for the conversation up to this point":"截至目前本对话的累计总计","deny":"禁止","documentation":"文档","e.g. Release helper":"例如：发布助手","e.g. work":"例如：工作","e.g., /path/to/file":"例如：/path/to/file","e.g., chromium/src":"例如：chromium/src","e.g., curl":"例如：curl","e.g., example.com":"例如：example.com","e.g., https://example.com":"例如：https://example.com","e.g., main or refs/heads/main":"例如：main 或 refs/heads/main","e.g., npm test":"例如：npm test","example: source ~/.jetski_shell_setup":"示例：source ~/.jetski_shell_setup","hide snow":"隐藏雪花特效","in Chrome, turn on remote debugging, then try again.":"，开启远程调试后再重试。","in the top left.":"搜索对话。","in these conversations":"这些对话）","in this project":"此项目）","including":"，包含","later.":"中更改。","less than a minute":"不到 1 分钟","links without asking":"链接且不再询问","macOS Permissions Ready":"macOS 权限已就绪","managed by your organization":"由你的组织管理","menu)":"菜单）","no banked resets":"0 次储备重置","readDir is not supported by the file system provider":"当前文件系统提供程序不支持 readDir","remaining afterwards.":"。","run_command or view_file":"run_command 或 view_file","soonest-expiring banked reset":"最早到期的储备重置","to approve or take over.":"以批准或接管。","to ask for content changes for legal reasons.":"以出于法律原因申请内容变更。","to be installed.":"。","to be installed. The browser subagent can be invoked by typing /browser in the conversation input box.":"。在对话输入框中输入 /browser 可调用浏览器子智能体。","to have the agent generate a plan.":"即可让智能体生成计划。","to open macOS Privacy & Security.":"打开 macOS「隐私与安全性」设置。","to use Gemini models at API pricing for chats on this computer.":"，以按 API 价格在此电脑的对话中使用 Gemini 模型。","typing…":"正在输入…","when working":"（作用于","when working in this project.":"。","within it.":"。","yet. Type one above.":"，请在上方直接输入。","your Google AI Studio key":"你的 Google AI Studio 密钥","~/.ssh/config (default)":"~/.ssh/config（默认）","· Connected":"· 已连接","· Expired":"· 已过期","· Not signed in":"· 未登录","· Offline":"· 离线","· new worktree":"· 新工作树","— use it now to restore 100%.":"——立即使用即可恢复至 100%。","• Aggregate cost across all subagents":"• 汇总所有子智能体的费用","• Includes nested subagent costs":"• 包含嵌套子智能体的费用","⌥⏎ On empty prompt, sends next in queue":"⌥⏎ 输入框为空时，立即发送队列中的下一条","⌥⏎ Queues after the turn":"⌥⏎ 当前轮次结束后排队发送","⌥⏎ Sends immediately":"⌥⏎ 立即发送","⏎ Queues after the turn":"⏎ 当前轮次结束后排队发送","⏎ Sends immediately":"⏎ 立即发送","⚠️ Warning: \"Always Proceed\" is enabled without sandbox protection. This is very dangerous and we do not recommend doing this.":"⚠️ 警告：当前已在未开启沙盒保护的情况下启用“始终自动执行”，这非常危险，不建议这样配置。","✓ macOS permissions granted":"✓ 已授予 macOS 权限"},"patterns":[{"id":"available-ai-credits","regex":"^Available AI Credits:\\s*(.+)$","flags":"i","replacement":"可用 AI 点数：$1"},{"id":"shared-with","regex":"^Shared with:\\s*(.+)$","flags":"i","replacement":"共享配额模型：$1"},{"id":"show-more-count","regex":"^Show more \\((\\d+)\\)$","flags":"i","replacement":"显示更多 ($1)"},{"id":"send-feedback-as","regex":"^Send feedback as (.+)$","flags":"i","replacement":"以 $1 的身份发送反馈"},{"id":"show-breakdowns","regex":"^Show (\\d+) breakdowns?$","flags":"i","replacement":"展开 $1 项明细"},{"id":"tools-count","regex":"^(\\d+) tools?$","flags":"i","replacement":"$1 个工具"},{"id":"demoted-count","regex":"^(\\d+) demoted$","flags":"i","replacement":"$1 项已降级"},{"id":"excluded-count","regex":"^(\\d+) excluded$","flags":"i","replacement":"$1 项已排除"},{"id":"tools-excluded-count","regex":"^(\\d+) tools? excluded$","flags":"i","replacement":"已排除 $1 个工具"},{"id":"archived-conversations-count","regex":"^(\\d+) archived conversations?$","flags":"i","replacement":"$1 个已归档对话"},{"id":"models-selected-count","regex":"^(\\d+) models? selected$","flags":"i","replacement":"已选择 $1 个模型"},{"id":"active-modes-count","regex":"^(\\d+) active modes?$","flags":"i","replacement":"已启用 $1 个模式"},{"id":"files-changed-count","regex":"^(\\d+) files? changed$","flags":"i","replacement":"$1 个文件已修改"},{"id":"see-all-count","regex":"^See all \\((\\d+)\\)$","flags":"i","replacement":"查看全部 ($1)"},{"id":"low-contrast-ratio","regex":"^Low contrast ratio \\((.+)\\)\\. Text may be hard to read\\.$","flags":"i","replacement":"对比度过低（$1），文字可能难以辨认。"},{"id":"rows-count","regex":"^(\\d+(?:\\s*/\\s*\\d+)?) rows?$","flags":"","replacement":"$1 行"},{"id":"thought-for-seconds","regex":"^Thought for (\\d+)s$","flags":"","replacement":"已思考 $1 秒"},{"id":"all-changes-since","regex":"^All changes since (.+)$","flags":"","replacement":"自 $1 以来的所有变更"},{"id":"agent-needs-permission","regex":"^Agent needs permission to act on (.+)$","flags":"","replacement":"智能体需要权限以操作 $1"},{"id":"skip-and-skip-all","regex":"^Skip \\((.+)\\), Skip All \\((.+)\\)$","flags":"","replacement":"跳过 ($1)，全部跳过 ($2)"},{"id":"step-of-total","regex":"^Step (\\d+) of (\\d+)$","flags":"","replacement":"第 $1 步，共 $2 步"},{"id":"task-not-found","regex":"^Task \"([\\s\\S]+)\" not found\\.$","flags":"","replacement":"未找到任务“$1”。"},{"id":"use-voice-name","regex":"^Use (Fola|Arlo|Cleo|Finn|Gero|Lora|Neno|Olin|Tari)$","flags":"","replacement":"使用 $1"},{"id":"your-plan","regex":"^Your Plan:\\s*(.+)$","flags":"i","replacement":"当前套餐：$1"},{"id":"shortcut-conflicts-with","regex":"^Conflicts with \"([\\s\\S]+)\" \\(press Enter to replace\\)$","flags":"","replacement":"与“$1”冲突（按 Enter 替换）"},{"id":"shortcut-conflict-assigned","regex":"^Conflict: also assigned to (.+)$","flags":"","replacement":"冲突：同时分配给了 $1"},{"id":"no-mcp-servers-found","regex":"^No MCP servers found for \"([\\s\\S]+)\"$","flags":"","replacement":"未找到与“$1”匹配的 MCP 服务器"},{"id":"connecting-to-host","regex":"^Connecting to (.+)…$","flags":"","replacement":"正在连接到 $1…"},{"id":"connected-to-host","regex":"^Connected to (.+)$","flags":"","replacement":"已连接到 $1"},{"id":"ssh-config-name","regex":"^SSH Config \\((.+)\\)$","flags":"","replacement":"SSH 配置（$1）"},{"id":"hidden-hosts-count","regex":"^(\\d+) hidden hosts?$","flags":"","replacement":"$1 台已隐藏主机"},{"id":"remove-host-from-recent","regex":"^Remove (.+) from Recent$","flags":"","replacement":"从最近使用中移除 $1"},{"id":"hide-host-from-list","regex":"^Hide (.+) from this list$","flags":"","replacement":"从此列表中隐藏 $1"},{"id":"show-host-in-list","regex":"^Show (.+) in the list again$","flags":"","replacement":"重新在列表中显示 $1"},{"id":"on-remote-host","regex":"^On (\\S+)$","flags":"","replacement":"位于 $1"},{"id":"add-provider-resources","regex":"^Add (Google Drive|GitHub) resources$","flags":"","replacement":"添加 $1 资源"},{"id":"connect-provider-browse","regex":"^Connect your account to browse (Google Drive|GitHub)\\.$","flags":"","replacement":"关联账号以浏览 $1。"},{"id":"add-selected-count","regex":"^Add \\((\\d+)\\)$","flags":"","replacement":"添加 ($1)"},{"id":"private-resources-single-owner","regex":"^A project's private resources must all belong to one owner \\((.+)\\)\\.$","flags":"","replacement":"项目的私有资源必须全部归属于同一所有者（$1）。"},{"id":"accounts-count","regex":"^(\\d+) accounts?$","flags":"","replacement":"$1 个账号"},{"id":"drafts-count","regex":"^(\\d+) Drafts?$","flags":"","replacement":"$1 条草稿"},{"id":"resume-comment-drafts","regex":"^Resume (\\d+) comment drafts?$","flags":"","replacement":"继续编辑 $1 条评论草稿"},{"id":"hidden-by-policy","regex":"^Hidden by policy \\((.+)\\)\\.$","flags":"","replacement":"已按策略隐藏（$1）。"},{"id":"remote-upload-unsupported","regex":"^([A-Z0-9]{1,8}) file uploads are not currently supported in remote mode$","flags":"","replacement":"云端远程模式暂不支持上传 $1 文件"},{"id":"percent-left","regex":"^(\\d+)% left$","flags":"i","replacement":"剩余 $1%"},{"id":"downloads-percent-complete","regex":"^Downloads, (\\d+)% complete$","flags":"","replacement":"下载（已完成 $1%）"},{"id":"version-number","regex":"^Version (\\d[\\w.+~-]*)$","flags":"","replacement":"版本 $1"},{"id":"cookies-count","regex":"^(\\d+) cookies?$","flags":"","replacement":"$1 个 Cookie"},{"id":"delete-cookies-for-site","regex":"^Delete cookies for (.+)$","flags":"","replacement":"删除 $1 的 Cookie"},{"id":"open-scheme-link","regex":"^Open ([a-z][a-z0-9+.-]*) link\\?$","flags":"","replacement":"打开 $1 链接？"},{"id":"ssh-signing-in-on-host","regex":"^You're signing in on (.+)\\. Your sign-in stays on that machine\\.$","flags":"","replacement":"你正在登录 $1。登录状态仅保存在该机器上。"},{"id":"home-greeting-hey","regex":"^Hey (.+), what should we build today\\?$","flags":"","replacement":"你好，$1，今天我们要构建什么？"},{"id":"home-greeting-welcome-back","regex":"^Welcome back, (.+)\\. Where should we pick up\\?$","flags":"","replacement":"欢迎回来，$1，我们从哪里继续？"},{"id":"home-greeting-good-to-see-you","regex":"^Good to see you, (.+)\\. What's next\\?$","flags":"","replacement":"很高兴见到你，$1，接下来做什么？"},{"id":"more-options-for","regex":"^More options for (.+)$","flags":"","replacement":"$1 的更多选项"},{"id":"mcp-servers-failed-to-start","regex":"^(\\d+) MCP servers? failed to start$","flags":"","replacement":"$1 个 MCP 服务器启动失败"},{"id":"no-messages-in-last-steps","regex":"^No messages in last (\\d+) steps [—·,] [Ll]oad (?:older|more)$","flags":"","replacement":"最近 $1 步内无消息 · 加载更早消息"},{"id":"agents-working-preview-unavailable","regex":"^(\\d+) agents? working, live preview unavailable$","flags":"","replacement":"$1 个智能体正在工作，实时预览不可用"},{"id":"move-conversation-to-project","regex":"^Move this conversation to \"([\\s\\S]+)\"\\?$","flags":"","replacement":"要将此对话移至“$1”吗？"},{"id":"revoke-all-plugin-permissions","regex":"^Revoke all: (.+)$","flags":"","replacement":"全部撤销：$1"},{"id":"all-grants-will-be-revoked","regex":"^All (\\d+) will be revoked\\. The plugin will ask before doing this again\\.$","flags":"","replacement":"将撤销全部 $1 项权限。之后此插件在执行相关操作前会重新向你询问。"},{"id":"allowed-in-project-name","regex":"^Allowed in (.+)$","flags":"","replacement":"已在 $1 中允许"},{"id":"no-matching-languages-for","regex":"^No matching languages for \"([\\s\\S]+)\"$","flags":"","replacement":"未找到与“$1”匹配的语言"},{"id":"agent-hover-waiting-count","regex":"^(\\d+) waiting$","flags":"","replacement":"$1 项待处理"},{"id":"no-settings-match","regex":"^No settings match “([\\s\\S]+)”$","flags":"","replacement":"未找到与“$1”匹配的设置"},{"id":"no-messages-matching-loaded","regex":"^No messages matching “([\\s\\S]+)” in loaded messages\\.$","flags":"","replacement":"在已加载消息中未找到与“$1”匹配的内容。"},{"id":"no-messages-matching","regex":"^No messages matching “([\\s\\S]+)”\\.$","flags":"","replacement":"未找到与“$1”匹配的消息。"},{"id":"show-in-sidebar-count","regex":"^Show in Sidebar \\((\\d+)/(\\d+)\\)$","flags":"","replacement":"在侧边栏中显示 ($1/$2)"},{"id":"hide-non-admin-count","regex":"^Hide non-admin \\((\\d+)\\)$","flags":"","replacement":"隐藏非管理员 ($1)"},{"id":"show-all-hidden-count","regex":"^Show all \\((\\d+) hidden\\)$","flags":"","replacement":"显示全部（已隐藏 $1 项）"},{"id":"reset-cleared-count","regex":"^Reset \\((\\d+) cleared\\)$","flags":"","replacement":"重置（已清除 $1 项）"},{"id":"marked-conversations-read","regex":"^Marked (\\d+) conversations? as read$","flags":"","replacement":"已将 $1 个对话标为已读"},{"id":"feed-replies-count","regex":"^(\\d+) (?:reply|replies)$","flags":"","replacement":"$1 条回复"},{"id":"aux-comments-count","regex":"^(\\d+) Comments?$","flags":"","replacement":"$1 条评论"},{"id":"search-matches-count","regex":"^(\\d+\\+?) match(?:es)?$","flags":"","replacement":"$1 处匹配"},{"id":"credential-network-secret-scope","regex":"^Network Secret · (.+)$","flags":"","replacement":"网络密钥 · $1"},{"id":"credential-env-var-scope","regex":"^Environment Variable · (.+)$","flags":"","replacement":"环境变量 · $1"},{"id":"reaction-react-with","regex":"^React with (.+)$","flags":"","replacement":"使用 $1 回应"},{"id":"reaction-and-others","regex":"^and (\\d+) others?$","flags":"","replacement":"以及其他 $1 人"},{"id":"reaction-people-count","regex":"^(\\d+) people$","flags":"","replacement":"$1 人"},{"id":"live-thinking-seconds","regex":"^Thinking for (\\d+)s…$","flags":"","replacement":"正在思考（$1 秒）…"},{"id":"retry-loading-sign-in","regex":"^Retry loading sign-in for (.+)$","flags":"","replacement":"重试加载 $1 的登录"},{"id":"add-label-for","regex":"^Add label for (.+)$","flags":"","replacement":"为 $1 添加标签"},{"id":"credential-env-conflict-delete-var","regex":"^Environment variable \"([^\"]+)\" is already used by (.+) in this scope\\. Choose a different environment variable or delete the existing credential\\.$","flags":"","replacement":"环境变量“$1”已被此作用域中的$2占用。请更换其他环境变量，或删除现有凭据。"},{"id":"credential-env-conflict-delete-secret","regex":"^Environment variable \"([^\"]+)\" is already used by (.+) in this scope\\. Choose a different network secret or delete the existing credential\\.$","flags":"","replacement":"环境变量“$1”已被此作用域中的$2占用。请更换其他网络密钥，或删除现有凭据。"},{"id":"credential-env-conflict-replace-var","regex":"^Environment variable \"([^\"]+)\" is already used by (.+) in this scope\\. Choose a different environment variable or replace the existing credential\\.$","flags":"","replacement":"环境变量“$1”已被此作用域中的$2占用。请更换其他环境变量，或替换现有凭据。"},{"id":"credential-env-conflict-replace-secret","regex":"^Environment variable \"([^\"]+)\" is already used by (.+) in this scope\\. Choose a different network secret or replace the existing credential\\.$","flags":"","replacement":"环境变量“$1”已被此作用域中的$2占用。请更换其他网络密钥，或替换现有凭据。"},{"id":"banked-resets-count","regex":"^(\\d+) banked resets?$","flags":"","replacement":"$1 次储备重置"},{"id":"banked-resets-available","regex":"^(\\d+) banked resets? available$","flags":"","replacement":"$1 次储备重置可用"},{"id":"use-banked-reset-left","regex":"^Use banked reset \\((\\d+) left\\)$","flags":"","replacement":"使用储备重置（剩余 $1 次）"},{"id":"saved-gemini-key-suffix","regex":"^Saved Gemini API key ending in ([A-Za-z0-9_-]{2,8})$","flags":"","replacement":"已保存尾号为 $1 的 Gemini API 密钥"},{"id":"changes-after-restarting","regex":"^Changes take effect after restarting (.+)\\.$","flags":"","replacement":"更改将在重启 $1 后生效。"},{"id":"context-percent-used","regex":"^(\\d+)% used$","flags":"","replacement":"已使用 $1%"},{"id":"context-window-full","regex":"^Context window (\\d+)% full$","flags":"","replacement":"上下文窗口已用 $1%"},{"id":"context-window-compacted","regex":"^Context window about (\\d+)% full, compacted since the last response$","flags":"","replacement":"上下文窗口约已用 $1%（上次回复后已压缩）"},{"id":"context-window-percent-aria","regex":"^(\\d+)% of the context window used$","flags":"","replacement":"已使用 $1% 的上下文窗口"},{"id":"context-tokens-of-max","regex":"^([\\d.,]+\\s*[kKmM]?) of ([\\d.,]+\\s*[kKmM]?) tokens$","flags":"","replacement":"已用 $1 / 共 $2"},{"id":"changed-files-show-more-n","regex":"^Show ([\\d,]+) more$","flags":"","replacement":"再显示 $1 项"},{"id":"changed-files-show-more-rem","regex":"^Show ([\\d,]+) more \\(([\\d,]+) remaining\\)$","flags":"","replacement":"再显示 $1 项（剩余 $2 项）"},{"id":"upload-all-local-skills","regex":"^Upload all local \\((\\d+)\\)$","flags":"","replacement":"上传全部本地项 ($1)"},{"id":"upload-skill-to-remote","regex":"^Upload (.+) to Remote$","flags":"","replacement":"将 $1 上传至云端"},{"id":"stopped-agents-always-unchanged","regex":"^Stopped (\\d+) agents? · Always-allowed apps unchanged$","flags":"","replacement":"已停止 $1 个智能体 · 始终允许的应用保持不变"},{"id":"trust-folders-in-project","regex":"^Trust folders in (.+)\\?$","flags":"","replacement":"信任 $1 中的文件夹？"},{"id":"trust-folder-aria","regex":"^Trust (/[\\s\\S]+|[A-Za-z]:\\\\[\\s\\S]+)$","flags":"","replacement":"信任 $1"},{"id":"untrust-folder-aria","regex":"^Untrust (/[\\s\\S]+|[A-Za-z]:\\\\[\\s\\S]+)$","flags":"","replacement":"取消信任 $1"},{"id":"import-chrome-cookies-host","regex":"^Import cookies from Chrome \\(([^)]+)\\)$","flags":"","replacement":"从 Chrome 导入此站点数据（$1）"},{"id":"permission-for-app","regex":"^Permission for (.+)$","flags":"","replacement":"$1 的权限"},{"id":"could-not-import-cookies-for","regex":"^Could not import cookies for (.+)\\.$","flags":"","replacement":"无法导入 $1 的 Cookie。"},{"id":"changes-take-effect-relaunch","regex":"^Changes take effect after relaunching (.+)\\.$","flags":"","replacement":"重新启动 $1 后更改生效。"},{"id":"failed-to-relaunch-app","regex":"^Failed to relaunch (.+)\\. Please relaunch manually\\.$","flags":"","replacement":"无法重新启动 $1，请手动重启。"},{"id":"saved-gemini-api-key-ending","regex":"^Saved Gemini API key ending in ([A-Za-z0-9_-]+)$","flags":"","replacement":"已保存尾号为 $1 的 Gemini API 密钥"},{"id":"show-earlier-steps-count","regex":"^Show (\\d+) earlier steps$","flags":"","replacement":"显示 $1 个较早步骤"},{"id":"new-agents-count-pill","regex":"^(\\d+) new$","flags":"","replacement":"$1 个新增"},{"id":"new-agents-available-count","regex":"^(\\d+) new agents available$","flags":"","replacement":"有 $1 个新增智能体可用"},{"id":"new-team-agents-available-count","regex":"^(\\d+) new team agents available$","flags":"","replacement":"有 $1 个新增团队智能体可用"},{"id":"show-all-count","regex":"^Show all \\((\\d+)\\)$","flags":"","replacement":"全部显示（$1）"},{"id":"earlier-status-updates-count","regex":"^(\\d+) earlier updates$","flags":"","replacement":"$1 条较早状态更新"},{"id":"status-updates-count","regex":"^(\\d+) status updates$","flags":"","replacement":"$1 条状态更新"},{"id":"collapse-status-updates-count","regex":"^Collapse (\\d+) status updates$","flags":"","replacement":"收起 $1 条状态更新"},{"id":"expand-earlier-updates-count","regex":"^Expand (\\d+) earlier updates$","flags":"","replacement":"展开 $1 条较早状态更新"},{"id":"expand-status-updates-count","regex":"^Expand (\\d+) status updates$","flags":"","replacement":"展开 $1 条状态更新"},{"id":"scroll-to-bottom-unread","regex":"^Scroll to Bottom \\((\\d+) unread\\)$","flags":"","replacement":"回到底部（$1 条未读）"},{"id":"upload-limit-attach-count","regex":"^You can attach up to (\\d+) files? per message\\.$","flags":"","replacement":"每条消息最多可附加 $1 个文件。"},{"id":"upload-limit-file-size","regex":"^This file exceeds the ([0-9.,]+\\s*[KMGT]?B) upload limit\\.$","flags":"","replacement":"此文件超出了 $1 的上传大小限制。"},{"id":"upload-limit-combined-size","regex":"^Combined attachments can't exceed ([0-9.,]+\\s*[KMGT]?B) per message\\.$","flags":"","replacement":"每条消息的附件总大小不能超过 $1。"},{"id":"upload-limit-folder-file-count","regex":"^The folder \"(.+)\" exceeds the ([\\d,]+) files? upload limit\\.$","flags":"","replacement":"文件夹“$1”超出了 $2 个文件的上传数量限制。"},{"id":"upload-limit-folder-size","regex":"^The folder \"(.+)\" exceeds the ([0-9.,]+\\s*[KMGT]?B) upload limit\\.$","flags":"","replacement":"文件夹“$1”超出了 $2 的上传大小限制。"},{"id":"upload-limit-folder-depth","regex":"^The folder \"(.+)\" is nested deeper than (\\d+) levels?\\.$","flags":"","replacement":"文件夹“$1”的嵌套深度超过了 $2 层。"},{"id":"upload-limit-direct-summary","regex":"^Direct upload limits: up to (\\d+) files? and ([0-9.,]+\\s*[KMGT]?B) per message, or ([\\d,]+) files per folder\\.$","flags":"","replacement":"直接上传限制：每条消息最多 $1 个文件且总计不超过 $2，或单个文件夹最多 $3 个文件。"},{"id":"project-invites-count","regex":"^(\\d+) invites?$","flags":"","replacement":"$1 条邀请"},{"id":"agent-invitations-count","regex":"^(\\d+) agent invitations?$","flags":"","replacement":"$1 条智能体邀请"},{"id":"project-invitations-count","regex":"^(\\d+) project invitations?$","flags":"","replacement":"$1 条项目邀请"},{"id":"invited-by-handle","regex":"^Invited by (.+)$","flags":"","replacement":"由 $1 邀请"},{"id":"artifact-proceed-with-comments","regex":"^Proceed with implementation plan and (\\d+) comments?$","flags":"","replacement":"附带 $1 条评论继续执行实施计划"},{"id":"artifact-review-comments-count","regex":"^Review (\\d+) comments?$","flags":"","replacement":"审阅 $1 条评论"},{"id":"settings-import-items-selected","regex":"^(\\d+) items? selected$","flags":"","replacement":"已选 $1 项"},{"id":"settings-import-imported-items","regex":"^Imported (\\d+) items? into Antigravity\\.$","flags":"","replacement":"已将 $1 项导入 Antigravity。"},{"id":"settings-import-rule-items","regex":"^(\\d+) rule items? from selected apps$","flags":"","replacement":"来自所选应用的 $1 条规则"},{"id":"settings-import-recent-sessions","regex":"^(\\d+) recent local sessions? from the last 30 days$","flags":"","replacement":"最近 30 天内的 $1 个本地会话"},{"id":"settings-import-skipped-chats","regex":"^(\\d+) chats? (?:was|were) already imported and (?:was|were) skipped\\.$","flags":"","replacement":"已跳过 $1 个先前已导入的对话。"},{"id":"update-confirm-interrupt-resume","regex":"^You have (\\d+) conversations in progress\\. Updating will interrupt them, and they will automatically resume once the update completes\\.$","flags":"","replacement":"当前有 $1 个进行中的对话。更新将暂时中断对话，并在更新完成后自动恢复。"},{"id":"update-confirm-cancel-manual","regex":"^You have (\\d+) conversations in progress\\. Updating will cancel them and you'll need to manually restart them\\.$","flags":"","replacement":"当前有 $1 个进行中的对话。更新将取消对话，之后需要手动重新启动。"},{"id":"preparing-tool-calls-count","regex":"^Preparing tool calls \\((\\d+)\\)$","flags":"","replacement":"正在准备工具调用（$1）"},{"id":"mcp-store-blocked-by-org","regex":"^(.+) blocked by organization policy$","flags":"","replacement":"$1 已被组织策略阻止"},{"id":"plugins-env-offline","regex":"^Plugins environment: (.+) \\(Offline\\)$","flags":"","replacement":"插件环境：$1（离线）"},{"id":"plugins-env-label","regex":"^Plugins environment: (.+)$","flags":"","replacement":"插件环境：$1"},{"id":"switch-to-env","regex":"^Switch to (.+)$","flags":"","replacement":"切换至 $1"},{"id":"home-migrate-found-apps","regex":"^Found (.+) on this computer\\.$","flags":"","replacement":"在此电脑上检测到 $1。"},{"id":"computer-browser-use-admin-disabled","regex":"^(.+) can't be controlled by Computer Use\\. Browser Use is disabled by your organization's administrator\\.$","flags":"","replacement":"电脑操控无法直接控制 $1。浏览器操控已被你的组织管理员禁用。"},{"id":"computer-browser-use-unavailable","regex":"^(.+) can't be controlled by Computer Use\\. Browser Use isn't available to handle web pages right now\\.$","flags":"","replacement":"电脑操控无法直接控制 $1。浏览器操控功能当前暂不可用。"},{"id":"computer-browser-use-setup","regex":"^(.+) can't be controlled by Computer Use\\. Set up Browser Use in Browser Settings to handle web pages\\.$","flags":"","replacement":"电脑操控无法直接控制 $1。请在「浏览器设置」中配置浏览器操控以处理网页。"},{"id":"computer-app-no-always-standalone","regex":"^Always isn't offered for (.+): it runs as a standalone executable without an app bundle\\.$","flags":"","replacement":"无法为 $1 提供「始终允许」：它以独立可执行文件运行，缺少应用包标识。"},{"id":"computer-confirm-action-in-app","regex":"^Confirm action in ([^.]{1,60})$","flags":"","replacement":"在 $1 中确认操作"},{"id":"computer-foreground-action-in-app","regex":"^Foreground action in ([^.]{1,60})$","flags":"","replacement":"在 $1 中执行前台操作"},{"id":"computer-delete-in-app","regex":"^Delete in ([^.]{1,60})$","flags":"","replacement":"在 $1 中删除"},{"id":"computer-purchase-in-app","regex":"^Purchase in ([^.]{1,60})$","flags":"","replacement":"在 $1 中购买"},{"id":"computer-send-in-app","regex":"^Send in ([^.]{1,60})$","flags":"","replacement":"在 $1 中发送"},{"id":"computer-share-in-app","regex":"^Share in ([^.]{1,60})$","flags":"","replacement":"在 $1 中分享"},{"id":"computer-signed-by","regex":"^Signed by ([^.]{1,80})$","flags":"","replacement":"签名机构：$1"},{"id":"computer-using-thinking-seconds","regex":"^Using computer · Thinking \\((\\d+)s\\)…$","flags":"","replacement":"正在操控电脑 · 思考中（$1 秒）…"},{"id":"computer-using-thinking","regex":"^Using computer · Thinking…$","flags":"","replacement":"正在操控电脑 · 思考中…"},{"id":"computer-using-apps-thinking-seconds","regex":"^Using computer · (.+) · Thinking \\((\\d+)s\\)…$","flags":"","replacement":"正在操控电脑 · $1 · 思考中（$2 秒）…"},{"id":"computer-using-apps-thinking","regex":"^Using computer · (.+) · Thinking…$","flags":"","replacement":"正在操控电脑 · $1 · 思考中…"},{"id":"computer-using-seconds","regex":"^Using computer \\((\\d+)s\\)$","flags":"","replacement":"正在操控电脑（$1 秒）"},{"id":"computer-using-apps-seconds","regex":"^Using computer · (.+) \\((\\d+)s\\)$","flags":"","replacement":"正在操控电脑 · $1（$2 秒）"},{"id":"computer-using-apps","regex":"^Using computer · (.+)$","flags":"","replacement":"正在操控电脑 · $1"},{"id":"computer-app-completed","regex":"^(.+), completed$","flags":"","replacement":"$1，已完成"},{"id":"computer-app-live","regex":"^(.+), live$","flags":"","replacement":"$1，实时运行中"},{"id":"custom-mcp-duplicate-url","regex":"^An MCP server with this URL is already configured: (.+)\\.$","flags":"","replacement":"已配置使用此 URL 的 MCP 服务器：$1。"},{"id":"custom-mcp-added-failed","regex":"^Added (.+), but it failed to start$","flags":"","replacement":"已添加 $1，但启动失败"},{"id":"custom-mcp-header-name","regex":"^Header (\\d+) name$","flags":"","replacement":"请求头 $1 名称"},{"id":"custom-mcp-header-value","regex":"^Header (\\d+) value$","flags":"","replacement":"请求头 $1 值"},{"id":"custom-mcp-remove-header","regex":"^Remove header (\\d+)$","flags":"","replacement":"移除请求头 $1"},{"id":"plugin-update-available-count","regex":"^(\\d+) plugin updates? available$","flags":"","replacement":"$1 个插件有可用更新"},{"id":"generic-update-available-count","regex":"^(\\d+) updates? available$","flags":"","replacement":"$1 个可用更新"},{"id":"plugin-auto-updated-needs-setup-summary","regex":"^(\\d+) auto-updated · (\\d+) needs? setup$","flags":"","replacement":"已自动更新 $1 项 · $2 项需完成设置"},{"id":"plugin-auto-updated-needs-setup","regex":"^(\\d+) auto-updated plugins? needs? setup$","flags":"","replacement":"$1 个已自动更新的插件需完成设置"},{"id":"plugin-auto-updated-plugins","regex":"^(\\d+) plugins? auto-updated$","flags":"","replacement":"$1 个插件已自动更新"},{"id":"plugin-auto-updated-count","regex":"^(\\d+) auto-updated$","flags":"","replacement":"已自动更新 $1 项"},{"id":"plugin-update-all-count","regex":"^Update all (\\d+) plugins?$","flags":"","replacement":"全部更新（$1 个插件）"},{"id":"plugin-updated-paused-count","regex":"^Updated (\\d+) plugins?; (\\d+) paused to review changes$","flags":"","replacement":"已更新 $1 个插件；$2 个已暂停以待审核变更"},{"id":"plugin-updated-count","regex":"^Updated (\\d+) plugins?$","flags":"","replacement":"已更新 $1 个插件"},{"id":"plugin-setup-required-count","regex":"^Setup required to finish updating (\\d+) plugins?$","flags":"","replacement":"需完成设置以结束 $1 个插件的更新"},{"id":"plugin-setup-required-name","regex":"^Setup required to finish updating (.+)$","flags":"","replacement":"需完成设置以结束 $1 的更新"},{"id":"plugin-review-setup-name","regex":"^Review setup for (.+)$","flags":"","replacement":"审核 $1 的设置"},{"id":"plugin-retry-updating-name","regex":"^Retry updating (.+)$","flags":"","replacement":"重试更新 $1"},{"id":"plugin-updated-name-version","regex":"^Updated (.+) to (v?\\d[\\w.+-]*)$","flags":"","replacement":"已将 $1 更新至 $2"},{"id":"plugin-updated-name-paused","regex":"^Updated (.+); paused to review changes$","flags":"","replacement":"已更新 $1；已暂停以待审核变更"},{"id":"plugin-new-version","regex":"^New version (v?\\d[\\w.+-]*)$","flags":"","replacement":"新版本 $1"},{"id":"plugin-delta-added-removed","regex":"^\\+(\\d+) added · (\\d+) removed$","flags":"","replacement":"+$1 新增 · $2 移除"},{"id":"plugin-delta-added","regex":"^\\+(\\d+) added$","flags":"","replacement":"+$1 新增"},{"id":"plugin-delta-removed","regex":"^(\\d+) removed$","flags":"","replacement":"$1 移除"},{"id":"plugin-update-failed-partial","regex":"^Updated (\\d+) of (\\d+), (\\d+) failed: (.+)$","flags":"","replacement":"已更新 $1 / $2 项，$3 项失败：$4"},{"id":"plugin-update-failed-count","regex":"^(\\d+) updates? failed: (.+)$","flags":"","replacement":"$1 项更新失败：$2"},{"id":"bundle-install-count-keep","regex":"^Add bundle installs (\\d+) plugins?; the ones you already have stay as they are\\.$","flags":"","replacement":"添加此合集将安装 $1 个插件，你已安装的插件将保持不变。"},{"id":"bundle-install-count","regex":"^Add bundle installs (\\d+) plugins?\\.$","flags":"","replacement":"添加此合集将安装 $1 个插件。"},{"id":"bundle-blocked-skipped-count","regex":"^(\\d+) plugins? blocked by organization policy (?:is|are) skipped\\.$","flags":"","replacement":"已跳过 $1 个被组织策略阻止的插件。"},{"id":"bundle-all-blocked-count","regex":"^(\\d+) plugins?\\. All plugins in this bundle are blocked by organization policy\\.$","flags":"","replacement":"$1 个插件。此合集中的所有插件均已被组织策略阻止。"},{"id":"bundle-remaining-blocked-count","regex":"^(\\d+) plugins?\\. Remaining plugins are blocked by organization policy\\.$","flags":"","replacement":"$1 个插件。其余插件已被组织策略阻止。"},{"id":"bundle-all-blocked-reason","regex":"^All plugins in this bundle are blocked by organization policy: (.+)$","flags":"","replacement":"此合集中的所有插件均已被组织策略阻止：$1"},{"id":"bundle-remaining-blocked-reason","regex":"^Remaining plugins in this bundle are blocked by organization policy: (.+)$","flags":"","replacement":"此合集中的其余插件已被组织策略阻止：$1"},{"id":"rc-pairing-expires-in","regex":"^Expires in (.+)$","flags":"","replacement":"剩余有效期 $1"},{"id":"rc-remote-active-count","regex":"^Remote active \\((\\d+)\\)$","flags":"","replacement":"远程已连接（$1）"},{"id":"rc-remote-devices-connected-count","regex":"^(\\d+) remote devices? connected to this computer\\.$","flags":"","replacement":"有 $1 台远程设备已连接到此电脑。"},{"id":"rc-device-connected-label","regex":"^(.+) connected to this computer\\.$","flags":"","replacement":"$1 已连接到此电脑。"},{"id":"rc-connected-mins-ago","regex":"^Connected (\\d+) mins? ago$","flags":"","replacement":"$1 分钟前连接"},{"id":"rc-connected-hrs-ago","regex":"^Connected (\\d+) hrs? ago$","flags":"","replacement":"$1 小时前连接"},{"id":"rc-unpair-device-id","regex":"^Unpair (.+) \\(([^)]+)\\)$","flags":"","replacement":"取消配对 $1（$2）"},{"id":"permission-allow-for-minutes","regex":"^Allow for (\\d+) minutes?$","flags":"","replacement":"允许 $1 分钟"},{"id":"permission-allow-for-hours","regex":"^Allow for (\\d+) hours?$","flags":"","replacement":"允许 $1 小时"},{"id":"permission-always-allow-pattern","regex":"^Always allow '(.+)'$","flags":"","replacement":"始终允许 '$1'"},{"id":"composer-max-attachments","regex":"^Maximum (\\d+) attachments? reached$","flags":"","replacement":"已达附件数量上限（最多 $1 个）"},{"id":"media-zoom-reset-percent","regex":"^Zoom (\\d+%), reset to fit$","flags":"","replacement":"缩放 $1，点击重置为适应窗口"},{"id":"media-show-n-more","regex":"^Show (\\d+) [Mm]ore$","flags":"","replacement":"再显示 $1 项"},{"id":"media-resume-env-load-item","regex":"^Resume environment to load (.+)$","flags":"","replacement":"恢复环境以加载 $1"},{"id":"media-resuming-env-load-item","regex":"^Resuming environment to load (.+)$","flags":"","replacement":"正在恢复环境以加载 $1"},{"id":"media-retry-loading-item","regex":"^Retry loading (.+)$","flags":"","replacement":"重试加载 $1"},{"id":"media-unable-to-load-image","regex":"^Unable to load image: (.+)$","flags":"","replacement":"无法加载图片：$1"},{"id":"automation-open-details","regex":"^Open (.+) automation details$","flags":"","replacement":"打开「$1」自动化详情"},{"id":"cookie-count-short","regex":"^(\\d+) cookies?$","flags":"","replacement":"$1 个 Cookie"},{"id":"app-count-short","regex":"^(\\d+) apps?$","flags":"","replacement":"$1 个应用"},{"id":"cookie-updated-sites-count","regex":"^Updated (\\d+) sites?\\.$","flags":"","replacement":"已更新 $1 个网站。"},{"id":"cookie-imported-count","regex":"^Imported (\\d+) cookies?\\.$","flags":"","replacement":"已导入 $1 个 Cookie。"},{"id":"cookie-imported-from-chrome","regex":"^Imported (\\d+) cookies? from Chrome\\.$","flags":"","replacement":"已从 Chrome 导入 $1 个 Cookie。"},{"id":"cookie-failed-sites-count","regex":"^Couldn't import cookies for (\\d+) sites?\\. Try again\\.$","flags":"","replacement":"无法为 $1 个网站导入 Cookie，请重试。"},{"id":"cookie-failed-site-name","regex":"^Couldn't import cookies for (.+)\\. Try again\\.$","flags":"","replacement":"无法为 $1 导入 Cookie，请重试。"},{"id":"voice-dictation-blocked-http2-tls","regex":"^Your network blocked voice dictation\\. Ask your admin to allow HTTP/2 to (.+) and exempt it from TLS inspection\\.$","flags":"","replacement":"你的网络阻止了语音听写。请联系管理员放行至 $1 的 HTTP/2 连接并将其排除在 TLS 审查之外。"},{"id":"voice-dictation-blocked-http2","regex":"^Your network blocked voice dictation\\. Ask your admin to allow HTTP/2 to (.+)\\.$","flags":"","replacement":"你的网络阻止了语音听写。请联系管理员放行至 $1 的 HTTP/2 连接。"},{"id":"voice-dictation-blocked-tls","regex":"^Your network blocked voice dictation\\. Ask your admin to exempt (.+) from TLS inspection\\.$","flags":"","replacement":"你的网络阻止了语音听写。请联系管理员将 $1 排除在 TLS 审查之外。"},{"id":"voice-dictation-blocked-proxy","regex":"^Your network's proxy blocked voice dictation\\. Ask your admin to allow connections to (.+)\\.$","flags":"","replacement":"你的网络代理阻止了语音听写。请联系管理员放行至 $1 的连接。"},{"id":"price-input-per-million","regex":"^Input: (.+) / 1M tokens$","flags":"","replacement":"输入：$1 / 百万 tokens"},{"id":"price-output-per-million","regex":"^Output: (.+) / 1M tokens$","flags":"","replacement":"输出：$1 / 百万 tokens"},{"id":"price-cache-per-million","regex":"^Cache: (.+) / 1M tokens$","flags":"","replacement":"缓存：$1 / 百万 tokens"},{"id":"also-saved-in-project","regex":"^Also saved in (.+)$","flags":"","replacement":"同时保存在 $1 中"},{"id":"project-archived-label","regex":"^(.+) \\(archived\\)$","flags":"","replacement":"$1（已归档）"},{"id":"voice-live-chat-elapsed","regex":"^Live chat, (\\d+:\\d+(?::\\d+)?)$","flags":"","replacement":"实时语音对话，$1"},{"id":"voice-mode-elapsed","regex":"^Voice mode, (\\d+:\\d+(?::\\d+)?)$","flags":"","replacement":"语音模式，$1"},{"id":"voice-mute-mic-shortcut","regex":"^Mute mic \\((.+)\\)$","flags":"","replacement":"将麦克风静音（$1）"},{"id":"voice-unmute-mic-shortcut","regex":"^Unmute mic \\((.+)\\)$","flags":"","replacement":"取消麦克风静音（$1）"},{"id":"conv-nav-go-to-turn","regex":"^Go to turn (\\d+) of (\\d+)$","flags":"","replacement":"转到第 $1 轮（共 $2 轮）"},{"id":"conv-nav-turn-of-total","regex":"^Turn (\\d+) of (\\d+)$","flags":"","replacement":"第 $1 轮（共 $2 轮）"},{"id":"declared-permissions-set-up","regex":"^Set up (.+)$","flags":"","replacement":"设置 $1"},{"id":"declared-permissions-review","regex":"^Review permissions for (.+)$","flags":"","replacement":"审核 $1 的权限"},{"id":"declared-permissions-needs-details","regex":"^(.+) needs a few details from you before it can run\\.$","flags":"","replacement":"$1 需要你先提供一些详细信息才能运行。"},{"id":"declared-permissions-workspace-extra","regex":"^Agents created by (.+) run in a dedicated workspace with its own permissions, which you can change anytime in the workspace settings page\\. On top of those defaults, (.+) requests the access below\\.$","flags":"","replacement":"由 $1 创建的智能体会在具有独立权限的专用工作区中运行，你随时可在工作区设置页更改权限。除默认权限外，$2 还请求以下访问权限。"},{"id":"declared-permissions-workspace-only","regex":"^Agents created by (.+) run in a dedicated workspace with its own permissions, which you can change anytime in the workspace settings page\\.$","flags":"","replacement":"由 $1 创建的智能体会在具有独立权限的专用工作区中运行，你随时可在工作区设置页更改权限。"},{"id":"declared-permissions-project-extra","regex":"^Agents created by (.+) run in a dedicated project with its own permissions, which you can change anytime in the project settings page\\. On top of those defaults, (.+) requests the access below\\.$","flags":"","replacement":"由 $1 创建的智能体会在具有独立权限的专用项目中运行，你随时可在项目设置页更改权限。除默认权限外，$2 还请求以下访问权限。"},{"id":"declared-permissions-project-only","regex":"^Agents created by (.+) run in a dedicated project with its own permissions, which you can change anytime in the project settings page\\.$","flags":"","replacement":"由 $1 创建的智能体会在具有独立权限的专用项目中运行，你随时可在项目设置页更改权限。"},{"id":"webview-embedded-page-says","regex":"^An embedded page at (https?://\\S+|file://\\S+|[a-z0-9.-]+\\.[a-z]{2,}(?::\\d+)?) says$","flags":"i","replacement":"$1 上的嵌入式页面显示"},{"id":"webview-origin-says","regex":"^(https?://\\S+|file://\\S+|[a-z0-9.-]+\\.[a-z]{2,}(?::\\d+)?) says$","flags":"i","replacement":"$1 显示"},{"id":"count-plugins-paren","regex":"^Plugins \\((\\d+)\\)$","flags":"","replacement":"插件（$1）"},{"id":"count-subagents-paren","regex":"^Subagents \\((\\d+)\\)$","flags":"","replacement":"子智能体（$1）"},{"id":"count-rules-paren","regex":"^Rules \\((\\d+)\\)$","flags":"","replacement":"规则（$1）"},{"id":"count-prompts-paren","regex":"^Prompts \\((\\d+)\\)$","flags":"","replacement":"提示词（$1）"},{"id":"count-skills-paren","regex":"^Skills \\((\\d+)\\)$","flags":"","replacement":"技能（$1）"},{"id":"count-commands-paren","regex":"^Commands \\((\\d+)\\)$","flags":"","replacement":"命令（$1）"},{"id":"count-chat-sessions-paren","regex":"^Chat sessions \\((\\d+)\\)$","flags":"","replacement":"聊天会话（$1）"},{"id":"count-mcp-servers-paren","regex":"^MCP servers \\((\\d+)\\)$","flags":"","replacement":"MCP 服务器（$1）"},{"id":"count-tools-setup-paren","regex":"^Tools & setup \\((\\d+)\\)$","flags":"","replacement":"工具与配置（$1）"},{"id":"stop-all-items-count","regex":"^Stop all (\\d+) items?$","flags":"","replacement":"停止全部 $1 项"},{"id":"media-playback-speed","regex":"^Playback speed (\\d+(?:\\.\\d+)?x?)$","flags":"","replacement":"播放速度 $1"},{"id":"media-loaded-image-host","regex":"^Loaded image from (\\S+)$","flags":"","replacement":"已从 $1 加载图片"},{"id":"media-loaded-video-host","regex":"^Loaded video from (\\S+)$","flags":"","replacement":"已从 $1 加载视频"},{"id":"media-loaded-audio-host","regex":"^Loaded audio from (\\S+)$","flags":"","replacement":"已从 $1 加载音频"},{"id":"media-click-load-from-host","regex":"^Click to load from (\\S+)$","flags":"","replacement":"点击从 $1 加载"},{"id":"media-click-load-video-host","regex":"^Click to load video from (\\S+)$","flags":"","replacement":"点击从 $1 加载视频"},{"id":"media-click-load-audio-host","regex":"^Click to load audio from (\\S+)$","flags":"","replacement":"点击从 $1 加载音频"},{"id":"marketplace-label-prefix","regex":"^Marketplace: (.+)$","flags":"","replacement":"插件市场：$1"},{"id":"marketplace-not-synced-yet","regex":"^(.+) has not synced yet\\. Its plugins show up here once it has\\.$","flags":"","replacement":"$1 尚未同步，同步完成后其插件将显示在此处。"},{"id":"import-from-app-choose","regex":"^Choose what to bring over from (.+)\\. Your existing setup won't be affected\\.$","flags":"","replacement":"选择要从 $1 导入的内容，你现有的配置不会受到影响。"},{"id":"import-from-app-title","regex":"^Import from (.+)$","flags":"","replacement":"从 $1 导入"},{"id":"authorize-in-app","regex":"^Authorize in (.+)$","flags":"","replacement":"在 $1 中授权"}]};
  mountDesktopRuntime(__BUNDLE_DATA__, { fingerprint: "3.0.14-972768717e3e" });
})();
