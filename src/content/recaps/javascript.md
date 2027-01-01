## o-que-e-javascript
- JavaScript é a linguagem de programação que todo navegador entende.
- HTML é a estrutura, CSS é a aparência e JavaScript é o comportamento.
- Quem executa o código é um motor, como o V8.
- O ambiente em volta do motor decide o que o programa alcança: tela, arquivos, rede.
- Java e JavaScript são linguagens diferentes, apesar do nome.

## historia-do-javascript
- O JavaScript nasceu em 1995, em dez dias, dentro do Netscape.
- ECMAScript é o nome oficial das regras; JavaScript é o nome popular.
- ES6 e ES2015 são a mesma versão, a maior mudança da linguagem.
- Desde 2015 sai uma versão por ano, decidida pelo comitê TC39.
- Código antigo continua funcionando: a web não pode quebrar.

## primeiro-programa-em-javascript
- O jeito mais rápido é a aba Console do navegador, com a tecla F12.
- Em uma página, o código vai dentro da tag script.
- Com o Node.js, salve em um arquivo e rode com node nome.js.
- `console.log` mostra um valor; é o seu melhor amigo no começo.

## entrada-e-saida-em-javascript
- No navegador, `prompt` pergunta, `confirm` pede sim ou não e `alert` avisa.
- Os três param a página até a pessoa responder.
- No Node.js, use o módulo readline ou os argumentos do comando.
- Tudo que se digita chega como texto, mesmo que pareça um número.

## a-tag-script
- Sem atributo, a tag script para a montagem da página enquanto baixa e roda.
- `defer` baixa em paralelo e roda no fim, na ordem escrita.
- `async` roda assim que chega, em qualquer ordem.
- `type="module"` já se comporta como defer e permite import.
- Na dúvida, use `type="module"` ou `defer`.

## sintaxe-do-javascript
- Uma instrução é uma ordem completa.
- As chaves agrupam várias instruções em um bloco.
- Uma expressão é todo trecho que produz um valor.
- Maiúsculas e minúsculas fazem diferença.
- Espaços e recuos são para as pessoas; o motor quase não liga.

## ponto-e-virgula-automatico
- O motor coloca pontos e vírgulas que faltam, na maioria das quebras de linha.
- Uma linha que começa com parêntese ou colchete gruda na anterior.
- `return` sozinho na linha devolve undefined.
- Com ou sem ponto e vírgula, escolha um estilo e deixe o formatador cuidar.

## nomes-de-variaveis-em-javascript
- Um nome usa letras, números, sublinhado e cifrão, e não começa com número.
- Palavras como class, return e new já têm dono.
- Variáveis e funções: camelCase. Classes: PascalCase.
- Um bom nome diz o que há dentro, sem precisar de comentário.

## comentarios-e-strict-mode
- Duas barras comentam até o fim da linha; barra e asterisco, várias linhas.
- Comente o porquê, não o que a linha já diz.
- O modo estrito transforma descuidos silenciosos em erros.
- Módulos e classes já ligam o modo estrito sozinhos.

## o-objeto-global-globalthis
- O objeto global guarda o que existe em toda parte: console, setTimeout, Math.
- No navegador ele é o window; no Node.js, o global.
- `globalThis` funciona nos dois.
- Guardar coisas suas ali causa colisão de nomes.

## compatibilidade-polyfill-e-baseline
- Um polyfill acrescenta uma função que falta no navegador.
- A transpilação reescreve sintaxe nova em sintaxe antiga.
- Sintaxe nova não tem polyfill: o navegador antigo nem consegue ler.
- O selo Baseline diz se um recurso já funciona em todos os principais navegadores.

## onde-pesquisar-javascript
- A MDN é a documentação mais confiável para JavaScript, HTML e CSS.
- Leia nesta ordem: o exemplo, os parâmetros, o valor de retorno.
- Colchetes na sintaxe indicam o que é opcional.
- Pesquise a mensagem de erro sem os nomes do seu projeto.

## var-let-e-const
- Comece sempre por const.
- Troque para let quando o valor precisar mudar.
- Evite var: ela vaza para fora do bloco.
- const trava o nome, não o conteúdo de uma lista ou objeto.

## strings-e-template-literals
- Texto vai entre aspas simples, duplas ou crases.
- Com crases, `${valor}` encaixa qualquer valor na frase.
- Crases também aceitam texto de várias linhas.
- Uma string nunca muda: todo método devolve outra.

## metodos-de-string-em-javascript
- `trim` limpa as pontas; `toLowerCase` iguala maiúsculas.
- `includes` responde se existe; `indexOf` diz onde.
- `slice` corta; `split` separa em lista.
- `replace` troca a primeira; `replaceAll`, todas.

## tagged-templates
- Uma função colada antes da crase recebe os textos e os valores separados.
- Serve para tratar cada valor antes de ele entrar na frase.
- Bibliotecas usam para HTML, CSS e consultas de banco.
- `String.raw` já vem pronta e mantém as barras como estão.

## unicode-e-emojis-em-javascript
- Cada caractere do mundo tem um número no catálogo Unicode.
- `length` conta pedaços de 16 bits, não letras; um emoji vale 2 ou mais.
- O mesmo acento pode ser gravado de dois jeitos; `normalize` os iguala.
- Para contar o que a pessoa vê, use `Intl.Segmenter`.

## numeros-nan-infinity-e-bigint
- Inteiros e quebrados são o mesmo tipo: number.
- `NaN` é o resultado de uma conta que não faz sentido.
- NaN não é igual a nada, nem a ele mesmo; use `Number.isNaN`.
- Acima de 9 quatrilhões, o number perde a exatidão; use BigInt.

## por-que-0-1-mais-0-2
- Em base 2, 0,1 é uma dízima infinita, como 1/3 na nossa.
- O computador corta a dízima, e sobra um erro minúsculo.
- Dinheiro se guarda em centavos, com números inteiros.
- Para comparar decimais, veja se a diferença é muito pequena.

## converter-e-formatar-numeros-em-javascript
- `Number` exige que o texto inteiro seja um número.
- `parseInt` lê até onde dá e ignora o resto.
- A vírgula brasileira precisa virar ponto antes.
- Para mostrar, use `toFixed` ou `Intl.NumberFormat`.

## math-em-javascript
- `round` vai ao mais próximo, `floor` desce, `ceil` sobe, `trunc` corta.
- `Math.max` e `Math.min` recebem números soltos; use `...lista`.
- `Math.random` devolve de 0 até quase 1; multiplique e arredonde para baixo.
- Para senhas e códigos, use a Web Crypto, não o Math.random.

## null-e-undefined
- `undefined` é o vazio automático: ninguém preencheu.
- `null` é o vazio de propósito: alguém disse que não há.
- Ler uma propriedade de qualquer um dos dois derruba o programa.
- `x == null` é verdadeiro para os dois, e só para eles.

## typeof-em-javascript
- `typeof` devolve um texto com o nome do tipo.
- Para null ele responde object, um defeito de 1995.
- Para lista ele também responde object; use `Array.isArray`.
- Para números, confira também se não é NaN.

## primitivos-e-objetos-involucro
- Os primitivos são sete: string, number, bigint, boolean, undefined, null e symbol.
- Todo o resto é objeto.
- Ao usar um ponto em um texto, a linguagem o embrulha por um instante.
- Nunca use new String, new Number ou new Boolean.

## conversao-e-coercao-em-javascript
- Converter é você trocar o tipo; coerção é a linguagem trocar sozinha.
- `+` com um texto cola; os outros sinais transformam em número.
- Converta você mesmo com Number, String e Boolean.
- Se os tipos já chegam certos, a coerção não assusta.

## valor-e-referencia-em-javascript
- Números, textos e booleanos são copiados de verdade.
- Objetos e listas: o que se copia é o endereço.
- Dois nomes podem apontar para a mesma lista, e mudar por um aparece no outro.
- Para uma cópia nova, use os três pontos ou structuredClone.

## comparar-objetos-e-arrays
- `===` entre objetos pergunta se é o mesmo endereço.
- Para listas de valores, compare tamanho e item a item.
- Para objetos com outros dentro, use uma função pronta.
- Comparar por JSON falha com ordem trocada, datas e undefined.

## operadores-aritmeticos-em-javascript
- São seis sinais: soma, subtração, multiplicação, divisão, resto e potência.
- O resto responde se é par, e quem é o próximo da fila.
- Um igual guarda; não compara.
- `total += 5` é o mesmo que `total = total + 5`.

## incremento-e-decremento
- `x++` soma um, `x--` tira um.
- Sozinho na linha, antes ou depois dá no mesmo.
- Dentro de outra conta, x++ entrega o valor antigo; ++x, o novo.
- Na dúvida, escreva `x += 1` em uma linha só dele.

## comparacao-em-javascript
- Um igual guarda, três iguais comparam.
- `===` exige mesmo valor e mesmo tipo.
- `==` troca os tipos antes de comparar e traz surpresas.
- Textos com número dentro se comparam letra por letra.

## object-is-em-javascript
- `Object.is` só difere do === em dois casos: NaN e zero negativo.
- Com ele, NaN é igual a NaN.
- `includes`, Map e Set também encontram NaN; `indexOf` não.
- Você raramente o escreve, mas bibliotecas como o React o usam por dentro.

## operadores-logicos-e-curto-circuito
- `&&` exige as duas; `||` aceita uma; `!` inverte.
- A leitura para assim que a resposta está decidida.
- Os dois devolvem um dos valores, e não sempre true ou false.
- Para valor padrão, prefira ?? a ||.

## truthy-e-falsy
- Só oito valores contam como não; decore esses.
- Todo o resto conta como sim, até lista vazia e o texto "0".
- Para lista vazia, pergunte pelo length.
- Quando zero for uma resposta válida, compare com null.

## operador-ternario
- A forma é pergunta ? se sim : se não.
- Ele entrega um valor, por isso cabe dentro de um texto ou de um const.
- Serve para escolher entre dois valores, não para dar ordens.
- Ternário dentro de ternário é sinal de trocar por if.

## nullish-coalescing-e-optional-chaining
- `?.` para o caminho quando encontra null ou undefined, e devolve undefined.
- `??` oferece um valor quando o da esquerda está ausente.
- Zero e texto vazio não são ausência: o ?? os respeita.
- Use ?. só onde faltar é normal, para não esconder defeito.

## atribuicao-logica-em-javascript
- `x ??= v` guarda só se x estiver ausente.
- `x ||= v` guarda se x valer como não, e isso inclui zero.
- `x &&= v` guarda só se x valer como sim.
- O lado direito nem é calculado quando não precisa.

## spread-e-rest
- Espalhar (spread) abre uma lista ou objeto em pedaços.
- Recolher (rest) junta os pedaços que sobraram em uma lista.
- À direita do igual ou em uma chamada, espalha; à esquerda ou nos parâmetros, recolhe.
- Em objetos, o que vem depois vence.

## precedencia-de-operadores-em-javascript
- Multiplicação antes de soma, comparação depois das contas, E antes de OU.
- Parênteses vencem tudo.
- Com a mesma força, quase todos andam da esquerda para a direita.
- Não decore a tabela: ponha parênteses.

## operadores-bit-a-bit-em-javascript
- Todo número inteiro é uma fileira de zeros e uns.
- `&` confere, `|` liga, `^` inverte, `~` troca todos.
- Servem para guardar várias opções de sim ou não em um número.
- No number, trabalham com 32 bits e cortam o resto.

## delete-in-void-e-virgula
- `delete` tira uma propriedade de um objeto.
- `in` pergunta se uma chave existe, mesmo com valor undefined.
- `void` joga o resultado fora e devolve undefined.
- A vírgula faz tudo em ordem e entrega só o último.

## switch-em-javascript
- Compara um valor com cada case, usando três iguais.
- Sem break, a execução escorrega para o case seguinte.
- `default` cobre o que ninguém previu.
- Dentro de uma função, return no lugar do break evita esquecimento.

## trocar-ifs-por-objeto-ou-map
- Uma escada de ifs que só troca um valor por outro é uma tabela disfarçada.
- O objeto guarda os pares; `??` cuida do que não está lá.
- Os valores da tabela podem ser funções.
- Com nomes vindos de fora, prefira Map ou Object.hasOwn.

## for-of-e-for-in
- `for...of` entrega os valores de uma lista.
- `for...in` entrega os nomes das chaves de um objeto.
- Não use for...in em listas: os índices chegam como texto.
- Para objeto, `Object.entries` com for...of é mais claro.

## while-e-do-while
- Use while quando não souber o número de voltas.
- `while` pergunta antes; `do...while` faz uma vez e depois pergunta.
- Algo dentro do laço precisa mudar a condição.
- Um laço que nunca termina trava a página inteira.

## break-continue-e-labels
- `break` encerra o laço; `continue` pula para a próxima volta.
- Não funcionam dentro de forEach.
- Uma label dá nome ao laço de fora, para o break saber qual parar.
- Muitas vezes uma função com return resolve melhor.

## retorno-antecipado-em-javascript
- Confira os problemas primeiro e saia da função.
- O caminho principal fica sem recuo e no fim.
- Cada guarda trata de um problema só e diz qual foi.
- Evita ifs dentro de ifs dentro de ifs.

## arrow-functions-e-function
- A seta é mais curta e devolve sozinha quando é uma expressão só.
- A seta não tem this próprio: usa o de quem está em volta.
- A seta não serve com new e não tem arguments.
- Regra prática: seta para callbacks, function para métodos de objeto.

## declaracao-expressao-e-funcao-anonima
- Declaração começa com a palavra function e pode ser usada antes de aparecer.
- Expressão é uma função guardada em uma variável; só existe depois da linha.
- Função anônima é a que não tem nome próprio.
- Função é um valor: cabe em variável, lista e objeto.

## parametros-padrao-e-rest
- O valor padrão entra quando o argumento é undefined, e só nesse caso.
- `...nome` recolhe todos os argumentos que sobraram em uma lista.
- Com um objeto de opções, a ordem deixa de importar.
- Ponha `= {}` no fim para a função aceitar ser chamada sem nada.

## o-objeto-arguments
- `arguments` guarda tudo o que foi passado na chamada.
- Parece uma lista, mas não é: falta map, filter e companhia.
- Não existe em arrow functions.
- Em código novo, use `...args`.

## hoisting-e-zona-morta-temporal
- Antes de rodar, o motor anota todos os nomes do trecho.
- Declaração de função já pode ser usada desde o começo.
- var existe cedo, com valor undefined.
- let, const e class existem, mas tocar neles antes da linha dá erro.

## contexto-de-execucao-e-ambiente-lexico
- Cada chamada ganha uma mesa de trabalho nova: o contexto.
- Os nomes são procurados de dentro para fora.
- O que vale é onde a função foi escrita, não onde foi chamada.
- Se ninguém tem o nome, aparece "is not defined".

## closures-em-lacos
- Com var, todas as funções dividem a mesma variável.
- Quando elas rodam, o laço já acabou, e o valor é o último.
- Com let, cada volta ganha uma variável nova.
- É uma pergunta muito comum em entrevistas.

## funcoes-de-ordem-superior
- Recebem uma função, devolvem uma função, ou as duas coisas.
- map, filter e addEventListener são de ordem superior.
- Separam o que se repete do que muda.
- Uma função que devolve outra serve de fábrica.

## iife-em-javascript
- É uma função que se chama assim que nasce.
- Servia para criar uma área privada, antes de existirem let e módulos.
- Hoje um bloco ou um módulo faz o mesmo.
- Ainda é útil para usar await onde ele não é aceito.

## o-valor-de-this
- this é decidido na hora da chamada, e não na escrita.
- Olhe o que está à esquerda do ponto: é o this.
- Sem ponto, this é undefined no modo estrito.
- Arrow functions não têm this: usam o de fora.
- Passar um método adiante sem o dono faz ele perder o this.

## call-apply-e-bind
- `call` chama agora, com os argumentos separados por vírgula.
- `apply` chama agora, com os argumentos em uma lista.
- `bind` não chama: devolve uma função nova, com o dono fixo.
- Hoje o spread substitui quase todo uso do apply.

## adicionar-e-remover-itens-em-arrays
- push e pop trabalham no fim; unshift e shift, no começo.
- splice tira, põe ou troca em qualquer posição.
- Todos alteram a lista original.
- push devolve o novo tamanho, e pop devolve o item que saiu.

## criar-arrays-em-javascript
- Para valores conhecidos, use colchetes.
- `Array.from({ length: n }, f)` fabrica n itens com uma função.
- `fill` repete o mesmo valor em todas as posições.
- new Array(3) cria buracos, que map e forEach pulam.
- Não use fill com um objeto: todos serão o mesmo.

## slice-concat-join-indexof-e-at
- `slice(a, b)` copia um pedaço; o fim não entra.
- `at(-1)` pega o último.
- `concat` junta listas e devolve outra.
- `join` cola os itens em um texto.
- `indexOf` diz a posição, ou -1.

## map-filter-e-reduce
- map transforma cada item; o tamanho não muda.
- filter escolhe; os itens não mudam.
- reduce junta tudo em um valor só.
- Os três devolvem algo novo e não tocam na lista original.
- Sempre dê ao reduce um valor inicial.

## flat-e-flatmap
- `flat` abre um andar de listas dentro de listas.
- `flat(Infinity)` abre todos.
- `flatMap` faz o map e abre um andar.
- Com flatMap, devolver lista vazia faz o item sumir.

## foreach-ou-for
- forEach executa uma função por item e devolve undefined.
- Não dá para parar no meio.
- Ele não espera por await.
- for...of faz tudo isso; use-o na dúvida.

## find-some-every-e-includes
- find devolve o primeiro item que passa no teste, ou undefined.
- some responde se existe algum; every, se são todos.
- includes procura um valor exato.
- Todos param assim que sabem a resposta.

## ordenar-arrays-com-sort
- Sem função, sort compara tudo como texto.
- Para números, `(a, b) => a - b`; para decrescente, `b - a`.
- Para nomes, `a.localeCompare(b, 'pt-BR')`.
- sort altera a lista; toSorted devolve outra.

## metodos-que-nao-alteram-o-array
- toSorted, toReversed e toSpliced são cópias que já vêm mudadas.
- `with(posição, valor)` troca um item em uma cópia.
- A lista original não muda.
- Chegaram em 2023 e estão em todos os navegadores atuais.

## desestruturacao-em-javascript
- Com chaves, tira pelo nome; com colchetes, pela posição.
- Dá para renomear, dar valor padrão e recolher o resto.
- Em parâmetros, mostra logo o que a função usa.
- Desestruturar null ou undefined dá erro.

## atalhos-de-objeto-e-chaves-computadas
- Se a variável tem o nome da chave, escreva uma vez só.
- Colchetes na chave usam o valor de uma variável como nome.
- Métodos dispensam a palavra function.
- Três pontos com uma condição incluem uma chave só às vezes.

## object-keys-values-e-entries
- keys dá os nomes, values os valores e entries os pares.
- Com entries você usa map e filter em objetos.
- fromEntries fecha os pares de volta em um objeto.
- O tamanho de um objeto é `Object.keys(obj).length`.

## agrupar-com-object-groupby
- Recebe a lista e uma função que diz o nome do monte.
- Devolve um objeto em que cada chave é um monte.
- Map.groupBy aceita chaves que não são texto.
- Para contar ou somar, agrupe e depois transforme.

## copia-rasa-e-copia-profunda
- A cópia rasa duplica só a primeira camada.
- O que está dentro continua compartilhado.
- `structuredClone` copia até o fundo, inclusive datas e mapas.
- Ela não copia funções nem a classe do objeto.

## map-e-set-em-javascript
- Set não aceita repetidos.
- Map liga uma chave a um valor, e a chave pode ser qualquer coisa.
- Os dois sabem o tamanho e mantêm a ordem de chegada.
- Procurar neles é rápido mesmo com milhares de itens.

## operacoes-de-conjunto-em-javascript
- union junta; intersection fica com o que é comum.
- difference fica com o que só o primeiro tem.
- symmetricDifference fica com o que não é comum.
- isSubsetOf pergunta se um cabe inteiro no outro.
- Todos devolvem um Set novo.

## weakmap-e-weakset
- A chave precisa ser um objeto.
- Não impede que o objeto seja descartado da memória.
- Não tem size nem dá para percorrer.
- Serve para guardar anotações sobre objetos que não são seus.

## json-parse-e-stringify
- JSON é um formato de texto para guardar e enviar dados.
- stringify empacota o objeto em texto; parse desempacota.
- Datas viram texto, e funções e undefined somem.
- JSON inválido lança erro: proteja com try/catch.

## datas-em-javascript
- Por dentro, Date é um número de milissegundos desde 1970.
- Os meses do Date começam em zero: janeiro é 0.
- Guarde e envie no formato ISO, em UTC.
- Para mostrar, use Intl.DateTimeFormat.
- Para calcular, prefira o Temporal.

## temporal-na-pratica
- Há um tipo para cada ideia: só data, só hora, instante, data com fuso.
- Os meses vão de 1 a 12.
- Somar e subtrair devolvem um objeto novo.
- until e since dizem a distância entre duas datas.
- Onde o navegador não tem, existe polyfill.

## intl-moeda-numero-e-plural
- Intl já vem na linguagem e conhece os costumes de cada idioma.
- NumberFormat: dinheiro, porcentagem, números curtos.
- ListFormat escreve "a, b e c"; RelativeTimeFormat, "há 3 dias".
- Crie o formatador uma vez e reutilize.

## expressoes-regulares-em-javascript
- Uma regex descreve um formato, como "cinco números, um traço e três números".
- Vai entre barras; `test` responde sim ou não.
- `^` é o começo e `$` o fim; sem eles, vale qualquer pedaço.
- Para textos exatos, includes é mais claro.

## regex-grupos-flags-e-lookaround
- Parênteses guardam o pedaço encontrado; com nome, fica mais claro.
- As letras depois da barra mudam o modo: i ignora maiúsculas, g procura todas.
- Lookahead espia o que vem depois sem incluir na resposta.
- Um `?` depois do sinal de repetição faz a busca levar o mínimo.

## regex-com-replace-e-matchall
- `matchAll` dá todas as ocorrências com os grupos.
- No texto novo, `$<nome>` usa o grupo encontrado.
- `replace` aceita uma função que calcula a troca.
- As duas pedem a flag g para pegar todas.

## regex-lenta-e-retrocesso
- Quando não encaixa, o motor volta e tenta outras divisões.
- Repetição dentro de repetição faz as tentativas dobrarem a cada letra.
- A cura é deixar um caminho só para cada texto.
- Limite também o tamanho do texto que chega de fora.

## exportacao-nomeada-e-padrao
- Exportação nomeada: vários por arquivo, importados com chaves.
- Exportação padrão: uma por arquivo, importada sem chaves e com o nome que você quiser.
- Com nomes, o editor acha e renomeia tudo sozinho.
- O caminho leva a extensão quando não há bundler.

## import-dinamico-em-javascript
- import() é uma expressão que devolve uma Promise.
- O arquivo só é buscado quando a linha roda.
- Serve para partes pesadas e pouco usadas.
- O caminho pode ser calculado, com cuidado.

## import-circular-e-ligacoes-vivas
- O import liga ao original, e não a uma cópia.
- Quem importa pode ler, mas não pode trocar o valor.
- Em um ciclo, um dos dois roda antes de o outro estar pronto.
- A cura é mover o que é comum para um terceiro arquivo.

## importar-json-em-javascript
- Para importar JSON, escreva `with { type: 'json' }`.
- A etiqueta garante que o arquivo é dado, e não programa.
- Só existe a exportação padrão: o objeto inteiro.
- Imagens e estilos dependem do bundler.

## import-maps
- O navegador não sabe onde fica um nome solto, como "sabores".
- O import map é uma lista de nomes e endereços na página.
- Ele precisa vir antes do primeiro módulo.
- Permite usar bibliotecas sem bundler.

## commonjs-e-es-modules
- CommonJS usa require e module.exports; é o antigo do Node.js.
- ES Modules usa import e export; é o padrão da linguagem.
- O type do package.json decide como o Node.js lê os arquivos .js.
- .mjs é sempre o novo, e .cjs é sempre o antigo.
- Em projeto novo, use ES Modules.

## npm-e-package-json
- npm baixa bibliotecas prontas para a pasta node_modules.
- O package.json lista o que o projeto usa.
- dependencies vai para quem usa; devDependencies só para quem desenvolve.
- A pasta node_modules não vai para o Git: `npm install` refaz tudo.

## versoes-semanticas-e-lock
- Maior.menor.correção: quebra, novidade, conserto.
- O circunflexo aceita novidades, mas não aceita quebras.
- O lock guarda a versão exata de cada peça.
- npm ci instala exatamente o lock; use no servidor.

## scripts-do-npm-e-npx
- Os comandos do projeto ficam em scripts, no package.json.
- `npm run nome` executa; start e test dispensam o run.
- pre e post rodam antes e depois sozinhos.
- Argumentos extras vão depois de dois traços.
- npx roda a ferramenta do projeto ou baixa uma vez só.

## bundlers-vite-rollup-e-esbuild
- O bundler segue os imports e junta tudo em poucos arquivos.
- Também encolhe, traduz e dá nomes que ajudam o cache.
- Vite é a escolha comum para aplicações; Rollup, para bibliotecas.
- O que vai ao ar é a pasta dist, e não o seu código original.

## tree-shaking-e-sideeffects
- O bundler balança a árvore, e as folhas soltas caem.
- Só funciona bem com import e export.
- Código que roda ao ser importado não pode ser jogado fora.
- sideEffects false no package.json avisa que é seguro.

## babel-alvo-e-browserslist
- Transpilar é reescrever a sintaxe nova com a antiga.
- O alvo diz até que ano da linguagem você precisa voltar.
- browserslist é a lista de navegadores que o projeto atende.
- Transpilar não cria funções que faltam: isso é papel do polyfill.

## como-organizar-pastas-em-javascript
- Comece com poucos arquivos e divida quando incomodar.
- Junte o que muda junto: pastas por assunto.
- As regras do negócio não importam nada de tela nem de rede.
- Nomes de arquivo em minúsculas, com traços.

## publicar-um-pacote-no-npm
- O campo exports diz o que os outros podem importar.
- O campo files diz o que vai no pacote.
- Confira com `npm pack --dry-run` antes de publicar.
- Uma versão publicada não pode ser trocada por outra igual.

## por-que-orientar-a-objetos-em-javascript
- Um objeto junta dados e as ações que mexem neles.
- A classe é o molde; o objeto é a peça que saiu do molde.
- As quatro ideias são abstração, encapsulamento, herança e polimorfismo.
- Ela ajuda quando há estado que muda e regras para proteger.

## abstracao-em-javascript
- Abstrair é oferecer poucos botões e esconder a máquina.
- Quem usa pensa no "o quê"; quem escreve cuida do "como".
- Os nomes devem falar a língua de quem usa.
- Uma boa abstração deixa trocar o interior sem quebrar ninguém.

## encapsulamento-em-javascript
- Os dados ficam dentro, e só os métodos mexem neles.
- As regras moram em um lugar só.
- Em classes, o # torna o campo privado de verdade.
- Closures fazem o mesmo sem classe.

## heranca-em-javascript
- A classe filha recebe as propriedades e os métodos da mãe.
- Use quando a frase "X é um Y" for verdadeira sempre.
- Um nível ajuda; quatro níveis atrapalham.
- Na dúvida, prefira montar com peças, que é a composição.

## polimorfismo-em-javascript
- O pedido é igual; a resposta depende de quem recebe.
- Troca uma pilha de ifs por um método com o mesmo nome.
- Um tipo novo entra sem mexer no código que usa.
- No JavaScript, importa ter o método, e não a classe.

## criar-objetos-em-javascript
- Um só? Chaves, que é o objeto literal.
- Vários parecidos? Uma função que devolve um objeto.
- Muitos, com métodos e regras? Uma classe.
- Object.create escolhe de quem o objeto herda.

## propriedades-metodos-e-this
- Propriedade é um dado; método é uma função guardada no objeto.
- Dentro do método, this é quem está antes do ponto na chamada.
- Ponto para nomes fixos; colchetes para nomes em variáveis.
- Método solto perde o this.

## getters-e-setters-em-objetos
- get roda quando alguém lê a propriedade.
- set roda quando alguém escreve nela.
- Quem usa não põe parênteses.
- Bons para valores calculados e para conferir o que entra.

## descritores-de-propriedade
- Toda propriedade tem três chaves: pode mudar, aparece nas listas, pode ser reconfigurada.
- As que você escreve com chaves nascem com as três ligadas.
- Com defineProperty, nascem desligadas.
- Raro no dia a dia; comum dentro de bibliotecas.

## object-freeze-seal-e-preventextensions
- const trava a variável, e não o objeto.
- freeze não deixa mudar, pôr nem tirar.
- seal deixa mudar o que já existe.
- A trava vale só para a primeira camada.

## tostring-valueof-e-tojson
- Sem ajuda, um objeto vira "[object Object]".
- toString diz como ele fica em texto.
- valueOf diz quanto ele vale em contas.
- toJSON diz o que vai quando for enviado.

## a-ordem-das-propriedades
- Chaves que parecem números inteiros vêm primeiro, em ordem crescente.
- Depois vêm os textos, na ordem em que foram criados.
- Os símbolos ficam por último.
- Se a ordem importa, use lista ou Map.

## o-que-e-o-prototype
- Todo objeto tem um apoio, chamado protótipo.
- Se o objeto não tem algo, o JavaScript procura no apoio.
- É assim que uma lista tem `map` sem ninguém escrevê-lo.
- Escrever cria a propriedade no próprio objeto, e não no apoio.

## a-cadeia-de-prototipos
- O protótipo também tem protótipo, e assim se forma uma escada.
- A busca para no primeiro degrau que tem a resposta.
- No topo está Object.prototype; depois dele, null.
- Se ninguém tem, o resultado é undefined.

## funcoes-construtoras-e-new
- new cria um objeto vazio, liga o apoio, roda a função e devolve o objeto.
- Os métodos vão no prototype, para todos dividirem.
- Por costume, o nome começa com letra maiúscula.
- Hoje se escreve class; este jeito aparece em código antigo.

## propriedade-propria-e-herdada
- Própria é do objeto; herdada vem do apoio.
- `Object.hasOwn(obj, chave)` responde só pelas próprias.
- O operador `in` responde pelas duas.
- Ao usar chaves vindas de fora, prefira Map ou hasOwn.

## nao-alterar-prototipos-nativos
- Mexer no apoio de todos atinge código que não é seu.
- A linguagem pode ganhar um método com o mesmo nome e outro comportamento.
- Uma função solta resolve sem risco.
- A exceção é o polyfill, que segue a especificação.

## class-e-constructor
- class define o molde; new cria o objeto.
- O constructor roda uma vez, no nascimento.
- Os métodos ficam divididos entre todos os objetos.
- A classe só existe depois da linha em que foi escrita.

## campos-publicos-e-privados-em-javascript
- Campos são escritos direto no corpo da classe, com valor inicial.
- Com # na frente, só a própria classe enxerga.
- O # faz parte do nome e precisa ser declarado.
- Métodos também podem ser privados.

## metodos-e-campos-estaticos
- static pertence à classe; chama-se com o nome dela.
- Os objetos criados não enxergam o que é estático.
- Uso mais comum: criar objetos por outros caminhos.
- Se a classe só tem estáticos, um módulo resolve melhor.

## blocos-static-e-new-target
- O bloco static roda uma vez, quando a classe é criada.
- Serve para montar campos estáticos que exigem mais de uma linha.
- new.target diz qual classe foi chamada com new.
- Os dois são raros; saiba reconhecer.

## getters-e-setters-em-classes
- O par clássico: campo privado com um get público.
- O setter confere antes de guardar.
- Ficam no protótipo, e por isso não aparecem no JSON.
- Não crie get e set para tudo por hábito.

## classes-por-baixo-dos-panos
- A classe é uma função, e os métodos vão para o prototype.
- Os campos viram propriedades de cada objeto.
- extends cria dois fios: um entre objetos, outro entre as classes.
- Campos com # não têm equivalente na escrita antiga.

## extends-e-super
- extends liga a filha à mãe.
- No constructor da filha, chame super antes de usar this.
- super.metodo() usa a versão da mãe.
- Sem constructor escrito, a filha usa o da mãe.

## sobrescrita-de-metodos-em-javascript
- Escreva na filha um método com o mesmo nome.
- Quem usa chama igual, e a versão da filha responde.
- Use super para aproveitar a versão da mãe.
- A filha deve cumprir a mesma promessa.

## instanceof-em-javascript
- instanceof procura o protótipo da classe na cadeia do objeto.
- Vale também para as classes mães.
- Para listas use Array.isArray; para erros, Error.isError.
- Falha entre janelas diferentes da página.

## herdar-de-array-error-e-map
- Com class, dá para herdar dos tipos da linguagem.
- Com Error é o costume, e funciona muito bem.
- Com Array, métodos como map devolvem a sua classe.
- Guardar uma lista dentro costuma ser melhor do que ser uma lista.

## classes-abstratas-em-javascript
- O JavaScript não tem a palavra abstract.
- Dá para imitar com new.target e um erro nos métodos vazios.
- O erro só aparece quando o programa roda.
- O TypeScript confere isso antes.

## duck-typing-em-javascript
- Se ele tem o método pedido, serve.
- A linguagem inteira funciona assim: for...of, await, JSON.
- Confira o que você precisa, e não a classe.
- A promessa fica implícita: escreva-a na documentação ou nos tipos.

## composicao-no-lugar-da-heranca-em-javascript
- Herança diz "é um"; composição diz "tem um".
- Com peças, você leva só o que precisa.
- Dá para trocar uma peça com o programa rodando.
- Herança continua boa para famílias pequenas e estáveis.

## mixins-em-javascript
- Mixin é um punhado de métodos para juntar a qualquer classe.
- A forma moderna é uma função que recebe uma classe e devolve outra.
- Nomes iguais se atropelam em silêncio.
- Com mais de dois, prefira guardar a peça dentro.

## delegacao-em-javascript
- O objeto guarda um ajudante e repassa o pedido.
- Você escolhe quais métodos aparecem para fora.
- Trocar o ajudante não muda quem usa.
- Não confunda com delegação de eventos, que é outro assunto.

## injecao-de-dependencia-em-javascript
- Receba pelo parâmetro o que pode mudar: banco, relógio, rede.
- O valor padrão mantém o uso confortável.
- Nos testes, entregue uma versão de mentira.
- Um arquivo na entrada do programa monta tudo.

## responsabilidade-unica-em-classes
- Pergunte: quem pediria uma mudança aqui?
- Se são pessoas diferentes, são classes diferentes.
- Um "e" na descrição é a pista mais rápida.
- Dividir demais também atrapalha.

## quando-uma-funcao-resolve
- Classe com constructor e um método é uma função disfarçada.
- Sem estado que muda, não há o que proteger.
- Um módulo já agrupa funções e esconde detalhes.
- Comece pela função; suba para a classe quando pedir.

## sinais-de-alerta-em-classes
- Classe-deus: sabe tudo e faz tudo.
- Herança profunda: quatro arquivos para entender um método.
- Método invejoso: usa mais os dados dos outros do que os seus.
- Trate um sintoma por vez, com testes.

## solid-no-javascript
- S: um assunto por peça.
- O: acrescentar sem reabrir o que funciona.
- L: a filha cumpre a promessa da mãe.
- I: peça só o que você usa.
- D: dependa do combinado, e não do produto.

## factory-e-builder-em-javascript
- Factory: peça pelo nome e receba o objeto certo.
- Builder: junte as partes aos poucos e feche no fim.
- Em JavaScript, a factory costuma ser uma função com uma tabela.
- Um objeto de opções substitui a maioria dos builders.

## singleton-em-javascript
- Um módulo é executado uma vez só; todos recebem o mesmo.
- Exportar um objeto pronto já é um singleton.
- Para criar só no primeiro uso, guarde em uma variável do módulo.
- Estado único escondido complica os testes.

## strategy-em-javascript
- Cada regra vira uma função com a mesma entrada e a mesma saída.
- Uma tabela liga o nome à função.
- Regra nova é uma linha nova, sem mexer no resto.
- Você já usa: a função do sort é uma estratégia.

## observer-e-eventtarget
- Quem se interessa se inscreve; quem muda avisa a todos.
- Os dois lados não se conhecem.
- EventTarget já traz isso no navegador e no Node.js.
- Quem entra na lista precisa poder sair.

## decorator-e-adapter-em-javascript
- Decorator: por fora é igual, e faz algo a mais.
- Adapter: por dentro é igual, e o formato de fora muda.
- Com funções, os dois cabem em poucas linhas.
- A ordem dos decorators muda o resultado.

## command-em-javascript
- Cada ação é um objeto com fazer e desfazer.
- Uma pilha guarda o que foi feito.
- Desfazer tira da pilha e roda o caminho de volta.
- Uma ação nova apaga o que havia para refazer.

## maquina-de-estados-em-javascript
- Liste os estados possíveis; só um vale por vez.
- Para cada estado, diga o que pode acontecer.
- O que não está na lista é recusado.
- Troca vários booleanos por uma palavra.

## o-que-e-o-dom
- O navegador lê o HTML e monta uma árvore de objetos.
- Cada etiqueta vira um objeto que dá para ler e mudar.
- Mudou o objeto, mudou a tela.
- O arquivo HTML no servidor não muda.

## window-document-e-navigator
- window é a janela e também o objeto global.
- document é a página aberta nela.
- location é o endereço; navigator, o navegador.
- Não adivinhe recursos pelo nome do navegador: pergunte se existem.

## selecionar-elementos-no-dom
- querySelector traz o primeiro; querySelectorAll, todos.
- Os dois entendem seletores do CSS.
- Não achou? O primeiro dá null; o segundo, uma lista vazia.
- A lista aceita forEach; para map, transforme em array.

## alterar-texto-atributos-e-classes
- textContent troca o texto.
- classList põe, tira e alterna classes.
- Para aparência, mude a classe, e deixe o CSS cuidar.
- Propriedade é o estado agora; atributo é o que estava no HTML.

## criar-inserir-e-remover-elementos
- createElement fabrica; append coloca na página.
- Enquanto não é colocado, ninguém vê.
- remove tira; replaceChildren troca todos os filhos.
- Colocar um elemento em outro lugar o muda de lugar, sem copiar.

## percorrer-a-arvore-do-dom
- parentElement sobe; children desce; nextElementSibling anda para o lado.
- As versões com Element pulam os textos.
- closest sobe até achar o que combina.
- Caminhos longos quebram quando o HTML muda.

## textcontent-innerhtml-e-xss
- textContent mostra o texto exatamente como veio.
- innerHTML interpreta o texto como parte da página.
- Texto digitado por pessoas vai sempre com textContent.
- XSS é quando o texto de alguém vira código na tela de outro.

## atributos-data-e-dataset
- No HTML, data-alguma-coisa; no JavaScript, dataset.algumaCoisa.
- Tudo volta como texto: converta os números.
- Combina muito bem com delegação de eventos.
- Não é lugar de segredo.

## template-e-documentfragment
- O conteúdo de template não aparece nem roda.
- Clone o molde, preencha a cópia e insira.
- DocumentFragment é uma bandeja: some ao ser inserida.
- Assim o HTML fica no HTML, e o JavaScript só preenche.

## tamanho-posicao-e-rolagem
- getBoundingClientRect dá posição e tamanho em relação à janela.
- offset inclui a borda; client não; scroll inclui o que está escondido.
- scrollIntoView leva a tela até o elemento.
- Medir muitas vezes no meio de mudanças deixa a página lenta.

## getcomputedstyle-e-variaveis-css
- el.style só mostra o que foi escrito direto no elemento.
- getComputedStyle mostra o resultado final de todo o CSS.
- Os valores voltam como texto, com a unidade.
- Uma variável CSS muda dezenas de lugares de uma vez.

## janelas-com-dialog-e-popover
- showModal abre uma janela que bloqueia o resto.
- Esc fecha, e o foco volta para onde estava.
- popover é para menus e dicas, que não bloqueiam.
- Não construa um modal do zero com div.

## elementos-personalizados
- O nome da etiqueta precisa ter um traço.
- Uma classe que estende HTMLElement diz o que ela faz.
- customElements.define liga o nome à classe.
- Funciona em qualquer página, com ou sem framework.

## ciclo-de-vida-de-web-components
- connectedCallback: entrou na página.
- disconnectedCallback: saiu; limpe o que ligou.
- attributeChangedCallback: um atributo observado mudou.
- Só os atributos listados em observedAttributes avisam.

## shadow-dom-e-slots
- attachShadow cria uma árvore separada dentro do elemento.
- O CSS de fora não atinge o que está dentro, e vice-versa.
- slot é o espaço onde entra o conteúdo de quem usa.
- Variáveis CSS atravessam a parede.

## addeventlistener-e-o-evento
- Passe a função, sem os parênteses.
- O navegador chama a função e entrega os detalhes do evento.
- target é onde aconteceu; currentTarget é onde você ligou.
- Vários ouvintes convivem no mesmo elemento.

## once-passive-signal-e-remover-ouvintes
- once ouve uma vez e sai sozinho.
- signal desliga vários ouvintes com um único abort.
- passive promete não bloquear a rolagem.
- Para remover, é preciso entregar a mesma função.

## propagacao-captura-e-bubbling
- O evento desce da janela até o alvo e depois sobe de volta.
- Os ouvintes comuns rodam na subida.
- Com capture, rodam na descida.
- Por isso o pai fica sabendo do clique no filho.

## delegacao-de-eventos
- Ponha um ouvinte na lista, e não um em cada item.
- Use closest para descobrir em qual item clicaram.
- Itens criados depois funcionam sem nada a mais.
- Atributos data dizem o que fazer e com quem.

## preventdefault-e-stoppropagation
- preventDefault cancela a ação do navegador.
- stopPropagation impede que o evento siga para os pais.
- Um não faz o trabalho do outro.
- Evite o segundo: ele cala ouvintes que você não conhece.

## eventos-de-mouse-teclado-e-ponteiro
- pointer reúne mouse, dedo e caneta.
- click funciona também com teclado em botões de verdade.
- key diz a letra; code diz a tecla física.
- Não capture atalhos enquanto a pessoa digita.

## arrastar-e-soltar
- Para mover coisas na tela, use os eventos de ponteiro.
- setPointerCapture garante que o movimento não se perca.
- Para arquivos do computador, use drop com preventDefault no dragover.
- Ofereça sempre outro jeito, com botões.

## foco-e-teclado-componentes-acessiveis
- Use button para ações e a para endereços.
- Tudo que é clicável precisa funcionar com Tab, Enter e Espaço.
- Atributos aria contam o estado a quem não vê.
- Depois de mudar a tela, pense em onde o foco foi parar.

## formularios-e-formdata
- Ouça submit no formulário, e não click no botão.
- FormData lê todos os campos que têm name.
- input avisa a cada letra; change, quando termina.
- Tudo chega como texto.

## validacao-de-formulario-no-navegador
- required, type e min já conferem quase tudo.
- setCustomValidity acrescenta a sua regra e a sua mensagem.
- Texto vazio nessa função quer dizer que está tudo certo.
- O servidor precisa conferir tudo outra vez.

## eventos-personalizados-com-customevent
- CustomEvent leva um nome e um pacote de dados em detail.
- Com bubbles, o aviso sobe até os pais.
- Com cancelable, quem ouve pode dizer não.
- Use nomes com o assunto, como carrinho:mudou.

## domcontentloaded-e-load
- DOMContentLoaded: a árvore está pronta.
- load: imagens e estilos também chegaram.
- Com defer ou type module, você nem precisa do primeiro.
- beforeunload só para alterações não salvas.

## localstorage-e-sessionstorage
- localStorage fica até ser apagado; sessionStorage dura a aba.
- Só guarda texto: use JSON para objetos.
- Pode falhar ou vir estragado: proteja a leitura.
- Não guarde senha nem token de acesso.

## indexeddb
- Guarda objetos, arquivos e datas, em grande quantidade.
- Tudo é assíncrono e acontece dentro de transações.
- Mudanças na estrutura só no onupgradeneeded.
- A API é antiga; a biblioteca idb a deixa agradável.

## cookies-no-navegador
- O cookie viaja com todos os pedidos ao site.
- Os importantes são criados pelo servidor, com HttpOnly.
- No JavaScript, só para preferências sem segredo.
- Secure, HttpOnly e SameSite são as três proteções.

## cache-api
- Guarda pares: um pedido e a resposta dele.
- Você decide o que entra, quando sai e quando vale.
- Costuma trabalhar junto com um service worker.
- Não é o cache automático do navegador.

## file-blob-e-leitura-de-arquivos
- A página só enxerga o arquivo que a pessoa escolher.
- text() lê o conteúdo; createObjectURL serve para prévias.
- Um Blob vira um download sem passar pelo servidor.
- Libere o endereço com revokeObjectURL.

## broadcastchannel-e-storage
- BroadcastChannel é um rádio entre abas do mesmo site.
- Quem envia não ouve a própria mensagem.
- O evento storage avisa quando outra aba muda o localStorage.
- Mensagem é aviso: o valor certo mora em outro lugar.

## url-e-urlsearchparams
- new URL separa o endereço em partes.
- searchParams lê e escreve o que vem depois da interrogação.
- Os acentos e sinais são convertidos sozinhos.
- Não monte endereços somando textos.

## history-api
- pushState acrescenta um passo no histórico; replaceState troca o atual.
- Nenhum dos dois desenha a tela: isso é com você.
- popstate avisa quando a pessoa aperta Voltar ou Avançar.
- O servidor precisa responder a qualquer endereço desses.

## intersection-resize-e-mutation-observer
- Intersection: entrou ou saiu da área visível.
- Resize: mudou de tamanho.
- Mutation: filhos, textos ou atributos mudaram.
- São melhores do que medir a cada rolagem.

## clipboard-geolocation-e-notifications
- Só funcionam em endereço seguro, com https.
- Peça permissão depois de um gesto e explicando o motivo.
- Um não costuma ser para sempre.
- Tenha sempre um plano para quando negarem.

## canvas-o-basico
- Canvas é uma imagem que você pinta com código.
- O que foi pintado vira tinta: não há objetos para clicar.
- Para mover algo, apague e pinte de novo.
- Ajuste a resolução para não sair borrado.

## matchmedia
- matchMedia recebe a mesma frase das media queries.
- matches responde agora; change avisa depois.
- O que é só visual fica no CSS.
- Respeite tema, contraste e movimento reduzido.

## web-animations-e-view-transitions
- animate recebe os quadros e a duração.
- Devolve um controle: pausar, inverter, esperar terminar.
- startViewTransition anima a troca de uma tela por outra.
- Com movimento reduzido, troque sem animar.

## audio-video-e-camera
- play devolve uma Promise e pode ser recusado.
- Som sozinho, sem um gesto, é bloqueado.
- getUserMedia pede câmera e microfone.
- Pare as trilhas para a luz da câmera apagar.

## page-visibility-e-sendbeacon
- visibilitychange avisa quando a aba fica escondida ou volta.
- Pause relógios, vídeos e buscas enquanto ninguém olha.
- Esconder é o último aviso confiável no celular.
- sendBeacon manda dados mesmo com a página fechando.

## web-crypto-sorteio-e-hash
- randomUUID gera um identificador que não se repete.
- getRandomValues sorteia números imprevisíveis.
- digest tira o hash: a mesma entrada dá sempre o mesmo resultado.
- Senhas se guardam no servidor, com um algoritmo próprio.

## webrtc-visao-geral
- Serve para voz, vídeo e dados direto entre duas pessoas.
- Antes, as duas trocam uma oferta e uma resposta por um servidor.
- STUN descobre o endereço; TURN repassa quando não há caminho direto.
- Para muitas pessoas, usa-se um servidor de mídia.

## webassembly-com-javascript
- É um formato binário que o navegador executa.
- Você escreve em Rust, C ou Go e compila.
- O JavaScript carrega o arquivo e chama as funções.
- Brilha em contas pesadas; não mexe no DOM sozinho.

## service-workers-e-pwa
- Fica entre a página e a rede e responde no lugar dela.
- Só vale da segunda visita em diante.
- Com um manifesto, o site pode ser instalado como aplicativo.
- A atualização é a parte que mais confunde: planeje-a.

## trusted-types-e-csp
- A CSP é um cabeçalho com a lista do que pode rodar.
- Código escrito no meio do HTML precisa de nonce ou hash.
- Trusted Types recusa texto comum em innerHTML.
- É a segunda barreira: a primeira é não injetar.

## eval-e-new-function
- eval executa qualquer texto como programa.
- Se o texto veio de fora, quem o escreveu manda na página.
- JSON.parse, tabelas e leitores próprios cobrem os usos comuns.
- setTimeout com texto é um eval disfarçado.

## postmessage-e-iframes
- Páginas de origens diferentes não enxergam uma à outra.
- postMessage é o correio oficial entre elas.
- Ao enviar, diga para qual origem; ao receber, confira a origem.
- sandbox tira poderes de um iframe.

## dependencias-seguras-com-npm-audit
- Você instala uma e recebe também as que ela usa.
- npm audit compara com a lista de falhas conhecidas.
- Ele não detecta um pacote malicioso novo.
- Menos dependências, lock no Git e npm ci são a base.

## sincrono-e-assincrono
- Síncrono: uma linha só começa quando a anterior termina.
- Assíncrono: você pede e continua; a resposta vem depois.
- Rede, arquivos e relógios são assíncronos.
- Uma conta longa e síncrona trava a página.

## concorrencia-e-paralelismo-em-javascript
- Concorrência: várias tarefas em andamento, uma mão só.
- Paralelismo: várias mãos no mesmo instante.
- O seu JavaScript é concorrente; workers o tornam paralelo.
- Para esperar a rede, a concorrência já resolve.

## a-call-stack
- Cada chamada põe uma bandeja; cada retorno tira.
- Só a de cima está trabalhando.
- O event loop só age quando a pilha esvazia.
- Funções que se chamam sem parar estouram a pilha.

## microtarefas-e-macrotarefas
- Promises e await usam a fila de microtarefas.
- setTimeout, cliques e rede usam a de tarefas.
- Entre uma tarefa e outra, todas as microtarefas são esvaziadas.
- A tela só é pintada depois disso.

## settimeout-e-setinterval
- setTimeout roda uma vez; setInterval repete.
- O tempo é o mínimo, e não o exato.
- Guarde o número devolvido para poder cancelar.
- Para contar tempo, compare com o relógio.

## event-loop-no-nodejs
- O Node.js percorre etapas: relógios, entrada e saída, setImmediate.
- nextTick roda antes até das Promises, em arquivos CommonJS.
- setImmediate roda logo após a etapa de entrada e saída.
- No dia a dia, você quase não precisa dos dois.

## o-que-e-um-callback
- Callback é uma função entregue como argumento.
- Quem recebe decide quando chamar e com quais dados.
- Alguns são chamados na hora; outros, depois.
- Entregue a função, sem os parênteses.

## erro-primeiro-nos-callbacks
- O callback recebe (erro, resultado), nessa ordem.
- Sem erro, o primeiro vem null.
- Confira o erro antes de tudo e saia com return.
- Lançar dentro do callback não chega a quem chamou.

## callback-hell
- Cada passo que depende do anterior entra um nível.
- O erro precisa ser conferido em todos os níveis.
- Dar nomes às funções já alivia.
- Com async e await, os passos ficam em linha reta.

## transformar-callback-em-promise
- Crie uma Promise e chame a função antiga lá dentro.
- Erro vai para reject; resultado, para resolve.
- No Node.js, util.promisify faz isso sozinho.
- Veja antes se já existe a versão com Promises.

## os-tres-estados-de-uma-promise
- Nasce pendente e termina cumprida ou rejeitada.
- Depois de decidida, não muda mais.
- Você recebe o comprovante na hora; o valor vem depois.
- Para pegar o valor, use await ou then.

## encadear-com-then-catch-e-finally
- Cada then devolve uma Promise nova.
- O que você devolve vira a entrada do próximo.
- Um erro pula direto para o próximo catch.
- finally roda nos dois casos e não muda o valor.

## promise-all-e-allsettled
- all devolve todos os valores, na ordem em que você pediu.
- Um único erro faz o all falhar na hora.
- allSettled nunca falha: conta o que houve com cada um.
- As outras tarefas não são canceladas.

## promise-race-e-any
- race: a primeira decidida vence, mesmo sendo um erro.
- any: a primeira cumprida vence; erros são ignorados.
- Se todas falham, any lança um AggregateError.
- As perdedoras continuam rodando.

## criar-promises
- new Promise recebe uma função com resolve e reject.
- withResolvers entrega a Promise e os dois botões separados.
- Só crie quando a origem não é uma Promise.
- Toda saída precisa chamar um dos dois botões.

## promise-try
- Roda a função na hora e sempre devolve uma Promise.
- Um throw comum vira rejeição.
- Aceita função síncrona ou assíncrona.
- Dentro de async, o try e catch já faz o mesmo.

## async-e-await-na-pratica
- async antes da função permite usar await dentro dela.
- await pausa a função, e não o programa.
- Uma função async sempre devolve uma Promise.
- Quem chama também precisa de await.

## tratar-erros-com-try-catch
- Com await, o try e catch comum pega o erro da Promise.
- Sem await, o erro escapa.
- Trate onde souber o que fazer; senão, deixe subir.
- finally limpa, dando certo ou não.

## em-sequencia-ou-ao-mesmo-tempo
- Um await embaixo do outro: o segundo só começa depois.
- Se não dependem entre si, comece os dois juntos.
- Quem começa o trabalho é a chamada, e não o await.
- Desenhe quem depende de quem antes de escrever.

## await-dentro-de-lacos
- forEach ignora a Promise: não espera ninguém.
- for...of com await faz um de cada vez.
- Promise.all com map faz todos juntos.
- filter com async não filtra nada.

## limitar-tarefas-simultaneas
- Promise.all com mil itens dispara mil pedidos.
- Crie alguns trabalhadores que puxam da mesma fila.
- O resultado mantém a ordem original.
- Entre três e dez costuma bastar para pedidos à rede.

## condicao-de-corrida-na-tela
- Pedidos saem em uma ordem e voltam em outra.
- A última a chegar pinta a tela, mesmo sendo velha.
- Cancele o pedido anterior, ou ignore a resposta dele.
- Debounce diminui o problema, mas não o resolve.

## trava-e-fila-com-promises
- Entre um await e outro, outra tarefa pode entrar.
- Uma fila faz cada tarefa esperar a anterior.
- Uma corrente de Promises já é uma fila.
- Entre abas, use navigator.locks.

## await-no-topo-do-modulo
- Em módulos ES, await funciona fora de funções.
- Quem importa o módulo espera por ele.
- Bom para scripts e configuração; cuidado com a rede.
- Em CommonJS e em script comum, dá erro.

## for-await-of
- for await espera cada item antes de rodar a volta.
- Funciona com streams, leitura de arquivos e geradores assíncronos.
- async function com asterisco cria os seus.
- break fecha a fonte.

## using-e-await-using
- using chama a limpeza ao sair do bloco.
- Funciona com return, break e erro.
- O objeto precisa ter Symbol.dispose.
- await using espera limpezas assíncronas.

## fetch-a-primeira-requisicao
- fetch devolve a resposta; json abre o conteúdo.
- São dois await: um para cada parte.
- Erro 404 não cai no catch: confira response.ok.
- O corpo só pode ser lido uma vez.

## enviar-json-formularios-e-arquivos
- method diz a ação; body leva os dados.
- JSON: JSON.stringify mais o cabeçalho content-type.
- FormData: não escreva o content-type.
- GET não leva body: use o endereço.

## ler-a-resposta-aos-pedacos
- response.body é um cano por onde os dados chegam aos poucos.
- Cada pedaço vem em bytes; TextDecoderStream vira texto.
- Um pedaço pode cortar uma linha ao meio.
- Serve para arquivos grandes e respostas que vão sendo escritas.

## arraybuffer-dataview-e-textencoder
- ArrayBuffer é só um pedaço de memória.
- Uint8Array e DataView são jeitos de olhar para ele.
- TextEncoder vira texto em bytes; TextDecoder faz a volta.
- DataView deixa escolher a ordem dos bytes.

## status-cabecalhos-e-erros-http
- 2xx deu certo; 4xx, o pedido tem problema; 5xx, o servidor tem.
- Nem toda resposta tem corpo: 204 vem vazia.
- Leia a mensagem de erro que o servidor mandou.
- Sem resposta nenhuma, o fetch lança TypeError.

## cancelar-com-abortcontroller
- O controller tem o botão; o signal é o fio que você entrega.
- AbortSignal.timeout cria um limite pronto.
- AbortSignal.any junta vários motivos para parar.
- Cancelar não desfaz o que o servidor já fez.

## repetir-a-requisicao-com-espera-crescente
- Só repita falhas passageiras: rede, 429 e 5xx.
- Espere cada vez mais entre as tentativas.
- Some um atraso sorteado.
- Repetir um POST exige uma chave de idempotência.

## cors-visto-pelo-navegador
- Origem é esquema, domínio e porta.
- O navegador impede a página de ler respostas de outra origem.
- Quem libera é o servidor, com cabeçalhos.
- Não existe conserto de CORS no fetch.

## autenticacao-cookies-e-tokens
- Cookie vai sozinho; token é você quem põe no cabeçalho.
- Para sites, prefira cookie HttpOnly.
- Nada guardado no localStorage está a salvo de um script.
- Um 401 pede nova entrada ou renovação, uma vez só.

## tempo-real-websocket-e-sse
- SSE é um rádio: só o servidor fala.
- WebSocket é um telefone: os dois falam.
- EventSource reconecta sozinho; WebSocket, não.
- Para avisos e progresso, SSE costuma resolver.

## como-o-try-catch-funciona
- O try tenta; se houver erro, pula para o catch.
- As linhas depois do erro não rodam.
- O erro sobe até achar um catch.
- Erro de sintaxe não cai no try.

## o-papel-do-finally
- finally roda com ou sem erro.
- Roda até quando há return dentro do try.
- Sirva-se dele para fechar, esconder e soltar.
- Nunca escreva return dentro dele.

## catch-em-codigo-assincrono
- Ponha o try dentro da função que roda depois.
- Com Promises, await dentro do try ou catch no fim.
- Cada ouvinte de evento precisa do seu.
- Erro em evento não derruba os outros ouvintes.

## promessas-rejeitadas-sem-tratamento
- error pega erros comuns; unhandledrejection, Promises.
- Serve para registrar e avisar, e não para consertar.
- No Node.js, depois de um desses, encerre o processo.
- Script error significa que o arquivo é de outro domínio.

## registrar-erros-em-producao
- O console do cliente você não vê: envie o erro.
- Mande o contexto: página, versão, navegador, ação.
- Agrupe repetidos e limite a quantidade.
- Nunca envie senhas, tokens ou dados pessoais.

## o-objeto-error
- name diz o tipo; message, o que houve; stack, onde.
- stack é um texto e muda entre navegadores.
- JSON.stringify de um erro dá chaves vazias.
- Não decida nada comparando a mensagem.

## os-tipos-de-erro-nativos
- ReferenceError: o nome não existe.
- TypeError: existe, mas não serve para isso.
- SyntaxError: o texto não é JavaScript válido.
- RangeError: o valor passou do limite.

## criar-classe-de-erro-em-javascript
- Estenda Error e chame super com a mensagem.
- Defina name.
- Guarde dados úteis em propriedades.
- Trate com instanceof, do específico ao geral.

## encadear-erros-com-cause
- Passe cause no segundo parâmetro do erro.
- Cada camada explica com as suas palavras.
- O console mostra a corrente inteira.
- Para decidir, olhe a causa; para avisar, a mensagem.

## aggregateerror
- Junta vários erros em errors.
- Aparece quando Promise.any não tem vencedor.
- Você pode criar o seu, para validação.
- Registre a lista, e não só a mensagem.

## quando-lancar-um-erro
- throw interrompe a função na hora.
- Lance quando não dá para cumprir o prometido.
- Falhe cedo, perto da causa.
- Situação esperada não precisa de erro.

## o-que-lancar-e-o-que-nunca-lancar
- Lance sempre um objeto Error ou filho dele.
- Texto e número não trazem a pilha.
- Uma boa mensagem diz o que houve, o valor e o que fazer.
- Nada de dados sigilosos na mensagem.

## relancar-um-erro
- O catch pega tudo, inclusive defeitos do seu código.
- Confira o tipo e relance o que não conhece.
- throw erro mantém a pilha original.
- Para acrescentar contexto, use cause.

## lancar-ou-devolver-um-resultado
- Lançar: para o que não deveria acontecer.
- Devolver: para o que acontece todo dia.
- Um objeto com ok obriga quem chama a olhar.
- Não misture os dois na mesma função.

## console-alem-do-log
- table mostra listas de objetos em colunas.
- group recua; time mede; count conta.
- trace mostra quem chamou.
- Imprima com nome: console.log com chaves em volta.

## a-instrucao-debugger
- debugger para o código, se as ferramentas estiverem abertas.
- Parado, você vê todas as variáveis e a pilha.
- Passe de linha em linha ou entre nas funções.
- Não deixe no código publicado.

## pontos-de-parada-condicionais
- Botão direito no número da linha oferece as opções.
- Condicional: para só se a expressão for verdadeira.
- Logpoint: imprime sem mexer no código.
- Dá para parar em mudança de DOM, requisição e evento.

## ler-uma-stack-trace
- A primeira linha diz o tipo e a mensagem.
- Abaixo, cada at é uma função, da mais recente à mais antiga.
- Procure a primeira linha do seu código.
- O número final é linha e coluna.

## depurar-nodejs-com-o-inspetor
- node --inspect abre uma porta para o depurador.
- --inspect-brk para na primeira linha.
- No VS Code, a tecla F5 faz tudo.
- Nunca deixe essa porta aberta em produção.

## elements-inspecionar-html-e-css
- Botão direito, Inspecionar, leva ao elemento.
- Regra riscada perdeu para outra mais forte.
- Dá para editar textos, classes e estilos na hora.
- Nada do que você muda ali é salvo.

## console-e-sources
- O Console roda código dentro da página aberta.
- Sources mostra os arquivos e os pontos de parada.
- await funciona direto no Console.
- Nunca cole no Console um código que não entende.

## network-acompanhar-requisicoes
- Abra o painel antes de carregar a página.
- Cada linha é um pedido, com status, tamanho e tempo.
- Filtre por Fetch/XHR para ver só a API.
- Simule uma rede lenta antes de publicar.

## performance-e-memory
- Performance grava tudo o que a linha principal fez.
- Barra larga é função que demorou.
- Canto vermelho marca tarefa de mais de 50 ms.
- Grave em janela anônima e com a CPU reduzida.

## application-armazenamento-e-service-workers
- Mostra cookies, localStorage, IndexedDB e caches.
- Dá para editar e apagar cada item.
- Clear site data deixa o site como na primeira visita.
- Update on reload evita brigar com o service worker.

## source-maps
- O que roda em produção não é o que você escreveu.
- O arquivo .map diz qual linha veio de onde.
- O DevTools e o Node.js sabem usá-lo.
- Em produção, decida quem pode vê-lo.

## por-que-testar-e-a-piramide-de-testes
- Teste automático é código que confere outro código.
- Muitos testes pequenos, alguns médios, poucos da tela inteira.
- Teste o que a pessoa percebe, e não o detalhe interno.
- Todo defeito corrigido ganha um teste.

## testes-unitarios-com-jest-e-vitest
- test dá um nome; expect faz a conferência.
- toBe compara valores; toEqual compara o conteúdo.
- Vitest e Jest têm quase a mesma escrita.
- Um teste não pode depender de outro.

## o-executor-de-testes-do-nodejs
- Importe test de node:test e assert de node:assert.
- Rode com node --test.
- Tem espiões, relógio falso e cobertura.
- Ótimo para bibliotecas e scripts.

## testes-de-integracao-e-mocks-em-javascript
- Integração usa as suas peças de verdade, juntas.
- De mentira, só o que está fora do seu controle.
- Imite na borda: a rede, o relógio, o e-mail.
- Mock demais testa o mock, e não o programa.

## espioes-dubles-e-tempo-falso
- Espião anota as chamadas.
- Stub responde um valor combinado.
- Fake é uma versão pequena que funciona.
- Relógio falso adianta horas em um instante.

## testar-a-tela-com-testing-library
- Procure por papel e nome, e não por classe.
- user-event imita a pessoa digitando e clicando.
- findBy espera o que ainda vai aparecer.
- Se o teste não acha o botão, talvez ninguém ache.

## testes-e2e-com-cypress-ou-playwright
- Usa um navegador de verdade, com o site no ar.
- Poucos testes, nos caminhos que mais importam.
- A ferramenta espera sozinha; não use pausas fixas.
- Playwright cobre Chromium, Firefox e WebKit.

## testar-codigo-assincrono
- Escreva o teste com async e use await.
- Sem await, ele passa antes de conferir.
- rejects confere o erro de uma Promise.
- Não use pausas: espere uma condição.

## cobertura-de-testes-em-javascript
- Mostra as linhas que nenhum teste executou.
- Linha executada não é linha conferida.
- Ramos valem mais do que linhas.
- Use para achar buracos, e não como meta.

## tdd-teste-primeiro-em-javascript
- Vermelho: um teste que falha.
- Verde: o mínimo para passar.
- Refatorar: arrumar com o teste protegendo.
- Passos pequenos, um caso por vez.

## testes-por-propriedade-e-de-mutacao
- Propriedade: uma regra que vale para qualquer entrada.
- A ferramenta sorteia centenas de casos.
- Mutação: muda o código e vê se algum teste reclama.
- Mutante vivo é um buraco nos testes.

## eslint-e-regras-comuns
- O linter lê o código sem executar.
- A configuração fica em eslint.config.js.
- Comece pelo conjunto recomendado.
- Regra é erro ou está desligada; aviso ninguém lê.

## prettier-para-formatacao
- Ele reescreve o arquivo inteiro no mesmo estilo.
- Não muda o que o código faz.
- Tem poucas opções, de propósito.
- Ligue o formatar ao salvar no editor.

## husky-lint-staged-e-commitlint
- O Git chama um script em certos momentos: o hook.
- Husky guarda esses scripts no projeto.
- lint-staged confere só os arquivos do commit.
- A garantia de verdade fica no servidor.

## convencoes-de-codigo-airbnb-e-standard
- Convenção poupa decisões e discussões.
- camelCase para variáveis; PascalCase para classes.
- Os guias famosos ajudam, mas não são lei.
- O que a máquina confere, a máquina cobra.

## codigo-limpo-em-javascript
- O nome diz o que é, sem precisar de comentário.
- Uma função faz uma coisa, em um nível de detalhe.
- Saia cedo para evitar escadas de if.
- Comentário explica o porquê, e não o quê.

## tipos-com-jsdoc
- Um comentário acima da função diz os tipos.
- O editor completa e mostra a explicação.
- ts-check no topo liga a conferência de erros.
- Não há tradução: o arquivo continua JavaScript.

## refatorar-javascript-com-seguranca
- Refatorar muda a forma, e não o resultado.
- Antes de mexer, garanta testes.
- Um passo pequeno, testes, commit; repita.
- Não misture com funcionalidade nova.

## stack-e-heap-em-javascript
- A pilha guarda o que cada função está usando agora.
- O heap guarda objetos, listas e funções.
- A variável de um objeto guarda só o endereço.
- A pilha se limpa sozinha; o heap precisa do coletor.

## o-motor-v8
- O texto vira uma árvore, depois bytecode.
- O que roda muito é compilado para código de máquina.
- O motor aposta nos tipos que já viu.
- Aposta errada: volta ao modo lento.

## formas-ocultas-e-cache-em-linha
- O motor dá uma ficha de formato a cada objeto.
- Mesmas propriedades, na mesma ordem: mesma ficha.
- Com a ficha conhecida, ele vai direto ao valor.
- delete e ordem trocada criam fichas novas.

## garbage-collector-em-javascript
- Fica quem ainda pode ser alcançado.
- Ele parte das raízes e segue todos os caminhos.
- O que não foi alcançado é apagado.
- Você não manda nele: só solta as referências.

## vazamentos-de-memoria-em-javascript
- Vazamento é algo inútil que ainda é alcançável.
- Suspeitos: relógios, ouvintes, caches e globais.
- Elemento tirado da tela, mas guardado em variável.
- O sinal é a memória que só sobe.

## weakref-e-finalizationregistry
- WeakRef aponta sem segurar.
- deref devolve o objeto, ou undefined se já foi.
- FinalizationRegistry avisa depois da limpeza, sem prometer quando.
- Quase sempre, WeakMap resolve melhor.

## debounce-esperar-parar
- Cada novo evento zera a contagem.
- A função roda uma vez, no fim.
- Bom para busca, salvar rascunho e validação.
- Crie uma vez, fora da função que se repete.

## throttle-limitar-o-ritmo
- No máximo uma vez a cada intervalo.
- Diferente do debounce, age durante o movimento.
- Não esqueça a última chamada.
- Para desenhar, prefira requestAnimationFrame.

## busca-rolagem-e-redimensionamento
- Só o resultado final importa: debounce.
- Precisa acompanhar o movimento: throttle.
- É para desenhar: requestAnimationFrame.
- É para saber se apareceu ou cresceu: observador.

## lazy-loading-de-imagens-e-iframes
- loading="lazy" deixa o navegador decidir a hora.
- Nunca use na imagem principal do topo.
- Ponha sempre width e height.
- Vale para iframes de mapas e vídeos.

## dividir-o-codigo-com-import
- import() com parênteses baixa o módulo na hora.
- O bundler cria um arquivo separado para ele.
- Divida por tela e por recurso pesado.
- Trate a falha: a rede pode cair.

## tamanho-do-pacote-medir-e-cortar
- JavaScript custa baixar, ler e executar.
- Um mapa do pacote mostra o que pesa.
- Importe só o que usa.
- Ponha um limite e cobre no servidor.

## preload-prefetch-e-preconnect
- preconnect abre a conversa com outro servidor.
- preload baixa já algo desta página.
- prefetch baixa, sem pressa, algo da próxima.
- Aviso demais atrapalha o que importa.

## fetchpriority-e-prioridade-de-carregamento
- O navegador já dá uma prioridade a cada recurso.
- fetchpriority="high" levanta a imagem principal.
- low abaixa o que pode esperar.
- Serve também no fetch.

## o-que-e-memoizacao
- Mesma entrada, mesma saída: dá para guardar.
- Troca memória por tempo.
- Só serve para funções puras.
- Vale quando a conta é cara e se repete.

## uma-funcao-memoize
- Recebe uma função e devolve outra com memória.
- A chave precisa diferenciar todas as entradas.
- Objetos: compare pela identidade, com WeakMap.
- Em função async, guarde a Promise e esqueça os erros.

## limites-do-cache-e-quando-limpar
- Todo cache precisa de tamanho máximo ou de validade.
- LRU joga fora o que não é usado há mais tempo.
- Um Map guarda a ordem e serve de LRU.
- Mudou a origem: apague a entrada.

## do-html-a-tela-o-caminho-da-renderizacao
- HTML vira DOM; CSS vira CSSOM.
- Juntos formam o que será desenhado.
- Layout calcula lugares; pintura, cores; composição junta tudo.
- CSS segura o desenho; script comum segura a leitura.

## reflow-e-repaint
- Reflow: recalcular posições e tamanhos.
- Repaint: só pintar de novo.
- transform e opacity costumam pular as duas.
- Um reflow pode mexer na página inteira.

## layout-thrashing
- Mudar só marca: o navegador calcula depois.
- Ler uma medida obriga a calcular já.
- Alternar leitura e escrita força um cálculo por volta.
- Leia tudo; depois escreva tudo.

## requestanimationframe
- Roda uma vez, antes da próxima pintura.
- Para continuar, peça de novo lá dentro.
- Mova pelo tempo que passou, e não por quadro.
- Aba escondida: ele para sozinho.

## animacoes-com-transform-e-opacity
- transform move, gira e aumenta sem layout.
- opacity faz aparecer e sumir.
- Rodam mesmo com a linha principal ocupada.
- will-change só quando preciso, e por pouco tempo.

## core-web-vitals-lcp-inp-e-cls
- LCP: quando o principal apareceu. Bom até 2,5 s.
- INP: quanto a página demora para reagir. Bom até 200 ms.
- CLS: quanto as coisas pulam. Bom até 0,1.
- Valem os dados de pessoas reais, no percentil 75.

## ceder-a-vez-com-scheduler-yield
- Mais de 50 ms seguidos é tarefa longa.
- Entre fatias, o navegador atende cliques e pinta.
- scheduler.yield devolve a vez e volta logo.
- requestIdleCallback espera um momento livre.

## content-visibility-e-contain
- content-visibility: auto pula o desenho do que está fora da tela.
- O conteúdo continua no DOM e na busca da página.
- Reserve um tamanho com contain-intrinsic-size.
- contain isola um bloco do resto.

## medir-com-o-painel-memory
- Heap snapshot é uma foto de tudo na memória.
- Shallow é o peso do objeto; retained, o que ele segura.
- Retainers mostra quem o prende.
- Limpe o lixo antes de fotografar.

## medir-o-tempo-com-performance
- performance.now não anda para trás.
- mark e measure aparecem no painel Performance.
- Meça várias vezes e use a mediana.
- Para comparar funções, use uma ferramenta pronta.

## comparar-heap-snapshots
- Foto, ação repetida, foto, compare.
- Repita a ação um número marcante, como sete.
- Algo que cresceu sete vezes é o suspeito.
- Siga os Retainers até um nome seu.

## listas-grandes-paginacao-e-virtualizacao
- Ninguém lê dez mil linhas: comece por buscar menos.
- Virtualizar é criar só os itens visíveis.
- Um bloco vazio do tamanho total mantém a rolagem.
- Itens fora da tela deixam de existir para a busca do navegador.

## tirar-trabalho-pesado-da-tela
- Worker é outra linha de trabalho, de verdade.
- Ele não enxerga o DOM.
- Conversa por mensagens.
- Crie uma vez e reaproveite.

## trocar-mensagens-com-postmessage
- A mensagem é copiada, e não compartilhada.
- Funções, elementos e classes não atravessam inteiros.
- Dê um número a cada pergunta.
- Ouça também os erros.

## objetos-transferiveis-e-sharedarraybuffer
- Copiar custa tempo e o dobro de memória.
- Transferir muda o dono: quem envia fica sem.
- SharedArrayBuffer é visto pelos dois ao mesmo tempo.
- Compartilhar exige cabeçalhos de isolamento.

## atomics-coordenar-threads
- Somar é ler, calcular e gravar: três passos.
- Dois ao mesmo tempo perdem contas.
- Atomics.add faz os três como um só.
- wait e notify fazem um esperar o outro.

## dedicated-shared-e-service-workers
- Dedicated: trabalha para uma página.
- Shared: divide-se entre abas do mesmo site.
- Service: fica entre o site e a rede.
- Nenhum deles mexe no DOM.

## worker-threads-no-nodejs
- worker_threads: contas pesadas em paralelo.
- cluster ou várias cópias: mais pedidos ao mesmo tempo.
- child_process: rodar outro programa.
- Mantenha um grupo de workers prontos.

## currying-em-javascript
- Uma função com currying recebe um argumento por vez e devolve outra função até ter todos.
- Cada etapa lembra o que já recebeu, por causa da closure.
- Serve para criar funções especializadas e para passar a map e filter.
- Ponha primeiro o que é configuração e por último o dado.

## aplicacao-parcial
- Aplicação parcial fixa alguns argumentos e devolve uma função que pede o resto.
- Dá para fazer com uma seta, com bind ou com uma função parcial.
- Currying vai de um em um; a aplicação parcial fixa quantos você quiser, de uma vez.
- bind só fixa do começo para o fim; a seta fixa qualquer um.

## composicao-compose-e-pipe
- Compor é ligar funções: o que sai de uma entra na próxima.
- pipe roda da esquerda para a direita; compose, da direita para a esquerda.
- Cada função da sequência recebe um valor e devolve um valor.
- O operador de pipeline ainda é proposta e não existe na linguagem.

## point-free-em-javascript
- Point-free é passar a função sem mencionar o dado que ela vai receber.
- Deixa o código curto quando os nomes são bons.
- Cuidado com funções que aceitam argumentos a mais, como parseInt.
- Métodos passados soltos perdem o this.

## funcoes-puras-e-efeitos-colaterais
- Função pura: a mesma entrada dá sempre a mesma saída, e nada lá fora muda.
- Efeito colateral é tudo o que ela faz além de devolver o resultado.
- Efeitos são necessários; o truque é juntá-los em poucos lugares.
- Data, sorteio e variáveis de fora tornam a função imprevisível.

## atualizar-sem-mutar
- Mutar é alterar o próprio objeto; atualizar sem mutar é criar outro com a mudança.
- Para objetos, use spread com a mudança por último.
- Para listas, map troca, filter remove e spread acrescenta.
- Comparar endereços passa a dizer se algo mudou.
- O que não mudou pode ser compartilhado entre as versões.

## dados-aninhados-e-immer
- Para mudar um dado lá no fundo, copie cada andar do caminho até ele.
- O que está fora do caminho é reaproveitado.
- O Immer dá um rascunho: você altera à vontade, e ele monta a cópia certa.
- Por dentro ele usa Proxy para anotar o que você tocou.

## programacao-declarativa-e-imperativa
- Imperativo descreve os passos; declarativo descreve o resultado.
- Todo código declarativo tem um imperativo escondido embaixo.
- Declarativo se lê mais depressa; imperativo controla cada detalhe.
- A escolha é por trecho, e não pelo programa inteiro.

## functor-e-maybe
- Functor é qualquer embrulho que tem um map e continua embrulhado.
- Arrays são functors que você já usa.
- Maybe é um embrulho que pode estar vazio e não quebra quando está.
- flatMap evita embrulho dentro de embrulho; é a ideia da mônada.
- No dia a dia, ?. e ?? resolvem a maior parte dos casos.

## trampolim-recursao-sem-estouro
- Cada chamada recursiva ocupa um lugar na pilha, e a pilha tem limite.
- No trampolim, a função devolve o próximo passo em vez de executá-lo.
- Um laço do lado de fora vai chamando até acabar.
- Só funciona quando nada sobra para fazer depois da chamada.
- Muitas vezes, um laço comum é mais claro.

## o-protocolo-de-iteracao
- Iterável é o que sabe entregar um iterador.
- Iterador é um objeto com next, que devolve value e done.
- for...of, spread e desestruturação só usam esse acordo.
- Um objeto comum não é iterável.
- Cada iterador lembra a sua própria posição.

## gerar-iteraveis-com-symbol-iterator
- O objeto precisa de um método com a chave Symbol.iterator, que devolve um iterador.
- Cada chamada deve criar um iterador novo, com a própria posição.
- Um generator escreve o iterador por você.
- Dá para iterar sem montar uma lista na memória.

## generators-e-yield
- Um generator é escrito com function e um asterisco, e pausa em cada yield.
- Chamar a função não a executa: devolve um iterador.
- Cada next continua da última pausa, com as variáveis como estavam.
- yield com asterisco entrega os itens de outro iterável.

## sequencias-infinitas-e-avaliacao-preguicosa
- Ansioso calcula tudo de uma vez; preguiçoso calcula sob pedido.
- Uma sequência preguiçosa pode ser infinita.
- Você só paga pelos itens que usa, em tempo e em memória.
- Com poucos itens, o array comum é mais rápido e mais claro.

## metodos-de-iterador
- Iteradores têm map, filter, take, drop, flatMap, reduce, some, find e toArray.
- Nada roda até alguém pedir um item.
- take corta uma sequência infinita.
- Iterator.concat emenda várias sequências.
- Um iterador só serve uma vez.

## generators-assincronos
- Uma função async com asterisco pode usar await e yield juntos.
- Quem consome usa for await...of.
- Ótimo para buscar páginas de uma API sob demanda.
- Array.fromAsync junta tudo em uma lista.
- O consumidor dita o ritmo: a próxima busca só começa quando ele pede.

## proxy-interceptar-operacoes
- Proxy recebe um alvo e um objeto com funções chamadas armadilhas.
- Cada armadilha cuida de uma operação: ler, escrever, apagar, chamar.
- O que você não intercepta passa direto para o alvo.
- Map, Set, Date e campos privados precisam de cuidado extra.

## validar-e-observar-objetos-com-proxy
- Na armadilha set, você confere o valor antes de deixar gravar.
- Lançar um erro ali impede a gravação e conta o motivo.
- Para observar, grave primeiro e avise depois.
- Objetos de dentro precisam do próprio Proxy, criado na leitura.

## reflect-em-javascript
- Reflect reúne, como funções, as operações que a linguagem faz com objetos.
- Cada armadilha do Proxy tem um método com o mesmo nome em Reflect.
- Ele devolve true ou false em vez de lançar erro.
- Passar o receptor mantém o this certo nos getters.

## proxy-na-reatividade-dos-frameworks
- Ao ler um dado, o framework anota quem está lendo.
- Ao gravar, ele chama de novo todos os anotados.
- O Proxy permite fazer isso sem mudar a forma de escrever o código.
- Tirar o valor de dentro do objeto corta a ligação.

## signals-reatividade-do-zero
- Um sinal é uma caixa com um valor e a lista de quem o leu.
- computed é um valor calculado a partir de outros.
- effect é uma ação que se repete quando algo que ela leu muda.
- As dependências são descobertas durante a execução.
- Há uma proposta para pôr sinais na linguagem, ainda no estágio 1.

## o-que-e-um-symbol
- Cada chamada de Symbol cria um valor único.
- O texto entre parênteses é só uma descrição para quem lê.
- Como chave, ele nunca colide com as propriedades dos outros.
- Object.keys, for...in e JSON não o enxergam.
- Escondido não é secreto: dá para encontrá-lo.

## symbols-conhecidos
- Symbols conhecidos são chaves que a linguagem procura nos objetos.
- Symbol.iterator ensina a percorrer; toPrimitive, a virar número ou texto.
- toStringTag troca o nome mostrado no lugar de Object.
- Eles são Symbols para não esbarrar nas propriedades que você já tem.

## symbol-for-e-registro-global
- Symbol.for procura um símbolo pelo nome e o cria se não existir.
- O mesmo nome devolve sempre o mesmo símbolo, no programa inteiro.
- Use um prefixo para não esbarrar em outro pacote.
- Symbol.keyFor faz o caminho de volta.

## decorators-e-metadata-em-javascript
- Um decorator é uma função que recebe um membro da classe e devolve um substituto.
- Ele recebe também um contexto: tipo, nome e um lugar para anotações.
- metadata é esse lugar: dados guardados para alguém ler depois.
- Em janeiro de 2027 é uma proposta no estágio 2.7; nenhum navegador entende a arroba.

## realms-em-javascript
- Cada página, iframe e worker tem o próprio conjunto de objetos da linguagem.
- O Array de um iframe não é o Array da página.
- instanceof falha entre mundos; Array.isArray não.
- Para erros, existe Error.isError.
- Mandar dados por postMessage cria cópias no mundo de destino.

## asynclocalstorage
- Com ele, um valor acompanha a tarefa por todos os await.
- run define o valor; getStore o lê em qualquer ponto de dentro.
- Requisições simultâneas não se misturam.
- Uso típico: número da requisição nos registros.
- Existe no Node.js; a versão para a linguagem ainda é proposta.

## propostas-do-tc39
- TC39 é o comitê que decide o que entra na linguagem.
- Cada proposta sobe de estágio, do 0 ao 4, e pode voltar ou ser retirada.
- Estágio 4 quer dizer pronta: entra na próxima edição anual.
- Antes do estágio 3, não use em código de trabalho.

## tempo-e-espaco-em-algoritmos
- Tempo é quantos passos o algoritmo dá; espaço é quanta memória extra ele usa.
- Os dois são medidos em Big O, conforme a entrada cresce.
- É comum gastar memória para economizar passos.
- A entrada e o resultado não entram na conta do espaço extra.

## classes-de-complexidade
- O(1) não depende do tamanho; O(log n) corta pela metade a cada passo.
- O(n) olha cada item uma vez; O(n log n) é o preço de ordenar.
- O(n²) compara todos com todos.
- O(2ⁿ) dobra a cada item a mais e logo fica impossível.

## calcular-o-big-o-do-seu-codigo
- Passos em sequência se somam, e fica o maior.
- Laço dentro de laço se multiplica.
- Cortar pela metade a cada volta dá log n.
- Constantes somem: O(3n) é O(n).
- Métodos como includes escondem um laço.

## custo-dos-metodos-de-array
- Mexer no fim custa O(1); mexer no começo ou no meio, O(n).
- includes, indexOf e find percorrem a lista.
- sort é O(n log n).
- Spread dentro de reduce transforma O(n) em O(n²).
- Para perguntar muitas vezes, use Set ou Map.

## custo-amortizado
- Custo amortizado é o custo médio por operação em uma longa sequência.
- push às vezes copia tudo, e mesmo assim sai O(1) na média.
- O segredo é crescer multiplicando a capacidade, e não somando.
- Uma operação isolada ainda pode demorar.

## heap-sort
- Primeiro, arruma a lista em um heap: o maior fica na posição zero.
- Depois, troca o maior com o último e conserta o topo, até acabar.
- É O(n log n) sempre, mesmo no pior caso.
- Trabalha na própria lista, sem memória extra.
- Não é estável: empates podem trocar de ordem.

## counting-sort-e-radix-sort
- Counting Sort conta quantas vezes cada valor aparece e escreve em ordem.
- Só serve quando os valores cabem em uma faixa pequena de inteiros.
- Radix Sort ordena por um algarismo de cada vez, do menos para o mais importante.
- Os dois escapam do limite O(n log n) porque não comparam itens.

## ordenacao-estavel
- Ordenação estável mantém a ordem original entre os que empatam.
- O sort do JavaScript é estável por regra desde 2019.
- Ordenar por um critério e depois por outro só funciona se for estável.
- Merge e Insertion são estáveis; Quick, Heap e Selection, em geral, não.

## quickselect
- Usa a mesma divisão do Quick Sort, e segue só para o lado que interessa.
- Em média é O(n); ordenar tudo seria O(n log n).
- O pior caso é O(n²); sortear o pivô o torna muito raro.
- Serve para mediana, percentis e os k primeiros.

## qual-algoritmo-de-ordenacao-escolher
- No trabalho, use o sort da linguagem.
- Ele é uma mistura de Merge Sort com Insertion Sort, chamada TimSort.
- Em listas pequenas ou quase ordenadas, Insertion Sort é excelente.
- Os outros valem pelas ideias e pelos casos especiais.

## arrays-por-dentro
- Um array guarda itens em posições vizinhas da memória.
- Achar a posição i é uma conta, e por isso é O(1).
- Inserir no começo obriga todos a andar.
- Em JavaScript, array é um objeto que o motor otimiza.
- Buracos e tipos misturados atrapalham essa otimização.

## matrizes-em-javascript
- Uma matriz é uma lista de linhas, e cada linha é uma lista.
- O acesso é matriz[linha][coluna], nessa ordem.
- Crie cada linha separada, com Array.from.
- Vizinhos se acham somando deslocamentos e conferindo as bordas.

## dois-ponteiros
- Duas posições andam pela lista, em vez de uma.
- Das pontas para o meio: serve para pares em lista ordenada.
- Na mesma direção: uma lê, a outra marca onde escrever.
- Costuma trocar O(n²) por O(n), sem memória extra.

## janela-deslizante
- A janela é um trecho seguido da lista.
- Ao andar, soma quem entra e desconta quem sai, sem refazer a conta.
- Tamanho fixo: médias móveis e maior soma de k itens.
- Tamanho variável: cresce pela direita e encolhe pela esquerda.

## soma-de-prefixos
- Guarda-se, para cada posição, a soma de tudo o que veio antes.
- A soma de um trecho é uma diferença entre dois acumulados.
- Montar custa O(n) uma vez; cada pergunta custa O(1).
- Se os dados mudam o tempo todo, não compensa.

## typed-arrays
- Cada casa tem um tamanho fixo em bytes e um só tipo de número.
- O tamanho da lista não muda: não existe push.
- Valor que não cabe é cortado, sem erro.
- Vários deles podem olhar para o mesmo bloco de memória.
- Use para dados binários; para o resto, array comum.

## o-que-e-uma-tabela-hash
- Uma função transforma a chave em um número de gaveta.
- Para achar, refaz a conta e abre a gaveta certa: O(1) em média.
- Duas chaves podem cair na mesma gaveta: é a colisão.
- Map, Set e muitos objetos do JavaScript funcionam com essa ideia.

## implementar-uma-tabela-hash
- A tabela é uma lista de gavetas, e cada gaveta é uma lista de pares.
- set troca o valor se a chave existe, ou acrescenta um par.
- get olha só os pares de uma gaveta.
- A chave guardada é comparada, porque a gaveta pode ter várias.

## colisoes-e-redimensionamento
- Colisão é duas chaves na mesma gaveta; é inevitável.
- Duas saídas: lista na gaveta, ou procurar a próxima livre.
- Fator de carga é itens divididos por gavetas.
- Passou do limite, dobram-se as gavetas e todos mudam de lugar.

## problemas-classicos-com-map-e-set
- A ideia comum: anotar o que já passou, para não olhar de novo.
- Map guarda contagens, posições e grupos; Set guarda presença.
- Quase todos trocam O(n²) por O(n).
- Escolher bem a chave é metade da solução.

## filtro-de-bloom
- Guarda só bits acesos, e não os itens.
- Se algum bit está apagado, o item com certeza não entrou.
- Se todos estão acesos, talvez tenha entrado.
- Nunca erra para o lado do não; erra um pouco para o lado do sim.
- Serve para evitar consultas caras.

## palindromos-e-anagramas
- Palíndromo se lê igual nos dois sentidos.
- Anagramas têm as mesmas letras, nas mesmas quantidades.
- Antes de comparar, limpe: minúsculas, sem acento, sem pontuação.
- Dois ponteiros testam palíndromo sem criar outro texto.

## busca-em-texto-kmp
- O jeito ingênuo tenta cada posição e recomeça do zero a cada erro.
- O KMP aproveita o que já leu e nunca recua no texto.
- Uma tabela diz quanto do padrão continua valendo após um erro.
- No trabalho, use includes ou indexOf.

## distancia-de-edicao
- Conta o mínimo de trocas, inserções e remoções entre dois textos.
- Uma tabela resolve os pedaços pequenos e reaproveita nos maiores.
- Custa O(n × m) de tempo; o espaço cai para uma linha.
- Serve para sugerir correções e achar nomes parecidos.

## caso-base-e-caso-recursivo
- Caso base: a entrada tão pequena que a resposta é imediata.
- Caso recursivo: resolve um pedaço e pede o resto a si mesma.
- Cada chamada precisa chegar mais perto do caso base.
- Recursão combina com dados que têm pedaços iguais ao todo.

## pilha-de-chamadas-e-estouro
- Cada chamada em andamento ocupa um quadro na pilha.
- O quadro guarda as variáveis e o ponto para onde voltar.
- A pilha tem tamanho limitado; passou, dá RangeError.
- Quase sempre a causa é um caso base que nunca chega.

## recursao-ou-laco
- Qualquer recursão pode virar laço, e o contrário também.
- Laço: uma sequência reta, sem gasto de pilha.
- Recursão: estruturas que se ramificam.
- Para converter, crie a sua própria pilha.

## backtracking
- Escolhe uma opção, avança e, se não der, desfaz e tenta a próxima.
- O passo de desfazer é o que dá nome à técnica.
- Podar cedo é o que a torna viável.
- No pior caso ainda é exponencial.

## dividir-e-conquistar
- Três passos: dividir, resolver os pedaços, combinar.
- Cortar ao meio faz a profundidade ser log n.
- Merge Sort, Quick Sort e busca binária são exemplos.
- Os pedaços precisam ser independentes; se repetem, é programação dinâmica.

## algoritmos-gulosos
- A cada passo, escolhe a melhor opção do momento e não volta atrás.
- É rápido e curto, quase sempre uma ordenação e uma passada.
- Só dá a resposta certa em alguns problemas.
- Um contraexemplo derruba a ideia; procure um antes de confiar.

## programacao-dinamica
- Serve quando os mesmos pedaços aparecem muitas vezes.
- Memoização: recursão com um caderno de respostas.
- Tabulação: preencher uma tabela do menor para o maior.
- Troca memória por tempo, e pode ir de exponencial a linear.

## troco-e-mochila
- Troco: para cada valor, o mínimo entre usar cada moeda.
- Mochila: para cada item, levar ou não levar.
- A mochila usa uma tabela de itens por capacidade.
- O custo depende do valor e da capacidade, e não só da quantidade de itens.

## maior-subsequencia-comum
- Subsequência mantém a ordem, e pode pular itens.
- A tabela guarda o tamanho da maior para cada par de começos.
- Voltando pela tabela, descobre-se quais itens são.
- O que ficou de fora é o que foi removido ou acrescentado: um diff.

## o-que-e-uma-fila
- FIFO: o primeiro a entrar é o primeiro a sair.
- Entra-se no fim e sai-se do começo, sem furar.
- Serve para manter a ordem de chegada e absorver picos.
- Em JavaScript, push e shift bastam para filas pequenas.

## implementar-uma-fila-eficiente
- shift desloca a lista inteira; em filas grandes, isso pesa.
- Com um índice de começo, sair é só andar um número.
- Com lista encadeada, entra e sai por pontas diferentes em O(1).
- De tempos em tempos, é preciso jogar fora a parte já usada.

## fila-circular
- Usa uma lista de tamanho fixo e dois números: onde começa e quantos há.
- O resto da divisão faz a posição voltar ao zero.
- Entrar e sair são O(1), e a memória nunca cresce.
- Cheia, ela pode recusar ou apagar o mais antigo.

## filas-no-dia-a-dia
- Uma fila separa quem pede de quem faz.
- Tarefas que falham voltam, com um número máximo de tentativas.
- O que esgota as tentativas vai para uma lista à parte.
- Em memória, a fila some quando o programa fecha.

## o-que-e-uma-fila-de-prioridade
- Cada item entra com uma prioridade, e sai o de maior urgência.
- Duas operações importam: inserir e tirar o primeiro.
- Com lista comum, uma das duas é lenta; com heap, as duas são O(log n).
- Nos empates, a ordem de chegada precisa ser guardada à parte.

## heap-binario
- No min-heap, cada item é menor ou igual aos seus dois filhos.
- O menor de todos está sempre na posição zero.
- Os filhos da posição i ficam em 2i+1 e 2i+2.
- A lista não está ordenada: só o topo é garantido.

## inserir-e-remover-do-heap
- Inserir: põe no fim e sobe enquanto for menor que o de cima.
- Remover: o último vai para o topo e desce trocando com o menor filho.
- Cada operação percorre um caminho só: O(log n).
- Uma função de comparação serve para números, datas e objetos.

## top-k-e-agendamento
- Para os K maiores, guarde um heap pequeno com o menor no topo.
- Cada item novo só precisa ganhar do pior dos K.
- Custa O(n log k) e memória para K itens.
- Um agendador é um heap ordenado pelo horário.

## o-que-e-uma-pilha
- LIFO: o último a entrar é o primeiro a sair.
- Só se mexe no topo, com push e pop.
- As duas operações são O(1) em um array comum.
- Serve para voltar atrás: desfazer, histórico, chamadas de função.

## implementar-uma-pilha
- Uma classe com campo privado impede mexer no meio.
- Por dentro, um array resolve com O(1).
- Guardar o menor junto de cada item responde o mínimo em O(1).
- Pilhas avaliam contas sem precisar de parênteses.

## parenteses-balanceados
- Abriu: põe na pilha. Fechou: o topo precisa ser o par.
- No fim, a pilha tem de estar vazia.
- Contar quantos abrem e fecham não é suficiente.
- É assim que o editor acha a chave que faltou.

## desfazer-e-refazer
- Duas pilhas: uma do que foi feito, outra do que foi desfeito.
- Desfazer move da primeira para a segunda; refazer, o contrário.
- Uma ação nova esvazia a pilha de refazer.
- Guarde fotos do estado ou ações com o seu inverso.

## o-que-e-um-deque
- Deque se lê "déque" e quer dizer fila de duas pontas.
- Põe e tira do começo e do fim.
- Com ele se faz tanto uma fila quanto uma pilha.
- Em JavaScript, as operações no começo do array são O(n).

## implementar-um-deque
- Uma lista circular com começo e quantidade atende as duas pontas.
- Entrar na frente é andar o começo para trás, dando a volta.
- Quando enche, dobra de tamanho e arruma tudo.
- Uma lista duplamente encadeada também serve.

## janela-deslizante-com-deque
- O deque guarda só os candidatos a maior, do maior para o menor.
- Quem chega expulsa pelo fundo todos os menores que ele.
- Quem saiu da janela cai pela frente.
- A resposta está sempre na frente, e o total é O(n).

## implementar-uma-lista-encadeada
- Cada nó guarda um valor e a seta para o próximo.
- Inserir no começo é O(1); achar um valor é O(n).
- Para remover, é preciso ter na mão o nó anterior.
- Um nó falso no começo elimina os casos especiais.

## lista-duplamente-encadeada
- Cada nó tem duas setas: anterior e próximo.
- Com o nó na mão, remover é O(1).
- Dá para percorrer nos dois sentidos.
- Toda mudança mexe em até quatro setas.

## inverter-uma-lista-encadeada
- Percorre-se a lista virando uma seta por vez.
- São três variáveis: anterior, atual e próximo.
- Guarde o próximo antes de virar a seta.
- É O(n) de tempo e O(1) de memória.

## detectar-ciclos-em-listas
- Um ciclo faz qualquer laço sobre a lista nunca terminar.
- Dois ponteiros, um com passo 1 e outro com passo 2, se encontram se houver ciclo.
- Um Set com os nós visitados também resolve, com mais memória.
- O mesmo truque acha o meio da lista em uma passada.

## lru-cache
- LRU quer dizer usado há mais tempo: é quem sai quando enche.
- Ler também conta como uso e leva o item para o fim da fila.
- Com Map, que lembra a ordem de inserção, cabe em poucas linhas.
- A versão clássica usa um Map e uma lista duplamente encadeada.

## o-que-e-uma-arvore-binaria
- Cada nó tem no máximo dois filhos: esquerda e direita.
- A raiz é o topo; as folhas não têm filhos.
- Cada filho é a raiz de uma árvore menor, e por isso a recursão combina.
- A altura decide a velocidade: o ideal é perto de log n.

## percursos-em-arvores
- Pré-ordem: o nó antes dos filhos; serve para copiar e desenhar.
- Em ordem: esquerda, nó, direita; na árvore de busca, sai tudo ordenado.
- Pós-ordem: os filhos antes do nó; serve para somar e apagar.
- Por nível: andar por andar, com uma fila.

## arvores-balanceadas
- Inserir em ordem crescente transforma a árvore em uma lista.
- Uma rotação muda a forma sem quebrar a regra de busca.
- AVL: a altura dos dois lados difere no máximo em um.
- Rubro-negra: regras de cor, menos giros, um pouco menos certinha.

## trie
- Cada passo da raiz para baixo é uma letra.
- Palavras com o mesmo começo compartilham os primeiros nós.
- Achar tudo que começa com um prefixo não depende do tamanho do dicionário.
- Uma marca no nó diz onde uma palavra termina.

## arvore-de-segmentos
- Cada nó guarda o resumo de um trecho da lista.
- Uma pergunta junta poucos nós prontos: O(log n).
- Mudar um número refaz só o caminho até o topo: O(log n).
- Serve para soma, menor, maior e outras contas que se juntam.

## grafos-em-javascript
- Um grafo tem pontos, os vértices, e ligações, as arestas.
- A ligação pode ter direção e pode ter peso.
- Toda árvore é um grafo; grafos podem ter voltas e partes soltas.
- Por causa das voltas, é preciso marcar quem já foi visitado.

## representar-grafos
- Lista de adjacência: para cada ponto, os seus vizinhos. É a escolha padrão.
- Matriz: uma tabela de todos com todos; responde se há ligação em O(1).
- Lista de arestas: só os pares; boa para ordenar por peso.
- A matriz gasta n², mesmo com poucas ligações.

## busca-em-largura
- Visita primeiro os vizinhos, depois os vizinhos dos vizinhos.
- Usa uma fila e uma marca de quem já foi visto.
- A primeira vez que chega a um ponto é pelo caminho mais curto.
- Só vale quando todas as ligações têm o mesmo custo.

## busca-em-profundidade
- Avança enquanto houver vizinho novo; sem saída, volta um passo.
- Escreve-se com recursão ou com uma pilha.
- Ótima para contar grupos, achar ciclos e explorar tudo.
- Não garante o caminho mais curto.

## dijkstra-em-javascript
- Mantém a menor distância conhecida até cada ponto.
- A cada passo, fecha o ponto aberto mais próximo do início.
- Tenta melhorar os vizinhos passando por ele.
- Com uma fila de prioridade, custa O((V + E) log V).
- Não aceita pesos negativos.

## bellman-ford-e-floyd-warshall
- Bellman-Ford tenta melhorar por todas as ligações, V menos 1 vezes.
- Aceita pesos negativos e avisa se há um ciclo negativo.
- Floyd-Warshall calcula a distância entre todos os pares.
- São mais lentos que o Dijkstra, e muito curtos de escrever.

## a-estrela
- Soma o que já andou com um palpite do que falta.
- O palpite nunca pode ser maior que a distância real.
- Com palpite zero, ele é o Dijkstra.
- É o algoritmo clássico dos personagens de jogos.

## ordenacao-topologica-em-javascript
- Cada tarefa aparece depois de tudo o que ela precisa.
- Kahn: comece pelas que não dependem de ninguém e vá liberando as outras.
- Pode haver mais de uma ordem certa.
- Se sobrar tarefa sem liberar, há um círculo de dependências.

## union-find
- Cada grupo tem um representante.
- Juntar dois grupos é fazer um representante apontar para o outro.
- Dois itens estão juntos se têm o mesmo representante.
- Encurtar os caminhos deixa cada operação quase O(1).

## kruskal-e-prim
- Objetivo: todos ligados, sem voltas, com a menor soma.
- Com V pontos, a resposta tem V menos 1 ligações.
- Kruskal pega as mais baratas do mapa, pulando as que fecham volta.
- Prim cresce a partir de um ponto, sempre pela mais barata.
- Os dois chegam ao mesmo custo total.

## cheat-sheet-do-javascript
- const por padrão; let se for trocar; var, nunca.
- Compare com três iguais.
- Interrogação com ponto evita o erro; duas interrogações dão um valor padrão.
- Só oito valores contam como falso.

## cheat-sheet-de-strings-arrays-e-objetos-em-javascript
- Cada linha mostra o resultado logo ao lado.
- Os marcados como mudam o original pedem cuidado.
- toSorted, toReversed e with devolvem cópia.
- Em listas, at com -1 é o último.

## cheat-sheet-do-dom-e-dos-eventos
- querySelector acha um; querySelectorAll, todos.
- textContent para texto; innerHTML só com conteúdo seu.
- signal remove vários ouvintes de uma vez.
- Leia medidas antes de escrever estilos.

## cheat-sheet-de-assincronia-em-javascript
- Independentes: comece juntos e espere com all.
- fetch não falha com 404: confira ok.
- forEach não espera; for...of espera.
- Todo pedido merece um tempo limite.

## erros-famosos-do-javascript
- Cannot read properties of undefined: o da esquerda do ponto não existe.
- is not a function: o nome existe, mas não é função.
- is not defined: o nome não existe ali.
- Unexpected token: o texto está quebrado antes dali.

## armadilhas-classicas-do-javascript
- Contas com vírgula têm sobras: trabalhe em centavos.
- sort ordena como texto.
- Objetos são comparados pelo endereço.
- O mês em Date começa do zero.

## perguntas-de-entrevista-de-javascript
- Responda em uma frase e dê um exemplo.
- Diga quando usaria, e quando não.
- Não sabe? Diga como descobriria.
- Pense em voz alta nos exercícios.

## variaveis-e-tipos
- `const` não recebe outro valor, e `let` recebe. Evite `var`, que tem regras antigas.
- `undefined` é ausência de valor. `null` é “vazio” de propósito.
- O JavaScript converte tipos sozinho: `"5" + 1` vira `"51"`. E `0.1 + 0.2` não dá exatamente `0.3`.

## condicionais
- `if`, `else` e `switch` escolhem qual trecho executar.
- Coloque a condição mais específica primeiro. A mais ampla, no começo, engole as outras.
- Retornos antecipados evitam muitos níveis de `if`.

## lacos-de-repeticao
- `while` repete enquanto a condição vale, `for` conta e `for...of` percorre os itens.
- O erro clássico é errar o limite por um. Se a condição nunca fica falsa, o laço não termina.
- Dois laços aninhados sobre a mesma lista fazem n² voltas.

## funcoes
- Uma função recebe dados, faz um trabalho e devolve um resultado com `return`.
- Mostrar não é devolver: `console.log` não entrega o valor a quem chamou.
- Prefira funções curtas, que não alteram dados de fora.

## escopo-e-closures
- `let` e `const` valem só dentro do bloco `{ }` em que nasceram.
- Closure é a função que continua acessando as variáveis do lugar em que foi criada. Ela guarda o acesso, não uma cópia.
- `var` em um laço com callbacks faz todos verem o último valor.

## arrays-e-objetos
- Array guarda valores em ordem, a partir da posição 0. Objeto guarda valores com nome.
- `b = a` não copia: as duas variáveis apontam para o mesmo objeto.
- `const` não impede alterar o conteúdo, e ler o que não existe devolve `undefined`.

## modulos-es
- Cada arquivo tem escopo próprio, publica com `export` e usa com `import`.
- No navegador e no Node.js, o caminho leva a extensão, como `./soma.js`.
- Cuidado com dependências circulares e com a mistura com CommonJS (`require`).

## event-loop
- O JavaScript executa um trecho por vez. O que demora avisa quando termina, por uma fila.
- `async` não torna um cálculo pesado leve: ele continua bloqueando tudo. Para isso existem os workers.
- `setTimeout(fn, 0)` roda o mais cedo possível, e não na hora.

## promises-e-async-await
- A promise representa um resultado que ainda vai chegar. O `await` pausa a função sem bloquear o programa.
- Operações independentes podem correr juntas, com `Promise.all`.
- Trate as rejeições e limite quantas operações disparam ao mesmo tempo.

## bubble-sort
- Compara vizinhos e troca os que estão fora de ordem. A cada volta, o maior valor vai para o fim.
- Se uma volta passa sem trocas (`swapped`), a lista está ordenada.
- Custa O(n²): serve para aprender, não para listas grandes.

## selection-sort
- Procura o menor valor da parte não ordenada e o leva para o fim da parte ordenada.
- Faz poucas trocas, mas sempre compara tudo: O(n²), mesmo com a lista pronta.

## insertion-sort
- Pega um valor por vez e o encaixa na parte já ordenada.
- Vai bem em listas pequenas ou quase ordenadas, e é estável.
- Em listas grandes e fora de ordem, custa O(n²).

## shell-sort
- É um Insertion Sort que começa comparando valores distantes e termina com os vizinhos.
- Os saltos maiores reduzem os deslocamentos. O desempenho depende dos incrementos escolhidos.
- Não é estável.

## merge-sort
- Divide a lista até sobrar um valor em cada parte e junta as partes já em ordem.
- Custa O(n log n) sempre e é estável, graças ao `<=` na junção.
- O preço é a memória extra das sublistas.

## quick-sort
- Escolhe um pivot, separa menores e maiores e repete em cada lado.
- Em média custa O(n log n). Com um pivot ruim, chega a O(n²).
- Usar o primeiro ou o último como pivot é o pior caso em uma lista já ordenada.

## planilha-em-javascript
- O projeto é uma planilha com fórmulas, desfazer, gravação no navegador e abas que conversam.
- Cinco perigos guiam o desenho: volume, recálculo, ciclo, tela travada e duas abas abertas.
- Nenhuma biblioteca vai para o navegador, só módulos que você escreve.
- Na medição final, mudar uma célula entre um milhão levou perto de 40 ms até aparecer na tela.

## planilha-em-javascript-arquitetura
- O domínio recebe pares de célula e texto e devolve valores, sem tocar no navegador.
- Os números moram numa fila contínua de memória, com uma posição para cada célula.
- As portas são descritas em comentários JSDoc, porque JavaScript puro não tem interfaces.
- Dois arquivos encaixam as peças: um do lado da tela e outro do lado do worker.

## planilha-em-javascript-formulas
- O texto vira pedaços, e os pedaços viram uma função montada com closures.
- Cada sinal tem uma força, e a comparação das forças resolve a ordem das contas.
- A leitura acontece uma vez; depois disso, refazer a conta é só chamar a função.
- Erros como divisão por zero são valores que passam adiante, sem try e catch no meio da conta.

## planilha-em-javascript-dependencias
- O grafo guarda, para cada célula, quais fórmulas a leem.
- Uma faixa grande é um nó só, e cada fórmula que a usa se liga a ele.
- A ordem certa sai de uma contagem: só é refeito quem já não espera por ninguém.
- Quem nunca chega a zero espera por si mesmo, e isso é um ciclo.

## planilha-em-javascript-tela
- Só existem na página as linhas que cabem na tela, mais uma.
- A linha que sai por cima é reaproveitada embaixo, sem criar nem apagar elementos.
- O desenho acontece no máximo uma vez por quadro, mesmo com muitos eventos de rolagem.
- O leitor de tela recebe o tamanho verdadeiro da planilha pelos atributos aria.

## planilha-em-javascript-worker
- O worker guarda a planilha inteira, e a página só conhece o pedaço que mostra.
- Cada pedido leva um número, e a resposta volta com o mesmo número.
- Se o worker quebra, a página abre outro, que relê o que estava guardado.
- Uma resposta atrasada é ignorada quando a pessoa já foi para outra célula.

## planilha-em-javascript-desfazer-e-abas
- Cada mudança leva um número de vez e o nome da aba que a fez.
- A mais nova vence em todo lugar, então as cópias terminam iguais em qualquer ordem.
- Desfazer só volta a célula que ainda está como você a deixou.
- O IndexedDB guarda uma ficha por célula, e a comparação acontece dentro da transação.

## planilha-em-javascript-desempenho-e-entrega
- O cronômetro vai do Enter até a célula nova ser pintada, e não só até a conta terminar.
- Com cem mil células, mudar uma caiu de cerca de 1,2 segundo para 36 milissegundos.
- Dez vezes mais células quase não mudam o tempo, porque o trabalho depende do que foi afetado.
- Um dos testes derruba o motor de propósito e confere que nada guardado se perdeu.
