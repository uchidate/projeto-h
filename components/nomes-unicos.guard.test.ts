import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/**
 * Dois componentes com o mesmo nome de arquivo em pastas diferentes confundem a
 * busca e o import automático (foi assim com `GradeDeNumeros` e `CartaoEmLinha`).
 * Exceções: as seções de ficha (`Secao*`), que repetem o nome de propósito em
 * `artists/ficha/` e `groups/ficha/`, uma pasta por entidade, e os `comum.tsx`,
 * apoio local de cada pasta (nunca importados de fora dela).
 */
describe("nomes de componentes", () => {
  it("nenhum nome de arquivo .tsx se repete fora das seções de ficha", () => {
    const arquivos = execFileSync("git", ["ls-files", "components"], { encoding: "utf8" })
      .split("\n")
      .filter((f) => f.endsWith(".tsx") && !f.includes(".test."));
    const porNome = new Map<string, string[]>();
    for (const f of arquivos) {
      const nome = f.split("/").pop()!;
      if (nome.startsWith("Secao") || nome === "comum.tsx") continue;
      porNome.set(nome, [...(porNome.get(nome) ?? []), f]);
    }
    const repetidos = [...porNome.entries()].filter(([, lista]) => lista.length > 1);
    expect(repetidos).toEqual([]);
  });
});
