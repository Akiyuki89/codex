import type { ConceptMap } from "../types";

export const htmlCss = {
  "estrutura-html": {
    slug: "estrutura-html",
    title: "Estrutura do HTML",
    domain: "fundamentos-da-programacao",
    track: "html-css",
    aliases: ["HTML semântico", "Tag", "Elemento HTML", "Marcação"],
    keywords: ["página", "cabeçalho", "formulário", "acessibilidade", "atributo", "começar"],
    summary: "O HTML descreve o que é cada parte da página: título, parágrafo, link, formulário.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Arquivo HTML", detail: "Texto com elementos aninhados." },
        { title: "Navegador", detail: "Monta a árvore de elementos, o DOM." },
        { title: "Página", detail: "Exibe o conteúdo e permite interagir." },
      ],
    },
    visualCaption: "Leitores de tela e buscadores usam a mesma árvore para entender a página.",
    whatItIs: [
      "HTML é uma linguagem de marcação. Um elemento costuma ter uma tag de abertura, um conteúdo e uma tag de fechamento, como `<p>Olá</p>`. Atributos, como `href`, acrescentam informações.",
      "HTML semântico é usar o elemento que corresponde ao significado do conteúdo, e não ao visual desejado.",
    ],
    problem: ["Texto puro não diz o que é título, link ou botão. Com a marcação certa, o navegador já oferece foco pelo teclado, envio de formulários e navegação por títulos."],
    howItWorks: [
      "`<head>` guarda informações sobre a página, e `<body>`, o conteúdo visível.",
      "`<header>`, `<nav>`, `<main>` e `<footer>` dividem a página em regiões.",
      "`<h1>` a `<h6>` formam o sumário do conteúdo.",
      "`<label>` liga um texto ao campo com o `id` indicado em `for`.",
    ],
    whenToUse: ["Em toda página, antes de pensar em estilo.", "`<a>` para ir a outro lugar e `<button>` para executar uma ação."],
    limitations: ["O HTML não define o visual, que é papel do CSS.", "O navegador corrige marcação errada em silêncio, e o resultado pode não ser o esperado. Use um validador."],
    example: {
      intro: "Uma página completa com um formulário de cadastro.",
      samples: [{ language: "HTML", code: `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Cadastro</title>
  </head>
  <body>
    <main>
      <h1>Crie sua conta</h1>
      <form action="/contas" method="post">
        <label for="email">E-mail</label>
        <input id="email" name="email" type="email" required />
        <button>Criar conta</button>
      </form>
    </main>
  </body>
</html>` }],
      result: "A página mostra um título, um campo e um botão.\nCom o campo vazio ou sem @, o navegador impede o envio e avisa.",
      explanation: "Nenhuma linha de JavaScript foi necessária: `type=\"email\"` e `required` já validam o campo. O servidor ainda precisa validar o que recebe.",
    },
    commonMistake: {
      title: "Usar `div` como botão",
      description: "Uma `div` com clique não recebe foco pelo teclado nem é anunciada como botão. O elemento certo traz esse comportamento pronto.",
      sample: { language: "HTML", code: `<div onclick="salvar()">Salvar</div>              <!-- evite -->
<button type="button" onclick="salvar()">Salvar</button>` },
    },
    related: ["seletores-e-cascata", "componentes-e-props", "http"],
  },
  "seletores-e-cascata": {
    slug: "seletores-e-cascata",
    title: "Seletores e cascata",
    domain: "fundamentos-da-programacao",
    track: "html-css",
    aliases: ["Especificidade", "Cascata do CSS", "Seletor CSS"],
    keywords: ["classe", "id", "herança", "!important", "regra", "CSS"],
    summary: "O seletor escolhe os elementos. A cascata decide qual regra vale quando há conflito.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Elemento", items: ["`p`", "Menor peso"] },
        { title: "Classe", items: ["`.aviso`", "Vence o elemento"] },
        { title: "Id", items: ["`#topo`", "Vence a classe"] },
      ],
    },
    visualCaption: "Com o mesmo peso, vale a regra que aparece por último.",
    whatItIs: ["Uma regra CSS tem um seletor e declarações, como `.aviso { color: red; }`. Cascata é o processo que o navegador usa para escolher um valor quando várias regras atingem o mesmo elemento."],
    problem: ["Páginas reais combinam estilos do navegador, de bibliotecas e seus. É preciso uma ordem previsível para saber qual cor aparece."],
    howItWorks: [
      "O navegador reúne as regras que correspondem ao elemento.",
      "Compara origem, `!important` e camadas (`@layer`).",
      "Em caso de empate, compara a especificidade do seletor.",
      "Persistindo o empate, vale a última regra escrita.",
      "Propriedades de texto, como `color`, são herdadas do elemento pai quando nada as define.",
    ],
    whenToUse: ["Classes para quase tudo: são reutilizáveis e têm peso baixo.", "Seletores de elemento para padrões gerais, como a fonte do `body`."],
    limitations: ["Seletores longos ficam presos à estrutura do HTML.", "O CSS é global por padrão: uma classe com nome comum pode afetar outra tela."],
    example: {
      intro: "Três regras disputam a cor do mesmo parágrafo.",
      samples: [{ language: "HTML", code: `<style>
  .aviso { color: green; }
  p.aviso { color: orange; }
  p { color: blue; }
</style>

<p class="aviso">Estoque baixo</p>` }],
      result: "O texto aparece em laranja (orange).",
      explanation: "`p.aviso` soma uma classe e um elemento, mais do que `.aviso` sozinha. A regra de `p` vem por último, mas só o empate leva em conta a ordem.",
    },
    commonMistake: {
      title: "Resolver tudo com `!important`",
      description: "A próxima exceção exigirá outro `!important`, e a ordem deixa de fazer sentido. Reduza o peso do seletor que está vencendo ou organize os estilos em camadas.",
    },
    related: ["estrutura-html", "box-model", "classes-utilitarias"],
  },
  "box-model": {
    slug: "box-model",
    title: "Box model",
    domain: "fundamentos-da-programacao",
    track: "html-css",
    aliases: ["Modelo de caixa", "Padding", "Margin", "box-sizing"],
    keywords: ["borda", "margem", "preenchimento", "largura", "border-box"],
    summary: "Todo elemento é uma caixa com conteúdo, preenchimento, borda e margem.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Conteúdo", detail: "O texto ou a imagem." },
        { title: "Padding e borda", detail: "Fazem parte da caixa visível." },
        { title: "Margem", detail: "Afasta a caixa das vizinhas." },
      ],
    },
    visualCaption: "De dentro para fora. O fundo do elemento cobre o padding, mas não a margem.",
    whatItIs: ["O box model é a regra que calcula o tamanho de um elemento. `padding` é o espaço interno, `border` é o contorno, e `margin` é o espaço externo."],
    problem: ["Sem entender a conta, uma caixa de 200 px aparece com 244 px e quebra o layout. A propriedade `box-sizing` define o que a largura inclui."],
    howItWorks: [
      "Com `content-box`, o padrão, `width` mede só o conteúdo.",
      "Com `border-box`, `width` inclui padding e borda.",
      "Margens verticais de blocos vizinhos podem se juntar: vale a maior, não a soma.",
      "Elementos em linha, como `span`, ignoram `width` e `height`.",
    ],
    whenToUse: ["`border-box` em todo o projeto, porque torna as larguras previsíveis.", "`gap`, em vez de margens, para separar itens de um layout flex ou grid."],
    limitations: ["Conteúdo maior do que a caixa vaza para fora, a menos que `overflow` diga o contrário.", "Altura fixa costuma cortar texto quando a fonte aumenta. Prefira `min-height`."],
    example: {
      intro: "Duas caixas com a mesma largura declarada e tamanhos diferentes na tela.",
      samples: [{ language: "HTML", code: `<style>
  .caixa { width: 200px; padding: 20px; border: 2px solid; }
  .previsivel { box-sizing: border-box; }
</style>

<div class="caixa">A</div>
<div class="caixa previsivel">B</div>` }],
      result: "A ocupa 244 px de largura.\nB ocupa 200 px de largura.",
      explanation: "Em A, 200 + 2 × 20 de padding + 2 × 2 de borda = 244. Em B, o conteúdo encolhe para a soma dar 200.",
    },
    commonMistake: {
      title: "Usar margem para aumentar a área de clique",
      description: "A margem fica fora do elemento e não recebe o clique. Para um botão mais fácil de tocar, aumente o `padding`.",
    },
    related: ["seletores-e-cascata", "flexbox-e-grid", "design-responsivo"],
  },
  "flexbox-e-grid": {
    slug: "flexbox-e-grid",
    title: "Flexbox e Grid",
    domain: "fundamentos-da-programacao",
    track: "html-css",
    aliases: ["Flexbox", "CSS Grid", "display: flex", "display: grid"],
    keywords: ["layout", "alinhamento", "gap", "coluna", "linha", "justify-content"],
    summary: "Dois sistemas de layout: o flex distribui itens em um eixo, e o grid, em linhas e colunas.",
    visual: {
      type: "comparacao",
      columns: [
        { title: "Flexbox", items: ["Um eixo por vez", "O tamanho dos itens guia o layout", "Barras, menus, botões"] },
        { title: "Grid", items: ["Linhas e colunas", "O contêiner define o layout", "Galerias, páginas inteiras"] },
      ],
    },
    visualCaption: "Eles se combinam: um cartão dentro de um grid pode usar flex por dentro.",
    whatItIs: ["São valores de `display` aplicados ao elemento pai, que passa a posicionar os filhos diretos."],
    problem: ["Alinhar elementos com margens e `float` exigia truques e quebrava com conteúdos de tamanhos diferentes. Centralizar algo na vertical, por exemplo, hoje leva poucas linhas."],
    howItWorks: [
      "`display: flex` coloca os filhos em linha. `flex-direction` muda o eixo.",
      "`justify-content` alinha no eixo principal, e `align-items`, no outro.",
      "`grid-template-columns` define as colunas. `1fr` é uma fração do espaço livre.",
      "`gap` cria o espaço entre os itens nos dois sistemas.",
    ],
    whenToUse: ["Flex: itens em uma fila, com sobra de espaço a distribuir.", "Grid: itens que precisam se alinhar em linhas e colunas."],
    limitations: ["Só os filhos diretos são afetados. `subgrid` permite que um neto siga as colunas do grid.", "Mudar a ordem visual com `order` não altera a ordem do teclado nem a da leitura."],
    example: {
      intro: "Uma galeria que decide sozinha quantas colunas cabem.",
      samples: [{ language: "HTML", code: `<style>
  .galeria {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    width: 640px;
  }
</style>

<div class="galeria">
  <article>1</article>
  <article>2</article>
  <article>3</article>
  <article>4</article>
</div>` }],
      result: "Em 640 px cabem 3 colunas de cerca de 203 px.\nO quarto item vai para a segunda linha.",
      explanation: "Três colunas de 200 px e dois espaços de 16 px somam 632 px, e a sobra é dividida. Uma quarta coluna não caberia.",
    },
    commonMistake: {
      title: "Esquecer que itens flex não encolhem abaixo do conteúdo",
      description: "Um texto longo ou uma tabela pode empurrar o layout para fora da tela. Defina `min-width: 0` no item que deve encolher.",
      sample: { language: "CSS", code: `.linha { display: flex; }
.linha .texto { flex: 1; min-width: 0; }` },
    },
    related: ["box-model", "design-responsivo", "classes-utilitarias"],
  },
  "design-responsivo": {
    slug: "design-responsivo",
    title: "Design responsivo",
    domain: "fundamentos-da-programacao",
    track: "html-css",
    aliases: ["Media query", "Mobile first", "Container query"],
    keywords: ["celular", "tela", "viewport", "breakpoint", "rem", "largura"],
    summary: "A mesma página se adapta ao espaço disponível, do celular ao monitor.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Celular", detail: "Uma coluna, sem media query." },
        { title: "A partir de 768 px", detail: "Duas colunas." },
        { title: "Telas largas", detail: "Largura máxima, para o texto seguir legível." },
      ],
    },
    visualCaption: "Começar pela tela menor deixa a base simples. As maiores só acrescentam.",
    whatItIs: ["Design responsivo combina medidas flexíveis com regras que mudam conforme o espaço. Uma media query aplica estilos quando a janela atende a uma condição."],
    problem: ["Uma página desenhada só para o computador obriga quem usa o celular a dar zoom e rolar para os lados. Manter dois sites separados duplica o trabalho."],
    howItWorks: [
      "A tag `viewport` faz o celular usar a largura real do aparelho.",
      "Os estilos fora de media queries valem para todas as telas.",
      "`@media (min-width: 768px)` acrescenta regras para telas maiores.",
      "`@container` faz o mesmo com base no espaço do componente, e não da janela.",
    ],
    whenToUse: ["Em toda página pública.", "Container queries em componentes usados em lugares de larguras diferentes."],
    limitations: ["Testar só redimensionando a janela não revela problemas de toque nem de teclado virtual.", "Muitos pontos de quebra são difíceis de manter. Prefira layouts que se ajustam sozinhos."],
    example: {
      intro: "Uma coluna no celular e duas a partir de 768 px.",
      samples: [{ language: "HTML", code: `<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  .pagina { display: grid; gap: 1rem; max-width: 70rem; margin: 0 auto; }

  @media (min-width: 768px) {
    .pagina { grid-template-columns: 1fr 2fr; }
  }
</style>

<div class="pagina">
  <nav>Menu</nav>
  <main>Conteúdo</main>
</div>` }],
      result: "Em 390 px, o conteúdo fica abaixo do menu.\nEm 1024 px, eles ficam lado a lado, e o conteúdo tem o dobro da largura.",
      explanation: "Com `rem`, as medidas acompanham o tamanho de fonte escolhido pela pessoa no navegador.",
    },
    commonMistake: {
      title: "Impedir o zoom",
      description: "`user-scalable=no` na tag viewport atrapalha quem precisa ampliar o texto. Remova essa opção e deixe o layout se adaptar.",
    },
    related: ["flexbox-e-grid", "estrutura-html", "tema-no-tailwind"],
  },
} satisfies ConceptMap;
