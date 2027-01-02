import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/**
 * O rótulo em caixa alta vive nos utilitários `rotulo` e `rotulo-md`.
 * A receita longa (fonte mono + 10/11 px + black + uppercase + espaçamento) não volta.
 */
describe("rótulo em caixa alta", () => {
  it("nenhum arquivo repete a receita longa", () => {
    let achados = "";
    try {
      achados = execFileSync(
        "git",
        [
          "grep",
          "-lE",
          "font-mono text-\\[1[01]px\\] font-black uppercase tracking-\\[0\\.1[2-6]em\\]",
          "--",
          "app",
          "components",
          "lib",
          ":!*.test.*",
        ],
        { encoding: "utf8" },
      ).trim();
    } catch {
      achados = ""; // git grep sai com 1 quando não acha nada
    }
    expect(achados).toBe("");
  });
});
