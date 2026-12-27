/** Autoria, direitos e história do CODEX. Alimenta a página `/sobre` e o rodapé. */
export const author = {
  name: "Akiyuki Miyama",
  github: "https://github.com/Akiyuki89",
  portfolio: "https://akiyuki-portfolio.netlify.app",
};

export const copyright = `© 2026 ${author.name}`;

export interface CareerStep {
  period: string;
  role: string;
  company: string;
  text: string;
}

/** Da experiência mais recente para a mais antiga, como no portfólio do autor. */
export const career: CareerStep[] = [
  {
    period: "jul/2026 até hoje",
    role: "Head de Projetos",
    company: "Even Tecnologia",
    text: "Plataforma que atende várias empresas ao mesmo tempo, cada uma com a própria página, com arquitetura orientada a eventos e gRPC.",
  },
  {
    period: "out/2025 a jun/2026",
    role: "Arquiteto de Sistemas",
    company: "SuperNova",
    text: "Projeto de uma plataforma white-label com microsserviços na AWS, entrega contínua sem parar o sistema e controle de custos de nuvem.",
  },
  {
    period: "abr/2025 a out/2025",
    role: "Tech Lead Back-End",
    company: "Ana Gaming",
    text: "Liderança de seis engenheiros e um QA. O time cuidava de uma plataforma que processava cerca de 10 milhões de eventos por dia.",
  },
  {
    period: "mai/2024 a abr/2025",
    role: "Engenheiro Back-End",
    company: "Growth Digital Marketing",
    text: "Sistemas de rastreamento e análise de links, com mais de 10 milhões de cliques registrados.",
  },
  {
    period: "out/2023 a mai/2024",
    role: "Engenheiro Front-End Trainee",
    company: "Growth Digital Marketing",
    text: "Páginas e interfaces de campanhas com React e TypeScript.",
  },
  {
    period: "set/2022 a out/2023",
    role: "Analista de Sistemas BI (estágio)",
    company: "Brid Soluções",
    text: "O começo, pelos dados: painéis em Qlik Sense e Power BI, bancos de dados e ETL.",
  },
];

export const education = "Engenharia de Software pela UNOPAR, de 2022 a 2025";

export const motto =
  "A melhor arquitetura é a que resolve o problema certo, com riscos conhecidos, custos sustentáveis e capacidade real de evolução.";

export const reasons: { title: string; text: string }[] = [
  {
    title: "Uma ordem para seguir",
    text: "Cada tecnologia vai do básico ao avançado, em módulos. Você sabe o que vem antes e o que vem depois.",
  },
  {
    title: "Simples, sem ficar raso",
    text: "A explicação começa com uma analogia do dia a dia e só depois traz o termo técnico. A parte difícil continua lá, explicada.",
  },
  {
    title: "Ver acontecer",
    text: "Animações, exemplos de código e resumos no fim de cada módulo ajudam a entender e a revisar.",
  },
];

export const allowed = [
  "Ler e estudar tudo, de graça.",
  "Compartilhar o link de qualquer página.",
  "Citar trechos curtos, com o nome do autor e o link da página.",
];

export const needsPermission = [
  "Copiar ou republicar artigos, inteiros ou em grande parte.",
  "Traduzir, adaptar ou transformar o conteúdo em outro material.",
  "Vender o conteúdo ou usá-lo em curso, livro ou produto.",
];
