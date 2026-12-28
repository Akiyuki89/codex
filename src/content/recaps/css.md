## o-que-e-css
- O HTML diz o que cada parte da página é. O CSS diz como ela aparece: cores, fontes, espaços e posições.
- Uma regra tem um seletor, que escolhe os elementos, e declarações, que dizem o que muda neles.
- Com o visual separado do conteúdo, dá para mudar o design sem mexer no HTML.

## como-incorporar-css
- Externo: um arquivo `.css` ligado com `<link>` no `<head>`. É o padrão, e serve para várias páginas.
- Interno: a tag `<style>` no `<head>`. Vale só para aquela página.
- Inline: o atributo `style` no elemento. Use para valores calculados, porque é difícil de reaproveitar e de sobrescrever.

## sintaxe-do-css
- A regra é `seletor { propriedade: valor; }`. O ponto e vírgula separa as declarações.
- Comentário é só `/* assim */`. O CSS não tem comentário com `//`.
- O navegador ignora em silêncio a declaração que não entende e segue para a próxima.

## historia-do-css
- O CSS1 saiu em 1996, e o CSS2, em 1998. Depois disso, o CSS passou a evoluir em módulos separados.
- Não existe um CSS4. Flexbox, Grid e cores têm cada um a sua especificação e o seu ritmo.
- Em vez da versão, confira se o recurso já é Baseline, ou seja, se funciona nos principais navegadores.

## largura-e-altura
- Um bloco ocupa toda a largura do pai, e a altura vem do conteúdo.
- Prefira limites a medidas fixas: `max-width` para a leitura, `min-height` para não cortar o texto.
- Em porcentagem, `margin` e `padding` usam sempre a largura do contêiner, até os de cima e de baixo.

## box-model
- De dentro para fora: conteúdo, `padding`, `border` e `margin`. O fundo pinta até a borda, e a margem é transparente.
- Por padrão, `width` vale só para o conteúdo, e o `padding` e a borda são somados por fora.
- Com `box-sizing: border-box`, a largura que você escreve é a largura que aparece. Use em todo projeto.

## unidades-absolutas
- O `px` do CSS é uma medida de referência, 1/96 de polegada, e não um ponto físico da tela.
- Em uma tela de densidade 2x, cada `px` é desenhado com 2 × 2 pontos físicos.
- `cm`, `mm`, `in`, `pt` e `pc` só fazem sentido em estilos de impressão.

## em-e-rem
- `1rem` é o tamanho da fonte do `<html>`, 16 px por padrão. Vale o mesmo na página inteira.
- `1em` é o tamanho da fonte do próprio elemento. Só em `font-size` ele olha para o pai.
- Com `em` em `font-size`, elementos aninhados se multiplicam: 1,5 × 1,5 = 2,25.
- Use `rem` para textos e espaços, e `em` para o que deve acompanhar o texto do componente.

## unidades-de-viewport
- `1vw` é 1% da largura da janela, e `1vh`, 1% da altura. `vmin` e `vmax` usam o menor e o maior lado.
- No celular, `100vh` conta a tela sem a barra de endereço, e o fim do conteúdo fica escondido.
- `svh` é a menor altura visível, `lvh`, a maior, e `dvh` acompanha a barra em tempo real.

## unidades-de-linha
- `1lh` é a altura de uma linha do próprio elemento, e `1rlh`, a de uma linha da raiz.
- Bom para alinhar um ícone à primeira linha, dar altura a um campo por número de linhas e espaçar parágrafos.

## angulo-tempo-e-resolucao
- Ângulo: `360deg`, `1turn` e cerca de `6.283rad` são a mesma volta. Positivo gira no sentido do relógio.
- Tempo: `1s` é `1000ms`. O zero também precisa de unidade: `0s`.
- Resolução: `2dppx` é uma tela com dois pontos físicos por pixel do CSS.

## calc-min-max-e-clamp
- `calc(100% - 50px)` mistura unidades. O espaço em volta de `+` e `-` é obrigatório.
- `min()` escolhe o menor valor, e `max()`, o maior. Por isso `min()` funciona como um teto.
- `clamp(mínimo, ideal, máximo)` deixa o valor variar sem sair dos limites.

## funcoes-matematicas-do-css
- `round(valor, passo)` leva o valor ao múltiplo mais próximo. Há também `up`, `down` e `to-zero`.
- `mod()` e `rem()` dão o resto da divisão. Só diferem com números negativos.
- A função `rem()` não tem relação com a unidade `rem`.

## field-sizing
- `field-sizing: content` faz o `input`, a `textarea` e o `select` terem o tamanho do que contêm.
- Defina sempre um mínimo e um máximo, para o campo não sumir nem empurrar a página.
- Funciona em todos os navegadores principais desde junho de 2026. Sem suporte, o campo só fica com o tamanho comum.

## seletores-basicos
- `p` pega pela tag, `.aviso`, pela classe, `#topo`, pelo id, e `*` pega tudo.
- Prefira classes: servem para vários elementos e são fáceis de sobrescrever.
- `.botao.grande`, tudo junto, exige as duas classes no mesmo elemento.

## seletores-de-atributo
- `[disabled]` pega quem tem o atributo, e `[type="email"]`, quem tem aquele valor exato.
- `^=` é começa com, `$=` é termina com, e `*=` é contém em qualquer parte.
- `~=` procura uma palavra inteira em uma lista separada por espaços.

## combinadores
- Espaço pega qualquer descendente, em qualquer nível. `>` pega só os filhos diretos.
- `+` pega o irmão logo depois, e `~`, todos os irmãos seguintes.
- Os combinadores só olham para dentro e para a frente. Para olhar ao contrário, use `:has()`.

## pseudo-classes
- Começam com um dois-pontos e valem só enquanto a condição for verdadeira.
- De interação: `:hover`, `:active` e `:focus-visible`. Todo `:hover` precisa de um foco equivalente.
- De posição: `:first-child`, `:last-child` e `:nth-child()`, que aceita `odd`, `even` e fórmulas como `3n`.

## not-is-e-where
- `:not(x)` pega todos, menos os que combinam com x.
- `:is(a, b)` evita repetir o seletor inteiro para cada opção.
- `:where()` faz o mesmo que `:is()`, mas com peso zero: qualquer regra ganha dele.

## pseudo-elementos
- São escritos com dois dois-pontos: `::before`, `::after`, `::first-letter`, `::marker`, `::placeholder`.
- `::before` e `::after` só aparecem se tiverem `content`, nem que seja vazio.
- Use só para decoração. Texto importante deve estar no HTML.
- Não funcionam em `img`, `input` e outros elementos sem conteúdo próprio.

## heranca-no-css
- Propriedades de texto, como `color` e `font-family`, passam do pai para os filhos. As de caixa, não.
- Um valor herdado perde para qualquer regra aplicada direto no elemento, até a de `*`.
- `inherit` força a herança, `unset` limpa, e `revert` volta ao estilo do navegador.

## especificidade
- Conte em três colunas: ids, classes (com atributos e pseudo-classes) e elementos (com pseudo-elementos).
- Compare da esquerda para a direita. Um id vence qualquer quantidade de classes.
- `!important` não aumenta o peso: ele muda a regra de prioridade. Deixe como último recurso.

## seletores-e-cascata
- A cascata resolve conflitos nesta ordem: origem e `!important`, camadas, especificidade, proximidade no `@scope` e ordem no código.
- Ela para no primeiro critério que desempata. O peso só conta se as camadas empatarem.
- A herança só entra quando nenhuma regra definiu a propriedade.

## seletor-has
- `.cartao:has(img)` pega o cartão que contém uma imagem. É o antigo desejo do seletor de pai.
- Com `+` dentro, ele olha para o irmão seguinte: `h2:has(+ p)`.
- Funciona em todos os navegadores principais desde dezembro de 2023.

## css-nesting
- Uma regra dentro de outra vale para os descendentes, como se houvesse um espaço entre os seletores.
- O `&` representa o seletor de fora. É obrigatório em `&:hover` e `&.ativo`.
- Diferente do Sass, `&__titulo` não junta nomes.
- Pare em dois ou três níveis.

## camadas-da-cascata
- `@layer reset, base, componentes, utilitarios;` define a prioridade. A última vence.
- A camada é comparada antes da especificidade: uma classe na camada de cima vence um id na de baixo.
- O que está fora de camadas vence todas. Com `!important`, a ordem se inverte.

## css-scope
- `@scope (.cartao) to (.conteudo)` vale dentro do cartão, mas para antes do conteúdo.
- Com o mesmo peso, vence o escopo mais próximo do elemento.
- Funciona em todos os navegadores principais desde março de 2026.

## margens-que-colapsam
- Entre blocos vizinhos, as margens de cima e de baixo não se somam: vale a maior.
- A margem do primeiro filho pode sair pelo topo do pai, se não houver borda nem padding entre eles.
- Só acontece na vertical e no fluxo normal. Em Flexbox e Grid, as margens não colapsam.

## fontes-e-texto
- Em `font-family`, liste opções e termine com uma genérica, como `sans-serif`.
- `line-height` sem unidade, como `1.5`, acompanha o tamanho da fonte de cada elemento.
- Textos longos ficam melhores com 45 a 75 caracteres por linha: `max-width: 65ch`.

## fontes-web
- `@font-face` dá um nome a um arquivo de fonte. Hoje basta o formato WOFF2.
- `font-display: swap` mostra o texto na hora, com a fonte reserva, e troca quando a outra chega.
- Carregue poucos pesos. Uma fonte variável traz todos em um arquivo só.

## espacamento-e-decoracao-do-texto
- `text-align` alinha o texto dentro do bloco. Prefira `start` a `left`, por causa de idiomas da direita para a esquerda.
- `letter-spacing` em `em` acompanha o tamanho da fonte.
- Ao tirar o sublinhado de um link no meio do texto, dê a ele outro sinal além da cor.

## quebra-de-texto
- `overflow-wrap: anywhere` quebra uma palavra longa só quando ela não cabe.
- Reticências em uma linha precisam de três propriedades: `white-space: nowrap`, `overflow: hidden` e `text-overflow: ellipsis`.
- `hyphens: auto` só funciona se o HTML disser o idioma, como `lang="pt-BR"`.

## titulos-equilibrados
- `text-wrap: balance` deixa as linhas de um título com larguras parecidas.
- `text-wrap: pretty` cuida do fim dos parágrafos, mas ainda não funciona no Firefox.
- Sem suporte, o texto só quebra do jeito comum. Nada se perde.

## cores-no-css
- `#0f766e`, `rgb(15 118 110)` e `hsl(175 77% 26%)` são a mesma cor.
- A transparência vai depois da barra: `rgb(0 0 0 / 50%)`.
- `opacity` deixa o elemento inteiro transparente, com os filhos. A cor com alfa, só aquela cor.
- `currentColor` é a cor atual do texto.

## cores-modernas
- `oklch(L C H)` separa luminosidade, intensidade e matiz. Com o mesmo L, as cores parecem igualmente claras.
- `color-mix()` mistura duas cores. É o jeito simples de criar tons a partir de uma variável.
- `oklch(from cor l c h)` parte de uma cor e muda só um canal.

## tema-claro-e-escuro
- `color-scheme: light dark` avisa que a página aceita os dois temas. Campos e barras de rolagem acompanham.
- `light-dark(clara, escura)` escolhe a cor conforme o tema em uso.
- Para um botão de tema, mude o `color-scheme` da página com um atributo no `html`.

## contraste-automatico
- `contrast-color(fundo)` devolve preto ou branco, o que contrastar mais.
- Útil quando a cor de fundo vem de fora, como a cor escolhida pelo cliente.
- Com fundos de tom médio, nem o melhor dos dois garante boa leitura. Continue conferindo.

## fundos-no-css
- `background-size: cover` cobre a área toda e pode cortar. `contain` mostra a imagem inteira e pode sobrar.
- Dá para empilhar vários fundos, separados por vírgula. O primeiro fica por cima.
- Imagem com informação vai no HTML, com `alt`. No fundo, só decoração.

## gradientes-no-css
- São três: `linear-gradient`, `radial-gradient` e `conic-gradient`. Contam como imagem, não como cor.
- Duas cores na mesma posição fazem um corte seco, bom para listras.
- `in oklch` deixa o meio do gradiente mais vivo.

## bordas-e-sombras
- `border: 2px solid teal` junta espessura, estilo e cor. Sem estilo, a borda não aparece.
- `border-radius: 50%` em um quadrado faz um círculo.
- `box-shadow` recebe deslocamento horizontal, vertical, desfoque, expansão e cor. Não ocupa espaço.
- `outline` fica fora da borda e também não ocupa espaço. É o ideal para mostrar o foco.

## imagens-no-css
- `max-width: 100%; height: auto` impede que a imagem passe da largura do contêiner.
- `object-fit: cover` preenche a caixa sem deformar, cortando a sobra.
- Mantenha `width` e `height` no HTML: o navegador reserva o espaço antes de a imagem chegar.

## tabelas-no-css
- `border-collapse: collapse` junta as bordas vizinhas em uma só.
- Cabeçalho fixo é `position: sticky; top: 0` no `th`.
- No celular, envolva a tabela em um contêiner com `overflow-x: auto`.
- Números ficam alinhados à direita, com `font-variant-numeric: tabular-nums`.

## variaveis-css
- Crie com dois hífens, como `--cor: teal`, e use com `var(--cor)`.
- Elas são herdadas: valem no elemento e em tudo que estiver dentro. Em `:root`, valem na página toda.
- `var(--cor, gray)` usa o segundo valor se a variável não existir.
- Diferente das do Sass, existem no navegador e podem mudar com a página aberta.

## formularios-no-css
- Comece com `font: inherit`: campos não usam a fonte da página sozinhos.
- `accent-color` muda a cor de caixas, rádios e controles deslizantes com uma linha.
- Nunca esconda o campo com `display: none`: ele sai do teclado. Use `appearance: none` e desenhe por cima.
- `:user-invalid` mostra o erro só depois que a pessoa mexeu no campo.

## fluxo-e-display
- Sem nenhum layout, blocos se empilham, e elementos de linha seguem o texto.
- Em um elemento `inline`, `width` e `height` não têm efeito. `inline-block` aceita os dois.
- `display: none` tira o elemento do layout e dos leitores de tela. `visibility: hidden` esconde, mas guarda o espaço.
- `vertical-align` alinha itens na mesma linha de texto, e não um bloco dentro de outro.

## posicionamento-css
- `relative` desloca, mas guarda o lugar original. `absolute` e `fixed` saem do fluxo.
- O `absolute` se prende ao ancestral mais próximo que tenha `position` diferente de `static`.
- `sticky` fica no fluxo e gruda ao chegar no limite. Precisa de um `top` e não passa do fim do pai.
- `inset: 0` é o atalho para as quatro distâncias.

## z-index-e-empilhamento
- O maior `z-index` fica na frente. Ele só vale em elementos posicionados e em itens de Flexbox ou Grid.
- Alguns elementos criam um contexto: os filhos só competem entre si, dentro dele.
- `opacity` menor que 1, `transform`, `filter` e `position: fixed` criam contexto. `isolation: isolate` cria um de propósito.
- `<dialog>` modal e popover ficam acima de tudo, sem `z-index`.

## overflow-e-rolagem
- `visible` deixa vazar, `hidden` corta, `scroll` sempre mostra a barra, e `auto` só quando precisa.
- `hidden` ainda pode rolar por código e impede o `sticky` de funcionar na página. `clip` só corta.
- `scroll-snap-type` faz um carrossel parar no item certo, sem JavaScript.
- `scroll-padding-top` evita que o cabeçalho fixo cubra o destino de um link.

## float-e-clear
- `float: left` encosta o elemento na lateral, e o texto passa em volta.
- `clear: both` faz o elemento começar abaixo dos flutuantes.
- `display: flow-root` no pai faz com que ele envolva os flutuantes.
- Para colunas e menus, use Flexbox ou Grid.

## flexbox
- `display: flex` no pai põe os filhos em linha e abre as opções de alinhamento.
- `justify-content` trabalha no eixo principal, e `align-items`, no cruzado.
- Com `flex-direction: column`, os eixos trocam: `justify-content` passa a ser vertical.
- Use `gap` para o espaço entre itens e `flex-wrap: wrap` para quebrar a linha.

## itens-flexiveis
- `flex-basis` é o tamanho de partida, `flex-grow` divide a sobra, e `flex-shrink`, a falta.
- `flex: 1` parte do zero e divide tudo igualmente. `flex: none` não cresce nem encolhe.
- Um item não encolhe abaixo do conteúdo. Se um texto longo vazar, use `min-width: 0`.
- `margin-left: auto` empurra o item para a outra ponta.

## css-grid
- `display: grid` com `grid-template-columns` define as colunas. As linhas são criadas conforme a necessidade.
- `fr` é uma fração do espaço que sobra. `repeat(3, 1fr)` cria três colunas iguais.
- `justify-*` alinha na direção do texto, e `align-*`, na vertical.
- Se uma coluna `1fr` crescer com o conteúdo, use `minmax(0, 1fr)`.

## areas-do-grid
- `grid-column: 1 / 3` vai da linha 1 até a 3, ou seja, ocupa duas colunas.
- `span 2` ocupa duas células a partir de onde o item estiver. `1 / -1` ocupa de ponta a ponta.
- `grid-template-areas` desenha o layout com nomes. É fácil de ler e de trocar em uma media query.

## grid-que-se-adapta
- `repeat(auto-fit, minmax(160px, 1fr))` cria quantas colunas couberem, com pelo menos 160 px.
- `auto-fit` estica os poucos itens. `auto-fill` guarda o lugar das colunas vazias.
- `minmax(min(100%, 300px), 1fr)` evita que a coluna passe da tela no celular.

## flexbox-e-grid
- Flexbox: uma direção, e o conteúdo decide o tamanho. Bom para menus, botões e barras.
- Grid: linhas e colunas, e a grade decide o tamanho. Bom para páginas, galerias e formulários.
- Os dois se combinam: Grid na página e Flexbox dentro de cada parte.

## centralizar-no-css
- Nos dois eixos: `display: grid; place-items: center` no pai.
- Só na horizontal, com largura limitada: `margin-inline: auto` no próprio bloco.
- Texto dentro do bloco: `text-align: center`.
- Para centralizar na vertical, o pai precisa ter altura sobrando.

## subgrid
- Com `subgrid`, o item usa as linhas ou colunas da grade do pai, em vez de criar as próprias.
- Resolve cartões vizinhos em que o título de um é maior que o do outro.
- O item precisa ocupar as faixas que vai reaproveitar, como em `grid-row: span 3`.

## propriedades-logicas
- `inline` é a direção do texto, e `block`, a direção em que as linhas se empilham.
- `margin-inline-start` é a esquerda em português e a direita em árabe.
- `margin-inline` e `padding-block` são bons atalhos mesmo em um site de um idioma só.

## design-responsivo
- Sem a tag `viewport` no HTML, o celular mostra a página encolhida.
- Comece pelo celular, em uma coluna, e acrescente colunas quando houver espaço.
- Prefira medidas flexíveis: `max-width`, `fr`, `minmax()` e `clamp()`. Media query é o ajuste final.
- Escolha o ponto de mudança onde o layout quebra, e não pelo modelo do aparelho.

## media-queries
- `@media (width >= 600px)` é a forma atual de `min-width: 600px`. Aceita intervalos: `(400px <= width < 800px)`.
- Vão além da largura: `hover`, `pointer`, `orientation`, `print` e as preferências do sistema.
- `rem` em media query usa a fonte padrão do navegador, e não a que você pôs no `html`.

## tipografia-fluida
- `clamp(1.5rem, 1rem + 3vw, 3rem)` cresce com a janela, entre um piso e um teto.
- Some sempre uma parte em `rem`. Só com `vw`, o texto não aumenta com o zoom.
- Aplique em títulos. O texto comum quase não precisa mudar.

## container-queries
- `container-type: inline-size` no pai permite perguntar pela largura dele com `@container`.
- O elemento não pode consultar a si mesmo: a pergunta é sempre sobre um ancestral.
- `cqi` é 1% da largura do contêiner.
- Consultas de estilo, como `style(--destaque: sim)`, funcionam em todos desde maio de 2026.

## anchor-positioning
- Dê um nome ao botão com `anchor-name` e ligue o outro elemento com `position-anchor`.
- `position-area: bottom` coloca o elemento embaixo da âncora.
- `position-try-fallbacks: flip-block` vira para o outro lado quando não cabe.
- Chegou a todos os navegadores principais em dezembro de 2026: tenha uma posição reserva.

## transformacoes-css
- `translate`, `rotate` e `scale` mudam só o desenho. O espaço original continua reservado.
- Em `transform`, a ordem importa: girar e depois mover vai para outro lugar.
- As propriedades separadas `translate`, `rotate` e `scale` evitam apagar uma transformação com outra.
- A porcentagem em `translate` é do próprio elemento, e não do pai.

## transicoes-css
- `transition: background-color 200ms ease` diz o que anima, por quanto tempo e com que ritmo.
- Declare no estado normal, e não no `:hover`, para funcionar na ida e na volta.
- Prefira animar `transform` e `opacity`, que não refazem o layout.
- Entre 150 e 300 ms costuma ser bom para respostas a cliques.

## animacoes-com-keyframes
- `@keyframes` descreve as etapas, e `animation` aplica: nome, duração, ritmo e repetição.
- Transição precisa de uma mudança para começar. Animação começa sozinha e pode repetir.
- `animation-fill-mode: forwards` mantém o estado final. `both` cobre também o atraso.
- Respeite `prefers-reduced-motion` e não faça nada piscar mais de três vezes por segundo.

## animar-em-um-caminho
- `offset-path` define o caminho, e `offset-distance`, em que ponto dele o elemento está.
- Anime `offset-distance` de 0% a 100%.
- `offset-rotate: 0deg` impede o elemento de girar acompanhando a curva.

## recorte-com-clip-path
- `clip-path` mostra o que está dentro da forma e esconde o resto. O layout não muda.
- As formas mais usadas são `circle()`, `inset()` e `polygon()`.
- A área cortada também deixa de receber cliques, e sombras e contornos são cortados junto.

## filtros-e-mistura
- `filter` muda o próprio elemento, e `backdrop-filter`, o que está atrás dele.
- Vários filtros são aplicados na ordem em que aparecem.
- `drop-shadow()` acompanha o contorno de uma imagem transparente. `box-shadow` segue a caixa.
- `mix-blend-mode` mistura as cores com o fundo.

## svg-com-css
- O CSS da página só alcança o SVG escrito dentro do HTML. Em `img`, ele é uma imagem fechada.
- `fill` pinta o interior, e `stroke`, o contorno. Com `currentColor`, o ícone segue a cor do texto.
- `stroke-dasharray` e `stroke-dashoffset` animam um traço como se estivesse sendo desenhado.

## graficos-com-css
- Passe o dado por uma variável no `style`, como `--valor: 70`, e deixe o CSS fazer a conta.
- `conic-gradient` faz pizzas e anéis.
- Escreva os números em texto. Cor e tamanho sozinhos não informam todo mundo.
- Com muitos dados, eixos e interação, use SVG ou uma biblioteca.

## modais-com-css
- Use o elemento `dialog`. Ele já cuida do foco, da tecla Esc e de ficar acima de tudo.
- `::backdrop` é o fundo atrás do modal.
- Não ponha `display: flex` direto no `dialog`: ele ficaria visível fechado. Use `dialog[open]`.
- Limite a altura e deixe o conteúdo rolar por dentro.

## animacoes-de-entrada
- Um elemento recém-exibido não tem um valor anterior, então não há transição. `@starting-style` fornece esse valor.
- `allow-discrete` faz o `display` esperar o fim da animação de saída.
- São três estados: antes de entrar, aberto e fechado.
- Funciona em todos os navegadores principais desde agosto de 2024.

## view-transitions
- O navegador guarda uma imagem da tela antiga, aplica a mudança e anima até a nova.
- Na mesma página: `document.startViewTransition(mudar)`. Entre páginas: `@view-transition { navigation: auto; }` nas duas.
- Com o mesmo `view-transition-name`, um elemento viaja de um lugar ao outro. O nome deve ser único na página.

## animacoes-com-rolagem
- `animation-timeline: scroll()` liga a animação ao quanto a página rolou.
- `view()` liga à passagem do elemento pela tela. `animation-range` escolhe o trecho.
- Escreva `animation-timeline` depois de `animation`, que redefine o valor.
- O conteúdo deve ser visível sem a animação.

## propriedades-registradas
- Uma variável comum é só um texto, por isso não anima aos poucos.
- `@property` declara tipo, valor inicial e se ela é herdada.
- O uso mais famoso é animar gradientes e contadores.
- Funciona em todos os navegadores principais desde julho de 2024.

## contagem-de-irmaos
- `sibling-index()` é a posição do elemento, a partir de 1. `sibling-count()` é o total de irmãos.
- O uso clássico é o atraso em sequência: `calc(sibling-index() * 80ms)`.
- Funcionam em todos os navegadores principais desde agosto de 2026.

## atributos-como-valores
- Antes, `attr()` só devolvia texto para o `content`. Agora aceita um tipo e serve em qualquer propriedade.
- `attr(data-cor type(<color>), gray)` lê uma cor, com valor reserva.
- `attr(data-valor %)` lê um número e acrescenta a unidade.
- Chegou a todos os navegadores principais em dezembro de 2026. Tenha uma reserva.

## reset-css
- Cada navegador tem estilos próprios. O reset tira as diferenças que mais atrapalham.
- Um reset moderno é curto: `border-box`, margens zeradas, imagens fluidas e campos com a fonte da página.
- Coloque em uma `@layer` ou com `:where()`, para qualquer regra sua vencer.

## metodologias-css
- BEM é um padrão de nomes: `bloco__elemento--modificador`.
- ITCSS é uma ordem de arquivos, do mais geral ao mais específico. Hoje combina com `@layer`.
- Atomic CSS usa classes de uma função só. O Tailwind é o exemplo mais conhecido.
- Dá para combinar. O importante é a equipe toda seguir a mesma regra.

## temas-no-css
- Duas camadas de variáveis: a paleta (`--verde-600`) e o papel (`--cor-acao`).
- Componentes usam só as de papel. Trocar de tema é redefinir o papel.
- Um atributo como `data-tema` aplica o tema à página ou a uma parte dela.

## css-com-javascript
- Para trocar de estado, mude uma classe ou um atributo. O visual fica no CSS.
- Para um valor calculado, passe uma variável: `el.style.setProperty("--x", valor)`.
- `el.animate()` cria animações por código, com pausa e aviso de fim.
- Antes de usar JavaScript, veja se `:has()`, `dialog`, `popover` ou `details` já resolvem.

## acessibilidade-visual
- Contraste mínimo: 4,5 para 1 no texto comum e 3 para 1 no texto grande e nas bordas de campos.
- O foco do teclado tem de ser visível. Estilize com `:focus-visible`.
- Reduza movimentos para quem pediu, com `prefers-reduced-motion`.
- Cor nunca é o único sinal, e a página funciona com zoom de 200%.

## css-no-devtools
- F12 ou botão direito e Inspecionar. A aba Estilos mostra as regras na ordem em que vencem.
- Regra riscada perdeu para outra ou é inválida. Um triângulo de aviso indica erro.
- A aba Calculado mostra o valor final e de onde ele veio.
- O que você muda ali some ao recarregar.

## compatibilidade-no-css
- Baseline indica quando um recurso passou a funcionar nos principais navegadores. Depois de 30 meses, ele é amplamente disponível.
- O navegador ignora o que não entende. Por isso, a reserva vem antes da versão nova.
- `@supports` aplica um bloco só se o recurso existir.
- A página deve funcionar sem o recurso novo, mesmo que fique mais simples.

## desempenho-de-renderizacao
- Cada mudança pode refazer layout, pintura e composição. `transform` e `opacity` costumam exigir só a última.
- `content-visibility: auto` pula o desenho do que está fora da tela.
- Reserve a altura com `contain-intrinsic-size`, para a barra de rolagem não pular.
- Meça antes de otimizar. CSS demais e fontes pesam mais que seletores lentos.

## muitos-temas-em-css
- O projeto veste o painel de uma estufa com dois temas, duas marcas e contraste reforçado.
- Cinco perigos guiam o desenho: briga de seletores, tema repetido, peça presa à página, movimento que incomoda e lista pesada.
- As regras de quem pode usar o quê são conferidas por um programa.
- Na medição final, trocar o tema de três mil vasos caiu de mais de 8 segundos para cerca de um quarto de segundo.

## muitos-temas-em-css-arquitetura
- O CSS não tem funções nem imports de código, mas tem quem pode conhecer quem.
- A ordem das camadas vale mais que a força do seletor.
- Componente usa decisão, decisão usa tinta, e ninguém pula um degrau.
- Um conferente de quarenta linhas transforma o combinado em teste.

## muitos-temas-em-css-cores
- A paleta diz quais tintas existem, e os temas dizem para que cada uma serve.
- A função light-dark guarda as duas versões na mesma linha.
- Trocar de marca muda dois ou três valores, e todas as peças acompanham.
- O contraste reforçado é mais um conjunto de decisões, e não outro desenho.

## muitos-temas-em-css-espaco
- As peças de leiaute só arrumam, e não têm cor nem borda.
- A grade cria quantas colunas couberem, sem perguntar o tamanho da tela.
- O vaso muda de forma conforme o espaço que recebeu.
- Um elemento não pode responder à pergunta feita sobre ele mesmo.

## muitos-temas-em-css-componentes
- Uma peça aceita regulagens com o próprio nome, e só elas.
- O estado vem de atributos do HTML, que o leitor de tela também entende.
- A peça não define onde fica nem quanto espaço há em volta.
- O campo muda sozinho quando o que está dentro dele está errado.

## muitos-temas-em-css-movimento
- Transform e opacity se movem sem recalcular a posição dos vizinhos.
- As durações são decisões, então um lugar só desliga todo o movimento.
- A janela entra e sai com transição, usando apenas CSS.
- O movimento explica uma mudança, e não enfeita a espera.

## muitos-temas-em-css-desempenho
- O navegador conta quanto tempo gastou com estilo e com posição, e é isso que comparamos.
- Organizar em camadas deixou a troca de tema rápida e a abertura mais lenta.
- Pular o que está fora da vista resolveu os dois casos.
- O lugar em que se escreve content-visibility também muda o resultado.

## muitos-temas-em-css-testes-e-entrega
- CSS também se testa: o navegador diz que valor cada elemento recebeu.
- Os testes conferem a promessa do sistema, e não o pixel exato.
- Os arquivos separados viram um só, com as camadas preservadas.
- Um teste prova que o arquivo juntado pinta igual aos separados.
