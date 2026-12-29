import { aplicativos } from "./aplicativos";
import { arquitetura } from "./arquitetura";
import { dados } from "./dados";
import { desenvolvimento } from "./desenvolvimento";
import { infraestrutura } from "./infraestrutura";
import { inteligenciaArtificial } from "./inteligencia-artificial";
import { lideranca } from "./lideranca";
import { produto } from "./produto";
import { qualidade } from "./qualidade";
import { seguranca } from "./seguranca";
import type { Career, CareerFamily } from "./types";

/** Grupos de profissões, na ordem do menu e da página “Formações”. */
export const careerFamilies: CareerFamily[] = [
  {
    slug: "desenvolvimento",
    title: "Desenvolvimento",
    description: "Quem escreve os programas, da tela ao chip.",
    careers: desenvolvimento,
  },
  {
    slug: "aplicativos",
    title: "Aplicativos",
    description: "Quem cria o que mora no bolso das pessoas.",
    careers: aplicativos,
  },
  {
    slug: "arquitetura",
    title: "Arquitetura",
    description: "Quem decide a forma dos sistemas antes de eles ficarem caros de mudar.",
    careers: arquitetura,
  },
  {
    slug: "dados",
    title: "Dados",
    description: "Quem transforma registros em respostas.",
    careers: dados,
  },
  {
    slug: "inteligencia-artificial",
    title: "Inteligência artificial",
    description: "Quem ensina máquinas e leva modelos para o uso.",
    careers: inteligenciaArtificial,
  },
  {
    slug: "infraestrutura",
    title: "Infraestrutura e operação",
    description: "Quem mantém tudo no ar, do cabo à nuvem.",
    careers: infraestrutura,
  },
  {
    slug: "seguranca",
    title: "Segurança",
    description: "Quem protege sistemas, dados e pessoas.",
    careers: seguranca,
  },
  {
    slug: "qualidade",
    title: "Qualidade",
    description: "Quem garante que funciona, para todo mundo.",
    careers: qualidade,
  },
  {
    slug: "produto",
    title: "Produto, design e negócio",
    description: "Quem decide o que construir e faz chegar às pessoas.",
    careers: produto,
  },
  {
    slug: "lideranca",
    title: "Liderança e ensino",
    description: "Quem faz os outros renderem mais.",
    careers: lideranca,
  },
];

export const allCareers: Career[] = careerFamilies.flatMap((family) => family.careers);

export const CAREERS_HREF = "/formacoes";
export const careerHref = (slug: string) => `${CAREERS_HREF}/${slug}`;
export const familyHref = (slug: string) => `${CAREERS_HREF}#${slug}`;

export const findCareer = (slug: string) => allCareers.find((career) => career.slug === slug);
export const familyOf = (career: Career) => careerFamilies.find(({ careers }) => careers.includes(career))!;

/** Para quem ainda não sabe o que quer: um gosto e as profissões que combinam com ele. */
export const tastes: { taste: string; careers: string[] }[] = [
  { taste: "Ver o resultado na tela", careers: ["desenvolvedor-front-end", "designer-de-produto", "desenvolvedor-criativo"] },
  { taste: "Regras, lógica e o que fica por trás", careers: ["desenvolvedor-back-end", "engenheiro-de-integracoes", "dba"] },
  { taste: "Números e perguntas", careers: ["analista-de-dados", "cientista-de-dados", "analista-de-bi"] },
  { taste: "Máquinas, redes e automação", careers: ["devops", "engenheiro-de-redes", "engenheiro-de-nuvem"] },
  { taste: "Investigar e proteger", careers: ["analista-de-soc", "perito-digital", "especialista-em-appsec"] },
  { taste: "Inteligência artificial", careers: ["engenheiro-de-ia", "engenheiro-de-machine-learning"] },
  { taste: "Conversar e organizar pessoas", careers: ["product-manager", "agilista", "analista-de-negocios"] },
  { taste: "Aparelhos e jogos", careers: ["desenvolvedor-de-sistemas-embarcados", "desenvolvedor-de-jogos", "desenvolvedor-android"] },
];
