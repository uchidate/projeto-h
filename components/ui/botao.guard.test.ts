import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/**
 * Botão e link-botão vivem nos utilitários `botao-contorno`, `botao-destaque`
 * e `botao-cheio` em `styles/globals.css`. As receitas longas não voltam.
 */
describe("botão", () => {
  it("nenhum arquivo repete as receitas longas", () => {
    let achados = "";
    try {
      achados = execFileSync(
        "git",
        [
          "grep",
          "-lE",
          "touch-target (flex|inline-flex) h-1[012] [^\"`]*(border border-accent px-7|rounded-full bg-accent px-7|border-border-strong px-4 text-sz-14 font-semibold|border border-foreground px-5)",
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
