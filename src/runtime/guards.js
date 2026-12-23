import { normalizeWhitespace } from '../shared/translator.js';

export const SKIP_TESTIDS = new Set([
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

export const SKIP_SELECTOR =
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
export const CONTENT =
  '[data-testid="ask-question-header-text"],[data-testid="ask-question-option-text"],' +
  '[data-testid="planner-response-text"],[data-testid="progress-update-response-text"],[data-bubble-side="agent"],' +
  '[data-testid="user-message-content"],[data-testid="side-question-followup-user"],[data-testid="voice-transcript-summary"],' +
  '[data-testid="markdown-code-block-preview"],[data-testid="background-task-command"],' +
  '[data-testid="setup-script-output"],[data-testid="browser-subagent-thinking"],[data-testid="comment-card-text"],' +
  '[data-testid="computer-confirmation-agent"] > div:last-child,[data-testid="thinking-collapsible-content"]';

export const POPUPS =
  '.z-\\[6000\\],[role="menu"],[data-select-popup],[data-popover-popup],' +
  '[data-hover-card-popup],[role="tooltip"]';

export const UI_TARGET_TESTIDS = new Set([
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

export const UI_TARGETS_SELECTOR =
  POPUPS + ',[aria-label="Sidebar"],[aria-label="Settings"],[role="dialog"],h1,' +
  'p.pointer-events-none,.files-changed-header,.flex-wrap,.proceed-button,.agy-selection-pill,' +
  'button > span.whitespace-nowrap,button[aria-label],span.font-medium.text-sm,' +
  '[data-agy-agents-pane],' +
  'button[data-testid="gutter-comment-button"],[data-testid="session-delivery-chip"][data-delivery-state="pending"],' +
  '[data-testid="session-delivery-chip"][data-delivery-state="delivered"],' +
  'input[placeholder="Search conversations..."]';

export function matchesSkip(el) {
  if (!el || el.nodeType !== 1) return false;
  const tid = el.getAttribute('data-testid');
  return (tid !== null && SKIP_TESTIDS.has(tid)) || el.matches(SKIP_SELECTOR);
}

export function hasSkippedAncestor(el) {
  for (let cur = el; cur; cur = cur.parentElement) {
    const tid = cur.getAttribute('data-testid');
    if (tid !== null && SKIP_TESTIDS.has(tid)) return true;
  }
  return Boolean(el?.closest(SKIP_SELECTOR));
}

export function matchesUiTarget(el) {
  if (!el || el.nodeType !== 1) return false;
  const tid = el.getAttribute('data-testid');
  return (tid !== null && UI_TARGET_TESTIDS.has(tid)) || el.matches(UI_TARGETS_SELECTOR);
}

export function hasUiTargetAncestor(el) {
  for (let cur = el; cur; cur = cur.parentElement) {
    const tid = cur.getAttribute('data-testid');
    if (tid !== null && UI_TARGET_TESTIDS.has(tid)) return true;
  }
  return Boolean(el?.closest(UI_TARGETS_SELECTOR));
}

export function hasUiTargetDescendant(root, isAllowedCandidate) {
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

export const settingsNavIds = new Set([
  'General', 'App', 'Appearance', 'Voice', 'Browser', 'Project 4K',
  'Interface Layout', 'Shortcuts', 'Notifications', 'Models', 'Usage', 'Permissions', 'Agents', 'AgentAccess',
  'Customizations', 'Credentials', 'Developer',
  'Running', 'Jetski Chat', 'Provide Feedback', 'Give Feedback', 'Account', 'Conversations', 'Import',
  'Projects', 'Environments', 'Devices', 'Not in Project', 'Not in Workspace',
  'Project General', 'Project Folders', 'Project Agent',
  'Workspace General', 'Workspace Folders', 'Workspace Agent',
]);

export const supportedSettingsHeadings = [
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

export const fallbackSettingsTexts = new Set([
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

export const allowedFragments = new Set([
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

export const navigationLabels = new Set([
  'New Conversation', 'Feeds', 'Conversation History', 'Automations',
  'Scheduled Tasks', 'Customizations', 'Plugins', 'Settings', 'Provide Feedback', 'Give Feedback',
  'Chief of Staff',
]);

export const sidebarTestIds = new Set([
  'automations-button', 'settings-button', 'plugins-button', 'feeds-button',
  'new-conversation-button', 'history-button', 'customizations-button', 'concierge-button',
]);

export const sidebarPlaceholders = new Set([
  'No conversations yet', 'No pinned conversations',
  'Drop to add to group', 'See all',
]);

export const projectTriggerLabels = new Set([
  'No Project', 'Select Project', 'Select Workspace',
  'New Workspace', 'No Workspace',
]);

export const chatInputPlaceholders = new Set([
  'Ask anything, @ to mention, / for actions',
  'Ask anything, @ to mention', 'Ask anything',
  'Message subagent, @ to mention, / for actions', 'Message subagent, @ to mention',
  'Listening. Ask anything.', 'Leave a comment', 'Edit comment',
]);

export const historySafeTexts = new Set([
  'Conversation History',
  'Manage and revisit your past agent sessions.', 'Active', 'Archived', 'Select', 'Done',
  'Select all', 'Deselect all', 'Archive', 'Unarchive', 'Delete', 'Show more',
  'No matching conversations.', 'No archived conversations.', 'No conversations yet.',
  'No conversations found', 'Display Options', 'This page is going away soon',
  'Search conversations with', 'in the top left.', 'View archived in the sidebar', 'menu)',
]);

export const overviewSafeTexts = new Set([
  'Overview', 'Review', 'Files', 'Terminal', 'Plugins', 'Browser', 'Workspace Browser', 'Local Chrome',
  'Subagents', 'Coordinators', 'Side Questions', 'Environments', 'Background Tasks', 'Goals',
  'Documents', 'Artifacts', 'Links', 'Modified Files', 'Uploads', 'Extensions', 'No subagents',
  'No coordinators', 'No links', 'No uploads', 'No plugins available', 'Needs attention',
  'Approve', 'Deny', 'Blocked, needs input', 'Agents', 'Chief of Staff Dashboard',
  'Customize Sections', 'Show less', 'Open in Side Panel', 'Open in Built-in Browser',
  'Open in New Tab', 'Open in External Browser',
]);

export const permissionOptionSafeTexts = new Set([
  'Yes, allow', 'Yes, allow this time',
  'Yes, allow this download', 'Yes, allow for this task',
  'Yes, save rule in this conversation', 'Yes, allow in this conversation',
  'Yes, allow for this conversation',
  'Yes, and always allow in this conversation', 'Yes, save rule globally',
  'Yes, and always allow', 'Yes, always allow', 'Yes, always allow in this project',
]);

export const permissionDownloadLabels = {
  File: '文件',
  Files: '文件',
  From: '来源',
  'Redirected from': '重定向自',
  Type: '类型',
  'Save to': '保存至',
  To: '目标',
  Destination: '目标位置',
};

export const approvalButtonSafeTexts = new Set([
  'Allow Once', 'Always Allow', 'Deny', 'Confirm',
  'Accept', 'Reject', 'Configure', 'Try Again',
]);

export const automationSafeTexts = new Set([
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

export function createGuards(state) {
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
