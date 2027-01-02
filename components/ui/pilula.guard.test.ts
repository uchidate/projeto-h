import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/**
 * A pílula de informação do cabeçalho de ficha vive nos utilitários `pilula`
 * e `pilula-positiva` em `styles/globals.css`. A receita longa não volta.
 */
describe("pílula de informação", () => {
  it("nenhum arquivo repete a receita longa", () => {
    let achados = "";
    try {
      achados = execFileSync(
        "git",
        [
          "grep",
          "-lE",
          "px-3 py-1 rounded-full border border-(border|green-600/40)[^\"]*font-mono text-sz-11",
          "--",
          "app",
          "components",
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
