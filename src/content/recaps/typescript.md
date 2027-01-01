## o-que-e-typescript
- TypeScript é JavaScript com anotações de tipo.
- Um tipo diz quais valores cabem em um lugar e o que se pode fazer com eles.
- O compilador, chamado tsc, confere tudo antes de o programa rodar.
- No fim, os tipos são apagados e sobra JavaScript comum.

## erros-que-o-typescript-pega
- Nome de propriedade digitado errado.
- Argumento que faltou ou que veio do tipo errado.
- Valor que pode estar vazio e foi usado como se existisse.
- Caso esquecido depois de uma mudança.
- Tudo isso aparece no editor, antes de o programa rodar.

## autocompletar-e-refatorar-com-typescript
- Ao digitar um ponto, o editor lista o que existe naquele objeto.
- Passar o mouse mostra o tipo de qualquer nome.
- Renomear símbolo troca só os usos verdadeiros, em todos os arquivos.
- Localizar e substituir troca texto, sem saber o que ele significa.

## quando-usar-typescript
- Vale mais quando o código cresce, dura ou passa por várias pessoas.
- Custa aprendizado, configuração e algum tempo lutando com tipos.
- Um script curto e descartável pode continuar em JavaScript.
- Há um meio-termo: conferir JavaScript com comentários JSDoc.

## historia-do-typescript
- Nasceu na Microsoft e foi mostrado ao público em outubro de 2012.
- As versões novas podem acusar erros que as antigas deixavam passar.
- A versão 6, de março de 2026, mudou vários padrões e preparou a mudança.
- A versão 7, de julho de 2026, trouxe o compilador reescrito em Go.
- Projetos antigos podem usar opções que não existem mais.

## todo-javascript-e-typescript
- Toda a escrita do JavaScript é aceita em um arquivo TypeScript.
- Aceitar a escrita é diferente de aprovar os tipos.
- Um arquivo .js renomeado para .ts pode mostrar erros e ainda assim rodar.
- O TypeScript acrescenta tipos, interfaces, enums e pouca coisa mais.

## os-tipos-somem-na-compilacao
- O compilador retira os tipos e deixa o JavaScript igual ao que você escreveu.
- Um programa rodando não consegue perguntar qual é a interface de um valor.
- Tipos não deixam o programa mais lento nem mais rápido.
- Anotar um número não transforma um texto em número.

## erro-de-tipo-e-erro-de-execucao
- Erro de tipo é apontado pelo tsc, com um código como TS2322.
- Erro de execução é lançado pelo programa enquanto roda, como TypeError.
- Por padrão, o tsc gera o JavaScript mesmo quando encontra erros.
- A opção noEmitOnError impede isso.

## o-que-o-typescript-nao-protege
- Dados que chegam de fora não são conferidos.
- Uma conta errada com os tipos certos passa.
- `any`, `as` e `!` mandam o conferente confiar em você.
- Pelo padrão, pegar um item fora da lista não gera aviso.

## instalar-o-typescript
- O TypeScript se instala com o npm, que vem junto com o Node.js.
- Instale dentro de cada projeto, como dependência de desenvolvimento.
- Rode com npx tsc, que usa a versão daquele projeto.
- O comando npx tsc --init cria o arquivo de configuração.

## preparar-o-editor-para-typescript
- O VS Code já entende TypeScript sem instalar extensão.
- Sublinhado vermelho é erro; passe o mouse para ler.
- F2 renomeia, F12 vai até a definição, Ctrl + ponto sugere correções.
- O editor pode usar uma versão diferente da do projeto: confira.

## o-arquivo-tsconfig-json
- Fica na raiz do projeto e diz como o TypeScript deve trabalhar.
- `include` escolhe os arquivos; `compilerOptions` escolhe as regras.
- Com ele presente, rode npx tsc sem citar arquivos.
- `extends` aproveita a configuração de outro arquivo.
- O comando --showConfig mostra a configuração final.

## strict-no-typescript
- `strict` liga um grupo de regras de uma vez só.
- As duas mais sentidas são noImplicitAny e strictNullChecks.
- Desde a versão 6 ele vem ligado; antes era preciso ligar.
- Sem ele, valores vazios e parâmetros sem tipo passam calados.

## alem-do-strict-no-typescript
- `strict` não liga todas as conferências que existem.
- noUncheckedIndexedAccess é a que mais evita falhas de verdade.
- noUnusedLocals e noUnusedParameters apontam sobras.
- noImplicitReturns e noFallthroughCasesInSwitch pegam caminhos esquecidos.

## typescript-playground
- Fica em typescriptlang.org/play e roda no navegador.
- À esquerda o seu código, à direita o resultado em JavaScript.
- Dá para trocar a versão do TypeScript e as opções.
- O endereço da página guarda o código: cuidado com dados privados.

## primeiro-arquivo-ts
- Um arquivo TypeScript termina em .ts.
- A etiqueta vem depois do nome, com dois-pontos.
- Errar de propósito é o melhor jeito de conhecer o conferente.
- Arquivos com telas em JSX terminam em .tsx.

## rodar-o-tsc
- npx tsc faz dois trabalhos: confere os tipos e gera JavaScript.
- Sem mensagem quer dizer que deu certo.
- outDir separa o que você escreve do que é gerado.
- Nunca edite os arquivos gerados: eles são refeitos.

## modo-watch-do-typescript
- npx tsc --watch fica rodando e reconfere a cada vez que você salva.
- Só o que mudou é refeito, e por isso a resposta é rápida.
- Para encerrar, aperte Ctrl + C.
- Ele confere e gera, mas não executa o programa.

## noemit-checar-sem-gerar
- noEmit faz o tsc conferir e não escrever arquivo nenhum.
- É o modo mais usado quando Vite, Next.js ou Node.js rodam o código.
- Crie um script typecheck e rode antes de publicar.
- Quem empacota o site não confere tipos.

## target-module-e-lib
- `target` diz até que ano de JavaScript o resultado pode usar.
- `lib` diz quais recursos prontos existem, como Map e document.
- `module` diz como import e export serão escritos.
- O target troca a escrita, mas não inventa funções que faltam.

## moduleresolution-e-paths
- moduleResolution define as regras para achar o arquivo de um import.
- nodenext segue o Node.js e exige a extensão; bundler é mais solto.
- paths cria apelidos, mas só para o conferente.
- Quem roda o programa também precisa conhecer o apelido.
- Os imports do package.json funcionam nos dois lugares.

## apagar-tipos-com-erasablesyntaxonly
- Ferramentas rápidas apagam os tipos de um arquivo por vez, sem olhar os outros.
- erasableSyntaxOnly proíbe o que não pode ser só apagado, como enum.
- verbatimModuleSyntax exige import type para importar um tipo.
- isolatedModules avisa do que não funciona olhando um arquivo só.

## esbuild-swc-e-tsx
- Há dois trabalhos: conferir os tipos e transformar em JavaScript.
- esbuild e SWC só transformam, e por isso são tão rápidos.
- tsx roda um arquivo .ts na hora, usando o esbuild por dentro.
- Nenhum dos três mostra erro de tipo.
- Use um deles para rodar e o tsc --noEmit para conferir.

## build-incremental-e-referencias
- incremental grava em disco o que já foi conferido.
- Da segunda vez, só o que mudou é refeito.
- Referências dividem o projeto em pedaços com fronteiras claras.
- tsc --build constrói os pedaços na ordem certa e pula os que não mudaram.

## source-maps-no-typescript
- O programa que roda é o .js, mas você escreveu o .ts.
- O source map liga as duas versões, linha por linha.
- Ligue com sourceMap no tsconfig e --enable-source-maps no Node.js.
- No navegador, as ferramentas de desenvolvedor leem o mapa sozinhas.

## rodar-typescript-direto-no-node
- No Node.js atual, node arquivo.ts funciona sem instalar nada.
- Ele troca os tipos por espaços e roda o resto.
- Os tipos não são conferidos e o tsconfig.json é ignorado.
- O import precisa da extensão .ts, e import de tipo leva a palavra type.
- enum, namespace com código e JSX não funcionam.

## como-ler-erros-do-typescript
- Toda mensagem traz arquivo, linha, coluna, código e motivo.
- "A is not assignable to B" quer dizer: veio A, mas ali só cabe B.
- Nas mensagens longas, a última linha costuma ter a causa.
- Conserte o primeiro erro e confira de novo: outros podem sumir.
- A opção --locale pt-br mostra as mensagens em português.

## inferencia-no-typescript
- Inferir é descobrir o tipo pelo valor, sem você escrever nada.
- Variável que nasce com valor quase nunca precisa de anotação.
- Parâmetro de função sempre precisa.
- Lista vazia e variável sem valor inicial pedem ajuda.

## null-undefined-e-strictnullchecks
- `undefined` é "ninguém preencheu"; `null` é "vazio de propósito".
- Com strictNullChecks, um valor só pode ser vazio se o tipo disser.
- O conferente obriga a conferir antes de usar um valor talvez vazio.
- Um if, o `?.` e o `??` resolvem quase tudo.

## bigint-e-symbol-no-typescript
- `bigint` guarda inteiros de qualquer tamanho, escritos com n no fim.
- Não dá para misturar bigint e number na mesma conta.
- `symbol` cria um valor único, usado como chave que não colide.
- No dia a dia, você usa pouco os dois.

## unique-symbol
- `symbol` é qualquer símbolo; `unique symbol` é um em particular.
- Um símbolo guardado em const ganha tipo próprio sozinho.
- Só const e static readonly podem ter esse tipo.
- Para citar o tipo, use typeof e o nome da constante.

## const-e-let-no-typescript
- Em const, o TypeScript guarda o valor exato como tipo.
- Em let, ele alarga para string, number ou boolean.
- Campos de um objeto em const também são alargados, porque podem mudar.
- Esse é o motivo de erros como "string não cabe em norte ou sul".

## arrays-no-typescript
- `string[]` é uma lista de textos.
- `Array<string>` quer dizer exatamente a mesma coisa.
- `readonly string[]` é uma lista só para ler.
- Uma lista comum cabe onde se pede readonly; o contrário, não.

## tuplas-no-typescript
- Uma tupla fixa quantos itens há e o tipo de cada posição.
- Escreve-se com os tipos entre colchetes, como [string, number].
- Uma lista comum não vira tupla sozinha: é preciso dizer.
- Com três ou mais itens, um objeto costuma ser mais claro.

## tuplas-nomeadas-e-variadicas
- Os nomes servem só para quem lê; não mudam como se acessa.
- Um ? marca a posição que pode faltar, sempre no fim.
- Os três pontinhos aceitam um trecho de tamanho livre.
- Dá para montar uma tupla a partir de outra.

## objetos-opcionais-e-readonly
- O tipo de um objeto lista o nome e o tipo de cada campo.
- O ? marca um campo que pode faltar.
- `readonly` impede trocar o campo depois de criado.
- Campo opcional precisa ser conferido antes de usar.

## exactoptionalpropertytypes
- Por padrão, um campo opcional aceita também undefined escrito à mão.
- Com esta opção, o campo pode faltar, mas não pode valer undefined.
- A diferença aparece ao juntar objetos e ao usar in.
- O npx tsc --init da versão 7 já a liga.

## assinaturas-de-indice
- Serve para objetos usados como dicionário: chave livre, valor com tipo.
- Escreve-se com a chave entre colchetes, como [cidade: string].
- Todos os valores precisam ter o tipo declarado.
- Uma chave que não existe devolve undefined, e o padrão não avisa.
- Se você conhece as chaves, liste-as: é melhor.

## objetos-aninhados-no-typescript
- Um campo pode ter como tipo outro objeto ou uma lista de objetos.
- Dê nome a cada parte em vez de escrever tudo em um bloco só.
- Para pegar o tipo de um pedaço, use colchetes: Pedido['endereco'].
- Com campo opcional no caminho, use ?. em cada parada incerta.

## nouncheckedindexedaccess
- Pelo padrão, lista[9] tem o tipo do item, mesmo que não exista.
- Com a opção, o tipo passa a incluir undefined.
- Vale para arrays e para objetos usados como dicionário.
- for...of, map e find evitam o índice e o incômodo.

## propriedades-a-mais-no-typescript
- Um objeto escrito na hora não pode ter campos que o tipo não conhece.
- O mesmo objeto, guardado antes em uma variável, é aceito.
- A regra existe para pegar erros de digitação em campos opcionais.
- Não conte com ela para limpar dados vindos de fora.

## tipos-literais
- Um tipo literal é um valor usado como tipo, como 'norte'.
- Com a barra vertical, vira uma lista de opções permitidas.
- O editor sugere as opções e recusa o que está fora da lista.
- Funciona com textos, números e true ou false.

## as-const
- `as const` diz que nada naquele valor vai mudar.
- Os textos viram literais, os campos viram readonly e a lista vira tupla.
- Serve para tirar o tipo de uma lista que já existe no código.
- Não congela o valor com o programa rodando.

## enums-no-typescript
- Um enum dá nome a um grupo fechado de opções.
- Sem valores, as opções viram 0, 1, 2 e assim por diante.
- Com textos, o valor aparece legível nos registros e no banco.
- É um dos poucos recursos que geram código no JavaScript.

## const-enum
- O const enum é trocado pelo valor em cada lugar onde aparece.
- Não sobra objeto nenhum no JavaScript.
- Ferramentas que olham um arquivo por vez não conseguem fazer a troca.
- Em biblioteca, prende o valor antigo no código de quem usa.
- Um objeto com as const resolve o mesmo problema sem a armadilha.

## enum-ou-uniao-de-literais
- A união de textos é a mais leve e não gera código.
- O objeto com as const dá nome e permite percorrer as opções.
- O enum é comum em código existente, mas não roda direto no Node.js.
- Comece pela união; suba para o objeto quando precisar da lista.

## uniao-no-typescript
- A barra vertical quer dizer "ou".
- Sem conferir, só dá para usar o que os dois tipos têm em comum.
- Conferir o tipo libera o resto.
- Não confunda a lista de uniões com a união de listas.

## intersecao-no-typescript
- O & quer dizer "e": o valor precisa cumprir os dois tipos.
- Com objetos, o resultado tem os campos de todos.
- Serve para acrescentar campos sem reescrever um tipo.
- Interseção tem mais campos; união tem menos garantias.

## conflitos-em-intersecoes
- Se dois tipos dão tipos diferentes ao mesmo campo, ele vira a soma das exigências.
- Exigências impossíveis viram never, e o campo não pode ser preenchido.
- O erro só aparece quando você tenta criar o valor.
- Para trocar o tipo de um campo, tire-o com Omit antes de somar.

## unioes-com-null-e-undefined
- Escreva no tipo que o vazio é possível: Date | null.
- Confira cedo e saia; o resto da função fica limpo.
- Com == null você cobre null e undefined de uma vez.
- Cuidado com zero e texto vazio: eles não são "nada".

## type-alias
- `type` dá um nome a qualquer tipo.
- Serve para objetos, uniões, tuplas, funções e combinações.
- É só um apelido: não cria um tipo diferente do original.
- Usa-se nome com a primeira letra maiúscula.

## interface-no-typescript
- Uma interface descreve os campos e as funções de um objeto.
- Vale o formato: o objeto não precisa citar a interface.
- `extends` cria uma interface maior a partir de outra.
- Some na compilação: não existe com o programa rodando.

## type-ou-interface
- Para descrever um objeto comum, os dois servem igualmente.
- Só type faz união, tupla e tipos calculados.
- Só interface pode ser reaberta e completada depois.
- extends acusa conflitos de campo na declaração; o & não.
- Escolham um como padrão no projeto e sigam.

## declaration-merging
- Duas interfaces com o mesmo nome, no mesmo lugar, viram uma só.
- Serve para completar tipos de bibliotecas e do navegador.
- O mesmo campo com tipos diferentes é erro.
- Entre arquivos com import e export, nomes iguais não se misturam.

## tipos-de-arvores-e-json
- Um tipo pode usar o próprio nome na definição.
- Serve para menus, pastas, comentários e qualquer árvore.
- É preciso haver uma parada: lista que pode ser vazia ou campo opcional.
- O JSON inteiro cabe em um tipo de seis linhas.

## branded-types
- Para o TypeScript, dois apelidos de number são a mesma coisa.
- Uma marca só no tipo torna os dois incompatíveis.
- O valor continua sendo um número comum, sem peso extra.
- Uma função confere e aplica a marca em um lugar só.

## any-no-typescript
- `any` quer dizer "não confira nada aqui".
- Ele contagia: o que sai de um any também é any.
- Aparece sozinho em JSON.parse, em resposta.json() e em bibliotecas sem tipos.
- Quase sempre unknown resolve sem abrir mão da segurança.

## unknown-no-typescript
- `unknown` aceita tudo na entrada, como any.
- Mas não deixa usar o valor sem conferir o que ele é.
- É o tipo certo para dados que vêm de fora.
- typeof, Array.isArray, instanceof e in abrem a caixa.

## never-no-typescript
- `never` é o tipo sem nenhum valor possível.
- Aparece em função que só lança erro ou nunca termina.
- Aparece quando todos os casos já foram tratados.
- Em mensagens de erro, costuma indicar um conflito ou uma lista vazia sem tipo.

## void-no-typescript
- `void` é o retorno de uma função que não devolve resultado.
- Ele diz a quem chama: não use o que sair daqui.
- `undefined` é um valor de verdade; void é uma intenção.
- Não use void em variáveis nem em parâmetros.

## o-tipo-do-erro-no-catch
- Com strict, a variável do catch é unknown.
- Em JavaScript dá para lançar texto, número ou objeto, e não só Error.
- Use instanceof Error antes de ler a mensagem.
- Crie classes de erro próprias para saber o que houve.

## object-e-chaves-vazias
- `object`, minúsculo, aceita tudo o que não é primitivo.
- `{}` aceita quase tudo, menos null e undefined.
- `Object`, maiúsculo, é parecido com {} e não se usa.
- Para "qualquer coisa", use unknown; para dicionário, Record.

## afirmacoes-de-tipo-as
- `as` troca a etiqueta sem conferir nem converter.
- `!` afirma que o valor não é null nem undefined.
- Se você estiver errado, o erro volta com o programa rodando.
- `as unknown as` força qualquer troca e é sinal de alerta.

## satisfies
- Anotar com dois-pontos confere, mas esquece os detalhes do valor.
- satisfies confere e mantém os detalhes.
- É ótimo para tabelas de configuração e mapas de rotas.
- Ele não força nada: se não cumpre, é erro.

## funcao-tipada
- O tipo de cada parâmetro vem depois do nome dele.
- O tipo do retorno vem depois dos parênteses.
- Quem chama é conferido: quantidade, ordem e tipo dos argumentos.
- Quem escreve também: a função precisa devolver o que prometeu.

## tipo-de-funcao
- O formato de uma função se escreve com uma seta: (peso: number) => number.
- Com um nome, ele serve para várias funções e parâmetros.
- Quem recebe o tipo não precisa repetir as anotações.
- Uma função com menos parâmetros cabe onde se pede uma com mais.

## assinaturas-de-chamada-e-construtor
- Uma função é um objeto e pode ter campos próprios.
- A assinatura de chamada descreve a função dentro de um tipo de objeto.
- A assinatura de construtor, com new, descreve algo que cria objetos.
- Serve para receber uma classe como argumento.

## funcoes-como-parametro-no-typescript
- Um callback é uma função entregue a outra, que decide quando chamá-la.
- Descreva o que ela recebe e o que se espera de volta.
- Quem chama não precisa anotar os parâmetros do callback.
- Um callback opcional se chama com ?.().

## anotar-ou-inferir-o-retorno
- Sem anotação, o retorno é calculado a partir dos return.
- Anotar transforma o retorno em promessa, conferida dentro da função.
- Anote funções exportadas e as que têm vários caminhos.
- Em funções curtas e internas, deixe inferir.

## parametros-desestruturados-no-typescript
- O tipo vem depois do objeto inteiro, e não de cada campo.
- Dentro das chaves, dois-pontos quer dizer novo nome, e não tipo.
- Com mais de dois campos, dê nome ao tipo.
- O valor padrão fica ao lado do campo.

## parametros-rest-no-typescript
- Os três pontinhos no último parâmetro juntam o que sobrou em uma lista.
- O tipo é sempre de lista ou de tupla.
- Espalhar uma lista comum em uma função de dois argumentos é erro.
- Com as const ou uma tupla, o tamanho fica conhecido e passa.

## funcoes-assincronas-no-typescript
- Uma função async sempre devolve uma Promise.
- Promise<number> é "um número, mais tarde".
- O await abre a promessa e entrega o valor.
- Esquecer o await costuma dar erro de tipo: aproveite.

## o-tipo-de-this
- this é quem chamou a função, decidido na hora da chamada.
- Um primeiro parâmetro chamado this dá tipo a ele e some no JavaScript.
- Arrow functions usam o this de onde foram escritas.
- Passar um método solto é o jeito clássico de perder o this.

## tipagem-pelo-contexto
- O lugar onde a função é escrita diz os tipos dos parâmetros dela.
- Funciona em callbacks, em ouvintes de eventos e em variáveis anotadas.
- Se você tira a função dali, o contexto some e falta anotar.
- Vale também para objetos e listas, não só para funções.

## callbacks-de-map-filter-e-reduce
- map devolve uma lista do tipo que o callback devolver.
- filter mantém o tipo dos itens, ou o estreita quando dá para provar.
- reduce usa o tipo do valor inicial como tipo do acumulado.
- Valor inicial vazio, como {} ou [], é onde você ajuda.

## callback-void
- Em um tipo de função, void significa "vou ignorar a resposta".
- Por isso uma função que devolve algo também serve.
- Em uma função escrita com : void, devolver valor é erro.
- Cuidado ao passar função async onde se espera void.

## arrow-functions-em-tsx
- Em .tsx, um sinal de menor pode ser o começo de uma tag.
- Por isso a seta genérica <T>(x: T) confunde o leitor do arquivo.
- A vírgula em <T,> resolve; extends ou function também.
- Pela mesma razão, a afirmação <Tipo>valor não funciona em .tsx.

## parametros-opcionais-no-typescript
- O ? depois do nome torna o argumento dispensável.
- Dentro da função, o valor pode ser undefined: confira.
- Opcionais vêm depois dos obrigatórios.
- Se há uma reserva óbvia, um valor padrão é melhor.

## valores-padrao-no-typescript
- Um = depois do parâmetro dá a reserva e o torna opcional.
- O tipo é deduzido do valor: copias = 1 é número.
- Dentro da função não há dúvida: o valor sempre existe.
- O padrão entra para undefined, mas não para null.

## opcional-ou-undefined
- Com ?, quem chama pode esquecer o argumento sem perceber.
- Com | undefined, precisa escrever algo, mesmo que seja undefined.
- O segundo serve para decisões que não podem passar batidas.
- Dentro da função, os dois pedem a mesma conferência.

## objeto-de-opcoes-no-typescript
- A partir de três parâmetros, um objeto é mais claro.
- Quem chama vê o nome de cada valor e não depende da ordem.
- As reservas ficam na abertura do objeto, na própria assinatura.
- Um = {} no fim deixa chamar sem nenhuma opção.

## sobrecarga-no-typescript
- Sobrecarga é anunciar várias assinaturas para a mesma função.
- Cada assinatura liga um tipo de entrada a um tipo de saída.
- Há um corpo só: a função decide por dentro o que fazer.
- Você já usa: createElement e querySelector funcionam assim.

## escrever-sobrecargas
- Primeiro as assinaturas, sem corpo; por último, a implementação.
- A assinatura da implementação não aparece para quem chama.
- A primeira que servir é a escolhida: ponha a mais específica antes.
- O conferente não garante que o corpo cumpre cada placa.

## uniao-ou-sobrecarga
- Se o retorno não muda, use união no parâmetro.
- Se só muda a quantidade, use parâmetro opcional.
- Se o retorno é igual à entrada, use um generic.
- Um valor com tipo de união não casa com nenhuma sobrecarga.
- Sobra a sobrecarga para quando a saída depende da entrada.

## campos-e-construtor-tipados
- No TypeScript, os campos são declarados no alto da classe.
- O construtor recebe valores e preenche os campos.
- Usar um campo não declarado é erro.
- Um campo com valor inicial dispensa a anotação.

## propriedades-no-construtor
- Uma palavra antes do parâmetro, como private ou readonly, cria o campo.
- Economiza três linhas por campo.
- É muito comum em Angular e NestJS.
- Não roda direto no Node.js, porque gera código.

## strictpropertyinitialization
- Um campo precisa de valor na declaração ou no construtor.
- Senão, o erro é o TS2564, um dos mais vistos por iniciantes.
- Se ele pode mesmo faltar, diga no tipo.
- O ! no campo é uma garantia sua, sem conferência.

## membros-estaticos-no-typescript
- static liga o campo ou método à classe, e não ao objeto.
- Chama-se pelo nome da classe: Caixa.total.
- Serve para contadores, constantes e funções que criam objetos.
- Um estático não enxerga o tipo T da classe genérica.

## construtor-privado-e-fabrica
- Com private no construtor, ninguém de fora usa new.
- Só um método estático da própria classe cria os objetos.
- A fábrica pode conferir, recusar e até esperar.
- Assim, se o objeto existe, ele é válido.

## getters-e-setters-no-typescript
- get roda quando alguém lê; set roda quando alguém escreve.
- Só com get, o campo fica de leitura.
- O set pode aceitar um tipo mais largo que o do get.
- Não esconda trabalho demorado atrás de um get.

## public-private-e-protected
- public é o padrão: todos veem.
- private: só a própria classe.
- protected: a classe e as que herdam dela.
- Esconder o miolo deixa você mudá-lo sem quebrar quem usa.

## private-ou-cerquilha
- private é do TypeScript e some na compilação.
- # é do JavaScript e vale com o programa rodando.
- Com private, dá para espiar por colchetes; com #, não.
- Não existe protected com #.

## readonly-em-classes
- readonly permite escrever na declaração e no construtor, e só.
- Serve para identidade: código, data de criação, dependências.
- Não congela o que está dentro do campo.
- Combina com private e com static.

## extends-e-super-no-typescript
- extends cria uma classe a partir de outra, com tudo o que ela tem.
- super() chama o construtor da mãe e vem antes de usar this.
- Um método da filha precisa ser compatível com o da mãe.
- Herança é para "é um tipo de"; para "tem um", guarde um campo.

## override-no-typescript
- override diz: este método substitui um que existe na mãe.
- Se não existe nenhum com esse nome, é erro.
- Pega troca de nome e erro de digitação.
- noImplicitOverride torna a palavra obrigatória.

## classes-abstratas-no-typescript
- Não dá para usar new em uma classe abstrata.
- Ela pode ter métodos prontos e métodos em aberto.
- As filhas são obrigadas a completar o que está em aberto.
- Serve quando há um roteiro comum com um passo que varia.

## polimorfismo-no-typescript
- Polimorfismo é chamar o mesmo método em objetos diferentes.
- Quem chama não precisa saber qual é cada um.
- Um tipo novo entra sem mexer em quem já funciona.
- União com switch é a alternativa quando as operações é que crescem.

## tipo-this-encadeado
- Devolver this permite escrever uma chamada depois da outra.
- O tipo this quer dizer "a classe de quem chamou", e não a mãe.
- Anotar o retorno com o nome da classe mãe quebra a corrente nas filhas.
- Serve também para parâmetros, como em igualA(outro: this).

## mixins-no-typescript
- Uma classe só pode ter uma mãe.
- Um mixin é uma função que recebe uma classe e devolve outra maior.
- Dá para empilhar vários, e os tipos se somam.
- É técnica de biblioteca: no dia a dia, um campo costuma bastar.

## implements-no-typescript
- implements pede que a classe seja conferida contra uma interface.
- Falta de método ou tipo errado viram erro na própria classe.
- Ela não traz código nem tipos para dentro da classe.
- Uma classe serve mesmo sem a palavra, se tiver o formato.

## extends-em-classes-e-interfaces
- Classe extends classe: herda código e formato.
- Interface extends interface: soma só o formato.
- Classe implements interface: promete o formato, sem herdar nada.
- Uma interface pode estender várias; uma classe, só uma.

## implementar-varias-interfaces
- Uma classe pode cumprir várias interfaces, separadas por vírgula.
- Interfaces pequenas deixam cada função pedir só o que usa.
- Uma interface grande obriga classes a fingir métodos.
- Dois contratos que pedem tipos diferentes para o mesmo nome entram em conflito.

## classe-como-tipo
- Declarar uma classe cria um valor e um tipo com o mesmo nome.
- Como tipo, Caixa é o objeto criado por ela.
- typeof Caixa é a própria classe, com new e os estáticos.
- Duas classes de mesmo formato são intercambiáveis, salvo campos private.

## programar-para-a-interface
- A função cita o contrato, e não a classe concreta.
- Trocar a peça passa a ser questão de uma linha.
- Testes usam uma versão de mentira, sem banco nem rede.
- O contrato é escrito por quem usa, com o mínimo de que precisa.

## injecao-de-dependencia-no-typescript
- Dependência é tudo de que um código precisa para trabalhar.
- Injetar é receber essa peça pronta, pelo construtor ou por parâmetro.
- A montagem fica em um lugar só, no começo do programa.
- Não é preciso framework: parâmetros resolvem.

## interface-ou-classe-abstrata
- Interface é só contrato e some no JavaScript.
- Classe abstrata traz código e existe com o programa rodando.
- Uma classe cumpre várias interfaces, mas herda de uma só.
- Na dúvida, interface; suba para abstrata quando houver código repetido.

## o-problema-que-os-generics-resolvem
- Repetir a função para cada tipo dá trabalho e cria diferenças.
- Usar any resolve a repetição, mas a etiqueta se perde na saída.
- Um generic guarda o tipo de entrada e o devolve na saída.
- A letra T é um espaço em branco, preenchido em cada uso.

## generics-do-dia-a-dia
- Array<string> e string[] são a mesma coisa.
- Promise<number> é um número que ainda vai chegar.
- Map<string, number> tem chave texto e valor número.
- Coleções criadas vazias precisam que você diga o tipo.

## primeira-funcao-generica
- O parâmetro de tipo vem entre sinais, logo antes dos parênteses.
- Depois de declarado, T pode ser usado nos parâmetros, no retorno e no corpo.
- Dentro da função, T é desconhecido: só se faz o que vale para tudo.
- Uma boa função genérica usa o T pelo menos duas vezes.

## inferencia-em-generics
- O T costuma ser descoberto pelos argumentos.
- Escreva o tipo quando não há argumento que dê a pista.
- Ou você escreve todos os parâmetros de tipo, ou nenhum.
- Palpites diferentes para o mesmo T dão erro, e não uma união.

## varios-parametros-de-tipo
- Cada parâmetro de tipo é um espaço independente.
- Use dois quando a saída tem outro tipo, diferente da entrada.
- Um parâmetro pode ser limitado por outro.
- Com três ou mais, dê nomes inteiros ou receba um objeto.

## parametros-de-tipo-const
- Por padrão, textos dentro de listas e objetos viram string.
- Com const antes do T, o conferente guarda os valores exatos.
- Equivale a quem chama escrever as const.
- Só funciona com o valor escrito na própria chamada.

## noinfer
- Quando um T aparece em dois parâmetros, os dois dão palpite.
- NoInfer tira de um deles o direito de opinar.
- O parâmetro marcado passa a ser só conferido.
- Serve para valor padrão, item selecionado e opções.

## interface-generica
- Uma interface pode ter um espaço em branco, como Resposta<T>.
- O envelope se repete, e só o conteúdo muda.
- Ao usar, é preciso preencher: Resposta<Caixa>.
- Vale igual para type.

## classe-generica
- A classe recebe o tipo ao ser criada, e todos os métodos o usam.
- new Deposito<Caixa>() só aceita caixas dali em diante.
- O limite com extends permite usar campos como id.
- Membros estáticos não enxergam o T da classe.

## valor-padrao-em-generics
- Escreve-se com igual, como em Resposta<T = unknown>.
- Quem usa pode preencher ou deixar o padrão.
- Os que têm padrão vêm depois dos obrigatórios.
- O padrão mais seguro costuma ser unknown, e não any.

## extends-em-generics
- T extends Algo quer dizer: T precisa caber em Algo.
- Dentro da função, os campos de Algo ficam liberados.
- O tipo exato de quem chamou continua guardado.
- Aqui não há herança de classe: é um limite.

## keyof-e-acesso-indexado
- keyof Caixa é a união dos nomes dos campos.
- Caixa['peso'] é o tipo daquele campo.
- Juntos, ligam o nome pedido ao tipo devolvido.
- Mudou o tipo original, os outros acompanham.

## typeof-em-tipos
- typeof no lugar de um tipo devolve o tipo de um valor.
- É outro typeof, diferente do que roda no JavaScript.
- keyof typeof objeto dá os nomes dos campos de um objeto real.
- Evita escrever duas vezes o mesmo formato.

## generics-demais
- Um T que aparece uma vez só não liga nada.
- Um T que só existe no retorno é um as disfarçado.
- Limite que já diz tudo dispensa o generic.
- Se ninguém entende o erro, o tipo ficou caro demais.

## covariancia-e-contravariancia
- Quem entrega valores pode entregar algo mais específico.
- Quem recebe valores precisa aceitar algo mais geral.
- Quem faz as duas coisas precisa do tipo exato.
- Métodos e listas têm uma folga, que é uma brecha conhecida.

## anotacoes-in-e-out
- out T diz que o tipo só entrega valores T.
- in T diz que o tipo só recebe valores T.
- in out T exige o tipo exato.
- O conferente já descobre isso sozinho: a anotação é rara.

## narrowing
- Um valor de tipo largo fica mais exato depois de uma pergunta.
- O conferente entende if, return, throw, switch e &&.
- Dentro do bloco, o tipo já é o menor.
- Não é preciso usar as: a pergunta já convence.

## funcoes-guarda-com-is
- O retorno "x is Caixa" liga o sim ao tipo.
- Com a resposta verdadeira, o tipo fica mais exato em quem chamou.
- O conferente acredita no que você escreveu, sem testar.
- Uma guarda mal escrita mente como um as.

## predicados-inferidos
- filter(x => x !== null) já tira o null do tipo.
- O conferente escreve o "x is" por você em funções curtas.
- filter(Boolean) não ganha esse benefício.
- Comparar com !! também não funciona para números e textos.

## asserts
- asserts diz: se eu voltar, é porque a condição era verdadeira.
- A função lança um erro quando não é.
- Depois da chamada, o tipo já está estreito, sem if.
- Ela precisa de um tipo anotado para funcionar.

## validar-dados-com-zod
- Os tipos somem ao rodar, e o JSON pode trazer qualquer coisa.
- Um esquema é um valor que confere os dados de verdade.
- z.infer tira o tipo do esquema, sem escrever duas vezes.
- parse lança um erro; safeParse devolve o resultado.

## typeof-no-narrowing
- typeof responde com um de oito textos.
- O conferente acompanha a comparação e estreita o tipo.
- null responde "object", e o conferente sabe disso.
- Listas também respondem "object": use Array.isArray.

## instanceof-no-typescript
- instanceof pergunta se o objeto foi criado por uma classe.
- Serve para Date, Map, Error e para as suas classes.
- Não funciona com interface nem type, que somem ao rodar.
- Dado vindo de JSON nunca é instância das suas classes.

## in-no-typescript
- 'peso' in x responde se o objeto tem aquele campo.
- Em uma união, separa as formas pelo campo que só uma tem.
- Em unknown, o campo testado passa a existir, com tipo unknown.
- Usado em algo que não é objeto, lança erro.

## igualdade-e-truthiness
- if (x) tira null e undefined, mas também recusa 0 e texto vazio.
- x === null e x !== undefined são perguntas exatas.
- x != null, com dois sinais, tira null e undefined de uma vez.
- Comparar dois valores deixa os dois com o tipo em comum.

## quando-o-narrowing-se-perde
- Uma variável let que muda depois perde o tipo dentro de uma função guardada.
- Perguntar com has não estreita o resultado do get.
- Chamadas de função não desfazem a conferência de um campo, e isso é uma brecha.
- Guardar em um const resolve quase todos os casos.

## exaustividade-com-never
- Depois de tratar todos os casos, o que sobra é never.
- Guardar a sobra em never vira um alarme.
- O caso novo aparece na mensagem de erro.
- Um Record com todas as chaves é outra forma de cobrar.

## estados-de-tela-com-tipos
- Três booleanos formam oito combinações, e só quatro fazem sentido.
- Uma união com o campo estado só permite as que existem.
- Cada estado carrega apenas os dados que tem.
- A tela vira um switch, com todos os casos cobrados.

## tipo-result
- O tipo de uma função não conta quais erros ela lança.
- Result devolve ou o valor ou o erro, e o tipo mostra os dois.
- Quem usa precisa perguntar antes de pegar o valor.
- Serve para falhas esperadas; para defeitos, throw continua bom.

## maquina-de-estados-com-tipos
- Uma máquina tem estados e setas permitidas entre eles.
- Uma tabela de transições vira um tipo.
- Funções que recebem só um estado proíbem o caminho errado.
- Pedir uma seta que não existe não compila.

## allowjs-e-checkjs
- allowJs deixa o TypeScript ler arquivos .js do projeto.
- checkJs também confere os erros dentro deles.
- Por arquivo, use os comentários ts-check e ts-nocheck.
- Os dois tipos de arquivo se importam à vontade.

## biblioteca-sem-tipos
- Procure primeiro o pacote com @types na frente.
- Se não existe, escreva só os tipos do que você usa.
- declare module sem corpo transforma tudo em any.
- Uma função sua em volta da biblioteca limita o estrago.

## jsdoc-tipos-no-javascript
- Os tipos ficam em comentários que começam com duas estrelas.
- O navegador ignora, e o conferente lê.
- Não há etapa de compilação.
- Fica mais comprido que TypeScript quando os tipos crescem.

## migrar-para-typescript-aos-poucos
- Os dois convivem: não é preciso converter tudo de uma vez.
- Comece pelos arquivos de que os outros dependem.
- Troque a extensão sem mudar o comportamento.
- Cada passo deve deixar o projeto funcionando.

## es-modules-commonjs-e-esmoduleinterop
- ES Modules usam import; CommonJS usa require.
- Um pacote CommonJS chega como importação padrão.
- esModuleInterop vem sempre ligado no TypeScript 7.
- Importar com asterisco não serve para chamar o pacote como função.

## import-type
- import type some inteiro do JavaScript.
- Dá para marcar um nome só, com type na frente dele.
- Ferramentas que convertem um arquivo por vez precisam da marca.
- verbatimModuleSyntax cobra que ela seja escrita.

## arquivo-d-ts
- Um .d.ts descreve tipos e não tem código que rode.
- Ele acompanha um .js e diz o que há dentro.
- O tsc pode gerá-lo a partir do seu .ts.
- Escrever à mão só é preciso quando o código é JavaScript.

## declare-module-e-global
- declare module descreve um módulo ou um padrão de nomes, como todos os arquivos svg.
- declare global acrescenta algo ao mundo global, como um campo na window.
- Dentro de um módulo, declare global exige um import ou export no arquivo.
- Nada disso cria o valor: só descreve.

## namespaces-e-tres-barras
- namespace agrupa nomes dentro de um arquivo; hoje, módulos fazem isso.
- Um namespace só com tipos some e não atrapalha.
- Com código, ele gera JavaScript e o Node não o aceita direto.
- As três barras puxam tipos para o arquivo inteiro.

## estender-tipos-de-biblioteca
- Interfaces de mesmo nome se somam, mesmo em pacotes diferentes.
- declare module com o nome do pacote abre o tipo para acréscimos.
- O arquivo precisa ter um import ou export.
- Só se acrescenta: não dá para trocar um campo que já existe.

## publicar-biblioteca-com-tipos
- O pacote leva o .js e o .d.ts, e não só o .ts.
- O campo exports aponta onde está cada um.
- npm pack mostra o que vai ser enviado, sem publicar.
- Teste o pacote de fora, como se fosse um cliente.

## exports-types-e-isolateddeclarations
- Cada porta do pacote é uma linha em exports.
- O que não está em exports não pode ser importado.
- A condição types vem primeiro, porque a ordem conta.
- isolatedDeclarations exige o tipo escrito em tudo o que é exportado.

## definitelytyped-e-types
- DefinitelyTyped é um repositório mantido pela comunidade.
- Cada pasta dele vira um pacote com @types no nome.
- Ao importar a biblioteca, os tipos são achados sozinhos.
- Nomes globais precisam ser listados em types no tsconfig.

## biblioteca-com-tipos-proprios
- A maioria das bibliotecas atuais já traz os tipos.
- Nesse caso, não se instala nada a mais.
- Ir para a definição abre a ficha, que vale como documentação.
- O tipo de um parâmetro pode ser extraído da própria função.

## versoes-de-tipos-que-nao-combinam
- O mesmo pacote pode estar instalado em duas versões.
- Cada cópia tem os seus tipos, e elas podem discordar.
- A mensagem mostra o mesmo nome dos dois lados.
- npm ls revela as cópias, e npm dedupe tenta juntá-las.

## skiplibcheck
- skipLibCheck pula a conferência interna dos arquivos .d.ts.
- O seu código continua sendo conferido por inteiro.
- Deixa o tsc mais rápido e cala erros que não são seus.
- Os .d.ts escritos por você também deixam de ser conferidos.

## tipo-mapeado
- A escrita [K in keyof T] percorre os campos de T, um por um.
- Para cada campo, você diz qual tipo ele terá.
- Mudou o tipo de origem, o novo acompanha.
- Partial, Readonly e Record são feitos assim.

## readonly-e-opcional-em-tipos-mapeados
- Um ? depois do colchete torna todos os campos opcionais.
- readonly antes do colchete trava todos.
- Com o sinal de menos, a marca é retirada.
- Sem dizer nada, as marcas originais são mantidas.

## renomear-chaves-com-as
- Depois do in, um as diz o novo nome do campo.
- Com textos montados, peso vira getPeso.
- Renomear para never elimina o campo.
- Com uma condição, dá para filtrar pelo tipo do valor.

## tipos-mapeados-profundos
- Partial e Readonly só mexem no primeiro andar.
- Um tipo mapeado pode chamar a si mesmo para descer.
- É preciso parar em funções, datas e valores comuns.
- Use com cuidado: erros e lentidão crescem com a profundidade.

## tipo-condicional
- A forma é T extends U ? X : Y.
- A pergunta é: T cabe em U?
- Se sim, o resultado é X; se não, é Y.
- Só vale a pena com generics, quando T ainda não é conhecido.

## distribuicao-sobre-unioes
- Com uma união, a pergunta é feita a cada membro em separado.
- Os resultados são juntados em outra união.
- Isso só acontece quando T aparece sozinho antes do extends.
- Colchetes em volta dos dois lados fazem a pergunta ao conjunto.

## filtrar-tipos
- Responder never elimina aquele membro da união.
- Exclude tira os que cabem; Extract fica com eles.
- Os dois cabem em uma linha cada.
- Servem bem para pegar uma variante de uma união discriminada.

## detectar-any-never-e-tuplas
- never precisa dos colchetes para ser detectado.
- any responde os dois lados e é pego com um truque de interseção.
- Uma tupla é reconhecida pelo tamanho, que é um número exato.
- São peças para testes e bibliotecas, e não para o dia a dia.

## partial-e-required
- Partial torna opcional cada campo do primeiro nível.
- Required faz o contrário e tira as interrogações.
- Partial é ideal para "mude só isto".
- Um Partial aceita até o objeto vazio.

## pick-e-omit
- Pick escolhe os campos que ficam.
- Omit escolhe os campos que saem.
- O novo tipo acompanha as mudanças do original.
- Omit tira do tipo, e não do objeto: a senha continua lá.

## record
- Record<Chave, Valor> descreve uma tabela.
- Com uma união de nomes, todas as chaves são cobradas.
- Com string, qualquer chave passa, e a leitura pode mentir.
- Para chaves livres, um Map costuma ser melhor.

## readonly-utilitario
- Readonly trava todos os campos do primeiro nível.
- Em parâmetros, promete que a função não vai mexer no objeto.
- Listas têm a forma readonly string[].
- É uma proteção do conferente: nada muda com o programa rodando.

## exclude-extract-e-nonnullable
- Exclude tira membros de uma união.
- Extract fica só com os que combinam.
- NonNullable tira null e undefined.
- Trabalham com uniões; para campos de objeto, use Omit e Pick.

## returntype-parameters-e-awaited
- ReturnType é o que a função devolve.
- Parameters é a tupla do que ela recebe.
- Awaited tira o tipo de dentro de uma Promise.
- Todos pedem o tipo da função: escreva typeof antes do nome.

## instancetype-e-thistype
- InstanceType é o objeto que a classe cria.
- ConstructorParameters é o que o construtor recebe.
- ThisType diz qual é o this dentro dos métodos de um objeto.
- São raros no dia a dia e comuns em bibliotecas.

## criar-utility-type
- Um utilitário é um type genérico com um bom nome.
- Comece combinando os prontos antes de inventar.
- Limites com extends dão erros mais claros a quem usa.
- Teste o utilitário com casos bons e ruins.

## infer
- infer só existe depois do extends de um tipo condicional.
- Ele dá um nome ao pedaço que estiver naquela posição.
- O nome pode ser usado no ramo do sim.
- ReturnType, Parameters e Awaited são feitos com ele.

## extrair-tipo-de-promise-e-array
- Para o item de uma lista, T[number] é o mais curto.
- Para o valor de uma promessa, use o Awaited, que já vem pronto.
- Um desembrulhador próprio deve devolver o T quando não há embalagem.
- Funciona para qualquer generic: Map, Set ou o seu.

## infer-com-extends
- infer X extends Y captura e confere em uma linha.
- Se o pedaço não couber em Y, a resposta é a do não.
- Com textos, infer N extends number transforma '42' em 42.
- Evita um segundo tipo condicional dentro do primeiro.

## tipos-recursivos
- Um tipo pode citar a si mesmo, como uma árvore de pastas.
- Um condicional pode chamar a si mesmo e funcionar como um laço.
- Todo laço precisa de um caso de parada.
- Há um limite de profundidade, e passar dele dá o erro TS2589.

## template-literal-types
- A crase com ${} também funciona em tipos.
- Com uniões, sai uma combinação de cada par.
- string e number descrevem um trecho livre.
- Combinações demais estouram o limite do conferente.

## eventos-e-rotas-tipadas
- Um prefixo mais o nome do campo dá o nome do evento.
- O tipo do valor acompanha o nome escolhido.
- Uma união de caminhos impede links quebrados.
- Trechos livres usam string ou number.

## extrair-parametros-de-rota
- Um texto pode ser desmontado com infer dentro da crase.
- A recursão percorre as partes do caminho.
- O resultado é a união dos nomes com dois pontos.
- Um Record transforma os nomes em um objeto cobrado.

## uppercase-lowercase-e-capitalize
- Uppercase e Lowercase mudam o texto inteiro.
- Capitalize e Uncapitalize mudam só a primeira letra.
- Agem no tipo: o texto de verdade precisa ser mudado no código.
- Junto com infer, convertem nomes de um estilo para outro.

## decorador
- Um decorador é uma função comum, aplicada com arroba.
- Ele recebe o que foi decorado e um objeto com informações.
- Pode devolver um substituto, que embrulha o original.
- Roda uma vez, quando a classe é criada.

## decoradores-de-classe-e-metodo
- Com opções, o decorador é uma função que devolve outra.
- De método e de classe, o decorador recebe o original e pode trocá-lo.
- De campo, ele só vê o valor inicial.
- A palavra accessor cria um campo que pode ser vigiado.

## decoradores-padrao-e-antigos
- O TypeScript teve decoradores próprios antes de existir um padrão.
- A opção experimentalDecorators liga a versão antiga.
- Um decorador de um tipo não serve no outro.
- Só os antigos decoram parâmetros e emitem metadados.

## decoradores-no-nestjs-e-angular
- Nos frameworks, decoradores quase sempre só anotam informações.
- Depois, o framework lê as anotações e monta tudo.
- NestJS depende dos decoradores antigos e dos metadados.
- Interfaces não servem de chave, porque somem.

## builder-com-tipos
- Cada método devolve um tipo novo, com o que foi acrescentado.
- No fim, o conferente sabe exatamente o que foi montado.
- Dá para impedir que se construa antes da hora.
- É técnica de biblioteca: para objetos comuns, escreva o objeto direto.

## eventos-tipados
- Um tipo lista cada evento e o que ele carrega.
- Quem emite é cobrado pelos dados certos.
- Quem escuta recebe o tipo certo, sem anotar.
- O EventEmitter do Node aceita esse mapa como generic.

## conteiner-de-dependencias-tipado
- O contêiner guarda receitas, e não só objetos.
- Cada receita pode pedir peças registradas antes.
- O tipo acumula os nomes e diz o que cada um entrega.
- Para projetos pequenos, um arquivo de montagem à mão é melhor.

## testar-tipos
- Um teste de tipo não roda: ele só precisa compilar.
- "@ts-expect-error" falha se o erro esperado sumir.
- expectTypeOf compara tipos e já vem no Vitest.
- Vale para funções genéricas, utilitários e bibliotecas.

## checagem-de-tipos-rapida
- Meça com extendedDiagnostics antes de mudar qualquer coisa.
- Arquivos demais costuma ser a primeira causa.
- interface com extends é mais leve que interseções grandes.
- O TypeScript 7 confere em paralelo e é várias vezes mais rápido.

## tipar-dom-e-eventos
- querySelector pode não achar, e por isso devolve null também.
- O tipo do elemento depende do que você escreveu na busca.
- target é um alvo genérico; currentTarget é o elemento que ouviu.
- instanceof confirma o elemento de verdade.

## tipar-fetch-e-json
- response.json() devolve any: o conferente para de ajudar.
- Anotar o resultado com o seu tipo é um palpite.
- Receba como unknown e confira na porta.
- Erro de rede, status ruim e dado estranho são três falhas diferentes.

## tipar-formularios
- FormData devolve texto, arquivo ou nada.
- Todo campo chega como texto, mesmo os numéricos.
- Separe o que foi digitado do que já foi conferido.
- Os erros também merecem um tipo, com um espaço por campo.

## typescript-eslint
- O tsc olha se os tipos combinam; o linter olha se o código é prudente.
- Com informação de tipos, ele acha promessas esquecidas e any espalhado.
- A configuração é um arquivo eslint.config.js.
- Hoje ele ainda pede o TypeScript 6 instalado ao lado do 7.

## vitest-com-typescript
- O Vitest roda arquivos .ts sem configuração.
- Ele apaga os tipos: não confere nada.
- Rode o tsc separado, no mesmo servidor de testes.
- Dublês com tipo avisam quando o original muda.

## variaveis-de-ambiente-tipadas
- Toda variável de ambiente é texto ou não existe.
- Confira todas no começo, e não na hora do uso.
- O resto do programa importa um objeto já conferido.
- No navegador, tudo o que entra no pacote é público.

## monorepo-com-tipos
- Um repositório guarda vários pacotes, que se importam pelo nome.
- Os workspaces do npm criam os atalhos entre eles.
- Mudou o pacote comum, todos os que o usam são conferidos.
- As referências de projeto dão ordem e memória às compilações.

## typescript-no-node
- O Node roda .ts direto, apagando os tipos.
- Ele não confere nada: o tsc continua necessário.
- Use sintaxe que se apaga e a extensão .ts nos imports.
- Para publicar, gerar JavaScript ainda é uma boa escolha.

## ler-erros-enormes
- A primeira linha diz onde; a última diz o porquê.
- Cada recuo é um passo para dentro do tipo.
- Divida a expressão em variáveis com tipo anotado.
- Em sobrecargas, leia só a que você queria usar.

## erros-comuns-do-typescript
- Poucos números respondem por quase todos os erros do dia a dia.
- 2322 é valor no lugar errado, e 2345 é argumento errado.
- 2339 é um campo que o tipo não tem.
- 7006 e 7053 são o conferente pedindo um tipo.

## migrar-para-o-strict
- strict é um pacote com várias opções.
- Dá para ligar uma por vez, da mais leve à mais pesada.
- No TypeScript 7, ele vem ligado: projetos antigos precisam escrever false.
- Anote as pendências e faça a lista só diminuir.

## cheat-sheet-typescript
- É uma página para consultar, e não para ler de uma vez.
- Os blocos de código daqui compilam no TypeScript 7.
- Cada assunto tem um artigo próprio, com calma.
- Na dúvida entre duas formas, use a primeira da tabela.

## cheat-sheet-utility-types
- Eles já vêm com o TypeScript, sem importar nada.
- Nenhum deles muda o valor: só a etiqueta.
- Combine dois antes de criar o seu.
- Para uniões, Exclude e Extract; para campos, Omit e Pick.

## tsconfig-comentado
- Comece por poucas linhas: os padrões do TypeScript 7 já são bons.
- As opções se dividem em proteção, módulos, ambiente e saída.
- Página, servidor e biblioteca pedem ajustes diferentes.
- Opções antigas removidas dão erro, e não aviso.

## armadilhas-do-typescript
- Todos os exemplos daqui passam pelo conferente.
- A maioria vem de any, de as ou de índices.
- Algumas são escolhas da linguagem, para não incomodar demais.
- Duas opções do tsconfig fecham várias portas.

## perguntas-de-entrevista-typescript
- Responda em duas frases e dê um exemplo.
- Dizer quando não usar mostra mais experiência que a definição.
- Se não souber, diga como descobriria.
- Pratique explicando em voz alta, sem ler.

## tipos-basicos
- A anotação vem depois do nome, como em `nome: string`. Muitas vezes, o TypeScript descobre o tipo sozinho.
- Os tipos somem na execução: não validam o que vem de fora.
- `any` desliga a verificação. Não o use para calar um erro.

## tipagem-estrutural
- Um valor é aceito pelo formato, e não pelo nome do tipo.
- `as` não confere nada. Dados externos precisam de validação de verdade.
- Prefira `unknown` a `any`: ele obriga a verificar antes de usar.

## generics
- São tipos que recebem outros tipos. O código é escrito uma vez, e a informação do tipo não se perde.
- Se o parâmetro de tipo aparece uma vez só na assinatura, provavelmente é desnecessário.

## unioes-discriminadas
- Um campo literal em comum, como `status`, diz qual dos formatos o valor tem.
- Ao conferir esse campo, o TypeScript libera só as propriedades daquele caso.
- É melhor que um tipo cheio de campos opcionais, que aceita combinações impossíveis.

## motor-de-frete-em-typescript
- O preço do frete vem de uma tabela em JSON, que muda sem publicar o programa de novo.
- Cinco perigos guiam o desenho: regra sem sentido, dado de fora, contrato que diverge, rede que falha e volume.
- Servidor, cliente e tipos saem da mesma lista de rotas.
- Na medição final, a tabela compilada cotou mais de quatro vezes mais pacotes por segundo.

## motor-de-frete-em-typescript-arquitetura
- O domínio calcula preço e move o envio sem saber que existe rede ou banco.
- Os casos de uso têm exatamente a forma do contrato, e esquecer um deles impede a compilação.
- Quem quer guardar envios só precisa ter as três funções da porta, sem herdar de ninguém.
- Uma tabela nova com defeito é recusada, e a antiga continua valendo.

## motor-de-frete-em-typescript-regras
- Gramas e centavos são números com marcas diferentes, e trocar um pelo outro não compila.
- O tipo da condição é gerado a partir dos campos do pacote, sem lista repetida.
- Cada efeito carrega só os dados que ele usa.
- Testes de tipo provam que o errado continua proibido depois da próxima mudança.

## motor-de-frete-em-typescript-calculo
- A primeira versão é a definição da regra, e continua no projeto como referência.
- A segunda responde uma vez só tudo o que depende apenas do estado de destino.
- O peso é achado cortando a lista de faixas ao meio, e não uma por uma.
- O caso impossível tem tipo never, e um caso esquecido vira erro de compilação.

## motor-de-frete-em-typescript-fronteira
- O que vem de fora tem tipo unknown até um esquema dizer o contrário.
- O tipo é deduzido do esquema, então não há duas listas de campos para manter iguais.
- A palavra satisfies confere o esquema contra o tipo do domínio.
- Um campo a mais também é erro, porque costuma ser nome digitado errado.

## motor-de-frete-em-typescript-contrato
- As rotas são um objeto comum, e os tipos são calculados a partir dele.
- O compilador lê o caminho e descobre que ele pede um parâmetro chamado id.
- O cliente só repete sozinho as rotas marcadas como repetíveis.
- Toda falha volta como valor, e esquecer de olhar para ela não compila.

## motor-de-frete-em-typescript-envios
- Um envio entregue sempre tem a data e o nome de quem recebeu, porque o tipo exige.
- As passagens permitidas ficam numa tabela, e o que não está nela não acontece.
- O banco garante um envio por pedido, mesmo quando o cliente repete.
- Ler, decidir e gravar acontecem sem ninguém no meio.

## motor-de-frete-em-typescript-desempenho-e-entrega
- As duas versões recebem os mesmos pacotes e precisam chegar à mesma soma.
- Compilar a tabela rendeu cerca de quatro vezes e meia.
- Mandar mil pacotes por pedido rendeu mais de setenta vezes, sem mexer na conta.
- Conferir os tipos do projeto inteiro leva menos de meio segundo.
