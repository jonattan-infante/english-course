import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { findAnthropicViolations, formatViolations } from "./check-no-anthropic.ts";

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

afterEach(async () => {
  await Promise.all(created.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("findAnthropicViolations", () => {
  it("no reporta nada en un proyecto limpio", async () => {
    const root = await fixture({
      "package.json": cleanPackage,
      "src/app/page.tsx": "export default function Home() { return null; }\n",
    });
    expect(await findAnthropicViolations(root)).toEqual([]);
  });

  it("detecta @anthropic-ai/* declarado en package.json (cualquier sección o alias)", async () => {
    const root = await fixture({
      "package.json": JSON.stringify({
        dependencies: { "@anthropic-ai/sdk": "^1.0.0" },
        devDependencies: { "@anthropic-ai/claude-agent-sdk": "^1.0.0" },
        optionalDependencies: { cliente: "npm:@anthropic-ai/sdk@^1.0.0" },
      }),
    });
    const violations = await findAnthropicViolations(root);
    expect(violations.map((v) => v.message)).toEqual([
      'dependencies declara "@anthropic-ai/sdk": "^1.0.0" (paquete de Anthropic)',
      'devDependencies declara "@anthropic-ai/claude-agent-sdk": "^1.0.0" (paquete de Anthropic)',
      'optionalDependencies declara "cliente": "npm:@anthropic-ai/sdk@^1.0.0" (paquete de Anthropic)',
    ]);
    expect(violations.every((v) => v.file === "package.json")).toBe(true);
  });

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
      { file: "src/lib/http.ts", line: 1, message: "llama a la API de Anthropic por HTTP" },
    ]);
  });

  it("ignora menciones fuera de src/ y package.json (p. ej. documentación)", async () => {
    const root = await fixture({
      "package.json": cleanPackage,
      "docs/adr/0001.md": "Prohibido @anthropic-ai/sdk y ANTHROPIC_API_KEY.\n",
      "scripts/tool.ts": 'import "@anthropic-ai/sdk";\n',
    });
    expect(await findAnthropicViolations(root)).toEqual([]);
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

describe("CLI check-no-anthropic", () => {
  const run = (cwd: string) => spawnSync(process.execPath, [script], { cwd, encoding: "utf8" });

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
});
