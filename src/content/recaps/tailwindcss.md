## o-que-e-tailwind
- Tailwind dá classes pequenas, e não componentes prontos.
- Cada classe faz uma coisa: p-4 é espaço interno, font-bold é negrito.
- Só as classes que você usa entram no CSS final.
- A versão atual é a 4, configurada em CSS e não em JavaScript.

## tailwind-ou-bootstrap
- Bootstrap, Bulma, Foundation e Materialize entregam componentes com visual próprio.
- Tailwind entrega utilitários: o visual é seu, e o trabalho também.
- Precisa de um painel interno rápido? Um framework de componentes resolve.
- Precisa de uma identidade própria? Tailwind costuma dar menos briga.

## instalar-o-tailwind
- Instale, ligue o plugin e escreva @import "tailwindcss" no CSS.
- Com Vite, use @tailwindcss/vite. Com PostCSS, @tailwindcss/postcss.
- Sem ferramenta nenhuma, use o @tailwindcss/cli.
- Não há init, tailwind.config.js nem lista de arquivos para começar.

## tailwind-no-react-e-no-nextjs
- React com Vite: o mesmo plugin @tailwindcss/vite, ao lado do plugin do React.
- Next.js: o create-next-app já oferece o Tailwind.
- Em projeto Next.js existente, use @tailwindcss/postcss.
- Importe o CSS uma vez, na raiz da aplicação.

## tema-no-tailwind
- A configuração da versão 4 fica no CSS, dentro de @theme.
- O começo do nome diz o tipo: --color-marca cria bg-marca, text-marca e border-marca.
- As variáveis também existem no CSS comum: var(--color-marca).
- Para apagar um grupo inteiro do padrão, redefina-o com o valor initial.

## editor-e-prettier-no-tailwind
- Instale o Tailwind CSS IntelliSense no VS Code.
- Passe o mouse em uma classe para ver o CSS dela.
- O prettier-plugin-tailwindcss ordena as classes ao salvar.
- No Tailwind 4, diga ao plugin onde está o seu CSS, com tailwindStylesheet.

## classes-utilitarias
- Uma classe, uma função. Várias juntas, um visual.
- Diferente do style: aceita hover, telas e modo escuro, e segue uma escala.
- Se duas classes mexem na mesma propriedade, a ordem no HTML não decide.
- Repetiu demais? Crie um componente, e não uma classe nova.

## nomes-das-classes-no-tailwind
- O nome segue: quando : o quê - quanto.
- hover:bg-sky-700 é: com o mouse em cima, fundo, azul 700.
- Letras de lado: t cima, b baixo, x lados, y vertical, s início, e fim.
- Um menos na frente inverte. Uma exclamação no final força.

## espacamento-no-tailwind
- Multiplique por 4: p-4 são 16 pixels.
- p é dentro, m é fora, gap é entre irmãos.
- w e h aceitam a escala, frações como 1/2 e full.
- Prefira gap a margens nos filhos.

## tipografia-no-tailwind
- text-lg muda o tamanho e já ajusta a altura da linha.
- font-semibold é peso, leading é altura da linha, tracking é espaço entre letras.
- text-lg/7 define tamanho e linha juntos.
- truncate corta em uma linha. line-clamp-3 corta em três.

## cores-no-tailwind
- O número é o tom: 50 é quase branco, 950 é quase preto.
- A mesma cor serve em bg, text, border, ring e fill.
- bg-black/50 é preto com metade da transparência.
- Confira o contraste: texto claro em fundo claro é o erro mais comum.

## bordas-sombras-e-fundos-no-tailwind
- rounded arredonda, border contorna, shadow levanta.
- ring desenha um contorno que não ocupa espaço.
- Degradê: bg-linear-to-r, from, via e to.
- Na versão 4, os nomes desceram um degrau: o antigo shadow-sm agora é shadow-xs.

## preflight
- Preflight zera margens, títulos, listas e botões.
- h1 e h2 ficam do tamanho do texto: é intencional.
- Listas perdem os marcadores: devolva com list-disc e pl-5.
- Estilos seus para a página inteira vão em @layer base.

## valores-arbitrarios
- Colchetes aceitam qualquer valor: w-[327px], grid-cols-[1fr_2fr].
- Espaço vira sublinhado, porque uma classe não pode ter espaço.
- Parênteses usam uma variável CSS: bg-(--cor).
- Repetiu o mesmo valor? Ele merece um nome no tema.

## flexbox-no-tailwind
- flex põe em linha. flex-col põe em coluna.
- justify distribui na direção do flex. items alinha na outra.
- grow ocupa o que sobra. shrink-0 impede de encolher.
- Em texto que não encolhe, coloque min-w-0.

## grid-no-tailwind
- grid-cols-3 divide em três partes iguais.
- col-span-2 ocupa duas colunas. row-span-2, duas linhas.
- Colunas diferentes vão entre colchetes: grid-cols-[200px_1fr].
- Com auto-fit, a grade escolhe sozinha quantas colunas cabem.

## posicionamento-no-tailwind
- absolute se posiciona pelo pai mais próximo com relative.
- inset-0 cola nos quatro lados.
- sticky top-0 gruda no topo durante a rolagem.
- isolate evita que um z-index escape do componente.

## receitas-de-layout-no-tailwind
- Rodapé no fim: coluna flex com min-h-dvh, e grow no conteúdo.
- Barra lateral: uma coluna no celular e duas a partir de md.
- Conteúdo central: mx-auto, max-w e px.
- Cartões com botões alinhados: flex-col no cartão e mt-auto no botão.

## classes-responsivas-no-tailwind
- Sem prefixo vale para todas as telas, começando pelo celular.
- md: quer dizer "de 768 pixels para cima", e não "só no tablet".
- Escreva só o que muda em cada tamanho.
- Esconder com hidden não economiza download: o HTML continua lá.

## breakpoints-no-tailwind
- sm 640, md 768, lg 1024, xl 1280 e 2xl 1536 pixels.
- max-md: vale abaixo de 768. md:max-lg: vale só entre os dois.
- Crie o seu no tema, com --breakpoint-3xl, sempre em rem.
- Escolha pelo conteúdo, e não pelo modelo do aparelho.

## container-queries-no-tailwind
- Coloque @container no pai e @md: nos filhos.
- @md: olha a largura do container. md: olha a da tela.
- As medidas são menores: @md são 28rem.
- Bom para cartões que aparecem em lugares de larguras diferentes.

## estados-no-tailwind
- hover:, focus-visible:, active: e disabled: vão antes da classe.
- Prefixos se juntam: md:hover:bg-sky-700.
- Use focus-visible com outline. Nunca tire o contorno sem pôr outro.
- No celular, hover: não se aplica: não esconda nada importante atrás dele.

## group-peer-e-has
- group no pai e group-hover: no filho: passou no cartão, muda o título.
- peer no irmão e peer-checked: no seguinte: marcou, muda o texto.
- has-checked: no pai olha para dentro dele.
- O peer precisa vir antes no HTML.

## formularios-no-tailwind
- Escreva o label, sempre. O placeholder não o substitui.
- user-invalid: mostra o erro só depois que a pessoa mexeu no campo.
- accent- muda a cor de checkbox e radio, sem recriar nada.
- field-sizing-content faz a caixa de texto crescer sozinha.

## data-e-aria-no-tailwind
- aria-selected: e aria-expanded: valem quando o atributo é true.
- data-ativo: vale quando o atributo existe.
- data-[estado=aberto]: compara o valor.
- open: serve para details, dialog e popover.

## modo-escuro-no-tailwind
- dark:bg-slate-900 vale quando o sistema está no modo escuro.
- Para um botão de trocar, redefina dark com @custom-variant.
- Cores com nome evitam repetir dark: em tudo.
- Use color-scheme para campos e barras de rolagem acompanharem.

## transicoes-no-tailwind
- A classe transition vai no estado normal, e não no hover:.
- transition-colors e transition-transform são mais precisas que transition-all.
- Entre 150 e 300 ms fica rápido e suave.
- Junte motion-reduce: ou motion-safe: a movimentos grandes.

## animacoes-no-tailwind
- Prontas: animate-spin, animate-ping, animate-pulse e animate-bounce.
- As suas vão em @theme: uma variável --animate-nome e o @keyframes.
- animate-pulse é o esqueleto de carregamento mais simples.
- Anime opacity e transform. Pare o resto com motion-reduce.

## entrada-e-3d-no-tailwind
- starting: diz como o elemento estava antes de aparecer.
- Em popover e dialog, junte transition-discrete e open:.
- Para 3D: perspective no pai e rotate-y no filho.
- backface-hidden esconde as costas de uma carta.

## componentes-com-tailwind
- O lugar de reaproveitar é o componente: React, Vue ou um template.
- Listas não precisam disso: o map já escreve uma vez só.
- Receba className para ajustes de fora, com cuidado.
- Extraia na terceira repetição, e não na primeira.

## classes-condicionais-no-tailwind
- Escolha entre classes completas: ativo ? "bg-sky-700" : "bg-white".
- clsx junta textos e condições, e ignora o que for falso.
- Não faça "bg-" + cor: o Tailwind não encontra a classe.
- Se há um atributo que diz o estado, prefira a variante dele.

## variantes-no-tailwind
- cva recebe as classes de base e uma lista de variantes.
- defaultVariants diz o que vale quando ninguém escolhe.
- compoundVariants cobre uma combinação específica.
- VariantProps cria os tipos a partir da própria lista.

## tailwind-merge
- A ordem no HTML não decide quem vence. Decide a ordem no CSS.
- twMerge remove a classe anterior que mexe na mesma coisa.
- A função cn junta clsx e twMerge, e é um padrão muito comum.
- Use em componentes que aceitam className. No resto, é peso à toa.

## apply-no-tailwind
- @apply copia as regras das classes para o seu seletor.
- Bom para widgets de terceiros e HTML que vem pronto.
- Não é a forma principal de reaproveitar: prefira componentes.
- Em CSS Modules e no style do Vue, comece com @reference.

## plugins-do-tailwind
- Instale o pacote e ligue no CSS com @plugin.
- typography: a classe prose cuida de textos longos.
- forms: deixa os campos neutros e fáceis de estilizar.
- aspect-ratio e container-queries não precisam mais: já vêm no Tailwind.

## utilitarios-proprios-no-tailwind
- @utility cria uma classe que funciona com todos os prefixos.
- Com --value(), a classe recebe um número ou um valor do tema.
- @custom-variant cria um prefixo, como tema-natal:.
- Antes de criar, confira se já não existe.

## bibliotecas-de-componentes-com-tailwind
- shadcn/ui copia o código do componente para o seu projeto.
- daisyUI dá classes prontas, como btn, sem JavaScript.
- Headless UI e Base UI dão o comportamento, sem o visual.
- Menu e seletor acessíveis são difíceis: não comece do zero.

## como-o-tailwind-gera-o-css
- As classes são criadas sob demanda, quando aparecem no seu código.
- JIT foi um modo opcional na versão 2. Desde a 3, é o único jeito.
- O CSS sai em camadas: theme, base, components e utilities.
- O seu CSS fora de camadas vence os utilitários.

## deteccao-de-classes-no-tailwind
- Ele lê texto. Não executa o seu código.
- Escreva sempre o nome inteiro da classe.
- @source inclui uma pasta que ficou de fora, como uma biblioteca.
- @source inline() força classes que não estão em arquivo nenhum.

## tailwind-em-producao
- Não existe mais purge: o CSS já nasce enxuto.
- Com Vite e Next.js, o build minifica sozinho.
- Na linha de comando, use --minify.
- Teste o resultado do build, e não só o modo de desenvolvimento.

## tokens-no-tailwind
- Nomeie pela função: bg-superficie, e não bg-white.
- As variáveis mudam por tema. O @theme inline as transforma em classes.
- O dark: some do HTML: a cor já troca sozinha.
- Poucos nomes, bem escolhidos, valem mais do que cinquenta.

## tailwind-em-time
- Deixe a ordem das classes com o Prettier.
- Só cores do tema. Valor entre colchetes precisa de motivo.
- Com outro CSS na página, use um prefixo: tw:flex.
- Em monorepo, o tema vai em um pacote compartilhado.

## migrar-para-o-tailwind-4
- Rode npx @tailwindcss/upgrade em um branch novo.
- A configuração sai do JavaScript e vai para @theme.
- Alguns nomes desceram um degrau: shadow-sm virou shadow-xs.
- Precisa de navegadores antigos? Fique na 3.4.

## tailwind-ou-css
- Bom para aplicações com componentes e times que mudam muito a tela.
- Menos bom para HTML que você não controla e para páginas sem build.
- Não dispensa saber CSS: dispensa inventar nomes.
- Dá para misturar: Tailwind no dia a dia e CSS no que é especial.

## cheat-sheet-de-tailwind
- Uma página de consulta: layout, espaço, texto, cor, estado e configuração.
- A classe não funcionou? Veja Quando a classe não aparece.

## painel-de-financas-com-tailwind
- O painel lê um extrato em texto, soma tudo em centavos e desenha gráficos sem biblioteca.
- Cinco perigos guiam o projeto: centavos que somem, classe que não existe, cor sem texto, repetição e tabela enorme.
- O CSS inteiro tem 3,7 KB comprimidos, com dois temas.
- A tabela de dez mil linhas mantém menos de trinta na página.

## painel-de-financas-com-tailwind-arquitetura
- Dinheiro é guardado em centavos inteiros e só vira texto na hora de mostrar.
- Uma linha estragada do extrato vai para uma lista de recusadas, com o motivo.
- O domínio devolve a situação de um limite, e a tela decide a cor.
- A pasta do domínio não importa React nem cita nenhuma classe.

## painel-de-financas-com-tailwind-tokens
- As classes usam a função da cor, como bg-placa e text-tinta-suave.
- Apagar a paleta padrão faz uma cor fora do combinado simplesmente não existir.
- Nenhum componente cita o tema escuro.
- Arquivo fora da lista de leitura do Tailwind perde suas classes em silêncio.

## painel-de-financas-com-tailwind-componentes
- Duas listas parecidas podem ser coincidência, e a terceira costuma ser uma peça.
- O componente leva junto o comportamento e a acessibilidade, e não só as classes.
- Uma constante basta quando a repetição mora num arquivo só.
- Um objeto com nomes inteiros faz o papel de uma biblioteca de variantes.

## painel-de-financas-com-tailwind-graficos
- Um gráfico é uma conta: transformar um valor numa posição.
- As cores do gráfico são classes comuns, como fill-entrou, e trocam de tema sozinhas.
- Setas do teclado percorrem os meses, e um texto diz os números.
- A tabela embaixo serve a quem não vê o desenho e a quem quer o número exato.

## painel-de-financas-com-tailwind-tabela
- Só as linhas à vista e algumas de folga existem na página.
- Um espaço vazio com a altura total mantém a barra de rolagem honesta.
- A busca espera a pessoa digitar, sem travar a tecla.
- A tabela diz quantas linhas tem de verdade, mesmo mostrando poucas.

## painel-de-financas-com-tailwind-desempenho
- Cada tela nova acrescenta pouco, porque reaproveita as classes das anteriores.
- Garantir todas as cores multiplicou o CSS comprimido por mais de três.
- A tabela foi de 1,7 segundo para cerca de 60 milissegundos ao abrir.
- O CSS deste painel pesa vinte vezes menos que o JavaScript dele.

## painel-de-financas-com-tailwind-testes-e-entrega
- Classe que falta não dá erro, então um teste precisa procurá-la.
- As contas de dinheiro são testadas sem navegador.
- O contraste dos dois temas é calculado, e não olhado.
- Uma regra proíbe montar nome de classe aos pedaços.
