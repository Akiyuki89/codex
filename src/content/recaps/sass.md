## o-que-e-sass
- Sass é um pré-processador: ele transforma o seu arquivo em CSS antes de publicar.
- O navegador nunca vê o Sass, só o resultado.
- Seis recursos: variáveis, aninhamento, mixins, herança, operações e módulos.
- Tudo acontece na compilação. Com a página aberta, nada do Sass existe mais.

## sintaxes-do-sass
- SCSS usa chaves e ponto e vírgula. A sintaxe indentada usa só recuo.
- Os recursos são os mesmos. Muda a extensão: .scss ou .sass.
- CSS válido funciona em um arquivo .scss. Em um .sass, não.
- Comentário com duas barras some. Com barra e asterisco, vai para o CSS.

## instalar-o-sass
- Instale no projeto com npm install --save-dev sass, e não só na sua máquina.
- npx sass entrada.scss saida.css compila uma vez. Com --watch, repete a cada mudança.
- Em produção, use --style=compressed para minificar.
- Desde a versão 2, a pasta atual não entra na busca sozinha: use --load-path.

## sass-no-react-e-no-nextjs
- Vite e Next.js compilam Sass sozinhos depois do npm install --save-dev sass.
- Um arquivo .module.scss junta o Sass com classes que não colidem.
- Prefira carregar as variáveis com @use em cada arquivo, e não injetar em todos.
- Variável do Sass não chega ao JavaScript. Publique o valor como variável CSS.

## variaveis-no-sass
- Uma variável começa com cifrão e guarda um valor: $marca: teal.
- O valor é trocado na compilação. No CSS final, a variável não existe.
- Mudar a variável no fim do arquivo não altera as regras que já foram escritas acima.
- Para algo que muda com a página aberta, use variáveis CSS.

## escopo-das-variaveis-no-sass
- Fora de qualquer bloco, a variável vale no arquivo. Dentro de chaves, só ali.
- Dentro de uma regra, repetir o nome cria outra variável e não muda a de fora.
- Dentro de @if e dos laços, o valor muda na variável que já existe.
- !global força a mudança na de fora. Evite: fica difícil saber quem mudou o quê.

## tipos-de-dados-no-sass
- O dia a dia usa sete tipos: número, texto, cor, booleano, null, lista e mapa.
- O número carrega a unidade junto: 16px é um valor só.
- Uma propriedade com valor null não aparece no CSS.
- Posições de lista começam em 1, e não em 0.

## aninhamento-no-sass
- Uma regra dentro da outra gera um seletor combinado.
- Media queries também podem ficar dentro da regra.
- Cada nível deixa o seletor mais específico e mais preso ao HTML. Pare em dois ou três.
- Não copie a estrutura inteira do HTML.

## seletor-pai-no-sass
- O & é substituído pelo seletor de fora, na compilação.
- &:hover gruda. Sem o &, o espaço muda o sentido: vira um filho.
- &--grande cria um nome novo. Isso só existe no Sass, e não no CSS nativo.
- .escuro & aplica a regra quando o componente está dentro de .escuro.

## interpolacao-no-sass
- "#{$x}" coloca o valor da variável dentro de um texto, nome ou seletor.
- Precisa dela em seletores, nomes de propriedade e valores de variáveis CSS.
- No valor de uma propriedade comum, $x sozinho já basta.
- Não faça conta com texto: "#{$n}px" vira texto, e não número.

## partials-e-use
- Partial é um arquivo que começa com sublinhado e não vira CSS sozinho.
- @use carrega o arquivo uma vez e protege os nomes com um prefixo: tokens.$marca.
- @use fica no topo do arquivo, sem o sublinhado e sem a extensão.
- @import está obsoleto desde a 1.80 e sai na versão 3. Não use em código novo.

## configurar-modulos-do-sass
- !default significa "use este valor se ninguém escolheu outro".
- Com @use "botao" with ($cor: teal), você escolhe antes de o arquivo rodar.
- Só variáveis com !default podem ser configuradas.
- Configure na primeira vez que o módulo é carregado. Depois, dá erro.

## mixins-no-sass
- @mixin guarda um bloco de estilos. @include coloca uma cópia dele na regra.
- Pode receber parâmetros, como uma função.
- Cada @include copia as declarações: usado cem vezes, são cem cópias no CSS.
- Mixin entrega estilos. Função entrega um valor.

## argumentos-de-mixins
- Um valor padrão deixa o argumento opcional: $raio: 6px.
- Chamar pelo nome dispensa a ordem: $texto: black.
- "$lista..." recebe quantos valores vierem.
- As mesmas regras valem para funções.

## content-no-sass
- @content marca onde entra o bloco escrito na chamada.
- Serve para embrulhar: media queries, estados, temas.
- O bloco enxerga as variáveis de onde foi escrito, e não as de dentro do mixin.
- Com using, o mixin entrega valores para o bloco.

## extends-no-sass
- @extend coloca o seu seletor na mesma lista do outro. O bloco aparece uma vez só.
- Um placeholder, com %, existe só para ser estendido e não vai para o CSS.
- Ele estende todos os lugares onde o seletor aparece, e o resultado pode surpreender.
- Não funciona entre regras de dentro e de fora de um @media.

## mixin-extend-ou-classe
- Varia com parâmetros ou envolve media query: mixin.
- Conjunto fixo que se repete: classe comum no HTML.
- @extend fica para relações claras, com placeholder.
- A cópia do mixin pesa pouco depois da compressão. Clareza vale mais.

## if-e-else-no-sass
- @if escolhe um trecho na compilação. Só o escolhido vai para o CSS.
- Só false e null contam como falso. Zero, texto vazio e lista vazia são verdadeiros.
- Use and, or e not, por extenso.
- Escreva @else if separado: @elseif deixou de funcionar no Sass 2.

## for-e-while-no-sass
- "@for $i from 1 through 3" inclui o 3. Com to, para no 2.
- A interpolação monta o nome da classe em cada volta.
- Para percorrer valores com nome, @each é mais claro.
- Laço multiplica CSS. Gere só o que o projeto usa.

## each-no-sass
- @each $item in $lista repete o bloco uma vez para cada valor.
- Em um mapa, receba a chave e o valor: @each $nome, $cor in $cores.
- Use nomes nas classes, e não o valor da cor.
- Um hexadecimal no nome da classe gera um seletor inválido.

## mapas-no-sass
- Um mapa liga chaves a valores: (sm: 640px, md: 768px).
- map.get lê. Se a chave não existir, devolve null, sem avisar.
- map.merge e map.set devolvem um mapa novo. O original não muda.
- Crie uma função que falhe quando a chave não existe.

## operacoes-matematicas-no-sass
- Some, subtraia e multiplique com os sinais de sempre. Para dividir, use math.div().
- No Sass 2, a barra não divide mais. Use math.div(100px, 2) ou calc(100px / 2).
- Unidades compatíveis se convertem. Misturar px com em dá erro.
- Conta que depende do tamanho da tela fica com o calc() do CSS.

## funcoes-embutidas-do-sass
- As funções prontas ficam em módulos: sass:math, sass:color, sass:string, sass:list, sass:map, sass:meta, sass:selector.
- Carregue com @use e chame pelo prefixo: string.length("abc").
- Os nomes globais antigos, como str-length, estão obsoletos.
- As funções do próprio CSS, como min() e clamp(), continuam funcionando.

## cores-no-sass
- lighten(), darken(), saturate() e parecidas foram removidas no Sass 2.
- color.adjust soma ou tira um valor fixo. color.scale anda uma porcentagem do que falta.
- color.mix mistura duas cores. color.change troca um canal.
- Para cores que mudam na tela, use color-mix() do CSS.

## funcoes-proprias-no-sass
- @function calcula e devolve um valor com @return. Ela não escreve CSS.
- Precisa de propriedades prontas? Use um mixin.
- Só pode usar os próprios argumentos e o que o módulo já tem: nada de efeito escondido.
- Nomes com -- são das funções nativas do CSS, e o Sass deixa passar.

## depurar-sass
- @debug mostra um valor no terminal. É o console.log do Sass.
- @warn avisa e continua. @error para tudo.
- Valide os parâmetros de mixins e funções que outras pessoas usam.
- Quando algo não aparece na tela, leia o CSS gerado.

## pastas-no-sass
- Separe ferramentas (variáveis e mixins), base, layout e componentes.
- O main.scss só carrega os outros, sem regras próprias.
- A pasta de ferramentas não pode gerar CSS.
- Não existe estrutura obrigatória. O 7-1 é uma referência, e não uma meta.

## forward-no-sass
- @use é para usar no próprio arquivo. @forward é para repassar a quem carregar você.
- Um _index.scss é carregado pelo nome da pasta: @use "abstracts".
- show e hide escolhem o que fica visível para fora.
- Precisa usar e repassar? Escreva os dois, com o @forward primeiro.

## arquitetura-de-estilos-no-sass
- O Sass é a ferramenta. A arquitetura é a combinação que o time escolhe.
- Três decisões: onde cada coisa mora, como se chama e quem vence em um conflito.
- Dependências andam em um sentido só: componentes usam tokens, nunca o contrário.
- Escreva as regras em meia página e deixe uma ferramenta cobrar.

## bem-com-sass
- Bloco é o componente: .botao. Elemento é uma parte dele: .botao__icone.
- Modificador é uma variação: .botao--grande. Ele vem junto com a classe do bloco.
- No Sass, &__icone e &--grande geram classes simples, de baixa especificidade.
- Não existe elemento de elemento: nada de .cartao__topo__titulo.

## tokens-e-temas-com-sass
- Token é uma decisão de design com nome: cor da marca, espaço médio.
- Os mapas do Sass guardam os valores. Um laço gera as variáveis CSS.
- Os componentes usam var(--cor-fundo), e não a cor direta.
- Trocar o tema vira trocar um atributo no HTML.

## breakpoints-no-sass
- Um mapa guarda os tamanhos: md: 768px, lg: 1024px.
- O mixin recebe o nome e embrulha o bloco em um @media.
- Se o nome não existe, @error mostra as opções.
- Comece pelo celular e acrescente para telas maiores.

## css-gerado-pelo-sass
- O navegador recebe o CSS gerado. É ele que você mede.
- Laços, mixins e aninhamento fundo são as três causas do inchaço.
- Publique com --style=compressed e sem o arquivo de mapa.
- O Stylelint cobra as regras do time sozinho.

## migrar-para-o-sass-2
- Saíram darken, lighten, a barra como divisão e @elseif. O Sass não avisa: vai tudo para o CSS como texto.
- Ainda funcionam com aviso, até a versão 3: @import e as funções globais.
- O sass-migrator converte @import em @use, divisão e cores.
- Zere os avisos na última versão 1 antes de trocar o número.

## sass-ou-css-moderno
- O CSS já tem variáveis, aninhamento, contas, camadas e mistura de cores.
- O Sass ainda ganha em laços, mixins com parâmetros, módulos e breakpoints com nome.
- Projeto novo e pequeno: comece com CSS.
- Projeto que já usa Sass: atualize, e não reescreva por moda.

## cheat-sheet-de-sass
- Uma página de consulta: comandos, sintaxe, módulos e trocas do Sass 2.
- Na dúvida entre dois recursos, use a tabela "qual usar".

## tres-marcas-em-sass
- A biblioteca gera o CSS de um café, de uma livraria e de um pet shop com os mesmos componentes.
- Cada marca escreve sete valores, e o Sass calcula os outros.
- Marca incompleta ou texto que não se lê param a compilação, antes de chegar a alguém.
- O mesmo código gera uma folha por marca ou uma folha só com variáveis CSS.

## tres-marcas-em-sass-arquitetura
- O núcleo só faz contas e não escreve nenhuma linha de CSS.
- Os componentes pedem valores ao tema e não sabem que marca estão vestindo.
- Quem usa a biblioteca enxerga três nomes, e o resto fica escondido.
- A ordem do primeiro @forward decide se a marca chega a tempo.

## tres-marcas-em-sass-contrato
- O contrato lista sete nomes e o tipo de cada um.
- Todos os problemas aparecem juntos, em vez de um por compilação.
- Nome desconhecido também é erro, porque quase sempre é um nome digitado errado.
- O que dá para calcular a marca não precisa informar.

## tres-marcas-em-sass-cores
- O contraste é uma conta com a luz das duas cores, e o Sass sabe fazê-la.
- Sobre qualquer cor, preto puro ou branco puro sempre passa do mínimo de 4,5.
- Quando a cor da marca não se lê como texto, uma busca acha o tom legível mais próximo.
- Cortar a distância ao meio chega à resposta em dez contas.

## tres-marcas-em-sass-componentes
- Carregar um componente não escreve nada, porque ele é um mixin à espera de ser chamado.
- As variantes do botão vêm de um mapa, e uma variante nova é uma linha.
- O anel de foco é um mixin só, e todo componente o recebe igual.
- Nenhum componente conhece uma cor ou uma marca.

## tres-marcas-em-sass-valor-ou-variavel
- O Sass decide durante a compilação, e a variável CSS decide na tela da pessoa.
- Com uma marca, a função token devolve o valor; com várias, devolve a variável.
- Os componentes não mudam nenhuma linha entre um caso e outro.
- Um teste compara as duas saídas, propriedade por propriedade.

## tres-marcas-em-sass-desempenho
- Regras repetidas encolhem muito com gzip, então a economia na rede é menor do que parece.
- O sass-embedded perde do sass quando liga e desliga a cada folha, e ganha quando fica ligado.
- A busca que corta ao meio fez o trabalho em cerca de um quinto do tempo.
- No navegador, as três formas de publicar ficaram praticamente empatadas.

## tres-marcas-em-sass-testes-e-entrega
- Uma função do Sass se testa compilando uma linha de CSS e lendo o valor.
- Sortear entradas acha casos que ninguém pensaria em escrever.
- O teste mais importante prova que as duas saídas pintam a mesma página.
- A construção compila tudo antes de apagar a versão anterior.
