## o-que-e-o-kotlin
- Kotlin é uma linguagem de programação criada pela JetBrains, gratuita e de código aberto.
- Desde 2019, é a linguagem que o Google coloca em primeiro lugar no Android.
- O código é curto porque o compilador escreve por você a parte repetitiva.
- O compilador confere os tipos e avisa sobre valores ausentes antes de o programa rodar.
- O mesmo Kotlin também serve para servidor, computador, iPhone e navegador.

## kotlin-e-java
- Kotlin e Java viram o mesmo tipo de arquivo, por isso convivem no mesmo projeto.
- Kotlin chama classes de Java direto, e Java chama classes de Kotlin.
- A maior diferença do dia a dia é o tratamento de valores ausentes.
- Não é preciso saber Java para começar, mas ler um pouco de Java ajuda.

## como-o-kotlin-vira-programa-jvm-android-e-nativo
- O compilador transforma o texto em um formato que a máquina de destino entende.
- Para servidor e computador, o Kotlin vira bytecode, que a JVM executa.
- No Android, o bytecode vira DEX, e quem executa é o ART.
- No iPhone, o Kotlin/Native gera código de máquina, sem máquina virtual.

## onde-o-kotlin-e-usado
- Android é o uso mais conhecido, com o Jetpack Compose para as telas.
- No servidor, Kotlin roda com Ktor, Spring Boot e qualquer biblioteca Java.
- Kotlin Multiplatform divide regras de negócio entre Android, iPhone e web.
- Quase todo projeto Android também usa Kotlin nos arquivos do Gradle.

## kotlin-playground-e-scripts
- O Kotlin Playground roda código no navegador, sem instalar nada.
- Um arquivo .kts é um script: roda de cima para baixo, sem função main.
- O terminal executa scripts com o comando kotlinr.
- O scratch do IntelliJ mostra o resultado ao lado de cada linha.

## instalar-o-kotlin-e-o-intellij-idea
- O IntelliJ IDEA já traz o Kotlin: não é preciso instalar o compilador à parte.
- O JDK é o conjunto de ferramentas do Java que executa e monta os programas.
- Quem vai fazer aplicativo de Android instala o Android Studio, que é feito sobre o IntelliJ.
- O compilador de terminal é opcional e serve para scripts e aprendizado.

## o-primeiro-programa-em-kotlin
- O programa começa na função main.
- println escreve uma linha, e print escreve sem pular linha.
- readln lê o que a pessoa digitou, sempre como texto.
- kotlinc com -include-runtime gera um .jar que roda onde houver Java.

## gradle-em-poucas-palavras-em-kotlin
- O Gradle lê um arquivo de instruções e monta o projeto inteiro.
- As bibliotecas entram na lista dependencies, e ele baixa o resto.
- O gradlew garante a mesma versão do Gradle para toda a equipe.
- Só o que mudou é refeito, e por isso a segunda montagem é mais rápida.

## convencoes-de-codigo-em-kotlin
- Classe começa com maiúscula. Função e variável começam com minúscula.
- Constante fica toda em maiúsculas, com sublinhado entre as palavras.
- A indentação é de quatro espaços, sem tab.
- Uma ferramenta deve formatar o código, e não a paciência da equipe.

## ler-as-mensagens-do-compilador-em-kotlin
- A mensagem traz arquivo, linha, coluna e motivo, nessa ordem.
- Resolva sempre o primeiro erro da lista, e compile de novo.
- Erro impede o programa de existir. Aviso deixa passar e aponta um risco.
- Desde o Kotlin 2.5.0, o compilador avisa quando você joga fora um resultado.

## val-e-var-em-kotlin
- val cria um nome que não pode apontar para outro valor.
- var cria um nome que pode mudar.
- Comece sempre com val e troque para var só quando precisar.
- val fixa o nome, e não o conteúdo: uma lista mutável dentro de um val ainda muda.
- const val é um valor conhecido antes de o programa rodar.

## inferencia-de-tipos-em-kotlin
- Todo valor em Kotlin tem um tipo, escrito por você ou deduzido.
- O tipo é decidido na compilação e nunca muda depois.
- Escreva o tipo em função pública e quando a dedução não for óbvia.
- Uma lista vazia precisa de ajuda, porque não há o que olhar.

## tipos-basicos-e-conversoes-em-kotlin
- Int serve para quase todo número inteiro. Long é para os muito grandes.
- Double é o número com casas decimais.
- Dividir dois inteiros joga fora a parte decimal.
- Não há conversão automática entre tipos: você pede com toInt, toLong e parecidos.
- Para texto digitado por alguém, use toIntOrNull.

## textos-e-modelos-de-string-em-kotlin
- O cifrão encaixa um valor dentro do texto.
- Para uma conta ou propriedade, use cifrão com chaves.
- Três aspas permitem várias linhas, sem escapar caracteres.
- Todo texto é imutável: as funções devolvem um texto novo.

## arrays-em-kotlin
- Um array tem tamanho fixo, decidido quando nasce.
- As posições começam em zero.
- IntArray guarda números puros e ocupa menos memória que uma lista.
- Compare arrays com contentEquals, e não com dois iguais.
- No dia a dia, prefira List.

## numeros-grandes-e-dinheiro-em-kotlin
- Double guarda aproximações, e centavos somem ou sobram.
- Guarde dinheiro em centavos, com Long.
- BigDecimal serve para juros, câmbio e contas com muitas casas.
- Um Int que passa do limite dá a volta e fica negativo, sem avisar.
- Ao dividir uma conta, decida quem paga o centavo que sobra.

## if-e-when-como-expressoes-em-kotlin
- Em Kotlin, if e when devolvem um valor.
- Não existe operador ternário: o if com else faz esse papel.
- when testa os casos de cima para baixo e para no primeiro que servir.
- Usado como valor, o when precisa cobrir todos os casos.

## repeticoes-e-intervalos-em-kotlin
- for percorre qualquer coisa que tenha itens: lista, texto ou intervalo.
- 1..5 inclui o cinco. 1..<5 para no quatro.
- downTo conta para trás, e step pula de tanto em tanto.
- while repete enquanto a condição for verdadeira.
- withIndex entrega a posição junto com o item.

## smart-cast-em-kotlin
- is pergunta se um valor é de um tipo.
- Depois da pergunta, o compilador já trata o valor como aquele tipo.
- Funciona também com a conferência contra null.
- Se o valor pode mudar entre a pergunta e o uso, o compilador recusa.
- as força a conversão e pode derrubar o programa. as? devolve null.

## condicoes-de-guarda-no-when-em-kotlin
- A guarda é um if escrito logo depois do caso, antes da seta.
- O caso só vale se o tipo bater e a guarda for verdadeira.
- O que a guarda recusa continua descendo para os casos seguintes.
- A guarda não conta como caso coberto: ainda é preciso tratar o resto.

## rotulos-break-e-continue-em-kotlin
- break termina o laço.
- continue pula só a volta atual.
- Um rótulo, como busca@, dá nome ao laço para break e continue saberem de qual sair.
- Dentro de forEach, return sai da função inteira. Para pular um item, use return@forEach.

## funcoes-e-parametros-com-nome-em-kotlin
- Uma função é um bloco de ordens com nome, que recebe dados e pode devolver um resultado.
- Quando o corpo é uma conta só, use o sinal de igual no lugar das chaves.
- Quem não devolve nada devolve Unit, e você não precisa escrever.
- Ao chamar, escreva o nome do parâmetro quando os valores puderem ser confundidos.

## valores-padrao-e-vararg-em-kotlin
- Um valor padrão torna o parâmetro opcional.
- O padrão é calculado a cada chamada, e pode usar os parâmetros anteriores.
- Um parâmetro vararg aceita zero, um ou muitos valores.
- O asterisco abre um array para passá-lo a um vararg.

## escopo-e-funcoes-locais-em-kotlin
- Um nome existe só dentro das chaves onde foi criado.
- Quanto menor o escopo, menos coisa para ter na cabeça.
- Uma função local mora dentro de outra e enxerga as variáveis dela.
- Reusar um nome no bloco de dentro esconde o de fora, e isso não dá erro.

## pacotes-imports-e-visibilidade-em-kotlin
- O pacote é o endereço do código, escrito na primeira linha do arquivo.
- import evita repetir o endereço completo a cada uso.
- Sem escrever nada, tudo é public.
- private fecha no arquivo ou na classe, e internal fecha no módulo.
- Mostre o mínimo: o que é private pode mudar sem quebrar ninguém.

## funcoes-de-extensao-em-kotlin
- Uma extensão acrescenta uma função a um tipo sem mexer nele.
- Dentro dela, this é o objeto que está antes do ponto.
- Ela só enxerga o que é público no tipo.
- Se a classe já tem uma função igual, a da classe vence.
- Quem decide qual extensão roda é o tipo escrito, e não o objeto real.

## funcoes-infix-e-operadores-em-kotlin
- infix permite escrever a para b no lugar de a.para(b).
- operator liga uma função a um sinal, como mais, menos ou colchetes.
- A lista de sinais é fixa: não dá para inventar um novo.
- Só dê um sinal a um tipo quando o significado for óbvio.

## recursao-e-tailrec-em-kotlin
- Recursão é uma função que chama a si mesma com um problema menor.
- Toda recursão precisa de um caso que para.
- Cada chamada ocupa um pedaço da pilha, e a pilha tem fim.
- tailrec transforma a recursão em laço quando a chamada é a última coisa feita.

## tipos-que-aceitam-null-em-kotlin
- null quer dizer que não há valor nenhum ali.
- String nunca é null. String? pode ser.
- Antes de usar um tipo com interrogação, você precisa tratar a falta.
- A conferência acontece na compilação, antes de o aplicativo existir.

## chamada-segura-e-operador-elvis-em-kotlin
- valor?.algo só chama algo se o valor existir. Senão, o resultado é null.
- a ?: b usa a, e troca por b se a for null.
- Os dois juntos resolvem quase todo caso de valor ausente.
- Depois do Elvis pode vir return ou throw, para sair cedo.

## o-operador-de-exclamacao-dupla-em-kotlin
- valor!! afirma que o valor não é null. Se for, o programa cai.
- Ele apaga a proteção que o tipo com interrogação dava.
- requireNotNull faz o mesmo com uma mensagem que explica o que houve.
- Muitos !! num projeto apontam tipos mal desenhados.

## let-run-with-apply-e-also-em-kotlin
- As cinco executam um bloco com um objeto à mão.
- Pergunta 1 é o que volta, se o próprio objeto ou o resultado do bloco.
- Pergunta 2 é como o objeto se chama lá dentro, se this ou it.
- apply serve para montar um objeto, e let para trabalhar com um valor que pode faltar.
- Na dúvida, uma variável com nome é mais clara.

## lateinit-e-lazy-em-kotlin
- lateinit var promete que o valor chega antes do primeiro uso.
- Usar antes da hora lança UninitializedPropertyAccessException.
- by lazy calcula o valor na primeira vez que alguém pedir, e guarda.
- lateinit é para quem recebe o valor de fora. lazy é para quem sabe calcular.

## require-check-e-error-em-kotlin
- require confere o que chegou de fora, os argumentos.
- check confere a situação do próprio objeto.
- error é para um lugar onde o programa nunca deveria chegar.
- Os três lançam exceção, com a mensagem que você escrever.
- Servem para erro de quem programa, e não para erro de quem digita.

## tipos-que-vem-do-java-em-kotlin
- Código Java não diz se um valor pode ser null.
- O Kotlin chama esse caso de tipo de plataforma e mostra String! nas mensagens.
- Escreva você o tipo ao receber, com ou sem interrogação.
- Anotações como @Nullable e @NonNull fazem o compilador voltar a proteger.

## classes-e-construtores-em-kotlin
- Classe é o molde. Objeto é cada peça feita com ele.
- O construtor primário fica na mesma linha do nome da classe.
- Com val ou var na frente, o parâmetro vira propriedade do objeto.
- Valores padrão evitam escrever vários construtores.
- Em Kotlin não existe a palavra new.

## blocos-init-e-ordem-de-inicializacao-em-kotlin
- O bloco init roda durante a criação do objeto.
- Propriedades e blocos init rodam juntos, na ordem em que estão escritos.
- O construtor secundário roda depois de tudo isso.
- Na herança, a classe mãe é montada antes da filha.
- Chamar função aberta no init pode ler uma propriedade ainda vazia.

## propriedades-get-e-set-em-kotlin
- Toda propriedade tem um get, e as de var têm também um set.
- Um get próprio calcula o valor a cada leitura.
- Um set próprio confere ou ajusta o que está sendo gravado.
- Dentro do set, field é o lugar onde o valor fica guardado.
- private set deixa ler de fora e gravar só por dentro.

## data-class-em-kotlin
- data class é para classes cujo papel é guardar dados.
- O compilador cria equals, hashCode, toString, copy e a desestruturação.
- copy faz outro objeto igual, mudando só o que você disser.
- Só contam as propriedades do construtor primário.
- Prefira val nas propriedades, para ninguém mudar a ficha pelas costas.

## igualdade-hashcode-e-copia-em-kotlin
- Dois iguais comparam o conteúdo, chamando equals.
- Três iguais perguntam se é exatamente o mesmo objeto.
- Quem muda equals precisa mudar hashCode junto.
- Objeto mutável como chave de mapa pode ficar perdido lá dentro.

## desestruturacao-em-kotlin
- Desestruturar é abrir um objeto em várias variáveis numa linha só.
- Com val dentro dos parênteses, a ligação é pelo nome da propriedade.
- Com val fora dos parênteses, a ligação é pela posição.
- A forma por nome ficou estável no Kotlin 2.5.0 e evita trocas silenciosas.
- O sublinhado pula o que você não quer.

## enum-class-em-kotlin
- enum class lista todas as opções possíveis de um assunto.
- Um texto digitado errado compila. Uma opção de enum digitada errado, não.
- Cada opção pode carregar dados e ter funções.
- entries devolve todas as opções, na ordem em que foram escritas.
- Nunca guarde a posição no banco: guarde o nome ou um código.

## sealed-class-e-sealed-interface-em-kotlin
- sealed fecha a lista de quem pode ser filho daquele tipo.
- Cada filho tem os seus próprios dados.
- O when conhece todos, e não compila se faltar um.
- É o jeito mais usado de representar estado de tela e resultado de operação.
- Prefira sealed interface, e use sealed class quando houver dados em comum.

## object-e-companion-object-em-kotlin
- object cria uma classe e o único objeto dela, de uma vez.
- companion object guarda o que pertence à classe, e não a cada objeto.
- É o lugar das funções de fábrica e das constantes.
- Kotlin não tem a palavra static.
- Um object com dados que mudam é uma variável global disfarçada.

## value-class-em-kotlin
- Uma value class embrulha um valor e lhe dá um nome próprio.
- O compilador impede trocar um id de cão por um id de tutor.
- Na maior parte dos usos, o embrulho some na compilação.
- A conferência no init garante que só existe valor válido.
- Em listas, em genéricos e como tipo anulável, o embrulho pode voltar.

## classes-aninhadas-e-internas-em-kotlin
- Uma classe aninhada só mora dentro da outra, e não enxerga os dados dela.
- Com inner, ela guarda uma ligação com o objeto de fora.
- Essa ligação impede o objeto de fora de sair da memória.
- Em Java o padrão é o contrário, e isso confunde na conversão.

## typealias-em-kotlin
- typealias dá outro nome a um tipo que já existe.
- Os dois nomes são o mesmo tipo: não há proteção contra troca.
- Serve bem para tipos de função e genéricos compridos.
- Quando a troca de valores é um risco, use value class.

## heranca-e-interfaces-em-kotlin
- Interface é uma lista de promessas sobre o que o tipo sabe fazer.
- Herança recebe pronto o que a classe mãe tem.
- Classe e função são fechadas por padrão. open libera, e override troca.
- Uma classe herda de uma só, e cumpre quantas interfaces quiser.
- Quem usa o tipo geral não precisa saber qual é o específico.

## classes-abstratas-em-kotlin
- Uma classe abstrata não pode ser criada, só herdada.
- Ela mistura partes prontas com partes em aberto.
- Função abstrata não tem corpo, e a filha é obrigada a escrever.
- Serve quando há um roteiro fixo com passos que variam.

## composicao-no-lugar-de-heranca-em-kotlin
- Compor é ter uma peça. Herdar é ser um tipo.
- Peças combinam entre si, e uma classe só pode ter uma mãe.
- Cada peça se testa e se troca sozinha.
- Herança continua boa para famílias pequenas e fechadas.

## delegacao-com-by-em-kotlin
- by manda o compilador escrever os repasses de uma interface.
- Você escreve só as funções que quer mudar.
- Serve para acrescentar algo em volta de um objeto pronto.
- O objeto de dentro não sabe que está embrulhado, e chama as próprias funções.

## generics-in-e-out-em-kotlin
- T é um espaço em branco para um tipo, preenchido por quem usa.
- Um limite, como T : Comparable, diz o mínimo que o tipo precisa saber fazer.
- out marca quem só entrega valores. in marca quem só recebe.
- List é out, por isso uma lista de cães serve onde se pede uma lista de animais.
- MutableList não é nem um nem outro, e a troca é proibida.

## propriedades-delegadas-em-kotlin
- by depois da propriedade entrega a leitura e a gravação a outro objeto.
- lazy calcula na primeira leitura e guarda.
- observable avisa a cada mudança, e vetoable pode recusar.
- Um mapa também serve de delegado, pelo nome da propriedade.
- Criar o seu pede só as funções getValue e setValue.

## anotacoes-em-kotlin
- Anotação é uma etiqueta presa a uma classe, função ou propriedade.
- Sozinha ela não faz nada: alguém precisa ler.
- Quem lê pode ser o compilador, uma ferramenta ou o próprio programa.
- Um alvo, como @field ou @get, diz em que parte a etiqueta gruda.
- @OptIn é a sua assinatura ao usar algo que ainda pode mudar.

## list-set-e-map-em-kotlin
- List guarda em ordem e aceita repetidos.
- Set não aceita repetidos e responde depressa se algo está lá.
- Map liga uma chave a um valor.
- A escolha depende da pergunta que você mais faz.
- Procurar numa lista grande olha item por item. Set e Map vão direto.

## colecoes-mutaveis-e-somente-leitura-em-kotlin
- List só deixa ler. MutableList também deixa mudar.
- Somente leitura não é o mesmo que imutável.
- Quem tem a versão mutável ainda pode mudar o que você está lendo.
- toList faz uma cópia, e a cópia não muda.
- Receba List nos parâmetros e devolva List nas funções.

## arraydeque-filas-e-pilhas-em-kotlin
- Fila atende quem chegou primeiro.
- Pilha atende quem chegou por último.
- ArrayDeque faz os dois papéis, sem empurrar os outros itens.
- removeFirstOrNull e removeLastOrNull evitam a queda com a fila vazia.

## colecoes-persistentes-em-kotlin
- Uma coleção persistente nunca muda depois de criada.
- Cada mudança devolve uma versão nova, e a antiga continua valendo.
- As versões dividem a maior parte da memória.
- Vem numa biblioteca à parte, a kotlinx.collections.immutable.
- Desde a versão 0.5, as funções se chamam adding, removing e putting.

## lambdas-e-funcoes-de-ordem-superior-em-kotlin
- Lambda é uma função sem nome, escrita entre chaves.
- Ela pode ir para uma variável ou ser entregue a outra função.
- Função de ordem superior é a que recebe ou devolve outra função.
- Se o último parâmetro é uma função, a lambda sai dos parênteses.
- A última linha da lambda é o resultado dela.

## map-filter-e-fold-em-kotlin
- filter escolhe, map transforma, fold resume.
- Cada etapa devolve uma lista nova. A original não muda.
- mapNotNull transforma e joga fora os nulls.
- sumOf, count, any e maxByOrNull resolvem os resumos mais comuns.
- fold serve quando nenhuma função pronta serve.

## agrupar-ordenar-e-juntar-em-kotlin
- groupBy monta um mapa em que cada chave tem uma lista.
- associateBy monta um mapa em que cada chave tem um item só.
- sortedBy devolve uma lista nova em ordem.
- compareBy com thenBy ordena por mais de um critério.
- groupingBy com eachCount conta sem guardar as listas.

## referencias-de-funcao-em-kotlin
- Dois-pontos duplos apontam para uma função sem executá-la.
- Serve para funções, propriedades e construtores.
- Com um objeto na frente, a referência já vem ligada a ele.
- Use quando a lambda só repassa o que recebeu.

## sequences-em-kotlin
- Na lista, cada etapa trata todos os itens antes da próxima.
- Na sequence, cada item passa por todas as etapas antes do próximo.
- Nada acontece até alguém pedir o resultado.
- Ela pode parar no meio, e pode não ter fim.
- Para listas pequenas, a lista comum costuma ser melhor.

## inline-e-reified-em-kotlin
- inline copia o corpo da função para o lugar da chamada.
- Com isso, a lambda não vira um objeto na memória.
- E o return de dentro da lambda pode sair da função de fora.
- reified deixa a função saber qual é o tipo T.
- Use em funções curtas que recebem lambda. Em outras, quase não ajuda.

## lambdas-com-receptor-em-kotlin
- Numa lambda com receptor, o this é o objeto que recebeu a lambda.
- O tipo se escreve com um ponto antes dos parênteses.
- É assim que apply, buildString e buildList funcionam.
- Com duas lambdas aninhadas, use this com rótulo.
- Parâmetros de contexto pedem um objeto sem ele virar o this.

## criar-uma-dsl-em-kotlin
- DSL é uma linguagem pequena, feita para um assunto só.
- Em Kotlin, ela é feita de lambdas com receptor.
- Uma classe montadora guarda o que foi descrito, e no fim gera o objeto pronto.
- DslMarker impede chamar, sem querer, uma função do nível de fora.
- Só vale quando a descrição aparece muitas vezes.

## excecoes-em-kotlin
- Uma exceção interrompe a função e sobe até alguém tratar.
- Se ninguém tratar, o programa cai. No celular, o aplicativo fecha.
- try devolve valor, como o if.
- O Kotlin não obriga ninguém a tratar. A documentação precisa avisar.
- Capture o erro que você sabe resolver, e só ele.

## excecoes-proprias-em-kotlin
- Crie uma exceção quando quem captura vai agir de modo diferente.
- Guarde os dados em propriedades, e não só no texto.
- Ao trocar uma exceção por outra, passe a original como causa.
- O nome diz o problema, na linguagem do seu negócio.
- Não ponha senha nem documento na mensagem.

## runcatching-e-result-em-kotlin
- Result guarda o valor ou a exceção, nunca os dois.
- runCatching executa um bloco e devolve um Result.
- getOrElse, getOrDefault e fold abrem o envelope.
- runCatching captura tudo, até o que não devia.
- Em função suspend, relance a CancellationException.

## use-e-o-fechamento-de-recursos-em-kotlin
- Arquivos, conexões e cursores precisam ser fechados.
- use fecha no fim do bloco, com ou sem erro.
- Funciona com tudo que é AutoCloseable.
- Fecha na ordem contrária à da abertura.
- readText e useLines já fecham sozinhos.

## erros-com-sealed-class-em-kotlin
- A função devolve sucesso ou uma das falhas listadas.
- O tipo de retorno conta o que pode dar errado.
- O when obriga a tratar todas.
- Exceção fica para defeitos. Falha esperada é um valor.
- Traduza a exceção técnica na borda do sistema.

## validacao-de-dados-em-kotlin
- Tudo que vem de fora é texto suspeito até ser conferido.
- Num formulário, mostre todos os erros de uma vez.
- Transforme o texto num tipo que só existe se for válido.
- A tela valida para ajudar. O servidor valida para proteger.

## registro-de-logs-em-kotlin
- Log é o diário do programa. println é um bilhete solto.
- O nível diz a gravidade e permite filtrar.
- Passe a mensagem numa lambda. Ela só é montada se for usada.
- Ao registrar um erro, entregue a exceção inteira.
- Nunca registre senha, token, documento nem endereço.

## o-que-sao-coroutines-em-kotlin
- Coroutine é um trabalho que sabe pausar e continuar depois.
- Enquanto ela pausa, a thread fica livre para outro trabalho.
- O código continua escrito de cima para baixo, sem callbacks.
- Elas vêm numa biblioteca à parte, a kotlinx.coroutines.
- No Android, é o jeito recomendado de buscar dados sem travar a tela.

## coroutine-ou-thread-em-kotlin
- Thread é um trabalhador do sistema operacional. Custa caro e há poucos.
- Coroutine é uma tarefa. Custa pouco, e cabem milhares.
- Uma thread atende muitas coroutines, uma de cada vez.
- A coroutine pode começar numa thread e continuar em outra.
- Quem espera deve ser a coroutine, e nunca a thread.

## funcoes-suspend-em-kotlin
- suspend marca uma função que pode pausar.
- Só outra função suspend, ou uma coroutine, pode chamá-la.
- Uma depois da outra, elas rodam em sequência, como código comum.
- A palavra não muda de thread nem roda nada em paralelo.
- O compilador guarda o ponto da pausa e as variáveis para continuar.

## coroutinescope-e-contexto-em-kotlin
- Toda coroutine nasce dentro de um escopo.
- Cancelar o escopo cancela tudo o que nasceu nele.
- O contexto é o conjunto de configurações: thread, nome, Job.
- A coroutine filha herda o contexto e pode trocar uma parte.
- GlobalScope não tem dono, e por isso quase nunca serve.

## launch-async-e-await-em-kotlin
- launch começa um trabalho e devolve um Job.
- async começa um trabalho e promete um resultado, o Deferred.
- await espera o resultado sem prender a thread.
- async seguido logo de await não ganha nada.
- awaitAll espera uma lista inteira.

## dispatchers-em-kotlin
- Dispatcher é quem distribui as coroutines pelas threads.
- Main é a tela. IO é para esperar. Default é para calcular.
- withContext troca de dispatcher e volta no fim.
- Receba o dispatcher pelo construtor, para poder testar.
- Função que já pausa sozinha não precisa de IO.

## runblocking-e-quando-usar-em-kotlin
- runBlocking começa coroutines e prende a thread até elas acabarem.
- Serve na main de um programa de terminal e em pontes raras.
- Em aplicativo Android, na thread da tela, ele trava tudo.
- Em teste, use runTest.
- Dentro de função suspend, use coroutineScope.

## concorrencia-estruturada-em-kotlin
- Toda coroutine tem um pai, menos a primeira.
- O pai só termina depois das filhas.
- Cancelar o pai cancela as filhas.
- Se uma filha falha, as irmãs são canceladas e o erro sobe.
- coroutineScope aplica essas regras dentro de uma função suspend.

## cancelamento-e-tempo-limite-em-kotlin
- cancel pede para parar. A coroutine para na próxima pausa.
- Um cálculo sem pausas precisa conferir com ensureActive.
- O cancelamento viaja como uma CancellationException. Não a engula.
- finally é o lugar de arrumar a casa ao ser cancelado.
- withTimeoutOrNull devolve null quando o tempo acaba.

## erros-em-coroutines-em-kotlin
- Um try em volta do launch não pega nada.
- O try fica dentro da coroutine, ou em volta de coroutineScope.
- No async, a falha sobe para o pai mesmo sem await.
- CoroutineExceptionHandler é a última rede, para registrar.
- Trate perto de quem sabe o que mostrar.

## channels-em-kotlin
- Channel é uma fila entre coroutines.
- send espera se a fila encheu. receive espera se está vazia.
- Cada item vai para um só consumidor.
- Feche o canal quando não houver mais nada a enviar.
- Para observar valores, prefira Flow. Para repartir trabalho, channel.

## supervisorscope-em-kotlin
- Em coroutineScope, uma falha cancela as irmãs.
- Em supervisorScope, cada filha cai sozinha.
- O cancelamento de fora continua valendo para todas.
- Cada launch precisa tratar o próprio erro.
- viewModelScope já funciona assim.

## mutex-e-estado-compartilhado-em-kotlin
- Ler, mudar e gravar são três passos, e outro pode entrar no meio.
- O defeito aparece às vezes, e quase nunca no seu computador.
- Mutex deixa entrar um por vez, e quem espera não prende a thread.
- Para um número, use AtomicInteger. Para estado de tela, StateFlow com update.
- A melhor saída é não compartilhar.

## limitar-trabalhos-simultaneos-em-kotlin
- Coroutine é barata. O que ela pede, não.
- Um Semaphore deixa passar só um número de cada vez.
- withPermit pega a vaga e devolve no fim, até com erro.
- Com Flow, flatMapMerge recebe o limite pronto.
- limitedParallelism limita threads, e não pedidos em andamento.

## select-em-kotlin
- select espera várias fontes e fica com a primeira.
- Só uma das opções é executada.
- Quem perdeu a corrida continua rodando. Cancele.
- Com empate, ganha a que foi escrita antes.
- No dia a dia, um operador de Flow costuma bastar.

## flow-em-kotlin
- Uma função suspend devolve um valor. Um Flow entrega vários, com o tempo.
- emit envia, e collect recebe.
- Nada acontece até alguém coletar.
- Cancelar a coroutine que coleta desliga o fluxo.
- flowOn muda a thread de quem produz, e não a de quem recebe.

## operadores-de-flow-em-kotlin
- Um operador recebe um fluxo e devolve outro.
- Intermediário só monta o caminho. Terminal abre a torneira.
- Dentro de map e filter dá para chamar funções suspend.
- debounce espera a pessoa parar de digitar.
- distinctUntilChanged deixa passar só o que mudou.

## flow-frio-e-quente-em-kotlin
- Fluxo frio roda de novo para cada coletor.
- Fluxo quente é um só, e todos ouvem o mesmo.
- flow é frio. StateFlow e SharedFlow são quentes.
- stateIn e shareIn esquentam um fluxo frio.
- WhileSubscribed(5000) desliga cinco segundos depois do último ouvinte.

## stateflow-e-sharedflow-em-kotlin
- StateFlow sempre tem um valor, e quem chega recebe o atual.
- Valor igual ao anterior não é emitido.
- Mude com update, e com uma cópia nova do objeto.
- SharedFlow anuncia eventos. Quem não estava ouvindo perdeu.
- Mostre a versão só de leitura para fora da classe.

## contrapressao-buffer-e-conflate-em-kotlin
- Sem nada, o produtor espera o consumidor. Nenhum valor se perde.
- buffer deixa os dois trabalharem ao mesmo tempo.
- conflate pula os do meio e entrega o mais novo.
- collectLatest larga o trabalho atual quando chega outro.
- A escolha depende de poder ou não perder valores.

## callbackflow-em-kotlin
- callbackFlow liga um ouvinte de biblioteca a um Flow.
- trySend entrega o valor de dentro do ouvinte.
- awaitClose é obrigatório, e é onde o ouvinte é retirado.
- O fluxo é frio: cada coletor registra um ouvinte.
- Para uma resposta só, use suspendCancellableCoroutine.

## combine-zip-e-flatmaplatest-em-kotlin
- combine recalcula com o último valor de cada fluxo.
- zip casa o primeiro com o primeiro, o segundo com o segundo.
- flatMapLatest troca de fluxo e larga o anterior.
- merge mistura fluxos do mesmo tipo, na ordem de chegada.
- Em tela, combine é o mais usado.
