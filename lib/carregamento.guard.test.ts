import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/**
 * Carregar e montar os dados de uma página (chamadas a `lib/wordpress`, FAQ,
 * dados estruturados, menu) é trabalho de `lib/<entidade>/`. `components/`
 * recebe dados prontos por props. Arquivo `carregar*` ou `montar*` dentro de
 * `components/` não volta.
 */
describe("carregamento e montagem de dados", () => {
  it("nenhum arquivo carregar* ou montar* vive em components/", () => {
    const achados = execFileSync("git", ["ls-files", "components"], {
      encoding: "utf8",
    })
      .split("\n")
      .filter((f) => /\/(carregar|montar)[A-Z][^/]*\.tsx?$/.test(f) && !f.includes(".test."));
    expect(achados).toEqual([]);
  });
});
