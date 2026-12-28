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
