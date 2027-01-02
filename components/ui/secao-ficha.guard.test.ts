import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/**
 * A seção de ficha vive nos utilitários `secao-ficha` (artista) e
 * `secao-ficha-compacta` (grupo) em `styles/globals.css`.
 * A receita longa (âncora + filete + espaço vertical) não volta.
 */
describe("seção de ficha", () => {
  it("nenhum arquivo repete a receita longa", () => {
    let achados = "";
    try {
      achados = execFileSync(
        "git",
        [
          "grep",
          "-lE",
          "scroll-mt-28 border-t border-border py-(12 sm:py-\\[72px\\]|10 sm:py-12)",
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
