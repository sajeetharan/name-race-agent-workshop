import { timingSafeEqual } from 'node:crypto';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { choiceSchema, codeSchema, FileRepository, hostActionSchema, keySchema, nicknameSchema, questionIndexSchema, RaceError, RaceStore, versionSchema } from './race.ts';
import { guideAppHtml } from './guide-app-html.ts';

const GUIDE_APP_URI = 'ui://name-race-guide/app.html';
const GUIDE_MIME_TYPE = 'text/html;profile=mcp-app';
const GUIDE_INLINE_META = { ui: { resourceUri: GUIDE_APP_URI }, 'ui/resourceUri': GUIDE_APP_URI };
const GUIDE_PANE_META = {
  ui: { resourceUri: GUIDE_APP_URI },
  'ui/resourceUri': GUIDE_APP_URI,
  'com.google.antigravity/ui': {
    entrypoints: [
      { type: 'aux_pane', title: 'Name Race Guide' },
      { type: 'global', title: 'Name Race Guide' },
    ],
  },
};
const GUIDE_RULES = {
  rules: '120 nicknames per room. Five workshop questions. Host reviews START, CLOSE and NEXT. Each correct answer earns 100 points and moves a car. Total correct-answer receipt time breaks score ties. Final top three appear on the podium. Host alone reopens or deletes a room.',
  privacy: 'No email or real name needed. Only anonymous racer labels reach an optional AI commentator.',
};
const GUIDE_STEPS = {
  steps: ['Brief and reviewed plan', 'Test room rules', 'Build phone and host screens', 'Use the Skill',
    'Discover real MCP tools', 'Add bounded read-only commentary', 'Verify two browsers', 'Deploy with private host password'],
};
const GUIDE_GUARDRAILS = [
  { title: 'Guide MCP (--guide)', detail: 'Static and read-only. Never reads or mutates live race rooms.' },
  { title: 'Runtime MCP (src/mcp.ts)', detail: 'Broker-owned stdio state. Host actions require authority + controlVersion.' },
  { title: 'Server Timestamps & Grades', detail: 'Receipt time is recorded at the HTTP adapter. Grades stay private until CLOSE.' },
  { title: 'Bounded AI Commentator', detail: 'Receives anonymous labels only (no nicknames, viewer keys, or credentials).' },
];

export function createRaceMcp(store: RaceStore, authority: string, guide = false) {
  const server = new McpServer({ name: guide ? 'name-race-guide' : 'name-race', version: '1.0.0' });
  const output = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] });
  function authorize(proof: string) {
    if (!keySchema.safeParse(proof).success || !keySchema.safeParse(authority).success ||
      !timingSafeEqual(Buffer.from(proof), Buffer.from(authority))) throw new RaceError('HOST', 'Host authorization required.', 403);
  }
  async function execute(action: () => Promise<unknown>) {
    try { return output(await action()); }
    catch (error) {
      if (!(error instanceof RaceError) && !(error instanceof z.ZodError)) throw error;
      return { ...output({ code: error instanceof RaceError ? error.code : 'ARGUMENTS',
        message: error instanceof RaceError ? error.message : 'Check the tool input.', status: error instanceof RaceError ? error.status : 400 }), isError: true };
    }
  }
  if (guide) {
    server.registerResource(
      'Name Race Guide UI',
      GUIDE_APP_URI,
      {
        description: 'Interactive Name Race workshop rules and build steps UI.',
        mimeType: GUIDE_MIME_TYPE,
        _meta: { ui: { prefersBorder: false } },
      },
      () => ({
        contents: [{ uri: GUIDE_APP_URI, mimeType: GUIDE_MIME_TYPE, text: guideAppHtml }],
      }),
    );
    server.registerTool(
      'get_game_rules',
      {
        title: 'Get Name Race Rules',
        description: 'Read static Name Race rules and privacy guarantees.',
        inputSchema: {},
        annotations: { readOnlyHint: true },
        _meta: GUIDE_INLINE_META,
      },
      () => ({ ...output(GUIDE_RULES), structuredContent: { view: 'rules', ...GUIDE_RULES } }),
    );
    server.registerTool(
      'get_build_steps',
      {
        title: 'Get Name Race Build Steps',
        description: 'Read static Name Race workshop build steps.',
        inputSchema: {},
        annotations: { readOnlyHint: true },
        _meta: GUIDE_INLINE_META,
      },
      () => ({ ...output(GUIDE_STEPS), structuredContent: { view: 'steps', ...GUIDE_STEPS } }),
    );
    server.registerTool(
      'open_workshop_guide',
      {
        title: 'Name Race Guide',
        description: 'Open the interactive Name Race workshop guide, rules, and build checklist.',
        inputSchema: { tab: z.enum(['steps', 'rules', 'guardrails']).optional() },
        annotations: { readOnlyHint: true },
        _meta: GUIDE_PANE_META,
      },
      args => {
        const payload = { view: args.tab ?? 'steps', ...GUIDE_RULES, ...GUIDE_STEPS, guardrails: GUIDE_GUARDRAILS };
        return { ...output(payload), structuredContent: payload };
      },
    );
    return server;
  }
  server.registerTool('read_room', { inputSchema: { code: codeSchema, viewerKey: keySchema.optional() },
    annotations: { readOnlyHint: true } }, args => execute(() => store.read(args.code, args.viewerKey)));
  server.registerTool('read_race_summary', { description: 'Read actual race facts using anonymous labels only. No participant names or credentials.',
    inputSchema: { code: codeSchema }, annotations: { readOnlyHint: true } }, args => execute(() => store.summary(args.code)));
  server.registerTool('create_room', { inputSchema: { authority: keySchema } }, args => execute(async () => {
    authorize(args.authority); return store.create();
  }));
  server.registerTool('join_room', { inputSchema: { code: codeSchema, name: nicknameSchema, viewerKey: keySchema, consent: z.literal(true) } },
    args => execute(() => store.join(args.code, args.name, args.viewerKey, args.consent)));
  server.registerTool('submit_answer', { inputSchema: { code: codeSchema, viewerKey: keySchema,
    round: versionSchema, questionIndex: questionIndexSchema, choice: choiceSchema,
    receivedAt: z.number().nonnegative().optional(), authority: keySchema } },
    args => execute(async () => {
      authorize(args.authority);
      return store.answer(args.code, args.viewerKey, args.round, args.questionIndex, args.choice, args.receivedAt);
    }));
  server.registerTool('host_control', { inputSchema: { code: codeSchema, expectedVersion: versionSchema,
    confirmation: hostActionSchema, playerId: z.uuid().optional(), authority: keySchema } }, args => execute(async () => {
    authorize(args.authority); return store.control(args.code, args.expectedVersion, args.confirmation, args.playerId);
  }));
  server.registerTool('delete_room', { inputSchema: { code: codeSchema, expectedVersion: versionSchema, confirmation: z.literal('DELETE'), authority: keySchema } },
    args => execute(async () => { authorize(args.authority); return store.delete(args.code, args.expectedVersion); }));
  return server;
}
if (import.meta.main) {
  const guide = process.argv.includes('--guide');
  if (process.argv.slice(2).some(v => v !== '--guide')) throw new Error('Use --guide or no arguments.');
  if (!guide && (!process.env.RACE_DATA_DIR || !process.env.RACE_AUTHORITY)) throw new Error('The runtime broker must be started by the HTTP host.');
  const repository = new FileRepository(process.env.RACE_DATA_DIR ?? '.race-data');
  if (!guide) {
    await repository.cleanExpired();
    setInterval(() => { void repository.cleanExpired().catch(error => console.error('[ROOM_CLEANUP]', error)); }, 60000).unref();
  }
  await createRaceMcp(new RaceStore(repository),
    process.env.RACE_AUTHORITY ?? '', guide).connect(new StdioServerTransport());
}
