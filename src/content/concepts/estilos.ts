import type { ConceptMap } from "../types";

/** Sass, Styled Components e Tailwind CSS. */
export const estilos = {
  "variaveis-e-aninhamento-no-sass": {
    slug: "variaveis-e-aninhamento-no-sass",
    title: "Variáveis e aninhamento no Sass",
    domain: "bibliotecas-e-complementos",
    track: "sass",
    aliases: ["Aninhamento", "Pré-processador CSS", "Sintaxe SCSS"],
    keywords: ["compilar", "$variável", "&", "nesting", "começar"],
    summary: "O Sass acrescenta recursos ao CSS e gera um arquivo CSS comum.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "botao.scss", detail: "Usa variáveis e regras aninhadas." },
        { title: "Compilador Sass", detail: "Resolve tudo durante o build." },
        { title: "botao.css", detail: "CSS que qualquer navegador entende." },
      ],
    },
    visualCaption: "O navegador nunca vê o Sass. Só o resultado é publicado.",
    whatItIs: [
      "Sass é um pré-processador: uma linguagem que vira CSS. Ela tem duas sintaxes. A SCSS, com chaves e ponto e vírgula, aceita CSS comum e é a mais usada. A outra, chamada Sass, usa indentação.",
    ],
    problem: ["Em folhas de estilo grandes, a mesma cor e o mesmo seletor se repetem dezenas de vezes. Variáveis e aninhamento reduzem essa repetição."],
    howItWorks: [
      "`$nome: valor` declara uma variável, resolvida na compilação.",
      "Uma regra dentro de outra gera um seletor combinado.",
      "`&` representa o seletor de fora, como em `&:hover`.",
      "`sass entrada.scss saida.css` compila, e `--watch` repete a cada mudança.",
    ],
    whenToUse: ["Projetos que já usam Sass ou bibliotecas escritas com ele.", "Quando você precisa de laços, funções e mixins para gerar estilos."],
    limitations: ["O CSS atual já tem variáveis e aninhamento. Avalie se o Sass ainda compensa em um projeto novo.", "Variáveis do Sass não mudam no navegador. Para um tema claro e escuro, use as do CSS."],
    example: {
      intro: "Um botão com uma variação e um estado.",
      samples: [{ language: "SCSS", code: `$marca: #0b7a5b;

.botao {
  padding: 8px 16px;
  background: $marca;

  &:hover {
    opacity: 0.9;
  }

  &--grande {
    padding: 12px 24px;
  }
}` }],
      result: `.botao {
  padding: 8px 16px;
  background: #0b7a5b;
}
.botao:hover {
  opacity: 0.9;
}
.botao--grande {
  padding: 12px 24px;
}`,
      explanation: "Esse é o CSS gerado. A variável desapareceu, e cada `&` virou `.botao`.",
    },
    commonMistake: {
      title: "Aninhar seguindo toda a estrutura do HTML",
      description: "Cinco níveis geram seletores longos, difíceis de sobrescrever e presos à marcação. Dois níveis costumam bastar.",
    },
    related: ["mixins-e-modulos-no-sass", "seletores-e-cascata", "classes-utilitarias"],
  },
  "mixins-e-modulos-no-sass": {
    slug: "mixins-e-modulos-no-sass",
    title: "Mixins e módulos no Sass",
    domain: "bibliotecas-e-complementos",
    track: "sass",
    aliases: ["Mixin", "@use", "@include", "Partial"],
    keywords: ["@forward", "@import", "@function", "namespace", "reutilizar"],
    summary: "Mixins reaproveitam blocos de declarações, e módulos dividem o código em arquivos.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "_tokens.scss", detail: "Define a cor e o mixin." },
        { title: "@use \"tokens\"", detail: "Carrega o arquivo uma única vez." },
        { title: "tokens.$marca", detail: "O prefixo mostra a origem do nome." },
      ],
    },
    visualCaption: "O sublinhado no nome indica um arquivo que não gera CSS sozinho.",
    whatItIs: ["Um mixin é um conjunto de declarações com nome, que pode receber argumentos. Um módulo é um arquivo Sass carregado com `@use`, com seus nomes protegidos por um prefixo."],
    problem: ["Copiar a mesma media query em cada componente espalha o valor pelo projeto. Um mixin guarda o padrão, e os módulos evitam que nomes iguais se misturem."],
    howItWorks: [
      "`@mixin` declara o bloco, e `@include` o insere.",
      "`@content` recebe as regras escritas por quem usa o mixin.",
      "`@use \"tokens\"` dá acesso a `tokens.$marca` e `tokens.telas-medias`.",
      "Módulos prontos, como `sass:color` e `sass:math`, trazem funções.",
    ],
    whenToUse: ["Media queries e padrões que se repetem com pequenas variações.", "Cores, espaços e fontes compartilhados por vários arquivos."],
    limitations: ["Cada `@include` copia as declarações para o resultado. Mixins grandes aumentam o CSS final.", "`@import` está obsoleto e será removido no Dart Sass 3. Migre para `@use`."],
    example: {
      intro: "Um arquivo define os padrões, e outro os usa.",
      samples: [{ language: "SCSS", code: `// _tokens.scss
$marca: #0b7a5b;

@mixin telas-medias {
  @media (min-width: 768px) {
    @content;
  }
}

// cartao.scss
@use "tokens";

.cartao {
  border: 1px solid tokens.$marca;

  @include tokens.telas-medias {
    padding: 24px;
  }
}` }],
      result: `.cartao {
  border: 1px solid #0b7a5b;
}
@media (min-width: 768px) {
  .cartao {
    padding: 24px;
  }
}`,
      explanation: "O valor 768px fica em um lugar só. O prefixo `tokens.` evita conflito com nomes de outros arquivos.",
    },
    commonMistake: {
      title: "Usar funções de cor antigas",
      description: "`darken` e `lighten` foram removidas nas versões atuais. Use o módulo `sass:color`.",
      sample: { language: "SCSS", code: `@use "sass:color";

.botao:hover {
  // antes: darken($marca, 10%)
  background: color.adjust(#0b7a5b, $lightness: -10%);
}` },
    },
    related: ["variaveis-e-aninhamento-no-sass", "design-responsivo", "tema-no-tailwind"],
  },
  "componentes-estilizados": {
    slug: "componentes-estilizados",
    title: "Componentes estilizados",
    domain: "bibliotecas-e-complementos",
    track: "styled-components",
    aliases: ["CSS-in-JS", "styled.button", "Prop transitória"],
    keywords: ["React", "template literal", "estilo dinâmico", "escopo", "começar"],
    summary: "Cada componente React carrega os próprios estilos, escritos em CSS dentro do JavaScript.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "styled.button", detail: "Você escreve o CSS do componente." },
        { title: "Classe gerada", detail: "Um nome único, sem conflito." },
        { title: "Página", detail: "O estilo é inserido junto com o componente." },
      ],
    },
    visualCaption: "O nome da classe é criado pela biblioteca, e por isso não colide com outros.",
    whatItIs: ["Styled Components é uma biblioteca de CSS-in-JS para React. `styled.button` cria um componente que renderiza um `button` com uma classe própria."],
    problem: ["No CSS global, duas telas podem usar a mesma classe sem querer, e ninguém sabe quais estilos ainda estão em uso. Aqui, o estilo vive e desaparece com o componente."],
    howItWorks: [
      "O texto entre crases é CSS comum, com `&` para o próprio elemento.",
      "Funções dentro de `${ }` recebem as props e devolvem um valor.",
      "Props com `$` na frente servem só ao estilo e não chegam ao HTML.",
      "`styled(Botao)` cria uma variação de um componente existente.",
    ],
    whenToUse: ["Projetos React que já adotam a biblioteca.", "Estilos que dependem muito das props."],
    limitations: [
      "O projeto está em modo de manutenção desde 2025: recebe correções, mas poucas novidades. Pese isso antes de adotá-lo em um projeto novo.",
      "Os estilos são gerados durante a execução, o que tem custo em telas com muitos componentes.",
      "No Next.js, a renderização no servidor exige uma configuração própria.",
    ],
    example: {
      intro: "Um botão que muda de cor conforme uma prop.",
      samples: [{ language: "TSX", external: true, code: `import styled from "styled-components";

const Botao = styled.button<{ $principal?: boolean }>\`
  padding: 8px 16px;
  color: white;
  background: \${(props) => (props.$principal ? "#0b7a5b" : "#444444")};

  &:hover {
    opacity: 0.9;
  }
\`;

export function Acoes() {
  return (
    <>
      <Botao $principal>Salvar</Botao>
      <Botao>Cancelar</Botao>
    </>
  );
}` }],
      result: "“Salvar” aparece com fundo verde, e “Cancelar”, com fundo cinza.\nO HTML não contém o atributo $principal.",
      explanation: "A biblioteca gera uma classe para cada resultado diferente. As duas repetem as declarações comuns e só mudam o fundo.",
    },
    commonMistake: {
      title: "Criar o componente dentro de outro",
      description: "A cada renderização surge um componente novo, e o React desmonta o anterior: campos perdem o foco e o que foi digitado. Declare-o fora da função.",
      sample: { language: "TSX", code: `function Formulario() {
  const Campo = styled.input\`padding: 8px;\`; // recriado a cada renderização
  return <Campo />;
}` },
    },
    related: ["componentes-e-props", "temas-no-styled-components", "seletores-e-cascata"],
  },
  "temas-no-styled-components": {
    slug: "temas-no-styled-components",
    title: "Temas no Styled Components",
    domain: "bibliotecas-e-complementos",
    track: "styled-components",
    aliases: ["ThemeProvider", "createGlobalStyle", "Tema claro e escuro"],
    keywords: ["contexto", "cores", "DefaultTheme", "design tokens"],
    summary: "Um objeto com cores e medidas fica disponível para todos os componentes estilizados.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Tema", detail: "`{ fundo: \"#111\", texto: \"#eee\" }`" },
        { title: "ThemeProvider", detail: "Entrega o tema aos componentes abaixo." },
        { title: "Componente", detail: "Lê `props.theme.fundo`." },
      ],
    },
    visualCaption: "Trocar o objeto troca a aparência de tudo o que está dentro do provedor.",
    whatItIs: ["O `ThemeProvider` usa o contexto do React para entregar um objeto a todos os componentes estilizados. Eles o recebem na prop `theme`."],
    problem: ["Cores escritas em cada componente obrigam a alterar dezenas de arquivos para mudar a marca ou oferecer um tema escuro."],
    howItWorks: [
      "Você define um objeto para cada tema, com as mesmas chaves.",
      "O provedor recebe o tema atual na prop `theme`.",
      "Os componentes leem os valores com `${({ theme }) => theme.fundo}`.",
      "Quando o objeto muda, os componentes são renderizados de novo.",
    ],
    whenToUse: ["Tema claro e escuro.", "Um mesmo produto com marcas diferentes."],
    limitations: ["O contexto não existe em Server Components. O provedor precisa ficar em um componente de cliente.", "Trocar o tema renderiza todos os componentes que o usam. Variáveis do CSS fazem a troca sem isso."],
    example: {
      intro: "O mesmo cartão em dois temas.",
      samples: [{ language: "TSX", external: true, code: `import styled, { ThemeProvider } from "styled-components";

const claro = { fundo: "#ffffff", texto: "#111111" };
const escuro = { fundo: "#111111", texto: "#eeeeee" };

const Cartao = styled.article<{ theme: typeof claro }>\`
  background: \${({ theme }) => theme.fundo};
  color: \${({ theme }) => theme.texto};
\`;

export function Pagina({ noturno }: { noturno: boolean }) {
  return (
    <ThemeProvider theme={noturno ? escuro : claro}>
      <Cartao>Resumo do pedido</Cartao>
    </ThemeProvider>
  );
}` }],
      result: "Com noturno, o cartão tem fundo #111111 e texto #eeeeee.\nSem noturno, fundo #ffffff e texto #111111.",
      explanation: "O cartão não sabe qual tema está ativo. Em projetos maiores, declare o tipo do tema uma vez, em `DefaultTheme`.",
    },
    commonMistake: {
      title: "Dar nomes de cores às chaves do tema",
      description: "Uma chave `branco` que vale preto no tema escuro confunde. Use nomes que digam a função, como `fundo` e `texto`.",
    },
    related: ["componentes-estilizados", "estado-no-react", "tema-no-tailwind"],
  },
  "classes-utilitarias": {
    slug: "classes-utilitarias",
    title: "Classes utilitárias",
    domain: "bibliotecas-e-complementos",
    track: "tailwindcss",
    aliases: ["Utility-first", "Utility classes", "Variantes do Tailwind"],
    keywords: ["hover:", "md:", "flex", "p-4", "build", "começar"],
    summary: "Cada classe faz uma coisa só, e o visual é montado direto no HTML.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "CSS tradicional", items: ["`class=\"cartao\"`", "Regras em outro arquivo"] },
        { title: "Tailwind", items: ["`class=\"p-4 rounded-lg\"`", "Regras geradas a partir das classes"] },
      ],
    },
    visualCaption: "Você não inventa nomes nem alterna entre arquivos para ajustar um espaço.",
    whatItIs: ["Tailwind CSS é um framework de classes utilitárias. `p-4` aplica um preenchimento, `flex` ativa o flexbox, e `hover:underline` sublinha quando o ponteiro está sobre o elemento."],
    problem: ["Em CSS tradicional, os arquivos crescem sem parar, porque ninguém tem certeza de que uma regra pode ser apagada. Com utilitários, as mesmas classes são reaproveitadas, e só o que é usado entra no resultado."],
    howItWorks: [
      "A ferramenta lê seus arquivos como texto e procura nomes de classes.",
      "Para cada classe encontrada, gera a regra correspondente.",
      "Prefixos criam condições: `hover:`, `md:` e `dark:`.",
      "Os valores vêm de uma escala: `p-4` equivale a 1rem.",
    ],
    whenToUse: ["Interfaces feitas com componentes, em que o HTML não se repete.", "Equipes que querem uma escala comum de espaços e cores."],
    limitations: ["As listas de classes ficam longas. Extraia um componente quando o mesmo grupo se repetir.", "É preciso conhecer CSS: os nomes mudam, mas os conceitos são os mesmos."],
    example: {
      intro: "Um cartão com uma coluna no celular e duas em telas maiores.",
      samples: [{ language: "HTML", code: `<article class="grid gap-4 rounded-lg p-4 md:grid-cols-2">
  <h2 class="text-xl font-bold">Caderno</h2>
  <button class="rounded bg-emerald-700 px-4 py-2 text-white hover:bg-emerald-800">
    Comprar
  </button>
</article>` }],
      result: "Título e botão empilhados no celular e lado a lado a partir de 48rem (768 px).\nO botão escurece quando o ponteiro passa sobre ele.",
      explanation: "Sem prefixo, a classe vale para todas as telas. `md:` acrescenta a regra a partir da largura média.",
    },
    commonMistake: {
      title: "Montar o nome da classe com variáveis",
      description: "A ferramenta não executa o código. Ela só encontra nomes completos no texto, e a classe montada em partes não é gerada.",
      sample: { language: "TSX", code: `// Não funciona: "bg-red-600" não aparece no arquivo
<p className={\`bg-\${cor}-600\`} />

// Funciona: os nomes estão completos
<p className={erro ? "bg-red-600" : "bg-green-600"} />` },
    },
    related: ["flexbox-e-grid", "tema-no-tailwind", "componentes-e-props"],
  },
  "tema-no-tailwind": {
    slug: "tema-no-tailwind",
    title: "Tema no Tailwind",
    domain: "bibliotecas-e-complementos",
    track: "tailwindcss",
    aliases: ["@theme", "Design tokens", "Variáveis de tema"],
    keywords: ["cores", "personalizar", "variável CSS", "escala", "dark"],
    summary: "As cores e medidas do projeto são declaradas em CSS e viram classes automaticamente.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "@theme", detail: "`--color-marca: #0b7a5b`" },
        { title: "Classes novas", detail: "`bg-marca`, `text-marca`, `border-marca`" },
        { title: "Variável CSS", detail: "`var(--color-marca)` também funciona." },
      ],
    },
    visualCaption: "O começo do nome, como --color-, define quais classes são criadas.",
    whatItIs: ["A partir da versão 4, o tema do Tailwind é escrito no próprio CSS, com a diretiva `@theme`. Cada variável dentro dela cria as classes correspondentes."],
    problem: ["Valores soltos, como `bg-[#0b7a5b]`, se espalham e saem de sincronia. No tema, a cor tem um nome e um único lugar para ser alterada."],
    howItWorks: [
      "`@import \"tailwindcss\"` carrega o framework e o tema padrão.",
      "`--color-*` cria cores, `--font-*` cria fontes, e `--breakpoint-*` cria prefixos de tela.",
      "Repetir um nome existente substitui o valor padrão.",
      "Variáveis que não devem virar classe ficam em `:root`.",
    ],
    whenToUse: ["Desde o início do projeto, para as cores e fontes da marca.", "Para limitar as opções da equipe a uma escala combinada."],
    limitations: ["`@theme` precisa ficar no nível principal do arquivo, fora de seletores e media queries.", "Projetos da versão 3 usam `tailwind.config.js` e precisam de migração."],
    example: {
      intro: "Declare a cor da marca e use-a em uma classe.",
      samples: [{ language: "CSS", code: `@import "tailwindcss";

@theme {
  --color-marca: #0b7a5b;
  --breakpoint-largo: 90rem;
}

/* No HTML: <a class="text-marca largo:text-lg">Ver pedidos</a> */` }],
      result: ".text-marca usa a cor #0b7a5b.\n.largo:text-lg só vale em telas a partir de 90rem.",
      explanation: "Nenhuma classe foi escrita à mão. O Tailwind as gerou porque apareceram no HTML.",
    },
    commonMistake: {
      title: "Criar uma classe para cada componente com `@apply`",
      description: "Isso recria o CSS tradicional, com nomes para inventar e arquivos que só crescem. Prefira extrair um componente e deixe `@apply` para exceções, como HTML vindo de outro sistema.",
    },
    related: ["classes-utilitarias", "temas-no-styled-components", "design-responsivo"],
  },
} satisfies ConceptMap;
