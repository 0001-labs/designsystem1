---
title: Chat surfaces
description: Use the same Design system 1 interface in MCP Apps hosts.
---

An MCP App renders your application's own components inside a chat host. `McpSurface` connects that surface to an MCP Apps SDK `App`. The host supplies the transport; Design system 1 supplies the same components and appearance as your application.

Import the adapter explicitly. It has no SDK runtime dependency and stays outside the core bundle. Your application installs `@modelcontextprotocol/ext-apps` and owns its version.

```ts
import { App } from '@modelcontextprotocol/ext-apps';
import { McpSurface } from '@0001-labs/design-system-1/extensions/applike/mcp-surface';

const app = new App({ name: 'Project editor', version: '1.0.0' }, {});
const surface = new McpSurface(app, {
  root: document.documentElement,
  onResult(result) {
    if (result.isError) showFailure(result);
    else receiveRecord(result.structuredContent);
  },
  onContext(context) {
    setAvailableModes(context.availableDisplayModes ?? []);
  },
  async beforeTeardown() {
    await flushEdits();
    if (hasUnsavedEdits()) throw new Error('Keep this editor open until changes are saved.');
  },
});

await surface.connect();
```

The example's record, failure, mode and persistence functions belong to the application. Supply a dedicated SDK `App`: the surface owns its result, context and teardown handlers. Keep controls disabled until `surface.ready`. Results can arrive during connection, so receive them before enabling writes.

## Appearance

The initial host context and later partial changes select light or dark appearance through DS1's existing theme attributes, classes and colour scheme. Product fonts, tokens and geometry remain yours. Do not also start the standalone preference runtime inside this embedded entry: the host owns its colour scheme, and no host preference is written to browser storage.

`data-chat-display-mode` contains the accepted display mode. Safe areas are exposed as `--ds-chat-safe-top`, `--ds-chat-safe-right`, `--ds-chat-safe-bottom` and `--ds-chat-safe-left`, in pixels. Apply them once at your surface boundary. Locale and time zone are passed to `onContext`; the application decides how to translate and format its content. A host locale does not silently relabel untranslated content.

The SDK owns protocol negotiation, transport origin checks and automatic size reporting. Keep the document content-sized, responsive and built from the same components as the standalone application.

## Actions and context

```ts
const result = await surface.callTool('save_record', {
  id,
  expectedRevision,
  requestId,
  text,
});
if (result.isError) showFailure(result);
else acceptSavedRecord(result.structuredContent);

await surface.updateContext('The open record has unsaved changes. Read it again before editing.');
await surface.openLink('https://example.com/records/a');
```

`callTool` returns the complete result, including `isError`, text content and structured data. The application validates that data. Transport errors reject the promise. The adapter never retries a write, invents a request ID or hides a conflict. Keep retries on the same request ID and send the current revision; retain failed drafts and serialize automatic saves in the product.

Publish model context after meaningful state changes, with the record identity, revision and unsaved state needed by the assistant. Send only information that belongs in the conversation. Context updates do not transfer a conversation to another host or grant access to a record.

Links go through the host's `ui/open-link`; only absolute HTTP and HTTPS URLs are accepted. Offer a full-screen action only when the latest context includes `fullscreen` in `availableDisplayModes`, then call `surface.setDisplayMode('fullscreen')`. Use the mode returned by the host, which may differ from the requested mode. Surface failures belong in the application's existing message face.

Host teardown awaits `beforeTeardown`; a failed flush must reject it. This can refuse a cooperative teardown, but cannot stop a host or browser from terminating a frame. Keep important drafts in the product's own recovery system. `surface.close()` releases handlers, restores the previous appearance and closes the SDK connection; call it only after handling pending edits when your application unmounts. A closed surface needs a new instance to reconnect.

## Server and host portability

Serve one `ui://` resource as `text/html;profile=mcp-app`, and name it in the opening tool's `_meta.ui.resourceUri`. Bundle the real product components and assets into that resource with an appropriate resource CSP. Keep a useful text result for clients that cannot render the interface. Host-specific launch metadata can supplement the standard resource metadata.

ChatGPT and Claude use the MCP Apps path. The portable unit is the product's authenticated server, stable record IDs, revisioned writes and interface. Each host authorizes its own connection. Reopening a record in another host reads the saved server state; it does not carry an unsaved browser draft or the original conversation's private history.

A2UI describes interface surfaces as data; MCP Apps carries an interactive application. This adapter prepares the MCP Apps route and does not interpret an A2UI component catalogue. A product that also emits A2UI should map its supported catalogue to the same DS1 components and retain server-side action validation.

Verify the real SDK handshake, tool discovery, permission failures, result updates, appearance changes and failed-save teardown in each target host before claiming acceptance. Unit tests and a build alone do not establish host compatibility.

From the DS1 source checkout, run `node scripts/check-mcp-sdk.mjs /path/to/application` against the application's installed SDK and required peer dependencies. This checks TypeScript compatibility without adding the SDK to DS1’s runtime dependencies. It does not sign in to a host or write product data.

References: [MCP Apps SDK](https://apps.extensions.modelcontextprotocol.io/api/classes/app.App.html), [MCP Apps specification](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx), [OpenAI app quickstart](https://developers.openai.com/plugins/build/app-quickstart), [Anthropic interactive apps](https://claude.com/resources/articles/interactive-connectors-full-tool).
