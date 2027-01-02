import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/**
 * A cor de destaque da entidade entra pela variável `--ac` (`comDestaque(accent)`
 * no elemento e `text-(--ac)`, `border-(--ac)` ou `bg-(--ac)` por classe).
 * Cor, borda ou fundo recebendo `accent` direto em `style` não voltam.
 *
 * Exceções, cada uma com o motivo:
 * - FandomDetailPage: a tinta do texto é calculada pelo contraste do fundo.
 * - MapaConexoes: a borda vem junto de uma sombra calculada com `color-mix`.
 */
const EXCECOES = [
  "components/fandoms/FandomDetailPage.tsx",
  "components/artists/MapaConexoes.tsx",
];

describe("cor de destaque da entidade", () => {
  it("nenhum componente aplica accent direto em style", () => {
    let achados = "";
    try {
      achados = execFileSync(
        "git",
        [
          "grep",
          "-lE",
          "style=\\{\\{ *(color|borderColor|background|backgroundColor): *accent",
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
    const fora = achados.split("\n").filter((f) => f && !EXCECOES.includes(f));
    expect(fora).toEqual([]);
  });
});
