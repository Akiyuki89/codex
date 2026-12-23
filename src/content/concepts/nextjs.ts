import type { ConceptMap } from "../types";

export const nextjs = {
  "app-router": {
    slug: "app-router",
    title: "App Router",
    domain: "front-end",
    track: "nextjs",
    aliases: ["Rotas no Next.js", "Roteamento por arquivos"],
    keywords: ["page.tsx", "layout.tsx", "pasta app", "segmento dinâmico", "URL"],
    summary: "Sistema de rotas do Next.js em que a estrutura de pastas define os endereços da aplicação.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Arquivo", items: ["`app/page.tsx`", "`app/sobre/page.tsx`", "`app/livros/[id]/page.tsx`"] },
        { title: "Endereço", items: ["`/`", "`/sobre`", "`/livros/42`"] },
      ],
    },
    visualCaption: "Cada pasta é um segmento da URL. O arquivo page.tsx torna o segmento acessível.",
    whatItIs: ["No App Router, cada pasta dentro de `app` representa um segmento do endereço. Arquivos com nomes especiais definem a página, o layout, o carregamento e os erros daquele trecho."],
    problem: ["Manter uma tabela de rotas separada do código exige atualizar dois lugares. Com a convenção de arquivos, encontrar a página de um endereço é seguir as pastas."],
    howItWorks: [
      "`page.tsx` define o conteúdo de uma rota.",
      "`layout.tsx` envolve as páginas da pasta e permanece montado ao navegar entre elas.",
      "Uma pasta entre colchetes, como `[id]`, captura um valor da URL.",
      "`loading.tsx`, `error.tsx` e `not-found.tsx` tratam os respectivos estados.",
    ],
    whenToUse: ["Aplicações Next.js novas.", "Telas que compartilham partes fixas, como um menu."],
    limitations: ["A convenção é própria do Next.js e não se transfere para outros frameworks.", "Projetos antigos podem usar o Pages Router, com regras diferentes."],
    example: {
      intro: "O arquivo `app/livros/[id]/page.tsx` atende a qualquer livro.",
      samples: [{ language: "TSX", code: `interface Props {
  params: Promise<{ id: string }>;
}

export default async function PaginaDoLivro({ params }: Props) {
  const { id } = await params;
  return <h1>Livro {id}</h1>;
}` }],
      result: "Em /livros/42: Livro 42",
      explanation: "O nome da pasta, `[id]`, vira a propriedade `id`. Nas versões atuais, `params` é uma promise e precisa de `await`.",
    },
    commonMistake: {
      title: "Criar a pasta sem page.tsx",
      description: "Uma pasta sozinha não gera rota: o endereço responde 404. Isso é útil para guardar componentes perto da página sem publicá-los, mas confunde quem espera uma tela.",
    },
    related: ["server-components", "estrategias-de-renderizacao", "http"],
  },
  "server-components": {
    slug: "server-components",
    title: "Server Components",
    domain: "front-end",
    track: "nextjs",
    aliases: ["RSC", "React Server Components", "use client", "Client Components"],
    keywords: ["servidor", "bundle", "interatividade", "renderização"],
    summary: "Componentes React que rodam só no servidor e não enviam o próprio código ao navegador.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Server Component", items: ["Padrão no App Router.", "Acessa banco e segredos.", "Não usa estado nem eventos."] },
        { title: "Client Component", items: ["Começa com `\"use client\"`.", "Usa estado, efeitos e eventos.", "O código vai para o navegador."] },
      ],
    },
    visualCaption: "Use o servidor como padrão e o cliente onde há interação.",
    whatItIs: ["Um Server Component é executado no servidor ou durante o build. O navegador recebe o resultado pronto. Um Client Component também pode gerar HTML no servidor, mas seu código é enviado para funcionar no navegador."],
    problem: ["Enviar ao navegador o código de partes que nunca mudam deixa a página mais pesada. Além disso, buscar dados no cliente exige expor uma API e esperar outra ida ao servidor."],
    howItWorks: [
      "No App Router, os componentes são do servidor, salvo indicação contrária.",
      "`\"use client\"` no topo de um arquivo marca a entrada para o código do cliente.",
      "Tudo o que esse arquivo importa também entra no pacote do cliente.",
      "Um componente do servidor pode passar props serializáveis e `children` a um do cliente.",
    ],
    whenToUse: ["Páginas e listas que só exibem dados: servidor.", "Botões, formulários interativos e menus: cliente."],
    limitations: ["Server Components não usam `useState`, `useEffect` nem APIs do navegador.", "Funções comuns não podem ser passadas como prop do servidor ao cliente.", "Exigem um framework com suporte, como o Next.js."],
    example: {
      intro: "A página busca os dados no servidor. Só o botão vai para o cliente.",
      samples: [{ language: "TSX", code: `// app/livros/page.tsx (servidor)
import { BotaoFavorito } from "./botao-favorito";

async function listarLivros() {
  return [{ id: 1, titulo: "Dom Casmurro" }];
}

export default async function Pagina() {
  const livros = await listarLivros();
  return livros.map((livro) => (
    <p key={livro.id}>
      {livro.titulo} <BotaoFavorito />
    </p>
  ));
}

// app/livros/botao-favorito.tsx (cliente)
"use client";
import { useState } from "react";

export function BotaoFavorito() {
  const [ativo, setAtivo] = useState(false);
  return (
    <button onClick={() => setAtivo(!ativo)}>
      {ativo ? "Favorito" : "Favoritar"}
    </button>
  );
}` }],
      result: "Dom Casmurro [Favoritar]\nApós o clique: Dom Casmurro [Favorito]",
      explanation: "São dois arquivos. `listarLivros` poderia consultar o banco diretamente, porque seu código nunca chega ao navegador.",
    },
    commonMistake: {
      title: "Colocar use client na página inteira",
      description: "Um único botão interativo não exige transformar a página toda. Isole a parte interativa em um componente pequeno e mantenha o restante no servidor.",
    },
    related: ["app-router", "estado-no-react", "estrategias-de-renderizacao"],
  },
  "estrategias-de-renderizacao": {
    slug: "estrategias-de-renderizacao",
    title: "Estratégias de renderização",
    domain: "front-end",
    track: "nextjs",
    aliases: ["SSG", "SSR", "ISR", "CSR", "Renderização estática"],
    keywords: ["build", "revalidação", "servidor", "cache", "HTML"],
    summary: "Definem quando o HTML de uma página é gerado: no build, a cada requisição ou no navegador.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Estática", items: ["Gerada antes do acesso.", "Rápida e fácil de guardar em cache."] },
        { title: "No servidor", items: ["Gerada por requisição.", "Dados atuais e personalizados."] },
        { title: "No cliente", items: ["Montada no navegador.", "Boa para telas muito interativas."] },
      ],
    },
    visualCaption: "A pergunta principal é: o conteúdo muda para cada pessoa ou a cada acesso?",
    whatItIs: ["Renderizar é transformar componentes em HTML. O Next.js pode fazer isso no build, a cada requisição ou combinar as duas formas na mesma rota."],
    problem: ["Gerar no servidor uma página igual para todos desperdiça trabalho. Gerar no build uma página com o saldo de cada usuário é impossível. Cada conteúdo pede um momento diferente."],
    howItWorks: [
      "Uma página que não depende da requisição pode ser gerada no build.",
      "`generateStaticParams` informa quais endereços dinâmicos gerar antes.",
      "Ler cookies ou cabeçalhos exige renderizar no momento da requisição.",
      "A revalidação gera de novo uma página estática depois de certo tempo ou sob demanda.",
    ],
    whenToUse: ["Documentação, blog e catálogo: estática.", "Painel com dados da pessoa logada: no servidor.", "Preços que podem atrasar alguns minutos: estática com revalidação."],
    limitations: ["Conteúdo estático fica desatualizado até ser gerado de novo.", "Renderizar por requisição depende do tempo do servidor e do banco.", "A configuração mudou entre versões. Com `cacheComponents`, o cache é declarado com `use cache`. Consulte a documentação da versão instalada."],
    example: {
      intro: "Gere no build uma página para cada artigo conhecido.",
      samples: [{ language: "TSX", code: `// app/artigos/[slug]/page.tsx
const artigos = ["indices", "http"];

export function generateStaticParams() {
  return artigos.map((slug) => ({ slug }));
}

export default async function Pagina({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <h1>{slug}</h1>;
}` }],
      result: "Páginas geradas no build:\n/artigos/indices\n/artigos/http",
      explanation: "O servidor entrega HTML pronto para esses endereços. Esta enciclopédia usa a mesma técnica em todos os verbetes.",
    },
    commonMistake: {
      title: "Guardar em cache uma página personalizada",
      description: "Se uma página com dados de uma pessoa for guardada em um cache compartilhado, outra pode recebê-la. Conteúdo privado deve ser gerado por requisição ou ter cache restrito ao usuário.",
    },
    related: ["app-router", "cache", "server-components"],
  },
} satisfies ConceptMap;
