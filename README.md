# CODEX — Atlas da Programação

Enciclopédia navegável de programação em português do Brasil, organizada em catorze áreas. O conteúdo é local e tipado, e todas as páginas são geradas no build. Não há backend, banco de dados nem serviços externos.

Next.js 16 (App Router), React 19, TypeScript estrito, Tailwind CSS 4, Lucide React e Vitest.

## Como executar

Requer Node.js 22 ou mais recente.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Comando | O que faz |
| --- | --- |
| `npm run build` e `npm start` | Gera e serve a versão de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | Gera os tipos de rota e verifica o TypeScript |
| `npm run navegacao` | Atualiza o menu depois de mudar o catálogo. O `dev` e o `build` já fazem isso |
| `npm test` | Testes de busca, catálogo, curvas, busca binária e simulação |

## Publicar na Netlify

O site é todo estático. `npm run build:estatico` gera a pasta `out`, e o `netlify.toml` já aponta para ela.

```bash
npm run build:estatico
npx netlify deploy --no-build --dir out          # rascunho, para conferir
npx netlify deploy --no-build --dir out --prod   # endereço principal
```

São mais de 16 mil arquivos. Se a rede cair no meio, rode o mesmo comando de novo: só vai o que faltou.

## Organização

**Área → tecnologia → módulo → seção → tópico.** O menu lateral mostra só as áreas e, ao expandir uma delas, as tecnologias. A página da tecnologia lista os módulos, e a do módulo, as seções com seus tópicos. Cada tópico é um artigo. Artigos sem tecnologia, como *Idempotência*, são conceitos gerais da área.

O programa segue do **básico ao avançado** e fica em `src/content/curriculum.ts`. É esse arquivo que decide a ordem, a numeração e os botões de anterior e próximo.

## Onde fica cada coisa

```
src/
  app/                  rotas: /, /formacoes (profissões), /dominios (áreas), /tecnologias, /modulos, /conceitos, /indice-a-z, /sobre e 404
  content/              catálogo: única fonte da navegação, busca, destaques e páginas
    curriculum.ts       módulos, seções e tópicos, na ordem de estudo
    types.ts            slugs de áreas e tecnologias e formato de áreas, tecnologias e artigos
    texts/              artigos de texto livre, em Markdown
    domains.ts          áreas
    tracks.ts           tecnologias e seus módulos
    careers/            formações: profissões, etapas e passos de cada trilha
    career-steps.ts     transforma cada passo em título e link
    concepts/           artigos, agrupados por assunto
    catalog.ts          junta tudo e gera o índice da busca, servido em /busca.json
    navigation.ts       monta o menu e a trilha a partir do catálogo
    navigation.generated.json  árvore completa do site, usada só no build; não edite à mão
    menu.generated.json        cópia pronta do menu, para o navegador; não edite à mão
    index-a-z.ts        verbetes do índice, separados por letra
  components/diagrams/  SVGs e o registro que liga um id a um componente
  components/demos/     demonstrações interativas
  lib/                  lógica pura e testada
```

## Cadastrar um conceito

1. Em `src/content/curriculum.ts`, inclua o slug na seção e na posição em que ele deve ser estudado. O artigo só deve depender dos que vêm antes dele.
2. Em `src/content/concepts/`, abra o arquivo da tecnologia e acrescente um item com o mesmo slug como chave. Informe `track` para ligá-lo a uma tecnologia ou omita para um conceito geral da área. Trechos entre crases viram código, e `aliases` recebe siglas e nomes alternativos, usados na busca e no índice A–Z.
3. Se criou um arquivo, importe-o em `src/content/catalog.ts` e inclua-o em `concepts`. Enquanto faltar um artigo, `npm run typecheck` acusa erro.
4. Em `src/content/recaps/`, no arquivo da tecnologia ou da área, acrescente `## slug-do-artigo` e uma lista com o que lembrar dele, em uma a três frases. A página “Resumo do módulo”, que fecha cada módulo, se monta sozinha com esses textos. Sem o resumo, os testes e o build falham.
5. Rode `npm run navegacao`, que atualiza o menu, e depois `npm test`. Os testes conferem slugs e links e **executam os exemplos em TypeScript e JavaScript**, comparando a saída com `example.result`.

Um artigo pode seguir as seções fixas, de “O que é” a “Erro comum”, ou ser um **texto livre** em Markdown. No texto livre, informe `authored: true` no lugar dos campos das seções fixas e escreva em `src/content/texts/<slug>.md`. Cada `##` vira uma seção e entra em “Nesta página”. O título vem do catálogo, então não use `#`. Listas, citações, tabelas, links e código com linguagem (```` ```ts ````) são formatados pelo site.

Recursos visuais do texto livre:

- `> [!sim] Título`, `> [!nao] Título`, `> [!atencao]`, `> [!analogia] Título` e `> [!definicao]` criam avisos. Para as leis do Manual da Idempotência do Rei, há também `> [!tatica]` e `> [!dominio]`. Deixe uma linha `>` vazia entre o marcador e o conteúdo. Dois avisos seguidos ficam lado a lado, menos quando um deles é a definição ou tem código.
- Cada `###` vira um bloco. Sem código, os blocos ficam em cartões. Use `---` para encerrar o grupo.
- Listas só com itens curtos viram etiquetas, exceto dentro dos cartões.
- Em `## Título — subtítulo`, a parte depois do travessão aparece menor.
- Um bloco ```` ```arvore ```` recebe uma árvore de pastas desenhada com `├──`. Depois do nome, `# ` começa uma explicação curta. Com o slug de um artigo na primeira linha (```` ```arvore conceitos-do-mvc ````), cada item leva à sua ficha nesse artigo. Se a árvore tem uma raiz só, o nome dela não entra no caminho da ficha; com duas ou mais, como `src/` e `test/`, entra. Uma ficha `#### apps/*/Dockerfile` serve para o mesmo arquivo em todas as pastas de `apps/`.
- `#### src/app.ts`, com o caminho a partir da raiz, cria uma ficha. O primeiro parágrafo fica sempre à vista, e o resto, até a próxima ficha ou seção, abre com um clique. Pastas terminam em `/`.
- Uma lista com `- [ ]` vira uma lista de verificação, que o leitor pode marcar.
- Um bloco ```` ```fluxo ````, com uma etapa por linha, vira um desenho com setas. Em ```` ```ramos ````, a primeira linha é a origem, e as demais, quem depende dela.
- Um bloco ```` ```animacao ```` com o nome de uma cena de `src/components/demos/scenes.ts` mostra uma animação por passos. Os testes conferem se as peças cabem no palco e não se sobrepõem. Com `neutral: true`, a cena só explica uma sequência, sem o selo de ruim e melhor.
- Blocos ```` ```html-vivo ```` e ```` ```css-vivo ```` seguidos mostram o código em abas e, abaixo, o resultado, em um quadro isolado e sem scripts. ```` ```html-oculto ```` e ```` ```css-oculto ```` entram só no resultado. ```` ```scss-vivo ```` e ```` ```tsx-vivo ```` só mostram o código: o CSS e o HTML que saem deles vão nos blocos ocultos. Depois do nome, `altura=240` fixa a altura e `redimensionar` mostra botões de largura. Com `tailwind`, o CSS é gerado a partir das classes do HTML, e um `css-vivo` com `@theme` ou `@utility` entra na conta.
- Um bloco ```` ```demonstracao ```` com o nome de um visual interativo de `src/components/diagrams/registry.tsx`, como `eventos`, mostra a demonstração com os controles dela. Em ```` ```diagrama ````, o mesmo registro fornece um desenho sem controles, como `isolamento-pool`.
- `> [!resposta] Título` cria uma resposta fechada, que a pessoa abre com um clique. Serve para exercícios.
- Nos artigos da trilha de Matemática, `$a^2$` vira fórmula no meio do texto, e um bloco entre linhas `$$`, uma fórmula em destaque. Dinheiro se escreve `R\$ 10`. `\verde{}`, `\lilas{}`, `\ambar{}` e `\erro{}` pintam uma parte da fórmula com a cor usada na figura. Nas outras trilhas, `$` continua um caractere comum.
- Um bloco ```` ```figura ```` desenha gráficos e formas, com passos (`passo: legenda`) ou controles deslizantes (`controle: a -3 3 1 0.5`). O formato está em `src/lib/figure.ts`. Além de curvas e polígonos, há retângulos de Riemann, área entre curvas, curvas de nível, campos vetoriais, campos de direções e superfícies em 3D, vistas do ângulo dado em `vista`, que aceita um controle. Os testes conferem se os rótulos cabem no quadro e não se cobrem.
- Em `## S — Single Responsibility Principle`, a letra vira um selo. Um bloco ```` ```letras ````, com um desses títulos por linha, cria atalhos para as seções.
- Blocos de código seguidos, com o nome do arquivo depois da linguagem (```` ```ts app.module.ts ````), viram abas.
- Os artigos de Design Patterns têm três seções, nesta ordem: Definição, Código de exemplo e Animação de exemplo.
- Listas em que todo item começa em negrito viram linhas de termo e explicação.

A página, a busca, a trilha, o menu e o índice são atualizados sem outras mudanças.

Marque com `external: true` os exemplos que dependem de framework, módulo ou serviço. Eles e os exemplos em outras linguagens não são executados pelos testes, então confira-os à mão. Para mostrar o seletor de linguagem, informe mais de um item em `example.samples`, todos completos e com o mesmo resultado.

## Cadastrar módulos

Em `src/content/curriculum.ts`, edite a lista da tecnologia ou da área:

```ts
javascript: [
  {
    title: "Fundamentos da linguagem", // vira "Módulo I — Fundamentos da linguagem"
    sections: [
      {
        title: "Primeiros passos", // vira "01. Primeiros passos"
        topics: [
          { planned: "Visão geral", unnumbered: true }, // com artigo: { article: "slug", unnumbered: true }
          "variaveis-e-tipos", // artigo publicado
          { planned: "Operadores" }, // ainda sem artigo: aparece sem link
        ],
      },
    ],
  },
],
```

Para dividir um assunto grande, troque `sections` por `submodules`, uma lista de módulos completos: `{ title: "Cálculo", submodules: [{ title: "Cálculo 1", sections: [...] }] }`. O módulo ganha uma página que lista os submódulos, e cada um tem a sua página e o seu resumo (`/modulos/matematica-2` e `/modulos/matematica-2-1`).

Para apontar para um artigo que mora em outro módulo, use `{ reference: "slug", title: "Título" }`.

A numeração é automática. As seções continuam a contagem de um módulo para o outro, e os tópicos recomeçam em cada seção. Um módulo sem nenhum artigo aparece como “Em preparação” e não ganha página.

Uma tecnologia nova precisa de um slug em `trackSlugs` (`types.ts`), uma entrada em `tracks.ts` com os pré-requisitos em `prerequisites`, e ao menos um módulo em `curriculum.ts`. Sem nenhum artigo, ela aparece como “em preparação”. Uma área nova usa `domainSlugs`, `domains.ts` e um ícone em `sidebar-nav.tsx`.

## Acrescentar uma formação

Em `src/content/careers/`, abra o arquivo do grupo e acrescente um item. Cada etapa de `path` tem um título, o objetivo e uma lista de passos. Um passo é o slug de uma tecnologia (`react`), de um módulo (`react-4`), de um submódulo (`matematica-2-1`) ou de um artigo (`use-state`). Etapas comuns a várias profissões ficam em `shared.ts`. Um módulo ainda sem artigos aparece como “em preparação” e ganha o link sozinho quando for publicado. Os testes acusam passo sem página.

## Associar um novo diagrama

A forma mais simples é descrevê-lo no próprio artigo, sem criar componente:

```ts
visual: {
  type: "fluxo", // ou "comparacao", com `columns`
  steps: [
    { title: "Consulta", detail: "Procura a chave no cache." },
    { title: "Encontrou", detail: "Devolve sem acessar a origem." },
  ],
},
```

Para um desenho próprio em SVG:

1. Em `src/components/diagrams/ids.ts`, adicione um id a `VisualId`.
2. Crie o componente com as peças de `primitives.tsx` (`Diagram`, `Node`, `Arrow`, `Label`). `Diagram` exige `label`, a descrição lida por leitores de tela.
3. Em `registry.tsx`, ligue o id ao componente. Use `interactive: true` para demonstrações com controles e `compact: true` para desenhos com cerca de 200 unidades de largura.
4. Use o id no campo `visual` do artigo ou da área.

```tsx
export function Fila() {
  return (
    <Diagram width={360} height={80} label="Fila com A na frente e B atrás.">
      <Node x={120} y={40} w={60} h={34} size={13} lines={["A"]} />
      <Arrow points={[[210, 40], [152, 40]]} />
      <Node x={240} y={40} w={60} h={34} size={13} lines={["B"]} />
    </Diagram>
  );
}
```

Prefira um `width` de até 360 com texto a partir de 11 ou 12 unidades, para que os rótulos continuem legíveis no celular.

## Login do site publicado

O site na Netlify pede e-mail e senha. Quem barra é uma *edge function*, antes de cada página: sem sessão, ninguém recebe texto, navegação nem busca. No computador (`npm run dev`) não há login.

- `netlify/edge-functions/portaria.ts` confere a sessão e mostra a tela de login. `/sair` encerra a sessão.
- `netlify/edge-functions/entrar.ts` recebe o formulário. São 5 tentativas a cada 3 minutos por endereço IP, contadas pela Netlify e pela própria função. A contagem da Netlify leva até 10 segundos para começar a bloquear, então use sempre uma senha longa.
- `netlify/porta/` guarda as regras, a página e os testes.

As credenciais ficam nas variáveis secretas `CODEX_EMAIL`, `CODEX_SENHA` e `CODEX_SEGREDO` da Netlify, **nunca no repositório**. A sessão dura 7 dias. Para trocar a senha, rode o comando abaixo e publique de novo; as sessões abertas caem.

```bash
netlify env:set CODEX_SENHA "nova-senha" --secret --context production deploy-preview branch-deploy
```

Se faltar alguma variável, o site inteiro fica fechado.

## Autoria e direitos

© 2026 Akiyuki Miyama. Todos os direitos reservados. O que é permitido e como pedir autorização está na página `/sobre`, que lê os textos de `src/content/about.ts`.
