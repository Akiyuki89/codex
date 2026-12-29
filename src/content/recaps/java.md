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
