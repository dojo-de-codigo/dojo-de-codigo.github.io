import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  extractLanguages,
  filterDojoRepositories,
  filterRepositoriesByLanguage,
} from "../src/domain/repoCatalog.js";

describe("repoCatalog", () => {
  const sampleRepos = [
    { name: ".github", archived: false, language: null },
    { name: "dojo-de-codigo.github.io", archived: false, language: "JavaScript" },
    { name: "dojo-template", archived: false, language: null },
    { name: "dojo-001-fizzbuzz", archived: false, language: "Python" },
    { name: "dojo-002-palindromo", archived: false, language: "TypeScript" },
    { name: "dojo-antigo", archived: true, language: "Java" },
  ];

  it("filtra repositórios arquivados e de infraestrutura", () => {
    const filtered = filterDojoRepositories(sampleRepos, [
      ".github",
      "dojo-de-codigo.github.io",
      "dojo-template",
    ]);
    assert.deepEqual(
      filtered.map((r) => r.name),
      ["dojo-001-fizzbuzz", "dojo-002-palindromo"]
    );
  });

  it("extrai linguagens únicas ordenadas e filtra corretamente", () => {
    const dojos = filterDojoRepositories(sampleRepos, [
      ".github",
      "dojo-de-codigo.github.io",
      "dojo-template",
    ]);
    assert.deepEqual(extractLanguages(dojos), ["Python", "TypeScript"]);
    assert.equal(filterRepositoriesByLanguage(dojos, "Todos").length, 2);
    assert.deepEqual(
      filterRepositoriesByLanguage(dojos, "Python").map((r) => r.name),
      ["dojo-001-fizzbuzz"]
    );
  });
});
