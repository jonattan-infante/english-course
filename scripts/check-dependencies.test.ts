import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { ALLOWLIST_PATH, checkDependencies, formatProblems } from "./check-dependencies.ts";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");
const script = path.join(here, "check-dependencies.ts");

const created: string[] = [];

async function project(manifest: object, approved: Record<string, unknown>): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "check-dependencies-"));
  created.push(root);
  await mkdir(path.join(root, "scripts"), { recursive: true });
  await writeFile(path.join(root, "package.json"), JSON.stringify(manifest));
  await writeFile(path.join(root, ALLOWLIST_PATH), JSON.stringify({ packages: approved }));
  return root;
}

const ok = (approvedIn = "FEAT-001") => ({ reason: "motivo de prueba", approvedIn });

afterEach(async () => {
  await Promise.all(created.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("checkDependencies (H8: lista blanca)", () => {
  it("pasa si todo lo declarado está aprobado", async () => {
    const root = await project(
      { dependencies: { next: "16.4.6" }, devDependencies: { vitest: "^5.0.0" } },
      { next: ok(), vitest: ok() },
    );
    expect(await checkDependencies(root)).toEqual([]);
  });

  it("rechaza un SDK de IA sin aprobar, en cualquiera de las cuatro secciones", async () => {
    const root = await project(
      {
        dependencies: { next: "16.4.6", ai: "^7.0.0" },
        devDependencies: { openai: "^5.0.0" },
        optionalDependencies: { "@ai-sdk/gateway": "^4.0.0" },
        peerDependencies: { "@ai-sdk/anthropic": "^4.0.0" },
      },
      { next: ok() },
    );
    const problems = await checkDependencies(root);
    expect(problems.map((p) => p.location)).toEqual([
      'package.json -> dependencies["ai"]',
      'package.json -> devDependencies["openai"]',
      'package.json -> peerDependencies["@ai-sdk/anthropic"]',
      'package.json -> optionalDependencies["@ai-sdk/gateway"]',
    ]);
    expect(problems[0]?.message).toContain(`agrégalo a ${ALLOWLIST_PATH}`);
    expect(problems[0]?.message).toContain("ADR-0001");
  });

  it("rechaza alias y fuentes externas aunque el nombre esté aprobado", async () => {
    const root = await project(
      {
        dependencies: {
          react: "npm:ai@^7.0.0",
          zod: "github:colinhacks/zod",
          next: "file:../vendor/next.tgz",
          vitest: "vitest-dev/vitest#main",
        },
      },
      { react: ok(), zod: ok(), next: ok(), vitest: ok() },
    );
    const problems = await checkDependencies(root);
    expect(problems).toHaveLength(4);
    expect(problems.every((p) => p.message.includes("solo versiones del registro"))).toBe(true);
  });

  it("acepta rangos y etiquetas del registro", async () => {
    const root = await project(
      { dependencies: { a: "^1.2.3", b: "~5.9.3", c: ">=1 <2 || 3.x", d: "latest", "@s/e": "1.0.0" } },
      { a: ok(), b: ok(), c: ok(), d: ok(), "@s/e": ok() },
    );
    expect(await checkDependencies(root)).toEqual([]);
  });

  it("rechaza aprobaciones sin motivo o sin feature, y aprobados que no se usan", async () => {
    const root = await project(
      { dependencies: { next: "16.4.6", zod: "^4.0.0" } },
      { next: { reason: " ", approvedIn: "FEAT-001" }, zod: ok(), viejo: ok() },
    );
    expect(await checkDependencies(root)).toEqual([
      {
        location: `${ALLOWLIST_PATH} -> "next"`,
        message: 'cada paquete necesita "reason" y "approvedIn" con texto',
      },
      {
        location: 'package.json -> dependencies["next"]',
        message: expect.stringContaining("paquete no aprobado"),
      },
      {
        location: `${ALLOWLIST_PATH} -> "viejo"`,
        message: "aprobado pero no declarado en package.json: quítalo de la lista",
      },
    ]);
  });

  it("falla cerrado si falta la lista", async () => {
    const root = await project({ dependencies: {} }, {});
    await rm(path.join(root, ALLOWLIST_PATH));
    expect((await checkDependencies(root))[0]?.location).toBe(ALLOWLIST_PATH);
  });

  it("el package.json real del repo cumple su lista", async () => {
    expect(await checkDependencies(repoRoot)).toEqual([]);
  });

  it("cada dependencia aprobada del repo tiene motivo", async () => {
    const list = JSON.parse(await readFile(path.join(repoRoot, ALLOWLIST_PATH), "utf8")) as {
      packages: Record<string, { reason: string; approvedIn: string }>;
    };
    for (const [name, entry] of Object.entries(list.packages)) {
      expect(entry.reason.length, name).toBeGreaterThan(10);
      expect(entry.approvedIn, name).toMatch(/^FEAT-\d{3}$/);
    }
  });
});

describe("CLI check-dependencies", () => {
  it("termina en 1 y nombra el paquete y el archivo donde aprobarlo", async () => {
    const root = await project({ dependencies: { ai: "^7.0.0" } }, {});
    const result = spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8" });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('package.json -> dependencies["ai"]: paquete no aprobado');
    expect(result.stderr).toContain(ALLOWLIST_PATH);
  });

  it("el reporte limpio nombra la lista", () => {
    expect(formatProblems([])).toContain(ALLOWLIST_PATH);
  });
});
