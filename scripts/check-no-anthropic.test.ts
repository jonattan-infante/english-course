import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  findAnthropicViolations,
  findBuildViolations,
  formatViolations,
} from "./check-no-anthropic.ts";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "check-no-anthropic.ts");

// Cada test arma un proyecto fixture en un directorio temporal: así el repo no
// versiona archivos que el propio guardrail (o un escáner de dependencias)
// tomaría por reales.
const created: string[] = [];

async function fixture(files: Record<string, string>): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "guardrail-adr-0001-"));
  created.push(root);
  for (const [relative, content] of Object.entries(files)) {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  }
  return root;
}

const cleanPackage = JSON.stringify({
  dependencies: { next: "16.4.6", zod: "^4.0.0" },
  devDependencies: { vitest: "^5.0.0" },
});

const files = (violations: { file: string; line?: number }[]) =>
  violations.map(({ file, line }) => (line === undefined ? file : `${file}:${line}`));

afterEach(async () => {
  await Promise.all(created.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("findAnthropicViolations: package.json", () => {
  it("no reporta nada en un proyecto limpio", async () => {
    const root = await fixture({
      "package.json": cleanPackage,
      "src/app/page.tsx": "export default function Home() { return null; }\n",
    });
    expect(await findAnthropicViolations(root)).toEqual([]);
  });

  it("detecta @anthropic-ai/* en cualquier sección o como alias", async () => {
    const root = await fixture({
      "package.json": JSON.stringify({
        dependencies: { "@anthropic-ai/sdk": "^1.0.0" },
        devDependencies: { "@anthropic-ai/claude-agent-sdk": "^1.0.0" },
        optionalDependencies: { cliente: "npm:@anthropic-ai/sdk@^1.0.0" },
      }),
    });
    const violations = await findAnthropicViolations(root);
    expect(violations.map((v) => v.message)).toEqual([
      'dependencies declara "@anthropic-ai/sdk": "^1.0.0" (cliente o paquete de Anthropic)',
      'devDependencies declara "@anthropic-ai/claude-agent-sdk": "^1.0.0" (cliente o paquete de Anthropic)',
      'optionalDependencies declara "cliente": "npm:@anthropic-ai/sdk@^1.0.0" (cliente o paquete de Anthropic)',
    ]);
    expect(violations.every((v) => v.file === "package.json")).toBe(true);
  });

  it("H1: detecta clientes de terceros y repos de Anthropic (@ai-sdk, @langchain, github:)", async () => {
    const root = await fixture({
      "package.json": JSON.stringify({
        dependencies: {
          "@ai-sdk/anthropic": "^2.0.0",
          "@langchain/anthropic": "^1.0.0",
          x: "github:anthropics/anthropic-sdk-typescript",
          next: "16.4.6",
        },
        peerDependencies: { "@Anthropic-AI/SDK": "^1.0.0" },
      }),
    });
    const names = (await findAnthropicViolations(root)).map((v) => v.message.split('"')[1]);
    expect(names).toEqual(["@ai-sdk/anthropic", "@langchain/anthropic", "x", "@Anthropic-AI/SDK"]);
  });
});

describe("findAnthropicViolations: código", () => {
  it("detecta en src/ el import del SDK, la API key y la URL de la API, con línea (Caso 3)", async () => {
    const root = await fixture({
      "package.json": cleanPackage,
      "src/lib/ai.ts": 'import Anthropic from "@anthropic-ai/sdk";\n',
      "src/lib/env.ts": "\nexport const key = process.env.ANTHROPIC_API_KEY;\n",
      "src/lib/http.ts": 'fetch("https://api.anthropic.com/v1/messages");\n',
    });
    expect(await findAnthropicViolations(root)).toEqual([
      { file: "src/lib/ai.ts", line: 1, message: "importa un paquete de Anthropic (@anthropic-ai/*)" },
      { file: "src/lib/env.ts", line: 2, message: "referencia la variable ANTHROPIC_API_KEY" },
      {
        file: "src/lib/http.ts",
        line: 1,
        message: "llama a la API de Anthropic por HTTP (api.anthropic.com)",
      },
    ]);
  });

  it("H1: detecta imports de módulos cuyo nombre contiene anthropic (estático, dinámico, require)", async () => {
    const root = await fixture({
      "package.json": cleanPackage,
      "src/lib/a.ts": 'import { anthropic } from "@ai-sdk/anthropic";\n',
      "src/lib/b.ts": "const m = await import('@langchain/anthropic');\n",
      "src/lib/c.cjs": 'const m = require("@ai-sdk/anthropic");\n',
      "src/lib/d.ts": 'export * from "@ai-sdk/anthropic";\n',
    });
    expect(files(await findAnthropicViolations(root))).toEqual([
      "src/lib/a.ts:1",
      "src/lib/b.ts:1",
      "src/lib/c.cjs:1",
      "src/lib/d.ts:1",
    ]);
  });

  it("H2: revisa todo el repo, no solo src/ (lib/ y app/ en la raíz, next.config)", async () => {
    const root = await fixture({
      "package.json": cleanPackage,
      "lib/ai.ts": 'fetch("https://api.anthropic.com/v1/messages");\n',
      "app/page.tsx": "export const k = process.env.ANTHROPIC_API_KEY;\n",
      "next.config.ts": 'export default { env: { K: process.env.ANTHROPIC_API_KEY } };\n',
      "scripts/tool.ts": 'import "@anthropic-ai/sdk";\n',
    });
    expect(files(await findAnthropicViolations(root))).toEqual([
      "app/page.tsx:1",
      "lib/ai.ts:1",
      "next.config.ts:1",
      "scripts/tool.ts:1",
    ]);
  });

  it("ignora documentación, node_modules, .next, el lockfile y el propio guardrail", async () => {
    const root = await fixture({
      "package.json": cleanPackage,
      "package-lock.json": JSON.stringify({ packages: { "node_modules/@anthropic-ai/sdk": {} } }),
      "docs/adr/0001.md": "Prohibido @anthropic-ai/sdk y ANTHROPIC_API_KEY.\n",
      "node_modules/x/index.js": 'fetch("https://api.anthropic.com");\n',
      ".next/server/chunk.js": 'fetch("https://api.anthropic.com");\n',
      "scripts/check-no-anthropic.ts": 'const n = "@anthropic-ai/";\n',
      "scripts/check-no-anthropic.test.ts": 'const n = "ANTHROPIC_API_KEY";\n',
    });
    expect(await findAnthropicViolations(root)).toEqual([]);
  });

  it("H3: revisa archivos enlazados simbólicamente dentro del repo", async () => {
    const outside = await fixture({ "ai.ts": 'export const u = "https://api.anthropic.com/v1";\n' });
    const root = await fixture({ "package.json": cleanPackage });
    await mkdir(path.join(root, "src", "lib"), { recursive: true });
    await symlink(path.join(outside, "ai.ts"), path.join(root, "src", "lib", "ai.ts"));
    expect(await findAnthropicViolations(root)).toEqual([
      {
        file: "src/lib/ai.ts",
        line: 1,
        message: "llama a la API de Anthropic por HTTP (api.anthropic.com)",
      },
    ]);
  });

  it("H3: rechaza enlaces simbólicos a directorios e ignora enlaces rotos", async () => {
    const outside = await fixture({ "ai.ts": "export {};\n" });
    const root = await fixture({ "package.json": cleanPackage });
    await mkdir(path.join(root, "src"), { recursive: true });
    await symlink(outside, path.join(root, "src", "vendor"));
    await symlink(path.join(root, "no-existe.ts"), path.join(root, "src", "roto.ts"));
    const violations = await findAnthropicViolations(root);
    expect(files(violations)).toEqual(["src/vendor"]);
    expect(violations[0]?.message).toContain("enlace simbólico a un directorio");
  });

  it("H9: revisa todo public/, sin importar la extensión", async () => {
    const root = await fixture({
      "package.json": cleanPackage,
      "public/demo.html":
        '<script>fetch("https://api.anthropic.com/v1/messages", { headers: { "anthropic-dangerous-direct-browser-access": "true" } })</script>\n',
      "public/logo.svg": "<svg></svg>\n",
      "public/notas.txt": "ANTHROPIC_API_KEY=x\n",
    });
    expect(files(await findAnthropicViolations(root))).toEqual([
      "public/demo.html:1",
      "public/notas.txt:1",
    ]);
  });

  it("H10: no bloquea una actividad de content/ ni texto en inglés que nombra a la empresa", async () => {
    const root = await fixture({
      "package.json": cleanPackage,
      "content/reading/activity.json": JSON.stringify(
        { prompt: "Maria got an email from 'Anthropic Support' about her order.", other: "a gift from 'Anthropic'" },
        null,
        2,
      ),
      "src/app/page.tsx": "export const t = \"An email from 'Anthropic Support' arrived.\";\n",
    });
    expect(await findAnthropicViolations(root)).toEqual([]);
  });

  it("H11: omite out/, build/, coverage/ y content/ solo en la raíz, no a cualquier profundidad", async () => {
    const url = 'export const u = "https://api.anthropic.com/v1/x";\n';
    const root = await fixture({
      "package.json": cleanPackage,
      "build/a.js": url,
      "out/b.js": url,
      "coverage/c.js": url,
      "content/d.json": JSON.stringify({ u: "https://api.anthropic.com" }),
      "src/lib/build/a.ts": url,
      "src/lib/out/b.ts": url,
      "src/lib/coverage/c.ts": url,
      "src/content/d.ts": url,
    });
    expect(files(await findAnthropicViolations(root))).toEqual([
      "src/content/d.ts:1",
      "src/lib/build/a.ts:1",
      "src/lib/coverage/c.ts:1",
      "src/lib/out/b.ts:1",
    ]);
  });

  it("no falla si no existen src/ ni package.json", async () => {
    const root = await fixture({ "README.md": "vacío\n" });
    expect(await findAnthropicViolations(root)).toEqual([]);
  });

  it("el mensaje de falla remite al ADR-0001", () => {
    const text = formatViolations([{ file: "src/a.ts", line: 3, message: "x" }]);
    expect(text).toContain("src/a.ts:3 -> x");
    expect(text).toContain("docs/adr/0001-contenido-pregenerado.md");
  });
});

describe("findBuildViolations (red 2: lo que se publica)", () => {
  it("H1/H2: detecta la URL y la variable en artefactos de server y static, una vez por archivo", async () => {
    const root = await fixture({
      ".next/server/chunks/ssr/a.js":
        'fetch("https://api.anthropic.com/v1");fetch("https://api.anthropic.com/v2");\n',
      ".next/static/chunks/b.js": "var k=process.env.ANTHROPIC_API_KEY;\n",
      ".next/server/app/index.html": "<html lang=\"es\"></html>\n",
    });
    expect(await findBuildViolations(root)).toEqual([
      {
        file: ".next/server/chunks/ssr/a.js",
        line: 1,
        message: "llama a la API de Anthropic por HTTP (api.anthropic.com)",
      },
      { file: ".next/static/chunks/b.js", line: 1, message: "referencia la variable ANTHROPIC_API_KEY" },
    ]);
  });

  it("detecta paquetes de Anthropic que quedaron como externos del bundle", async () => {
    const root = await fixture({
      ".next/server/chunks/c.js": 'module.exports=require("@ai-sdk/anthropic");\n',
    });
    expect(files(await findBuildViolations(root))).toEqual([".next/server/chunks/c.js:1"]);
  });

  it("H9: revisa public/, que se sirve sin pasar por el build", async () => {
    const root = await fixture({
      ".next/server/app/index.html": "<html></html>\n",
      "public/demo.html": '<script>fetch("https://api.anthropic.com/v1/messages")</script>\n',
    });
    expect(files(await findBuildViolations(root))).toEqual(["public/demo.html:1"]);
  });

  it("H11: con output export revisa también out/", async () => {
    const root = await fixture({
      ".next/server/app/index.html": "<html></html>\n",
      "out/index.html": "<html></html>\n",
      "out/_next/static/chunks/a.js": 'fetch("https://api.anthropic.com/v1/messages");\n',
    });
    expect(files(await findBuildViolations(root))).toEqual(["out/_next/static/chunks/a.js:1"]);
  });

  it("H10: el texto de una actividad empaquetada no se toma por un import", async () => {
    const root = await fixture({
      ".next/server/chunks/c.js":
        'var a={prompt:"Maria got an email from \'Anthropic Support\' about her order.",b:"a gift from \'Anthropic\'"};\n',
    });
    expect(await findBuildViolations(root)).toEqual([]);
  });

  it("no revisa .next/cache (restos de builds anteriores)", async () => {
    const root = await fixture({
      ".next/server/app/index.html": "<html></html>\n",
      ".next/cache/old.js": 'fetch("https://api.anthropic.com");\n',
    });
    expect(await findBuildViolations(root)).toEqual([]);
  });

  it("falla cerrado si no hay build", async () => {
    const root = await fixture({ "package.json": cleanPackage });
    const violations = await findBuildViolations(root);
    expect(files(violations)).toEqual([".next/server"]);
    expect(violations[0]?.message).toContain("npm run build");
  });
});

describe("CLI check-no-anthropic", () => {
  const run = (cwd: string, ...args: string[]) =>
    spawnSync(process.execPath, [script, ...args], { cwd, encoding: "utf8" });

  it("termina en 1 si src/ importa el SDK de Anthropic", async () => {
    const root = await fixture({
      "package.json": cleanPackage,
      "src/app/page.tsx": 'import Anthropic from "@anthropic-ai/sdk";\n',
    });
    const result = run(root);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("src/app/page.tsx:1");
  });

  it("termina en 0 en un proyecto limpio", async () => {
    const root = await fixture({ "package.json": cleanPackage, "src/a.ts": "export {};\n" });
    expect(run(root).status).toBe(0);
  });

  it("con --build termina en 1 si el bundle contiene la URL de la API", async () => {
    const root = await fixture({
      ".next/server/chunks/x.js": 'fetch("https://api.anthropic.com/v1/messages");\n',
    });
    const result = run(root, "--build");
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(".next/server/chunks/x.js:1");
  });

  it("con --build termina en 0 en un build limpio", async () => {
    const root = await fixture({ ".next/server/app/index.html": "<html></html>\n" });
    expect(run(root, "--build").status).toBe(0);
  });
});
