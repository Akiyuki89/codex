## o-que-e-o-java
- Uma linguagem de programação é um jeito de escrever ordens para o computador.
- Java é uma dessas linguagens, criada em 1995 e atualizada até hoje.
- É muito usada em bancos, lojas, governo e nos bastidores de sites grandes.
- Java e JavaScript são duas linguagens diferentes.
- Você não precisa saber programar para começar esta trilha.

## como-o-java-funciona
- O arquivo .java é texto, feito para pessoas lerem.
- O compilador confere o texto e gera um arquivo .class.
- Dentro do .class há bytecode, feito para a JVM ler.
- Existe uma JVM para cada sistema, e por isso o mesmo .class roda em todos.
- Durante a execução, a JVM ainda acelera as partes mais usadas.

## jdk-jre-e-jvm
- JVM é o motor que executa bytecode.
- JRE é o motor com a biblioteca padrão.
- JDK é o JRE com as ferramentas para criar programas.
- Quem vai programar instala o JDK e pronto.
- Hoje é raro instalar um JRE separado.

## versoes-e-lts-do-java
- O Java ganha uma versão em março e outra em setembro.
- LTS é a versão que recebe correções por vários anos.
- As LTS são 8, 11, 17, 21 e 25.
- Use a 25 para começar; esta trilha foi testada nela.
- No trabalho, você vai encontrar versões mais antigas.

## distribuicoes-do-jdk
- O código do Java é aberto e se chama OpenJDK.
- Várias organizações montam esse código e oferecem o instalador.
- O seu programa roda igual em todas elas.
- O que muda é licença, prazo de correções e suporte pago.
- O Temurin é uma escolha segura para começar.

## instalar-o-jdk
- Instale o JDK, na versão 25.
- No Windows, use o instalador e marque a opção do JAVA_HOME.
- No macOS e no Linux, um comando resolve.
- Abra um terminal novo antes de conferir.
- Se java e javac respondem 25, está pronto.

## varias-versoes-do-java-com-sdkman
- Projetos diferentes podem pedir versões diferentes.
- O SDKMAN guarda cada uma em sua pasta e troca qual está ativa.
- use vale só para o terminal aberto; default vale sempre.
- Um arquivo no projeto anota a versão certa.
- Se você só tem um projeto, pode pular este artigo por enquanto.

## escolher-o-editor-para-java
- Programa é texto, e qualquer editor de texto serve.
- Uma IDE é um editor que entende a linguagem e ajuda.
- O IntelliJ IDEA tem uma parte gratuita que basta para aprender.
- O VS Code é mais leve e pede uma extensão.
- Aprenda cinco atalhos; o resto vem com o tempo.

## ola-mundo-em-java
- Todo programa começa pelo main.
- IO.println escreve uma linha na tela.
- Texto vai entre aspas, e a ordem termina com ponto e vírgula.
- As chaves mostram onde um bloco começa e termina.
- A forma clássica faz o mesmo, com mais palavras em volta.

## compilar-e-executar-java-pelo-terminal
- cd entra em uma pasta; ls ou dir mostra o que há nela.
- java Arquivo.java compila na memória e executa.
- javac cria os arquivos .class; java executa pelo nome, sem extensão.
- A opção -d põe os .class em outra pasta.
- Classpath é a lista de lugares onde o Java procura as classes.

## jshell
- O JShell responde a cada linha, na hora.
- Não precisa de main, nem de ponto e vírgula no fim da linha.
- Comandos do próprio JShell começam com barra.
- Sai-se com /exit.
- Serve para experimentar; o que prestar vai para um arquivo.

## comentarios-e-javadoc
- Duas barras comentam até o fim da linha.
- Comentário bom conta o porquê; o código já mostra o quê.
- Javadoc fica logo acima do que explica.
- Desde o Java 23, três barras permitem escrever Javadoc em Markdown.
- Comentário desatualizado engana mais do que ajuda.

## ler-uma-mensagem-de-erro-em-java
- Há dois momentos: erro ao compilar e erro ao executar.
- Toda mensagem traz arquivo, linha e motivo.
- Conserte sempre o primeiro erro e rode de novo.
- No erro de execução, procure a primeira linha que cita o seu arquivo.
- Erro é informação, e não bronca.

## variaveis-e-constantes-em-java
- Uma variável tem tipo, nome e valor.
- O sinal de igual guarda; ele não pergunta.
- Guardar um valor novo apaga o antigo.
- final impede a troca.
- Um bom nome diz o que está guardado.

## tipos-primitivos-em-java
- O tipo diz o que cabe na variável.
- int guarda números inteiros do dia a dia.
- long guarda inteiros enormes, e pede um L no fim.
- double guarda números com vírgula, escritos com ponto.
- boolean guarda só verdadeiro ou falso.

## var-em-java
- O Java descobre o tipo pelo valor à direita.
- Depois de decidido, o tipo não muda.
- Só funciona dentro de métodos e com valor na mesma linha.
- Use quando o tipo salta aos olhos.
- Escreva o tipo quando ele ajudar a entender.

## tipos-por-valor-e-por-referencia-em-java
- Copiar um primitivo copia o valor.
- Copiar uma variável de objeto copia só o endereço.
- Dois nomes para o mesmo objeto enxergam as mesmas mudanças.
- Para ter dois objetos, peça uma cópia de verdade.
- Texto é objeto, mas não muda, e por isso não causa esse susto.

## null-em-java
- null significa nenhum objeto.
- Chamar algo em null lança NullPointerException.
- A mensagem moderna diz qual variável estava vazia.
- Confira antes de usar, ou não deixe o null nascer.
- Primitivos nunca são null.

## operadores-aritmeticos-em-java
- Os sinais são mais, menos, asterisco, barra e porcentagem.
- Inteiro dividido por inteiro dá inteiro.
- O sinal de porcentagem devolve o resto da divisão.
- Com um double na conta, o resultado tem parte quebrada.
- O sinal de mais também junta textos.

## comparacao-e-logica-em-java
- Dois iguais comparam; um igual guarda.
- E só é verdade se as duas partes forem.
- OU é verdade se pelo menos uma for.
- A exclamação inverte.
- O Java para de avaliar quando a resposta já está decidida.

## incremento-atribuicao-e-precedencia-em-java
- total += 5 é o mesmo que total = total + 5.
- i++ soma um; i-- tira um.
- Sozinhos na linha, i++ e ++i fazem o mesmo.
- Vezes e dividido vêm antes de mais e menos.
- Parênteses vencem qualquer regra.

## conversao-entre-tipos-em-java
- int vira double sozinho, sem perda.
- double para int precisa de cast e perde a parte quebrada.
- Cast corta; Math.round arredonda.
- Integer.parseInt transforma texto em número.
- Texto que não é número causa NumberFormatException.

## estouro-de-inteiros-em-java
- O int vai até 2.147.483.647.
- Um a mais, e ele vira o menor negativo.
- O Java não avisa quando isso acontece.
- long resolve a maioria dos casos.
- Math.addExact e parentes lançam erro em vez de dar a volta.

## bigdecimal-em-java
- double não guarda 0,1 com exatidão.
- Crie BigDecimal com texto entre aspas.
- As contas são métodos, como add e multiply.
- Ao dividir, diga quantas casas e como arredondar.
- Compare com compareTo, e não com equals.

## string-em-java
- Texto vai entre aspas duplas, e o tipo é String.
- A primeira letra está na posição zero.
- substring corta; o fim não entra.
- strip tira espaços das pontas; replace troca.
- split parte o texto em pedaços; join junta.

## string-nao-muda-em-java
- Imutável é o que não muda depois de criado.
- Métodos como replace criam um texto novo.
- A variável pode passar a apontar para outro texto.
- Por não mudar, o texto pode ser dividido com segurança.
- O Java guarda uma cópia só dos textos escritos no código.

## comparar-textos-em-java
- Dois iguais perguntam se é o mesmo objeto.
- equals pergunta se o conteúdo é igual.
- equalsIgnoreCase não liga para maiúsculas.
- compareTo diz quem vem antes na ordem.
- Ponha o texto conhecido na frente para não tropeçar em null.

## stringbuilder-em-java
- É um rascunho de texto que pode ser alterado.
- append acrescenta no fim.
- toString entrega o texto pronto.
- Vale a pena dentro de repetições.
- Para duas ou três emendas, o sinal de mais basta.

## blocos-de-texto-em-java
- Abre com três aspas e pula de linha.
- O texto sai como está escrito, com as quebras.
- Aspas comuns podem aparecer sem barra.
- O recuo é calculado pela linha mais à esquerda.
- Com formatted você preenche lacunas.

## formatar-valores-em-java
- Formatar muda a aparência, e não o valor.
- %s é texto, %d inteiro, %.2f duas casas.
- Um número antes da letra reserva espaço e alinha.
- Diga o idioma para sair vírgula, e não ponto.
- NumberFormat escreve dinheiro com o símbolo certo.

## ler-dados-do-teclado-em-java
- IO.readln pergunta e devolve o que foi digitado.
- O que chega é sempre texto.
- Converta com Integer.parseInt ou new BigDecimal.
- Em código antigo, o papel é do Scanner.
- Nunca confie no que foi digitado sem conferir.

## argumentos-do-programa-em-java
- São as palavras escritas depois do nome do programa.
- Chegam em args, na ordem, a partir da posição zero.
- Todos são texto.
- Confira a quantidade antes de usar.
- Aspas mantêm juntas as palavras com espaço.

## pratica-conta-do-restaurante-em-java
- Comece escrevendo no papel o que entra e o que sai.
- Faça uma versão pequena que funcione e cresça aos poucos.
- Dinheiro em BigDecimal, pessoas em int.
- O centavo que sobra precisa ir para alguém.
- Teste com números fáceis de conferir de cabeça.
