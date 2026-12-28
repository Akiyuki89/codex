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

## android-studio-e-o-primeiro-aplicativo
- O Android Studio é o programa oficial para criar aplicativos de Android.
- O modelo Empty Activity já vem com Kotlin e Jetpack Compose.
- O emulador é um celular de mentira dentro do computador.
- setContent diz o que aparece na tela.
- O nome do pacote identifica o aplicativo para sempre na loja.

## versoes-do-android-e-do-sdk
- Cada versão do Android tem um número, chamado nível de API.
- minSdk é o Android mais antigo em que o aplicativo instala.
- targetSdk é o Android para o qual você testou e se adaptou.
- compileSdk é o catálogo de funções que o compilador enxerga.
- Recurso novo em aparelho velho pede um if com SDK_INT.

## estrutura-do-projeto-android
- O código fica em src/main/kotlin ou src/main/java.
- Textos, imagens e cores ficam em src/main/res.
- O manifesto apresenta o aplicativo ao Android.
- A classe R transforma cada recurso num nome conferido pelo compilador.
- A pasta build é gerada e pode ser apagada.

## logcat-e-depuracao-em-kotlin
- Logcat é a lista de mensagens de tudo o que roda no aparelho.
- Log.d e Log.e escrevem nela, com uma marca para achar depois.
- O filtro package:mine mostra só o seu aplicativo.
- Quando o app fecha sozinho, procure a primeira linha sua no relato do erro.
- O breakpoint para o programa e mostra o valor de cada variável.

## activity-e-ciclo-de-vida-em-kotlin
- Activity é a janela onde o seu aplicativo aparece.
- Quem cria, mostra e destrói a Activity é o Android.
- onCreate roda uma vez. onStart e onResume rodam a cada volta.
- Depois de onStop, a tela não é mais vista.
- No Compose, efeitos ligados ao ciclo substituem essas funções.

## manifesto-e-permissoes-em-kotlin
- O manifesto lista tudo o que o aplicativo pretende usar.
- Permissões comuns, como internet, são dadas na instalação.
- As perigosas, como câmera, a pessoa decide na hora do uso.
- Peça no momento em que faz sentido, e não ao abrir.
- O não é uma resposta normal, e a tela continua funcionando.

## recursos-telas-e-idiomas-em-kotlin
- Texto que a pessoa lê mora em strings.xml, e não no código.
- O sobrenome da pasta diz para quem ela serve, como values-pt-rBR.
- O Android procura a pasta mais parecida e cai na padrão se não achar.
- dp é medida de tamanho. sp é medida de letra e cresce com a preferência da pessoa.
- Plural se escreve com plurals, porque cada idioma tem a sua regra.

## intents-em-kotlin
- Intent é um pedido entregue ao Android.
- A explícita diz o nome da tela. A implícita diz a tarefa.
- Extras são os dados que vão junto, sempre pequenos.
- Pode não haver ninguém para atender, e isso lança uma exceção.
- O que chega de fora não é confiável.

## mudanca-de-configuracao-e-morte-do-processo-em-kotlin
- Girar a tela destrói a Activity e cria outra no lugar.
- Com pouca memória, o Android encerra o aplicativo inteiro.
- O ViewModel sobrevive ao giro, e não ao fim do processo.
- Estado salvo sobrevive aos dois, mas só cabe coisa pequena.
- O que não pode se perder vai para o disco.

## gradle-no-android-e-catalogo-de-versoes
- O plugin do Android ensina o Gradle a montar um aplicativo.
- O catálogo guarda nomes e versões num arquivo só.
- O BOM do Compose escolhe versões que combinam entre si.
- debug é para você. release é para a loja.
- Desde a versão 9 do plugin, o Kotlin já vem embutido.

## fragments-e-telas-em-xml-em-kotlin
- Antes do Compose, a tela era descrita num arquivo XML.
- Um Fragment é um pedaço de tela com ciclo de vida próprio.
- Ele vive dentro de uma Activity, numa moldura.
- addToBackStack faz o botão voltar desfazer a troca.
- A vista do Fragment pode morrer antes dele, e daí vêm os defeitos.

## viewbinding-em-kotlin
- findViewById só descobre o erro com o aplicativo rodando.
- O ViewBinding gera uma classe por arquivo de layout.
- Cada peça com id vira uma propriedade com o tipo certo.
- No Fragment, solte o binding quando a vista morrer.
- Em Compose, nada disso é necessário.

## funcoes-composable-em-kotlin
- Um composable descreve um pedaço de tela para os dados que recebeu.
- Mudou o dado, o Compose chama a função de novo.
- Uma função composable só pode ser chamada por outra.
- Ela não devolve a tela, e não guarda botões em variáveis.
- Deve ser rápida e não fazer nada além de descrever.

## previews-em-kotlin
- A anotação Preview desenha um composable dentro do Android Studio.
- Um preview chama a sua peça com dados de exemplo.
- Dá para ver claro, escuro, letra grande e tablet lado a lado.
- Peça que recebe dados prontos é fácil de mostrar. Peça que busca dados, não.
- Preview não é teste, e não substitui o aparelho.

## textos-imagens-e-botoes-em-kotlin
- Text mostra letras, com estilo vindo do tema.
- Image mostra figuras, e contentDescription conta o que elas são.
- Button chama uma função no toque. O texto vai dentro dele.
- Há um botão para cada importância, do cheio ao de texto.
- Ícone sozinho precisa de descrição para quem não enxerga.

## column-row-e-box-em-kotlin
- Column empilha de cima para baixo.
- Row põe lado a lado.
- Box põe um por cima do outro.
- Arrangement cuida do eixo principal, e Alignment, do outro.
- weight reparte o espaço que sobrou.

## modifier-em-kotlin
- Modifier ajusta tamanho, espaço, fundo, borda e toque.
- Os ajustes são aplicados de fora para dentro, na ordem escrita.
- padding antes do fundo é margem. Depois do fundo, é recheio.
- Todo composable seu deve aceitar um modifier e usá-lo na peça de fora.
- Guarde a corrente numa variável em vez de repeti-la.

## material-3-em-kotlin
- Material 3 é o conjunto de regras visuais do Google.
- A biblioteca material3 traz as peças prontas para o Compose.
- MaterialTheme guarda cores, letras e formas.
- As peças já cuidam de toque, contraste e leitor de tela.
- Você pode mudar o tema e manter as peças.

## lazycolumn-e-lazyrow-em-kotlin
- LazyColumn cria só os itens que aparecem na tela.
- Use para qualquer lista cujo tamanho você não controla.
- Dê a cada item uma key que não muda, como o id.
- Sem key, a memória do item fica presa à posição.
- Não ponha uma LazyColumn dentro de uma Column que rola.

## scaffold-barras-e-menus-em-kotlin
- Scaffold reserva o lugar de cada barra da tela.
- Ele entrega um espaço interno que você precisa aplicar no conteúdo.
- Snackbar avisa sem interromper. Diálogo interrompe e pede resposta.
- Menu aberto ou fechado é um estado como outro qualquer.
- Barra de baixo é para três a cinco destinos principais.

## campos-de-texto-e-formularios-em-kotlin
- O campo atual recebe um TextFieldState, que guarda texto e cursor.
- InputTransformation decide o que pode entrar.
- OutputTransformation muda só o que se vê.
- Escolha o teclado certo para cada campo.
- Mostre o erro depois que a pessoa saiu do campo ou tentou enviar.

## temas-cores-e-tipografia-em-kotlin
- O tema reúne cores, letras e formas do aplicativo.
- As peças pedem a cor pelo papel, e o tema responde.
- Claro e escuro são dois conjuntos de cores com os mesmos papéis.
- Cor em cima de cor sempre anda em par, para dar leitura.
- Cores do papel de parede existem a partir do Android 12.

## layout-proprio-em-kotlin
- Todo layout faz três coisas. Mede os filhos, escolhe o seu tamanho e os posiciona.
- As restrições dizem o mínimo e o máximo permitidos.
- Cada filho é medido uma vez só.
- Modifier.layout serve para mexer numa peça só.
- Antes de criar um, veja se Row, Column e FlowRow não resolvem.

## remember-e-mutablestateof-em-kotlin
- mutableStateOf cria um valor observado. Mudou, a tela atualiza.
- remember guarda um objeto entre uma chamada e outra da função.
- Um sem o outro não funciona para estado de tela.
- Trocar o conteúdo de uma lista comum não avisa ninguém.
- remember com chave refaz o valor quando a chave muda.

## remembersaveable-em-kotlin
- rememberSaveable é o remember que resiste ao giro e à morte do processo.
- Números, textos e booleanos funcionam sem nada a mais.
- Para uma classe sua, use rememberSerializable ou um Saver.
- Guarde pouco. Um id, e não o objeto que ele busca.
- retain guarda qualquer objeto no giro, e perde tudo se o processo morrer.

## elevacao-de-estado-em-kotlin
- Elevar é trocar o estado interno por um valor e uma função.
- O valor desce pelos parâmetros. O acontecimento sobe pela função.
- Suba o estado só até quem abraça todos os que precisam dele.
- Peça sem estado serve em mais lugares e é fácil de testar.
- Estado que só a peça usa pode ficar com ela.

## recomposicao-em-kotlin
- Recompor é chamar de novo as funções que leram o que mudou.
- Quem não leu o valor é pulado, mesmo estando dentro do mesmo pai.
- Mudar o valor não redesenha na hora. O pedido entra no próximo quadro.
- Onde você lê o estado decide quanto será refeito.
- Animação deve ler o valor nas fases de posição ou de desenho.

## efeitos-colaterais-no-compose
- Efeito colateral é tudo o que a função faz além de descrever a tela.
- LaunchedEffect começa uma coroutine quando a peça entra.
- A chave decide quando recomeçar.
- DisposableEffect obriga você a escrever como desfazer.
- Para reagir a um toque, use rememberCoroutineScope.

## tipos-estaveis-em-kotlin
- Estável é o tipo cujo valor não muda sem o Compose saber.
- Data class só com val e tipos simples é estável, sem anotação.
- Com um var comum, a classe vira instável.
- O instável é comparado por ser o mesmo objeto. O estável, por ser igual.
- Immutable e Stable são promessas suas: o compilador não confere.

## compositionlocal-em-kotlin
- Um valor fica disponível para tudo o que está abaixo na árvore.
- LocalContext, LocalDensity e o tema funcionam assim.
- Um provedor mais perto vence o que está mais longe.
- Serve para o que muitos usam e quase ninguém decide.
- Para dados da tela, prefira parâmetro.

## derivedstateof-e-snapshotflow-em-kotlin
- Servem quando a entrada muda muito e a resposta muda pouco.
- computedStateOf é a escolha para contas rápidas.
- derivedStateOf guarda o resultado, e serve para contas demoradas.
- snapshotFlow transforma estado do Compose em Flow.
- Com snapshotFlow, dá para esperar a pessoa parar de digitar.

## navegacao-no-compose
- As telas abertas formam uma pilha, e a de cima é a que se vê.
- Ir em frente é acrescentar. Voltar é tirar o último.
- No Navigation 3, a pilha é uma lista sua.
- NavDisplay observa a lista e mostra a tela certa.
- A tela avisa que quer navegar. Quem mexe na pilha é quem está acima.

## navegacao-com-tipos-em-kotlin
- Cada destino é uma classe, e os parâmetros são as propriedades dela.
- Esquecer um parâmetro ou trocar o tipo não compila.
- Passe o id, e não o objeto inteiro.
- Com sealed interface, o when cobra todas as telas.
- Um link de fora vira chave no seu código, conferido por você.

## animacoes-no-compose
- Uma animação é um valor que caminha até o alvo.
- animateAsState anima cor, tamanho e número quando o alvo muda.
- AnimatedVisibility anima quem entra e quem sai.
- Mola aceita mudança no meio do caminho. Tween tem duração fixa.
- Respeite quem desligou as animações no aparelho.

## telas-grandes-e-dobraveis-em-kotlin
- O que conta é o tamanho da janela, e não o do aparelho.
- WindowSizeClass divide a largura em faixas com nome.
- Lista e detalhe: uma tela no celular, duas lado a lado no tablet.
- Travar em pé não funciona mais nas telas grandes.
- O espaço muda com o aplicativo aberto. O estado precisa resistir.

## gestos-no-compose
- Comece pelo mais alto nível. Botão e clickable já cuidam de muita coisa.
- combinedClickable traz toque longo e toque duplo.
- draggable move num sentido. pointerInput dá o dedo cru.
- O detector só avisa. Quem move a peça é o seu estado.
- Todo gesto escondido precisa de outro caminho.

## desenho-com-canvas-em-kotlin
- Canvas é uma peça em que você desenha formas, e não coloca peças.
- O zero fica no canto de cima, à esquerda, e o y cresce para baixo.
- As medidas são em pixels. Converta dp com toPx.
- Quem é desenhado por último fica por cima.
- O leitor de tela não vê o desenho. Descreva-o.

## compose-e-telas-antigas-juntos
- ComposeView é uma View que mostra Compose. Vai no XML.
- AndroidView é um composable que mostra uma View.
- factory cria a View uma vez. update roda quando o estado muda.
- Em Fragment, diga ao ComposeView quando descartar tudo.
- Migre de tela em tela, começando pelas pequenas.

## glance-e-widgets-em-kotlin
- Um widget mora na tela inicial, que é outro aplicativo.
- O Glance parece Compose, e tem peças próprias.
- O que você escreve vira uma descrição enviada à tela inicial.
- Quem atualiza o widget é o seu aplicativo, com update.
- Mostre uma informação só, e de longe.

## por-que-separar-em-camadas-em-kotlin
- Tudo num lugar só funciona no primeiro mês, e trava no sexto.
- Cada camada responde a uma pergunta. Mostrar, decidir ou guardar.
- Separar permite testar a regra sem abrir o aplicativo.
- Trocar o banco passa a mexer num arquivo, e não em vinte.
- Camada demais também atrapalha. Comece com o que dói.

## a-regra-da-dependencia-em-kotlin
- A regra não importa nada de tela, banco ou internet.
- Quem está fora conhece quem está dentro. O contrário, nunca.
- Quando a regra precisa de dados, ela declara uma interface.
- A camada de dados cumpre a interface.
- Olhe os imports. Eles contam a verdade sobre a arquitetura.

## entidades-e-casos-de-uso-em-kotlin
- Entidade é uma coisa do negócio que cuida das próprias regras.
- Caso de uso é uma ação completa, com nome de verbo.
- Entidade impossível não deve nem nascer.
- O caso de uso devolve o que houve, e não um texto para a tela.
- Não crie um caso de uso que só repassa a chamada.

## solid-em-kotlin
- S é um motivo só para mudar.
- O é acrescentar sem mexer no que já funciona.
- L é o filho cumprir o que o pai prometeu.
- I é não obrigar ninguém a conhecer o que não usa.
- D é depender da ideia, e não da peça concreta.

## camadas-de-dados-dominio-e-tela-em-kotlin
- Dados busca e guarda. Domínio decide. Tela mostra e escuta.
- Os dados sobem como Flow, e os pedidos descem como funções.
- A camada de dados é a única que conhece banco e internet.
- O domínio é opcional em aplicativo pequeno.
- Organize as pastas por assunto, e dentro delas por camada.

## viewmodel-em-kotlin
- O ViewModel sobrevive ao giro da tela. Não sobrevive à morte do processo.
- viewModelScope cancela o trabalho quando a tela vai embora de vez.
- SavedStateHandle guarda o pouco que precisa voltar sempre.
- Ele não conhece Activity, Context nem composable.
- Um ViewModel por tela, e não um por aplicativo.

## mvvm-e-fluxo-de-dados-em-um-sentido-em-kotlin
- MVVM divide a tela em três papéis. Dados, estado e desenho.
- O estado desce, e o acontecimento sobe.
- Só o ViewModel muda o estado.
- A tela é uma função do estado. Mesmo estado, mesma tela.
- Defeito fica fácil de achar, porque há um só caminho.

## estado-e-eventos-da-tela-em-kotlin
- O estado da tela descreve tudo o que ela mostra agora.
- Casos que se excluem viram sealed interface.
- Coisas que convivem viram data class.
- stateIn liga o Flow dos dados ao estado, e para quando ninguém olha.
- Aviso que vem do ViewModel também é estado, e a tela confirma que mostrou.

## mvi-em-kotlin
- Cada pedido da tela é um objeto, chamado de intenção.
- O redutor recebe o estado e a mudança, e devolve o estado novo.
- O redutor não busca nada. Só calcula.
- Com o histórico das intenções, o defeito se repete na sua mesa.
- É mais escrita. Vale em telas com muitas ações.

## injecao-de-dependencia-com-hilt
- A classe pede o que precisa no construtor. O Hilt entrega.
- Com Inject no construtor, o Hilt aprende a criar a classe.
- Binds liga a interface à implementação. Provides ensina a criar o que não é seu.
- O escopo diz por quanto tempo a mesma peça é reaproveitada.
- Peça faltando é erro de compilação, e não queda no celular.

## koin-em-kotlin
- O Koin é uma biblioteca de injeção escrita em Kotlin puro.
- Você lista as peças num módulo, e ele as cria quando alguém pede.
- single cria uma vez. factory cria a cada pedido.
- Sem o plugin de compilação, peça faltando só aparece ao rodar.
- Funciona também fora do Android e em Kotlin Multiplatform.

## repositorios-e-fontes-de-dados-em-kotlin
- O repositório é a única porta para um tipo de dado.
- Cada fonte de dados cuida de um lugar só. Banco, rede ou arquivo.
- Escolha uma fonte da verdade, e faça as outras alimentarem ela.
- Quem usa recebe um Flow e não sabe de onde veio.
- Um repositório por assunto, e não por tela nem por tabela.

## mapear-dados-entre-camadas-em-kotlin
- O servidor, o banco e a tela falam línguas diferentes.
- Cada camada tem a sua classe. A tradução fica na fronteira.
- Uma função de extensão basta como tradutor.
- Dado estranho é tratado na entrada, e não espalhado pelas telas.
- Se as classes são iguais e vão continuar, uma só resolve.

## erros-de-ponta-a-ponta-em-kotlin
- Exceção de biblioteca não passa da camada de dados.
- O domínio recebe falhas com nome de negócio.
- A tela transforma cada falha numa frase e num botão.
- Defeito de programação não vira aviso. Vira relatório.
- Cancelamento não é erro, e nunca deve ser engolido.

## projeto-em-varios-modulos-em-kotlin
- Módulo é uma parte do projeto com o próprio build.gradle.kts.
- Um módulo só enxerga os que declarou como dependência.
- internal esconde uma classe dentro do seu módulo.
- implementation esconde a dependência. api a repassa.
- Mudou um módulo, só recompila quem precisa.

## modulos-por-funcionalidade-em-kotlin
- Divida pelo que o aplicativo faz, e não pelo tipo de arquivo.
- Uma funcionalidade não depende de outra.
- O que todas usam fica em módulos de base, pequenos.
- O app conhece todas e liga uma à outra.
- Em projeto grande, cada funcionalidade tem uma vitrine e um estoque.

## convention-plugins-do-gradle-em-kotlin
- Vinte módulos com a mesma configuração são vinte vezes o mesmo erro.
- Um convention plugin guarda essa configuração e recebe um nome.
- Ele mora num projeto à parte, chamado build-logic.
- Cada módulo passa a ter três ou quatro linhas.
- Mudar o compileSdk vira uma linha só.

## regras-de-arquitetura-testadas-em-kotlin
- A regra que só está no documento é esquecida em três meses.
- Konsist lê o código Kotlin. ArchUnit lê o código compilado.
- O teste falha dizendo o arquivo e a linha.
- Teste poucas regras, as que doem quando quebram.
- Em projeto antigo, comece proibindo casos novos.

## feature-flags-em-kotlin
- Uma flag separa entregar o código de ligar a novidade.
- O valor vem do servidor, e o aplicativo tem um padrão para quando ele falta.
- O padrão deve ser o comportamento seguro.
- A mesma pessoa deve ver sempre a mesma coisa.
- Flag tem data para morrer.

## migrar-um-projeto-antigo-aos-poucos-em-kotlin
- Reescrever do zero quase sempre demora mais e perde regras esquecidas.
- Antes de mexer, escreva testes que fotografam o que o código faz hoje.
- Tire a regra primeiro, depois os dados, por último a tela.
- Cada passo vai para a loja e pode ser desfeito.
- Só arrume o que vai mudar de qualquer jeito.

## retrofit-e-okhttp-em-kotlin
- OkHttp faz a conversa com o servidor. Retrofit transforma isso em funções.
- Cada endereço do servidor é uma função da interface.
- suspend faz a chamada sem travar a tela.
- Crie um cliente só para o aplicativo inteiro.
- Resposta fora da faixa 200 vira HttpException.

## ktor-client
- O Ktor Client é feito em Kotlin, com coroutines desde o começo.
- Você instala só as peças que usa, chamadas de plugins.
- O motor por baixo é trocável. No Android, costuma ser o OkHttp.
- expectSuccess decide se um 404 vira exceção.
- É a escolha natural em Kotlin Multiplatform.

## kotlinx-serialization-em-kotlin
- Serializar é transformar um objeto em texto. Desserializar é o contrário.
- A anotação Serializable faz o compilador gerar o tradutor.
- Campo com valor padrão pode faltar no JSON.
- Configure o Json uma vez e use o mesmo em todo lugar.
- Ele respeita o null do Kotlin, e as bibliotecas antigas não.

## interceptadores-e-autenticacao-em-kotlin
- Um interceptador vê todos os pedidos e todas as respostas.
- Ele serve para o que se repete, como o cabeçalho com o token.
- O Authenticator é chamado quando o servidor responde 401.
- Dez pedidos com token vencido devem gerar uma renovação só.
- Nunca escreva o token no registro.

## novas-tentativas-e-tempo-limite-em-kotlin
- Todo pedido precisa de um tempo limite.
- Tente de novo só o que pode dar certo na segunda vez.
- Espere cada vez mais entre uma tentativa e outra.
- Some um pouco de sorteio, para nem todos voltarem juntos.
- Repetir um pagamento pede um código que o identifique.

## cache-http-em-kotlin
- O servidor diz por quanto tempo a resposta vale.
- Dentro do prazo, o OkHttp nem vai à rede.
- Vencido o prazo, ele pergunta se mudou. Se não, o servidor responde 304, sem corpo.
- Ligar o cache é uma linha. Ele vem desligado.
- Para funcionar sem internet, prefira um banco de dados.

## websocket-no-android
- No HTTP comum, o servidor só responde. No WebSocket, ele também começa a conversa.
- O OkHttp já traz o WebSocket. Um callbackFlow o transforma em Flow.
- A conexão vai cair. Reconectar faz parte do projeto.
- Ao voltar, peça o que foi perdido enquanto estava fora.
- Com o aplicativo fechado, quem avisa é a notificação push.

## graphql-com-apollo-kotlin
- Em GraphQL, quem pede escolhe os campos.
- Há um endereço só, e o pedido diz o que quer.
- O Apollo lê os seus pedidos e gera as classes.
- Pedir um campo que não existe é erro de compilação.
- O servidor pode responder 200 e trazer erros dentro.

## imagens-com-coil-em-kotlin
- AsyncImage mostra uma foto a partir do endereço.
- Ela é reduzida para o tamanho em que aparece na tela.
- Uma foto aberta ocupa quatro bytes por ponto, muito mais que o arquivo.
- Há dois caches: na memória e no disco.
- Reserve o espaço da foto antes de ela chegar.

## room
- O Room fica por cima do SQLite, o banco que já existe no aparelho.
- Entity é a tabela. DAO são as perguntas. Database junta tudo.
- A consulta em SQL é conferida na compilação.
- Uma consulta que devolve Flow avisa sozinha quando a tabela muda.
- A versão 3 usa o pacote androidx.room3 e pede um driver.

## relacoes-e-consultas-no-room
- Uma tabela aponta para outra guardando o código dela.
- A chave estrangeira impede apontar para algo que não existe.
- Relation traz o dono com a lista dele, em duas consultas.
- Para um resumo, escreva o JOIN e devolva uma classe pequena.
- Transaction faz tudo valer, ou nada.

## migracoes-do-room
- Mudou uma tabela? Aumente a versão do banco.
- Para cada salto de versão, há uma migração que transforma o antigo no novo.
- AutoMigration resolve coluna nova, tabela nova e renomeações.
- Migration à mão serve para dividir, juntar e calcular.
- Teste saindo da versão mais antiga que ainda existe por aí.

## datastore-em-kotlin
- DataStore serve para poucos dados soltos. Para listas, use o Room.
- Ler devolve um Flow. Gravar é uma função suspend.
- A versão Preferences usa chaves. A versão com tipo usa uma classe sua.
- Cada arquivo tem um DataStore só.
- Ele substitui o SharedPreferences, que travava a tela.

## paging-em-kotlin
- O Paging busca a próxima página antes de a pessoa chegar ao fim.
- PagingSource diz como buscar uma página.
- Pager decide quando, e entrega um Flow.
- No Compose, a lista usa collectAsLazyPagingItems.
- Com menos de umas centenas de itens, não precisa dele.

## aplicativo-offline-primeiro-em-kotlin
- A tela nunca espera a rede: ela observa o banco do aparelho.
- A rede só escreve no banco. Quem avisa a tela é o banco.
- O que a pessoa faz sem internet vale na hora e entra numa fila.
- Mostre de quando são os dados, e o que falta enviar.
- Nem tudo pode ser offline: pagamento precisa do servidor.

## workmanager-em-kotlin
- Serve para trabalho que pode esperar, mas não pode se perder.
- Você diz as condições, como ter internet. O sistema escolhe a hora.
- A tarefa sobrevive a fechar o aplicativo e a reiniciar o aparelho.
- Ela pode rodar mais de uma vez. Prepare-a para isso.
- Trabalho periódico tem intervalo mínimo de 15 minutos.

## arquivos-e-armazenamento-compartilhado-em-kotlin
- Cada aplicativo tem uma pasta que só ele lê. Não precisa de permissão.
- O cache pode ser apagado pelo sistema a qualquer hora.
- Fotos para a galeria vão pelo MediaStore.
- Para a pessoa escolher uma foto, use o seletor. Também não pede permissão.
- Desinstalar apaga a pasta do aplicativo, e não a galeria.

## sincronizacao-e-conflitos-em-kotlin
- Conflito é quando dois lados mudaram o mesmo item desde a última vez em que se falaram.
- Vencer o último é fácil de fazer, e perde uma das mudanças.
- Um número de versão deixa o servidor perceber o conflito.
- Juntar campo por campo salva quase tudo.
- Apagar também precisa ser enviado: guarde uma marca.

## camera-com-camerax-em-kotlin
- Para uma foto avulsa, chame o aplicativo de câmera. CameraX é para a câmera dentro da sua tela.
- Preview mostra, ImageCapture fotografa e ImageAnalysis entrega cada quadro ao seu código.
- A câmera é ligada ao ciclo de vida: tela fechada, câmera desligada.
- Todo quadro analisado precisa ser fechado, ou nenhum outro chega.
- Confira a permissão CAMERA antes de ligar.

## localizacao-e-mapas-em-kotlin
- A pessoa escolhe entre a localização exata e a aproximada. Funcione com as duas.
- Peça as duas permissões juntas, a partir de um toque.
- getCurrentLocation responde uma vez. requestLocationUpdates avisa sempre.
- Todo ponto vem com uma margem de erro, em metros. Use-a.
- Quem não para de pedir localização esvazia a bateria.

## notificacoes-em-kotlin
- Toda notificação pertence a um canal, e a pessoa controla cada canal.
- Do Android 13 em diante, é preciso pedir permissão para avisar.
- O mesmo número de id atualiza a notificação. Outro número cria uma nova.
- O toque leva ao assunto, e não à tela inicial.
- Aviso demais ensina a pessoa a desligar todos.

## notificacoes-push-com-firebase-em-kotlin
- O seu servidor fala com o Firebase, e o Firebase fala com o aparelho.
- Cada instalação tem um endereço, e ele pode mudar.
- Mensagem de notificação o sistema mostra. Mensagem de dados o seu código trata.
- Você tem poucos segundos para tratar. Trabalho longo vai para o WorkManager.
- Push pode atrasar ou não chegar. A verdade fica no servidor.

## servicos-em-primeiro-plano-em-kotlin
- Serve para o que a pessoa começou e percebe: um passeio, uma música.
- Ele mostra uma notificação enquanto roda. Escondido, não vale.
- Cada serviço declara o tipo, como location, e a permissão do tipo.
- Só começa com o aplicativo visível, salvo poucas exceções.
- Tarefa que pode esperar é do WorkManager.

## biometria-e-credential-manager-em-kotlin
- Entrar na conta é uma coisa. Confirmar que é a mesma pessoa é outra.
- Credential Manager entra na conta: passkey, senha salva ou conta Google.
- A passkey não pode ser roubada do servidor, porque lá só há a metade pública.
- A digital nunca sai do aparelho, e o seu aplicativo nunca a vê.
- Sempre ofereça outro caminho: nem todo mundo tem digital.

## alarmes-e-tarefas-exatas-em-kotlin
- O alarme dispara com o aplicativo fechado e o aparelho dormindo.
- Hora aproximada é o normal, e não pede permissão.
- Hora exata é para despertador, agenda e remédio, e pede permissão.
- Reiniciar o aparelho apaga todos os alarmes. Marque-os de novo.
- Calcule a hora com fuso. Somar 24 horas erra na troca de horário.

## audio-e-video-com-media3-em-kotlin
- ExoPlayer toca. A tela só mostra. São peças separadas.
- Um player é caro: crie um, reaproveite e solte com release.
- MediaSession liga o player aos botões de fora do aplicativo.
- Para seguir com a tela apagada, o player mora num MediaSessionService.
- O player só pode ser usado na thread principal.

## sensores-em-kotlin
- Pergunte se o sensor existe. Muitos aparelhos não têm todos.
- Quem liga desliga. O sistema não desliga por você com a tela apagada.
- O sensor treme sempre. Suavize antes de mostrar ou decidir.
- O contador de passos conta desde que o aparelho ligou, e não desde hoje.
- Use a taxa mais lenta que ainda resolve.

## bluetooth-em-kotlin
- Há dois Bluetooth: o clássico, para som, e o BLE, para pouca informação.
- O BLE anuncia, o celular procura, conecta e só então lê.
- Procurar gasta muito. Filtre, ponha um limite de tempo e pare ao achar.
- Um pedido por vez. Espere a resposta antes de mandar o próximo.
- O que chega são bytes. O manual do aparelho diz o que significam.

## deep-links-e-app-links-em-kotlin
- Deep link é um endereço que abre uma tela específica.
- App Link é o deep link provado: o site confirma que o aplicativo é dele.
- Prove o endereço com o arquivo assetlinks.json no seu site.
- O link vem de fora. Trate cada pedaço dele como suspeito.
- Sem o aplicativo, o mesmo link abre no site. Nada se perde.

## compartilhar-com-outros-aplicativos-em-kotlin
- Diga o que é, e o Android mostra quem sabe receber.
- Use a janela de compartilhar do sistema. Não monte a sua.
- Arquivo vai como endereço content, nunca como caminho no disco.
- A permissão é só daquele arquivo, só de leitura e por pouco tempo.
- Ao receber, desconfie: pode vir qualquer coisa.

## compras-no-google-play-em-kotlin
- Recurso digital se vende pelo Google Play. Serviço do mundo real, não.
- Quem confere a compra é o seu servidor, e não o aplicativo.
- Compra pendente não é compra paga. Não entregue ainda.
- Sem confirmar em três dias, o Google devolve o dinheiro.
- Ao abrir, pergunte sempre o que a pessoa já comprou.

## wear-os-tv-e-carro-em-kotlin
- Não é o mesmo aplicativo encolhido ou esticado. É outro uso.
- A lógica e os dados são os mesmos. A tela é outra.
- No relógio, uma tarefa por tela e poucos segundos de atenção.
- Na TV, não há toque: tudo se faz com as setas do controle.
- No carro, você entrega um modelo pronto, e o carro desenha.

## ktor
- Um servidor Ktor começa sem nada. Cada recurso é instalado à parte.
- As rotas são escritas em Kotlin comum, sem anotações.
- Cada pedido roda numa coroutine. Não a prenda com chamada que bloqueia.
- Trate os erros num lugar só, com StatusPages.
- O teste não abre porta: testApplication chama a rota direto.

## spring-boot-com-kotlin
- O Spring Boot traz a casa mobiliada: servidor, JSON, banco e validação.
- Classe Kotlin é final, e o Spring precisa estendê-la. Um plugin resolve.
- Entidade de banco pede construtor sem parâmetros. Outro plugin resolve.
- Não use data class como entidade.
- O construtor da classe já é a injeção de dependência.

## banco-de-dados-com-exposed-em-kotlin
- A tabela é um objeto Kotlin, e cada coluna tem o seu tipo.
- Coluna errada não compila. O erro aparece no editor, e não no servidor.
- Tudo acontece dentro de uma transaction: ou tudo vale, ou nada.
- Há dois jeitos: DSL, próximo do SQL, e DAO, próximo dos objetos.
- Ligue o registro de SQL e olhe o que está sendo mandado.

## kotlin-e-java-no-mesmo-projeto
- As duas linguagens convivem na mesma pasta de projeto e se chamam direto.
- Kotlin chama Java quase sem notar. No sentido contrário, há arestas.
- As anotações @Jvm mudam como o Java enxerga o seu Kotlin.
- Comece pelos testes ou por código novo, e converta aos poucos.
- Depois de converter, releia. O conversor deixa exclamações duplas.

## kotlin-multiplatform
- Uma regra, escrita uma vez, vira programa em cada plataforma.
- Você escolhe quanto compartilhar: só as contas, os dados ou até as telas.
- O código comum só usa o que existe em todos os lugares.
- O teste também é escrito uma vez, e roda em cada plataforma.
- O aplicativo do iPhone continua precisando de um Mac.

## compose-multiplatform
- É o Compose que você já conhece, desenhando também fora do Android.
- No Android, é o próprio Jetpack Compose. Nos outros, ele desenha a tela.
- A tela comum mora em commonMain. Cada plataforma só a abre.
- Dá para misturar com telas nativas, nos dois sentidos.
- O teste de tela também é escrito uma vez.

## expect-e-actual-em-kotlin
- expect, no código comum, diz o que é preciso ter.
- actual, em cada plataforma, traz a versão de lá.
- Faltou uma plataforma, não compila.
- Prefira funções pequenas. Para serviços inteiros, use interface.
- Antes de escrever a sua, procure uma biblioteca que já fez.

## estrutura-de-um-projeto-multiplataforma-em-kotlin
- Um source set é uma pasta de código com um destino.
- commonMain vai para todos. androidMain e iosMain, só para um lado.
- Cada aplicativo é um módulo próprio, fino, que só abre a tela.
- Separe a lógica das telas se alguma plataforma tiver tela nativa.
- O iPhone é um projeto do Xcode, ao lado, e não um módulo do Gradle.

## usar-codigo-kotlin-no-iphone
- O Kotlin vira um framework, a biblioteca que o Xcode entende.
- Para o Swift, é uma biblioteca comum: import, e usar.
- Há dois caminhos: por Objective-C, o clássico, e direto em Swift, o novo.
- Exceção sem @Throws derruba o aplicativo do iPhone.
- Montar o pacote final exige um Mac com Xcode.

## kotlin-native
- O resultado é um executável. Quem usa não instala Java.
- Abre na hora e ocupa pouca memória.
- É como o Kotlin chega ao iPhone, onde não há máquina virtual.
- Conversa direto com bibliotecas em C.
- Compilar demora mais, e as bibliotecas do Java não servem.

## kotlin-para-a-web
- Dois destinos: JavaScript, para conviver com a página, e WebAssembly, para calcular e desenhar.
- @JsExport escolhe o que o JavaScript enxerga.
- Os tipos do TypeScript saem prontos.
- Nem todo tipo atravessa a fronteira. Exponha pouco e simples.
- Para um site comum, continue com as ferramentas da web.

## o-que-compartilhar-e-o-que-nao-em-kotlin
- Compartilhe o que tem de ser igual. Deixe separado o que deve ser diferente.
- Regras e formatos primeiro. Telas por último, se for o caso.
- Compartilhar tem custo: um time espera pelo outro.
- A pergunta que decide: se isto mudar, muda nos dois?
- Duplicar uma tela simples sai mais barato que uma abstração ruim.

## os-16-milissegundos-de-cada-quadro-em-kotlin
- A 60 quadros por segundo, cada quadro tem 16,7 ms. A 120, só 8,3 ms.
- Atrasou um pouco, o quadro inteiro se perde. Não existe quadro pela metade.
- Tudo o que roda na thread principal gasta desse tempo.
- Média boa esconde engasgo. Olhe os piores quadros.
- Acima de 700 ms, o quadro é chamado de congelado.

## medir-em-aparelho-fraco-e-em-modo-release-em-kotlin
- A versão de depuração é mais lenta de propósito. Não a meça.
- Use um aparelho parecido com o de quem reclama, e não o seu.
- Meça muitas vezes e fique com a mediana e os piores casos.
- Mude uma coisa por vez, e meça antes e depois.
- Emulador serve para testar função, e não velocidade.

## android-studio-profiler
- Parta do sintoma e escolha a tarefa certa. Não ligue tudo.
- Para tempo, use a versão profileable. Para memória, a debuggable.
- No gráfico de chamas, barra larga é o que mais demorou.
- Tempo próprio é o da função. Tempo total inclui quem ela chamou.
- Marque trechos seus com trace, para achá-los no meio de tudo.

## macrobenchmark-e-microbenchmark-em-kotlin
- Macro mede o que a pessoa sente: abrir, rolar, trocar de tela.
- Micro mede uma função pequena que roda milhares de vezes.
- Comece pelo macro. Quase sempre ele basta.
- Aparelho físico, versão final, várias repetições.
- O resultado sai em JSON e em gravações para investigar.

## perfetto-em-kotlin
- Grava o aparelho inteiro: o seu aplicativo, os outros e o sistema.
- Cada linha é uma thread. Cada barra é um trecho com nome.
- O gráfico abre no navegador, em ui.perfetto.dev.
- Dá para perguntar em SQL, em vez de procurar com os olhos.
- Só aparece o que foi marcado. Marque os seus trechos com trace.

## recomposicoes-desnecessarias-em-kotlin
- Recompor é normal. Problema é recompor à toa, muitas vezes por segundo.
- Causa 1: ler o valor alto demais na tela.
- Causa 2: criar um objeto novo a cada desenho.
- Causa 3: fazer conta pesada no corpo da função.
- Conte antes e depois. Se nada mudou, desfaça.

## tempo-de-abertura-em-kotlin
- A frio, tudo começa do zero. É o caso que vale medir.
- Há dois tempos: o primeiro desenho e a tela pronta para usar.
- O maior ladrão é o que se prepara antes de precisar.
- Mostre a estrutura da tela já, e os dados quando chegarem.
- Menos de meio segundo a frio é a meta do Google.

## baseline-profiles-em-kotlin
- Recém-instalado, o aplicativo roda interpretado, e por isso é mais lento.
- O perfil diz quais funções compilar já na instalação.
- Um teste percorre o aplicativo e escreve a lista por você.
- As bibliotecas já trazem os delas. Falta o do seu código.
- Gere de novo a cada versão importante.

## listas-fluidas-no-compose
- Meça na versão final. Em debug, toda lista parece lenta.
- Dê uma key a cada item, estável e única.
- Diga o contentType quando houver itens de formatos diferentes.
- O item deve chegar pronto: sem conta, sem data para formatar.
- Item leve vale mais que qualquer ajuste da lista.

## imagens-e-memoria-em-kotlin
- O arquivo é comprimido. Aberta, a foto ocupa largura vezes altura vezes 4.
- Peça a imagem no tamanho em que ela aparece.
- Um carregador só, com um limite de memória.
- Com a tela escondida, devolva as imagens.
- Uma figura na pasta errada pode ocupar nove vezes a memória.

## vazamentos-com-leakcanary-em-kotlin
- Vazou quem já não serve para nada e continua sendo segurado.
- O coletor só recolhe o que ninguém alcança.
- O LeakCanary vigia as telas fechadas e mostra a corrente que as prende.
- Leia a corrente de cima para baixo e pare no trecho sublinhado.
- Quem se inscreve precisa se desinscrever, no mesmo lugar do código.

## anr-quando-o-aplicativo-trava-em-kotlin
- ANR é um toque que ficou cinco segundos sem resposta.
- A thread principal atende um pedido por vez, em fila.
- Ela trava trabalhando, ou parada esperando outra.
- StrictMode acusa o disco e a rede enquanto você desenvolve.
- No aparelho das pessoas, o Android guarda o motivo e as pilhas.

## alocacoes-e-coletor-de-lixo-em-kotlin
- Alocar é reservar memória para um objeto novo.
- Criar é barato. O custo vem depois, quando o coletor passa.
- O problema é criar muito dentro do que roda a cada quadro.
- Tipos simples numa List viram objetos. Num IntArray, não.
- Meça antes: fora do caminho quente, prefira o código claro.

## coroutines-e-dispatchers-na-medida-em-kotlin
- Conta de processador não melhora com mais tarefas do que núcleos.
- Espera melhora, porque quem espera não usa o processador.
- Trocar de dispatcher custa pouco, mas custa toda vez.
- Troque em volta do trabalho inteiro, não de cada item.
- Coroutine não deixa o código mais rápido. Deixa a tela livre.

## consultas-lentas-no-room
- A consulta era rápida com dez linhas. O problema aparece com cem mil.
- SCAN é ler a tabela toda. SEARCH é ir direto ao lugar.
- Crie o índice na ordem da consulta: primeiro o filtro, depois a ordenação.
- Peça só as colunas e as linhas que a tela mostra.
- Muitas gravações juntas pedem uma transação só.

## rede-bateria-e-segundo-plano-em-kotlin
- O rádio continua ligado por um tempo depois de cada pedido.
- Juntar os envios economiza mais que encolher cada um.
- Diga ao WorkManager do que o trabalho precisa. Ele escolhe a hora.
- Com o aparelho parado, o Doze adia rede e tarefas.
- Só segure o aparelho acordado se a pessoa ganhar com isso.

## r8-e-reducao-do-aplicativo-em-kotlin
- O R8 parte da entrada e fica só com o que dá para alcançar.
- Ele também renomeia, junta classes e resolve contas prontas.
- O que é achado pelo nome, em texto, ele não enxerga.
- Uma keep rule diz o que não pode ser tirado. Faça a menor possível.
- Teste sempre a versão que passou pelo R8.

## android-vitals
- São medidas de aparelhos reais, de quem aceitou compartilhar.
- Algumas são essenciais e afetam a posição na loja.
- Há um limite geral e outro por modelo de aparelho.
- A conta usa os últimos 28 dias, então a melhora demora a aparecer.
- Comece pelo grupo de falhas que atinge mais gente.

## orcamento-de-performance-no-android
- Orçamento é um limite combinado antes, com número e aparelho.
- Ninguém deixa lento de uma vez. É um pouco por semana.
- Compare com o limite e também com a última medida.
- Dê folga para o ruído, ou ninguém vai acreditar no aviso.
- Estourou: conserte, corte outra coisa, ou aumente de propósito.

## tempo-de-build-do-gradle-em-kotlin
- O Gradle só refaz a tarefa cuja entrada mudou.
- Mudar o corpo de uma função recompila um módulo só.
- Mudar a assinatura recompila quem depende dela.
- Dois caches: um guarda as respostas, o outro guarda o plano.
- Meça com o Build Analyzer antes de mexer.

## android-keystore
- A chave nasce dentro do Keystore e não sai de lá.
- O aplicativo manda o texto e recebe o resultado pronto.
- AES com GCM esconde o conteúdo e denuncia qualquer alteração.
- A chave pode sumir: reinstalação, aparelho novo, digital nova.
- Ele protege a chave, e não o dado que já está aberto na tela.

## armazenamento-seguro-em-kotlin
- O dado mais seguro é o que não foi guardado.
- A pasta do aplicativo já é fechada para os outros aplicativos.
- Cifre o que dá acesso a algo: tokens, códigos, chaves.
- O dado escapa pelo backup, pelo log e pela foto da tela.
- EncryptedSharedPreferences está descontinuado.

## https-e-certificate-pinning-em-kotlin
- HTTPS esconde a conversa e confirma quem está do outro lado.
- Um certificado vale porque alguém em quem o aparelho confia assinou.
- O Android já bloqueia HTTP sem proteção.
- Pinning aceita só as chaves que você anotou.
- O Google desaconselha o pinning para a maioria dos aplicativos.

## chaves-que-nao-podem-ir-no-aplicativo-em-kotlin
- O APK é um arquivo zip. Qualquer pessoa abre.
- Ofuscar, partir em pedaços ou cifrar com chave junto não resolve.
- Chave que gasta dinheiro ou abre dados fica no servidor.
- Algumas chaves são públicas por natureza, e se protegem com restrição.
- Vazou? Troque a chave primeiro. Depois procure o culpado.

## play-integrity-em-kotlin
- O aplicativo pede o atestado. Quem lê é o servidor.
- Ele fala do aplicativo, do aparelho e da licença na loja.
- Amarre cada atestado ao pedido, com um resumo dele.
- Peça só nas ações que valem algo. Há limite por dia.
- Sem atestado bom, reduza o que a pessoa pode fazer. Não expulse.

## permissoes-e-privacidade-em-kotlin
- Antes da permissão, procure um seletor do sistema que dispense o pedido.
- Peça na hora do uso, e deixe o resto funcionar sem ela.
- Bibliotecas também trazem permissões. Confira o manifesto final.
- O dado que não foi coletado não vaza.
- Quem cria conta no aplicativo precisa poder apagá-la.

## componentes-exportados-sem-querer-em-kotlin
- Exportado quer dizer: outro aplicativo pode abrir.
- Só a tela inicial e as portas de propósito precisam disso.
- O que chega por uma porta aberta é texto de um desconhecido.
- Um PendingIntent leva a sua assinatura. Trave-o.
- Leia o manifesto final, com as bibliotecas dentro.

## talkback-e-semantica-no-compose
- O leitor não vê a tela. Ele lê uma árvore com o significado dela.
- Os componentes do Material já trazem quase tudo pronto.
- Junte numa parada só o que se lê junto.
- Diga o estado e a ação, e não a aparência.
- Feche os olhos e use o aplicativo: é o melhor teste.

## tamanho-de-fonte-e-contraste-em-kotlin
- Letra em sp, sempre. A pessoa escolhe o tamanho, não você.
- Altura fixa corta texto. Use altura mínima.
- Contraste é uma conta: 4,5 para texto comum, 3 para texto grande.
- Um alvo de toque precisa de 48dp, mesmo que o desenho seja menor.
- Cor nunca é a única pista.

## traducao-e-formatos-regionais-em-kotlin
- Traduzir é trocar as palavras. Regionalizar é trocar também os formatos.
- Quem formata data e dinheiro é a biblioteca, e não você.
- A moeda é do preço. O formato é da pessoa.
- Nunca monte frase juntando pedaços traduzidos.
- Para falar com o servidor, use um formato fixo, sem região.

## o-que-testar-em-cada-camada-em-kotlin
- Teste a regra no lugar mais barato em que ela pode falhar.
- A pasta `test` roda no computador; a `androidTest`, num aparelho.
- Os defeitos moram nas beiradas: zero, um, o limite e um a mais.
- Não teste o Android nem as bibliotecas: teste o que você escreveu.
- Todo defeito corrigido deixa um teste para trás.

## fakes-ou-mocks-em-kotlin
- Fake é uma versão de verdade, só que pequena: guarda numa lista.
- Mock é um ator com roteiro, que anota quem o chamou.
- O fake confere o resultado; o mock confere a conversa.
- Prefira o fake para as peças suas. O mock serve quando a chamada é o resultado.
- Teste o fake com as mesmas perguntas que faz ao banco de verdade.

## testes-de-unidade-com-junit-e-mockk-em-kotlin
- Um teste tem três tempos: preparar, agir, conferir.
- O nome do teste diz a regra, e não o nome da função.
- Cada teste ganha um objeto novo da classe: nada sobra do anterior.
- No MockK, `every` ensina a resposta e `verify` cobra a chamada.
- Veja o teste falhar pelo menos uma vez antes de confiar nele.

## testes-de-coroutines-e-flow-em-kotlin
- `runTest` pula as esperas: meia hora passa num instante.
- O dispatcher entra pelo construtor, para o teste trocar por um de mentira.
- O que foi lançado com `launch` só roda quando o teste deixa.
- Para testar um ViewModel, troque o `Main` antes e devolva depois.
- Um `stateIn` com `WhileSubscribed` só trabalha se alguém estiver ouvindo.

## testes-de-tela-no-compose
- O teste enxerga a tela como o leitor de tela: por textos e papéis.
- Todo teste faz três coisas: achar, agir, conferir.
- Teste a tela sozinha, com os dados entregues por parâmetro.
- Use `testTag` só quando não houver texto nem descrição.
- O mesmo teste roda no computador e no aparelho.

## turbine-para-testar-flow-em-kotlin
- `test { }` começa a coletar e cancela sozinho no fim.
- `awaitItem()` espera o próximo valor, e falha se ele não vier.
- Valor que sobrou sem conferir também reprova o teste.
- Erro e fim do fluxo são eventos, e precisam ser esperados.
- Um `StateFlow` pode juntar mudanças rápidas: confira o estado final.

## testes-do-room
- O Room confere se o SQL existe. Se ele responde certo, é com você.
- Um banco em memória nasce vazio e some no fim do teste.
- O SQLite embutido é igual no computador e no aparelho.
- Os defeitos moram nos limites: meia-noite, lista vazia, repetido.
- Teste cada migração com dados dentro, a partir do retrato antigo.

## testes-com-robolectric-em-kotlin
- Ele roda o código do Android de verdade dentro da JVM do computador.
- As partes que falariam com o aparelho são trocadas por sombras.
- As sombras deixam o teste perguntar: que tela foi aberta? Que aviso saiu?
- `@Config` muda idioma, tamanho e tema do aparelho simulado.
- Câmera, GPU, bateria e fabricante continuam pedindo aparelho.

## testes-de-imagem-da-tela-em-kotlin
- A primeira foto é aprovada por gente e vira a referência.
- Depois, cada mudança tira outra foto e compara ponto a ponto.
- Vermelho não quer dizer erro: quer dizer “mudou, foi de propósito?”.
- Fotografe componentes e poucas telas, e não todas as combinações.
- Tire as fotos sempre no mesmo tipo de máquina.

## testes-em-varios-aparelhos-em-kotlin
- São milhares de modelos. Você testa representantes, e não todos.
- Tamanho, letra e idioma se simulam no computador, em segundos.
- O Gradle cria, usa e desliga emuladores sozinho.
- Fabricante, câmera e memória curta pedem aparelho físico.
- Escolha a lista pelos números de quem já usa o aplicativo.

## lint-detekt-e-formatacao-em-kotlin
- O ktlint arruma espaços e linhas sozinho. Ninguém discute isso na revisão.
- O detekt aponta hábitos perigosos: erro engolido, `!!`, função enorme.
- O Lint conhece o Android: permissão esquecida, função nova em aparelho velho.
- Num projeto antigo, comece por uma foto do que já existe.
- Verifique a cada envio de código, e não uma vez por mês.

## build-types-e-flavors-em-kotlin
- O build type diz para quem é: para você (debug) ou para a loja (release).
- O flavor diz qual produto: grátis ou completo.
- Cada par vira uma variante, com as suas tarefas no Gradle.
- Um identificador por variante permite todas instaladas juntas.
- Cada flavor novo multiplica o que há para montar e testar.

## assinatura-e-android-app-bundle
- Você envia um AAB com tudo. A loja monta o APK de cada aparelho.
- Cada pessoa baixa só o seu processador, a sua tela e o seu idioma.
- Há duas chaves: a de envio, sua, e a do aplicativo, com o Google.
- Perdeu a de envio? O Google troca. A outra não pode mudar à toa.
- Mapas, login e App Links usam a impressão digital da chave do Google.

## google-play-console-em-kotlin
- A conta custa 25 dólares, uma vez, e pede documentos.
- O nome do pacote é para sempre. Escolha com calma.
- Metade do trabalho é papel: privacidade, idade, acesso para o revisor.
- Reserve uma semana para a revisão, e controle a hora de aparecer.
- Cada pessoa da equipe entra com a própria conta e só com o que precisa.

## teste-interno-fechado-e-aberto-em-kotlin
- Interno: até 100 pessoas, em minutos. É o do dia a dia.
- Fechado: convidados por lista. É o que destrava as contas pessoais.
- Aberto: qualquer pessoa, pela página da loja.
- Sair da lista por um dia recomeça a contagem dos 14.
- Quem está no interno não recebe o fechado nem o aberto.

## liberacao-gradual-e-volta-atras-em-kotlin
- Comece com poucos por cento e aumente à mão. Ela não sobe sozinha.
- Parar impede novos. Quem já recebeu continua com a versão ruim.
- O Android não instala número menor. Voltar é publicar para a frente.
- Escreva o limite de quedas antes de liberar, e não durante.
- O banco de dados é o que mais atrapalha a volta.

## ci-cd-para-android
- A cada mudança: formatação, hábitos, Lint e testes. Vermelho não entra.
- A cada etiqueta de versão: montar, assinar e mandar para o teste interno.
- A chave e a senha moram nos segredos do servidor.
- O número da versão vem do servidor, e nunca se repete.
- Publicar para todos continua sendo a decisão de uma pessoa.

## atualizacao-dentro-do-aplicativo-em-kotlin
- Flexível baixa por trás, e a pessoa continua usando.
- Imediata cobre a tela até terminar. Guarde para o que é grave.
- A decisão é uma regra sua: prioridade, dias de atraso, versão mínima.
- Um download pronto e não instalado fica ocupando o celular.
- A trava de verdade é a do servidor, que recusa versão velha demais.

## relatorio-de-falhas-em-producao-em-kotlin
- Em produção não há Logcat. O relatório é o que você tem.
- Uma pilha sem contexto diz onde, e não por quê.
- Anote passos e poucas chaves, nunca nome, endereço ou telefone.
- Registre também o erro que o aplicativo contornou.
- Conserte por número de pessoas atingidas, e não por ordem de chegada.

## cheat-sheet-de-kotlin
- `val` primeiro, `var` só quando muda.
- O `?` no tipo diz onde pode faltar. O `?:` diz o que usar no lugar.
- `data class` para dados, `sealed interface` para “é um destes”.
- `suspend` é o que espera uma vez. `Flow` é o que chega muitas vezes.
- Dinheiro em centavos, com `Int` ou `Long`, nunca com `Double`.

## cheat-sheet-de-jetpack-compose
- O estado desce por parâmetro, e o evento sobe por função.
- A ordem dos modificadores muda o resultado.
- Lista grande pede `LazyColumn`, sempre com `key`.
- Efeito tem chave: quando ela muda, ele recomeça.
- Ouça o ViewModel com `collectAsStateWithLifecycle`.

## pegadas-com-kotlin
- Um passeio de duas horas tem 7.200 pontos de GPS, e o aplicativo pode morrer em qualquer um.
- Cinco perigos guiam o desenho: morte no meio, GPS que erra, resposta perdida, conta dupla e volume.
- As regras são escritas uma vez, em Kotlin puro, e rodam no celular e no servidor.
- Quase tudo roda e é testado no seu computador, sem celular.

## pegadas-com-kotlin-arquitetura
- As regras não conhecem Android, Room nem Ktor, e por isso servem ao celular e ao servidor.
- As portas dizem o que a aplicação precisa, com as garantias escritas.
- Quem vigia as camadas é o Gradle: a importação errada nem compila.
- Uma classe só, a Montagem, escolhe as peças de verdade.

## pegadas-com-kotlin-regras
- Um ponto de GPS é um palpite, com uma margem de erro ao lado.
- Passo menor que cinco metros é tremor, e salto impossível é recusado.
- A conta vai se somando: cada ponto novo custa o mesmo, do primeiro ao último.
- Posição em números inteiros dá o mesmo resultado no celular e no servidor.

## pegadas-com-kotlin-diario
- Só vale o ponto que está no disco. A tela mostra depois.
- Um lote de cinco pontos entra inteiro ou não entra.
- Depois da morte, o gravador relê os pontos e refaz a conta.
- Guardamos os pontos crus, e nunca o resultado pela metade.

## pegadas-com-kotlin-sincronizacao
- Cada ponto tem um número, e o recibo diz qual é o próximo.
- Quem manda na posição é o servidor, e não a lembrança do celular.
- Mandar de novo é sempre seguro, então na dúvida mandamos.
- O servidor refaz a conta com a mesma regra e não aceita o preço pronto.

## pegadas-com-kotlin-seguranca
- O trajeto mostra onde a pessoa anda e a que horas: é dado para proteger.
- A ficha de acesso dura quinze minutos, e a de renovação troca a cada uso.
- Se a troca se perder na rede, a ficha velha ainda vale uma vez mais.
- O servidor guarda resumos, e quem roubar o banco não leva fichas prontas.

## pegadas-com-kotlin-tela
- O passeio vive no gravador, e a tela só olha para ele.
- O serviço mantém o GPS ligado com o celular no bolso.
- Se o Android o recria sem deixar usar a localização, ele avisa em vez de cair.
- O caminho só é redesenhado quando chegam pontos novos.

## pegadas-com-kotlin-desempenho-e-entrega
- O caos mata o aplicativo e corta a rede em momentos sorteados, com semente fixa.
- Um teste só merece confiança depois de pegar um defeito plantado.
- O maior ganho veio de juntar: lotes no disco, lotes na rede.
- Medir mostrou o que ninguém via: cada pedido ia duas vezes.
