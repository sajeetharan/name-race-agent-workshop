import {
  App,
  applyDocumentTheme,
  applyHostFonts,
  applyHostStyleVariables,
  type McpUiHostContext,
} from '@modelcontextprotocol/ext-apps';

type TabName = 'steps' | 'rules' | 'guardrails';

interface GuardrailItem {
  title: string;
  detail: string;
}

interface GuidePayload {
  view?: TabName;
  steps?: string[];
  rules?: string;
  privacy?: string;
  guardrails?: GuardrailItem[];
}

const DEFAULT_STEPS = [
  'Brief and reviewed plan',
  'Test room rules',
  'Build phone and host screens',
  'Use the Skill',
  'Discover real MCP tools',
  'Add bounded read-only commentary',
  'Verify two browsers',
  'Deploy with private host password',
];

const DEFAULT_RULES =
  '120 nicknames per room. Five workshop questions. Host reviews START, CLOSE and NEXT. Each correct answer earns 100 points and moves a car. Total correct-answer receipt time breaks score ties. Final top three appear on the podium. Host alone reopens or deletes a room.';

const DEFAULT_PRIVACY =
  'No email or real name needed. Only anonymous racer labels reach an optional AI commentator.';

const DEFAULT_GUARDRAILS: GuardrailItem[] = [
  {
    title: 'Host-owned room controls',
    detail: 'START, CLOSE, NEXT, RESET, REMOVE, and DELETE require logged-in host review.',
  },
  {
    title: 'Private grades & server timestamps',
    detail: 'Current-question grades stay private until CLOSE. Answer times come from the HTTP adapter.',
  },
  {
    title: 'Bounded AI commentary',
    detail: 'Only anonymous labels (e.g., Racer 3), phase, and counts reach a model — never nicknames or keys.',
  },
  {
    title: 'Static guide separation',
    detail: 'The --guide MCP server is read-only and never inspects or mutates live room state.',
  },
];

const state = {
  tab: 'steps' as TabName,
  steps: [...DEFAULT_STEPS],
  rules: DEFAULT_RULES,
  privacy: DEFAULT_PRIVACY,
  guardrails: [...DEFAULT_GUARDRAILS],
  completed: new Set<number>(),
};

const badgeEl = document.getElementById('connection-badge')!;
const statusEl = document.getElementById('status')!;
const stepListEl = document.getElementById('step-list')!;
const progressLabelEl = document.getElementById('progress-label')!;
const progressFillEl = document.getElementById('progress-fill')!;
const rulesTextEl = document.getElementById('rules-text')!;
const privacyTextEl = document.getElementById('privacy-text')!;
const guardrailListEl = document.getElementById('guardrail-list')!;
const refreshBtn = document.getElementById('refresh-btn') as HTMLButtonElement;
const contextBtn = document.getElementById('context-btn') as HTMLButtonElement;
const askBtn = document.getElementById('ask-btn') as HTMLButtonElement;

const tabButtons: Record<TabName, HTMLButtonElement> = {
  steps: document.getElementById('tab-steps') as HTMLButtonElement,
  rules: document.getElementById('tab-rules') as HTMLButtonElement,
  guardrails: document.getElementById('tab-guardrails') as HTMLButtonElement,
};

const panels: Record<TabName, HTMLElement> = {
  steps: document.getElementById('panel-steps')!,
  rules: document.getElementById('panel-rules')!,
  guardrails: document.getElementById('panel-guardrails')!,
};

function setStatus(message: string) {
  statusEl.textContent = message;
}

function setTab(next: TabName) {
  state.tab = next;
  (['steps', 'rules', 'guardrails'] as const).forEach((name) => {
    const active = name === next;
    tabButtons[name].setAttribute('aria-selected', String(active));
    tabButtons[name].tabIndex = active ? 0 : -1;
    panels[name].hidden = !active;
  });
}

function renderSteps() {
  stepListEl.replaceChildren();
  const total = state.steps.length;
  const doneCount = state.steps.filter((_, i) => state.completed.has(i)).length;
  progressLabelEl.textContent = `${doneCount} / ${total} done`;
  progressLabelEl.setAttribute('aria-live', 'polite');
  progressFillEl.style.width = total > 0 ? `${Math.round((doneCount / total) * 100)}%` : '0%';

  state.steps.forEach((step, index) => {
    const li = document.createElement('li');
    li.className = 'step-item';

    const label = document.createElement('label');
    label.className = 'step-label';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = state.completed.has(index);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) state.completed.add(index);
      else state.completed.delete(index);
      renderSteps();
      stepListEl.querySelectorAll('input')[index]?.focus();
    });

    const text = document.createElement('span');
    text.textContent = `${index + 1}. ${step}`;
    if (checkbox.checked) text.className = 'step-done';

    label.append(checkbox, text);
    li.append(label);

    if (checkbox.checked) {
      const pill = document.createElement('span');
      pill.className = 'pill-ok';
      pill.textContent = 'Done';
      li.append(pill);
    }

    stepListEl.append(li);
  });
}

function renderRulesAndGuardrails() {
  rulesTextEl.textContent = state.rules;
  privacyTextEl.textContent = state.privacy;

  guardrailListEl.replaceChildren();
  state.guardrails.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'info-item';
    const strong = document.createElement('strong');
    strong.textContent = item.title;
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = item.detail;
    li.append(strong, p);
    guardrailListEl.append(li);
  });
}

function renderAll() {
  renderSteps();
  renderRulesAndGuardrails();
  setTab(state.tab);
}

function applyPayload(payload: GuidePayload | undefined) {
  if (!payload || typeof payload !== 'object') return;
  if (Array.isArray(payload.steps) && payload.steps.length > 0) {
    state.steps = payload.steps.filter((s): s is string => typeof s === 'string');
  }
  if (typeof payload.rules === 'string' && payload.rules.length > 0) {
    state.rules = payload.rules;
  }
  if (typeof payload.privacy === 'string' && payload.privacy.length > 0) {
    state.privacy = payload.privacy;
  }
  if (Array.isArray(payload.guardrails) && payload.guardrails.length > 0) {
    state.guardrails = payload.guardrails.filter(
      (g): g is GuardrailItem =>
        Boolean(g && typeof g.title === 'string' && typeof g.detail === 'string'),
    );
  }
  if (payload.view === 'steps' || payload.view === 'rules' || payload.view === 'guardrails') {
    state.tab = payload.view;
  }
  renderAll();
}

function parseResultPayload(result: {
  structuredContent?: unknown;
  content?: Array<{ type?: string; text?: string }>;
}): GuidePayload | undefined {
  if (result.structuredContent && typeof result.structuredContent === 'object') {
    return result.structuredContent as GuidePayload;
  }
  const textBlock = result.content?.find((item) => item.type === 'text' && typeof item.text === 'string');
  if (!textBlock?.text) return undefined;
  try {
    return JSON.parse(textBlock.text) as GuidePayload;
  } catch (err) {
    throw new Error(`Invalid guide data: ${err instanceof Error ? err.message : String(err)}`);
  }
}

function applyContext(ctx: McpUiHostContext | undefined) {
  if (!ctx) return;
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
  if (ctx.styles?.css?.fonts) applyHostFonts(ctx.styles.css.fonts);
}

const app = new App({ name: 'Name Race Guide', version: '1.0.0' }, {});

app.ontoolinput = ({ arguments: args }) => {
  const requestedTab = args?.tab;
  if (requestedTab === 'steps' || requestedTab === 'rules' || requestedTab === 'guardrails') {
    setTab(requestedTab);
  }
  setStatus('Loading guide data…');
};

app.ontoolresult = (result) => {
  try {
    if (result.isError) throw new Error('The guide tool returned an error.');
    const payload = parseResultPayload(result);
    if (!payload) throw new Error('The guide tool returned no guide data.');
    applyPayload(payload);
    setStatus('Loaded from name-race-guide.');
  } catch (err) {
    setStatus(`Guide failed: ${err instanceof Error ? err.message : String(err)}`);
  }
};

app.ontoolcancelled = () => {
  setStatus('Tool call was cancelled.');
};

app.onhostcontextchanged = (ctx) => {
  applyContext(ctx);
};

(['steps', 'rules', 'guardrails'] as const).forEach((name) => {
  tabButtons[name].addEventListener('click', () => setTab(name));
  tabButtons[name].addEventListener('keydown', (event) => {
    const tabs: TabName[] = ['steps', 'rules', 'guardrails'];
    const index = tabs.indexOf(name);
    const next = event.key === 'ArrowRight' ? tabs[(index + 1) % tabs.length]
      : event.key === 'ArrowLeft' ? tabs[(index + tabs.length - 1) % tabs.length]
        : event.key === 'Home' ? tabs[0] : event.key === 'End' ? tabs[2] : undefined;
    if (!next) return;
    event.preventDefault();
    setTab(next);
    tabButtons[next].focus();
  });
});

renderAll();

async function init() {
  try {
    await app.connect();
    applyContext(app.getHostContext());
    badgeEl.textContent = 'Connected';

    const caps = app.getHostCapabilities();
    refreshBtn.hidden = !caps?.serverTools;
    contextBtn.hidden = !caps?.updateModelContext?.text;
    askBtn.hidden = !caps?.message?.text;

    refreshBtn.addEventListener('click', async () => {
      refreshBtn.disabled = true;
      setStatus('Refreshing guide data from MCP…');
      try {
        const [stepsRes, rulesRes] = await Promise.all([
          app.callServerTool({ name: 'get_build_steps', arguments: {} }),
          app.callServerTool({ name: 'get_game_rules', arguments: {} }),
        ]);
        if (stepsRes.isError || rulesRes.isError) throw new Error('The guide tool returned an error.');
        const steps = parseResultPayload(stepsRes);
        const rules = parseResultPayload(rulesRes);
        if (!steps || !rules) throw new Error('The guide tool returned no guide data.');
        applyPayload(steps);
        applyPayload(rules);
        setStatus('Refreshed from name-race-guide.');
      } catch (err) {
        setStatus(`Refresh failed: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        refreshBtn.disabled = false;
      }
    });

    contextBtn.addEventListener('click', async () => {
      contextBtn.disabled = true;
      const nextIndex = state.steps.findIndex((_, i) => !state.completed.has(i));
      const summary =
        nextIndex === -1
          ? `All ${state.steps.length} Name Race workshop steps are checked off.`
          : `Name Race workshop progress: ${state.completed.size}/${state.steps.length} complete. Next step: ${nextIndex + 1}. ${state.steps[nextIndex]}`;
      try {
        await app.updateModelContext({
          content: [{ type: 'text', text: summary }],
        });
        setStatus('Attached checklist progress to your next message.');
      } catch (err) {
        setStatus(`Could not attach context: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        contextBtn.disabled = false;
      }
    });

    askBtn.addEventListener('click', async () => {
      askBtn.disabled = true;
      const nextIndex = state.steps.findIndex((_, i) => !state.completed.has(i));
      const prompt =
        nextIndex === -1
          ? 'All Name Race workshop checklist steps are complete. Summarize how to verify the deployment.'
          : `Help me with Name Race workshop step ${nextIndex + 1}: "${state.steps[nextIndex]}".`;
      try {
        const result = await app.sendMessage({
          role: 'user',
          content: [{ type: 'text', text: prompt }],
        });
        if (result.isError) throw new Error('The host rejected the message.');
        setStatus('Sent next step request to chat.');
      } catch (err) {
        setStatus(`Could not send message: ${err instanceof Error ? err.message : String(err)}`);
      } finally {
        askBtn.disabled = false;
      }
    });
  } catch (err) {
    badgeEl.textContent = 'Standalone';
    setStatus(`Host bridge unavailable (${err instanceof Error ? err.message : String(err)}).`);
  }
}

void init();
