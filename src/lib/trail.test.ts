import { describe, expect, it } from "vitest";
import { navigation } from "@/content/navigation";
import { crumbsFor, findPlace } from "./trail";

const labels = (pathname: string) => crumbsFor(navigation, pathname).map((crumb) => crumb.label);

describe("trilha de navegação", () => {
  it.each([
    ["/", ["Visão geral"]],
    ["/indice-a-z", ["Índice A–Z"]],
    ["/sobre", ["Sobre o CODEX"]],
    ["/formacoes", ["Formações"]],
    ["/formacoes/engenheiro-de-dados", ["Formações", "Dados", "Engenheiro de Dados"]],
    ["/indice-a-z/b", ["Índice A–Z", "Letra B"]],
    ["/indice-a-z/0-9", ["Índice A–Z", "0–9 e símbolos"]],
    ["/nao-existe", ["Página não encontrada"]],
    ["/dominios/ci-cd", ["CI/CD"]],
    ["/tecnologias/javascript", ["Fundamentos da Programação", "JavaScript"]],
    ["/modulos/javascript-2", ["Fundamentos da Programação", "JavaScript", "Módulo II"]],
    ["/modulos/javascript-2/resumo", ["Fundamentos da Programação", "JavaScript", "Módulo II", "Resumo"]],
    ["/conceitos/funcoes", ["Fundamentos da Programação", "JavaScript", "Módulo II", "Funções"]],
    ["/conceitos/raci", ["Manual da Idempotência do Rei", "Módulo VI", "RACI"]],
  ])("%s", (pathname, expected) => {
    expect(labels(pathname)).toEqual(expected);
  });

  it("só a página atual fica sem link", () => {
    expect(crumbsFor(navigation, "/conceitos/funcoes").map((crumb) => crumb.href)).toEqual([
      "/dominios/fundamentos-da-programacao",
      "/tecnologias/javascript",
      "/modulos/javascript-2",
      undefined,
    ]);
  });

  it("encontra a área e a tecnologia para marcar no menu", () => {
    const place = findPlace(navigation, "/conceitos/funcoes");
    expect(place?.area.slug).toBe("fundamentos-da-programacao");
    expect(place?.item?.href).toBe("/tecnologias/javascript");
  });
});
