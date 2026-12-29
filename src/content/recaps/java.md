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

## if-else-em-java
- if executa o bloco só quando a pergunta dá true.
- else executa quando a pergunta dá false.
- else if testa mais um caso, na ordem.
- Só um dos blocos é executado.
- Coloque o caso mais específico primeiro.

## operador-ternario-em-java
- A forma é pergunta, interrogação, valor do sim, dois pontos, valor do não.
- Ele devolve um valor, que você guarda ou mostra.
- Serve para escolhas curtas.
- Não encaixe um dentro do outro.
- Se for para fazer coisas, use if.

## switch-classico-em-java
- Bom quando um valor pode ser uma de várias opções fixas.
- Cada case termina com break.
- Sem break, a execução continua no próximo caso.
- default é o senão.
- Aprenda a ler; para escrever, prefira a forma nova.

## switch-como-expressao-em-java
- A seta liga o caso à resposta.
- Não existe break, nem escorregão.
- O switch inteiro vira um valor, que você guarda.
- Vários valores cabem no mesmo caso, com vírgula.
- Se faltar caso, o programa não compila.

## while-e-do-while-em-java
- while pergunta antes de cada volta.
- do while faz e só depois pergunta.
- Algo dentro do bloco precisa mudar a resposta.
- Se nada muda, o laço nunca termina.
- Use quando não souber quantas voltas serão.

## for-em-java
- São três partes, separadas por ponto e vírgula.
- Começo, enquanto e passo.
- A variável só existe dentro do laço.
- Contar a partir de zero é o costume.
- Um for dentro de outro percorre linhas e colunas.

## for-each-em-java
- Leia os dois pontos como “em”.
- Ele visita todos os itens, na ordem.
- Não há posição, e por isso não há como errar a posição.
- Trocar a variável não altera o array.
- Precisa da posição? Volte ao for comum.

## break-continue-e-rotulos-em-java
- break encerra o laço ali.
- continue abandona só a volta atual.
- Os dois agem no laço mais próximo.
- Um rótulo dá nome ao laço de fora.
- Muitas vezes, um método com return é mais claro.

## arrays-em-java
- Todos os itens têm o mesmo tipo.
- A primeira posição é a zero; a última é o tamanho menos um.
- O tamanho é decidido na criação e não muda.
- Um array novo já vem preenchido com zeros, false ou null.
- Para listas que crescem, use ArrayList.

## arrays-de-varias-dimensoes-em-java
- Uma tabela é uma fila de filas.
- Primeiro a linha, depois a coluna.
- Dois laços, um dentro do outro, visitam tudo.
- As linhas podem ter tamanhos diferentes.
- Use Arrays.deepToString para mostrar.

## a-classe-arrays-em-java
- toString mostra os itens.
- sort ordena o próprio array.
- equals compara item a item.
- copyOf e copyOfRange fazem cópias.
- binarySearch só funciona em array ordenado.

## pratica-jogo-da-velha-em-java
- O tabuleiro é uma tabela de três por três.
- Construa em partes que já rodam: desenhar, jogar, vencer, encerrar.
- Confira a jogada antes de aceitar.
- São oito jeitos de vencer: três linhas, três colunas e duas diagonais.
- Empate é tabuleiro cheio sem vencedor.

## declarar-e-chamar-metodos-em-java
- Método é um conjunto de ordens com um nome.
- Declarar é ensinar; chamar é mandar fazer.
- void quer dizer que ele não devolve nada.
- O nome é um verbo, como mostrar ou calcular.
- Consertou em um lugar, consertou em todos.

## parametros-e-retorno-em-java
- O que entra vai entre parênteses, com tipo e nome.
- O tipo antes do nome do método diz o que sai.
- return entrega o valor e encerra o método.
- Devolver um valor é diferente de mostrá-lo na tela.
- A ordem dos valores na chamada importa.

## sobrecarga-em-java
- Mesmo nome, parâmetros diferentes.
- O Java escolhe pelo número e pelo tipo dos valores.
- Mudar só o retorno não basta.
- Serve para oferecer valores padrão.
- Todos devem fazer a mesma coisa, em essência.

## varargs-em-java
- Escreva três pontos depois do tipo.
- Dentro do método, chega um array.
- Zero valores também vale.
- Só pode haver um, e ele fica por último.
- Já vem sendo usado por String.format e List.of.

## escopo-das-variaveis-em-java
- A variável vive entre a criação e o fim do bloco.
- Um método não enxerga as variáveis do outro.
- Para levar um valor, use parâmetro e retorno.
- Crie o mais perto possível de onde vai usar.
- Variável que acumula nasce fora do laço.

## java-sempre-passa-por-valor
- O parâmetro é uma cópia do que você entregou.
- Trocar o parâmetro não afeta a variável de fora.
- Com objeto, a cópia é do endereço, e o objeto é o mesmo.
- Mexer no objeto por dentro aparece do lado de fora.
- Na dúvida, devolva um valor novo.

## recursao-em-java
- Precisa de um caso simples, que responde na hora.
- Cada chamada resolve um problema um pouco menor.
- Sem o caso simples, a pilha estoura.
- Tudo que é recursivo dá para fazer com laço.
- Brilha em coisas dentro de coisas, como pastas.

## dividir-um-problema-em-metodos-em-java
- Comece pelos nomes, como se os métodos já existissem.
- Cada método faz uma coisa só.
- Separe quem pergunta, quem calcula e quem mostra.
- Comentário explicando um trecho costuma ser um método pedindo para nascer.
- Mude aos poucos, rodando a cada passo.

## pratica-validar-cpf-em-java
- Limpe o texto: só interessam os números.
- Recuse o que não tem 11 dígitos ou tem todos iguais.
- O primeiro verificador usa pesos de 10 a 2.
- O segundo usa pesos de 11 a 2 e inclui o primeiro.
- CPF válido na conta pode não existir de verdade.

## classes-e-objetos-em-java
- Classe é o molde; objeto é o que sai dele.
- Cada objeto guarda os próprios valores.
- A palavra new cria um objeto novo.
- Objeto junta dados com o que se faz com eles.
- Instância é outro nome para objeto.

## atributos-e-metodos-em-java
- Atributo é um dado que mora no objeto.
- Método de objeto usa os atributos dele.
- Atributo sem valor começa em zero, false ou null.
- Quem tem o dado deve fazer a conta com ele.
- Atributo vive com o objeto; variável local, só no método.

## construtores-em-java
- Tem o mesmo nome da classe e nenhum retorno.
- Roda uma vez, na criação.
- Serve para exigir o que é obrigatório.
- Ao escrever um, o vazio automático some.
- Recuse valores impossíveis ali mesmo.

## this-em-java
- this é o próprio objeto que está agindo.
- this.nome é o atributo; nome sozinho é o parâmetro.
- Só é obrigatório quando os nomes se repetem.
- Devolver this permite encadear chamadas.
- Em método static não existe this.

## static-em-java
- Atributo comum, um por objeto; static, um para todos.
- Método static não precisa de objeto para ser chamado.
- Ele não enxerga atributos de objeto nem this.
- Bom para constantes e contas que só dependem da entrada.
- Atributo static que muda é uma fonte de problemas.

## pacotes-e-importacoes-em-java
- O pacote organiza e evita nomes repetidos.
- Ele precisa bater com a pasta do arquivo.
- import evita escrever o nome completo.
- Classes de java.lang não precisam de import.
- Organize por assunto, e não por tipo de classe.

## encapsulamento-em-java
- Atributos são private, por regra.
- Ofereça ações com sentido, e não um setter para cada dado.
- private é só a classe; public é todo mundo.
- Sem palavra nenhuma, vale para o mesmo pacote.
- Comece fechado e abra só o que precisar.

## heranca-em-java
- extends quer dizer é um tipo de.
- A filha ganha atributos e métodos da mãe.
- super chama o construtor ou o método da mãe.
- @Override avisa que se está trocando um método.
- Só existe uma mãe por classe.

## polimorfismo-em-java
- A mesma chamada faz coisas diferentes conforme o objeto.
- Quem decide é o objeto, e não o tipo da variável.
- Troca uma pilha de ifs por classes.
- Um tipo novo entra sem mexer no código antigo.
- Sobrescrever é trocar o método da mãe.

## abstracao-em-java
- Escolha só o que importa para este problema.
- Mostre o quê; esconda o como.
- A mesma coisa vira classes diferentes em sistemas diferentes.
- Abstração boa permite trocar o motor sem trocar o volante.
- Cedo demais, ela atrapalha.

## classes-abstratas-em-java
- Não dá para criar um objeto dela com new.
- Método abstrato é uma lacuna sem corpo.
- A filha é obrigada a preencher as lacunas.
- O que é comum já vem pronto na mãe.
- Bom para passos fixos com um pedaço que varia.

## interfaces-em-java
- A interface diz o quê; a classe diz o como.
- implements é assinar o contrato.
- Uma classe pode assinar vários.
- Quem usa depende do contrato, e não de quem o cumpre.
- Isso permite trocar uma peça, inclusive nos testes.

## metodos-default-em-interfaces-java
- default dá um corpo ao método da interface.
- Quem assina ganha o método sem escrever nada.
- Nasceu para crescer sem quebrar quem já assinou.
- static na interface é uma função de apoio.
- Conflito entre duas interfaces, a classe resolve.

## interface-ou-classe-abstrata-em-java
- Comece pela interface.
- Classe abstrata, quando há dados e código em comum.
- Várias interfaces, uma mãe só.
- As duas podem trabalhar juntas.
- A pergunta é: sabe fazer, ou é um?

## composicao-em-vez-de-heranca-em-java
- Composição é ter um; herança é ser um.
- As peças podem ser trocadas com o programa rodando.
- Evita uma classe para cada combinação.
- Mudar a peça não quebra quem a usa.
- Herança continua boa quando a frase é um é verdadeira.

## equals-e-hashcode-em-java
- Sem equals seu, só o mesmo objeto é igual a si.
- Escreveu equals, escreva hashCode com os mesmos atributos.
- Iguais precisam ter o mesmo hashCode.
- HashSet e HashMap dependem disso.
- Um record já traz os dois prontos.

## tostring-em-java
- É chamado sozinho ao imprimir ou juntar com texto.
- O padrão mostra o nome da classe e um código.
- Serve para quem programa, em mensagens e no depurador.
- Não ponha senhas nem dados pessoais nele.
- Records e enums já trazem um útil.

## classes-imutaveis-em-java
- Atributos private final e nenhum método que altere.
- Para mudar, devolva um objeto novo.
- Copie as listas ao receber.
- Pode ser compartilhado sem medo.
- Um record é o jeito mais curto de começar.

## classes-internas-em-java
- Aninhada com static não depende de um objeto de fora.
- Interna sem static carrega o objeto que a criou.
- Anônima é feita na hora, sem nome, para um uso.
- Com um método só, a lambda substitui a anônima.
- Serve para peças que só fazem sentido ali.

## final-em-java
- Em variável, só recebe valor uma vez.
- Em atributo, precisa ser preenchido no construtor.
- Em método, a filha não pode trocar.
- Em classe, ninguém herda dela.
- Não congela o que está dentro do objeto.

## pratica-caixa-da-lanchonete-em-java
- Comece pela história, e dela tire as classes.
- Cada regra mora no objeto que tem os dados.
- O que varia vira interface.
- O caixa não conhece os detalhes de ninguém.
- Teste também o que deveria ser recusado.

## enums-em-java
- É um tipo com poucos valores, todos conhecidos.
- Erro de digitação vira erro de compilação.
- Compare com ==, sem medo.
- values() dá todos; valueOf() acha pelo nome.
- Não guarde a posição, guarde o nome.

## enums-com-comportamento-em-java
- Enum pode ter atributos, construtor e métodos.
- O construtor é chamado na própria lista.
- Os atributos devem ser final.
- Cada valor pode ter a sua versão do método.
- EnumMap é o mapa feito para eles.

## records-em-java
- Uma linha cria atributos, construtor, equals, hashCode e toString.
- Os valores não mudam depois de criado.
- Lê-se com nome(), sem get.
- Dois com os mesmos valores são iguais.
- Pode ter métodos, mas não outros atributos.

## validar-dados-dentro-do-record
- O construtor compacto não repete os parâmetros.
- Recuse o que não faz sentido.
- Arrume o texto ali mesmo, como tirar espaços.
- Copie as listas que chegarem.
- Depois disso, ninguém precisa conferir de novo.

## classes-seladas-em-java
- sealed fecha a lista de quem herda.
- permits escreve essa lista.
- No mesmo arquivo, permits pode ser omitido.
- O switch passa a cobrar todos os casos.
- É um enum em que cada opção tem dados próprios.

## instanceof-com-variavel-em-java
- instanceof responde se o objeto é daquele tipo.
- Com um nome no fim, ele já entrega o objeto convertido.
- null nunca é instância de nada.
- O nome vale onde a pergunta deu sim.
- Muitos em sequência pedem switch ou polimorfismo.

## switch-com-padroes-em-java
- Cada case pode ser um tipo com um nome.
- when acrescenta uma condição ao caso.
- A ordem importa: o mais específico primeiro.
- Com tipo selado, não precisa de default.
- case null trata a ausência ali mesmo.

## desmontar-records-em-java
- Escreva o record com nomes no lugar dos valores.
- Os nomes viram variáveis prontas.
- Dá para abrir um record dentro de outro.
- Pode-se usar var para não repetir o tipo.
- Serve em instanceof e em switch.

## padroes-sem-nome-em-java
- _ ocupa o lugar sem criar nome.
- Pode aparecer várias vezes na mesma linha.
- Vale em padrões, catch, laços e lambdas.
- Avisa a quem lê que foi de propósito.
- Existe de verdade desde o Java 22.

## modelar-resultados-em-java
- Uma interface selada lista os desfechos.
- Cada desfecho é um record com os seus dados.
- O switch cobra que todos sejam tratados.
- Bom para o que é esperado que dê errado.
- Exceção continua para o que ninguém esperava.

## pratica-formas-de-pagamento-em-java
- Records para os dados de cada forma.
- Selada para fechar a lista.
- Resultado com os desfechos possíveis.
- Um método por operação, com switch.
- Acrescente uma forma e siga os erros.

## anotacoes-em-java
- Começam com arroba e ficam antes do que marcam.
- São informação, e não ordem.
- O compilador lê algumas, como @Override.
- Ferramentas como Spring e JUnit leem as delas.
- Podem levar valores entre parênteses.

## criar-uma-anotacao-em-java
- Declara-se com @interface.
- @Target diz onde pode ser colada.
- @Retention diz até quando ela dura.
- Sem RUNTIME, o programa rodando não a vê.
- Sem um leitor, ela não faz nada.

## reflexao-em-java
- O programa pergunta a uma classe o que ela tem.
- Dá para criar objetos e chamar métodos pelo nome.
- É assim que Spring, JUnit e Jackson trabalham.
- Troca erro de compilação por erro rodando.
- Prefira interface sempre que der.

## por-que-existem-os-genericos-em-java
- List<String> é uma lista de textos, e só de textos.
- O engano aparece ao compilar, e não com o cliente olhando.
- Ao tirar da caixa, já vem com o tipo certo.
- Não aceita int, só Integer.
- Lista sem os sinais é jeito antigo: evite.

## classes-e-metodos-genericos-em-java
- A letra T é um tipo que será escolhido depois.
- Na classe, a letra vem logo após o nome.
- No método, vem antes do tipo de retorno.
- O Java quase sempre descobre o tipo sozinho.
- Só crie quando houver mais de um uso real.

## limites-extends-e-super-em-java
- Sem limite, T só sabe o que todo objeto sabe.
- T extends X quer dizer que ele é um X.
- Vale para classe e para interface, com a mesma palavra.
- Dá para exigir mais de uma coisa, com &.
- super só aparece em curingas.

## curingas-e-pecs-em-java
- Lista de Bebida não é lista de Produto.
- ? extends X serve para tirar X da lista.
- ? super X serve para pôr X na lista.
- PECS é produtor extends, consumidor super.
- Em variáveis e retornos, evite o curinga.

## apagamento-de-tipos-em-java
- O compilador confere e depois apaga.
- Rodando, List<String> e List<Integer> são só listas.
- Por isso não existe new T().
- Quem precisa do tipo recebe a classe como parâmetro.
- Foi o preço de não quebrar código antigo.

## mapa-das-colecoes-em-java
- List guarda em ordem e aceita repetidos.
- Set não aceita repetidos.
- Map liga uma chave a um valor.
- Queue atende na ordem de chegada.
- Declare com a interface; crie com a classe.

## list-em-java
- Cresce sozinha e aceita repetidos.
- get(i) pega pela posição, que começa em zero.
- ArrayList é a escolha padrão.
- LinkedList quase nunca compensa.
- remove de número tira pela posição.

## set-em-java
- Pôr de novo o que já está não faz nada.
- add devolve false quando já existia.
- HashSet não promete ordem.
- LinkedHashSet lembra a ordem de entrada.
- TreeSet mantém em ordem crescente.

## map-em-java
- put guarda; get busca pela chave.
- Pôr de novo a mesma chave troca o valor.
- get de chave que não existe devolve null.
- getOrDefault e merge evitam ifs.
- A ordem depende da classe escolhida.

## queue-deque-e-priorityqueue-em-java
- Fila: o primeiro a entrar é o primeiro a sair.
- Pilha: o último a entrar é o primeiro a sair.
- ArrayDeque serve para as duas.
- PriorityQueue entrega sempre o menor.
- poll devolve null se estiver vazia.

## sequencedcollection-em-java
- getFirst e getLast pegam as pontas.
- reversed mostra ao contrário, sem copiar.
- Vale para listas, deques, LinkedHashSet e TreeSet.
- Nos mapas, há firstEntry e lastEntry.
- Vazia, getFirst cai com erro.

## colecoes-que-nao-mudam-em-java
- List.of, Set.of e Map.of criam já travadas.
- Tentar mudar cai com UnsupportedOperationException.
- Não aceitam null.
- copyOf faz uma cópia travada.
- unmodifiableList é só um vidro na frente.

## como-o-hashmap-funciona-por-dentro
- O hashCode da chave escolhe a gaveta.
- Dentro da gaveta, o equals decide.
- Duas chaves na mesma gaveta é uma colisão, e é normal.
- Quando enche, ele dobra as gavetas.
- Hash ruim transforma o mapa em lista.

## ordenar-com-comparable-e-comparator-em-java
- Comparator.comparing diz por qual campo ordenar.
- thenComparing desempata.
- reversed inverte.
- Comparable é uma ordem só, dentro da classe.
- Nunca subtraia para comparar.

## iterar-e-remover-sem-erro-em-java
- Mexer na coleção durante o for-each causa erro.
- removeIf resolve em uma linha.
- O Iterator permite remover o atual.
- Pode-se montar uma lista nova com o que fica.
- O erro nem sempre aparece, e isso é pior.

## qual-colecao-escolher-em-java
- A pergunta mais frequente decide.
- ArrayList e HashMap resolvem a maioria.
- Linked quando a ordem de entrada importa.
- Tree quando precisa estar ordenado sempre.
- Com poucos itens, qualquer uma serve.

## pratica-indice-de-palavras-em-java
- Map para ligar palavra a informação.
- Set para as linhas sem repetir.
- Limpe a palavra antes de guardar.
- Ordene os pares pelo valor.
- Tire as palavras que não dizem nada.

## expressoes-lambda-em-java
- Antes da seta, o que entra; depois, o que se faz.
- Uma expressão só dispensa chaves e return.
- Ela não roda ao ser escrita, e sim ao ser chamada.
- Só enxerga variáveis que não mudam.
- Passou de três linhas, vire um método com nome.

## interfaces-funcionais-em-java
- Tem exatamente um método sem corpo.
- A lambda é o corpo que faltava.
- Pode ter métodos default à vontade.
- @FunctionalInterface pede para o Java conferir.
- Procure uma pronta antes de criar a sua.

## function-predicate-consumer-e-supplier
- Function recebe um e devolve outro.
- Predicate recebe um e responde sim ou não.
- Consumer recebe e não devolve.
- Supplier não recebe e devolve.
- Operator é quando entra e sai o mesmo tipo.

## referencias-a-metodos-em-java
- Produto::nome é o mesmo que p -> p.nome().
- Serve quando a lambda só repassa.
- Funciona com construtor: ArrayList::new.
- Dê nome à regra e passe o nome.
- Se ficar menos claro, use a lambda.

## compor-funcoes-em-java
- Predicados se juntam com and, or e negate.
- andThen faz uma função depois da outra.
- compose faz antes, e confunde mais.
- Cada peça pode ser testada sozinha.
- Uma lista de regras é uma lista de funções.

## o-que-e-um-stream-em-java
- Fonte, etapas do meio e uma etapa final.
- Você diz o que quer, e não como percorrer.
- Sem etapa final, nada acontece.
- Cada item passa por todas as etapas antes do próximo.
- Não altera a lista de origem e só serve uma vez.

## filtrar-e-transformar-com-streams
- filter: entra e sai o mesmo, só que menos.
- map: mesma quantidade, outra coisa.
- sorted ordena, distinct tira repetidos.
- limit e skip cortam as pontas.
- Filtre antes de fazer o que é caro.

## achatar-com-flatmap-em-java
- map daria uma lista de listas.
- flatMap dá uma lista única.
- A função devolve um stream para cada item.
- Quem não tem nada devolve um stream vazio.
- Pense nele como dois for, um dentro do outro.

## reduzir-e-somar-com-streams
- reduce junta dois a dois até sobrar um.
- O primeiro valor é o neutro: zero para soma.
- Para int, mapToInt com sum é mais simples.
- Para dinheiro, reduce com BigDecimal::add.
- Sem valor inicial, volta um Optional.

## coletar-e-agrupar-com-streams
- toList é o encaixotador mais comum.
- groupingBy separa em grupos por uma chave.
- Um segundo coletor diz o que fazer com cada grupo.
- partitioningBy separa em dois: sim e não.
- toMap exige chaves sem repetição.

## streams-de-numeros-em-java
- range não inclui o fim; rangeClosed inclui.
- sum, average, min e max vêm prontos.
- summaryStatistics dá tudo de uma vez.
- boxed volta para objetos.
- average devolve algo que pode estar vazio.

## gatherers-em-java
- windowFixed corta em grupos de tamanho fixo.
- windowSliding olha vizinhos.
- scan mostra os totais parciais.
- São etapas do meio, e não do fim.
- Existem desde o Java 24.

## streams-paralelos-em-java
- parallelStream divide o trabalho.
- Só compensa com muitos itens e conta pesada.
- Alterar algo de fora dá resultado errado.
- Todos dividem o mesmo grupo de trabalhadores.
- Meça antes e depois.

## optional-em-java
- Diz no tipo que pode não haver resposta.
- orElse dá um valor no lugar.
- orElseThrow cai com uma mensagem sua.
- map transforma só se houver algo.
- Nunca devolva null no lugar de um Optional.

## optional-sem-exageros-em-java
- Bom no retorno de um método que pode não achar.
- Em parâmetro, faça dois métodos.
- Lista vazia já diz que não há nada.
- isPresent seguido de get é um if disfarçado.
- Em atributos, prefira outro desenho.

## pratica-relatorio-de-vendas-em-java
- Uma pergunta, um método.
- Cada método recebe a lista e devolve um valor.
- Quem calcula não imprime.
- Trate o dia sem vendas.
- Compare com a conta feita à mão.

## o-que-e-uma-excecao-em-java
- Interrompe o caminho normal na hora.
- Sobe de método em método até ser tratada.
- Se ninguém trata, o programa termina.
- É um objeto, com tipo, mensagem e origem.
- Error é grave demais para tratar; Exception, não.

## try-catch-em-java
- try: tente isto.
- catch: se falhar desse jeito, faça aquilo.
- finally: no fim, com erro ou sem.
- Capture o tipo mais específico possível.
- Deixe no try só o que pode falhar.

## try-with-resources-em-java
- O que se abre nos parênteses é fechado no fim.
- Fecha também quando há exceção.
- Fecha na ordem contrária à de abertura.
- Vale para tudo que é AutoCloseable.
- Substitui o finally com close.

## checadas-e-nao-checadas-em-java
- Checada: o compilador cobra uma decisão.
- Não checada: herda de RuntimeException.
- Decida entre tratar e declarar com throws.
- Lambdas comuns não deixam passar checadas.
- Projetos novos usam mais as não checadas.

## lancar-e-repassar-excecoes-em-java
- throw lança; throws avisa que pode lançar.
- Confira os dados no começo do método.
- IllegalArgumentException é para dado errado.
- IllegalStateException é para a hora errada.
- Ao trocar de exceção, passe a original.

## criar-excecoes-em-java
- É uma classe que estende RuntimeException.
- O nome diz o problema na língua do negócio.
- Leve os dados que ajudam a tratar.
- Aceite a causa no construtor.
- Só crie se alguém for tratar de modo diferente.

## erro-tambem-e-resposta-em-java
- Pergunte se quem chama já conta com isso.
- Esperado: devolva um resultado.
- Inesperado: lance uma exceção.
- Resultado aparece no tipo; exceção, não.
- Escolha um jeito por tipo de problema e mantenha.

## mensagens-de-erro-que-ajudam-em-java
- O que se esperava, o que veio, onde.
- Escreva para quem vai consertar.
- A mensagem do cliente é outra.
- Nunca ponha senha, cartão ou CPF.
- Evite culpar quem lê.

## onde-tratar-cada-erro-em-java
- Só capture se puder fazer algo.
- O meio do caminho deixa passar.
- Na borda, um tratador geral registra e responde.
- Em uma lista, um item ruim não derruba o resto.
- Tentar de novo só vale para falha passageira.

## erros-comuns-com-excecoes-em-java
- catch vazio é o pior de todos.
- Perder a causa apaga a pista principal.
- Capturar geral esconde defeitos.
- Exceção não é um if.
- Use este artigo como lista de revisão.

## api-java-time
- LocalDate é só o dia; LocalTime, só a hora.
- LocalDateTime junta os dois, sem fuso.
- Instant é um ponto exato no tempo do mundo.
- Os objetos não mudam: guarde o que volta.
- Esqueça Date e Calendar.

## fusos-horarios-em-java
- Instant é o mesmo para todos.
- O fuso só entra na hora de mostrar.
- Use nomes de lugar, e não números.
- O servidor pode estar em outro fuso.
- Compromisso futuro guarda também o lugar.

## duracao-e-periodo-em-java
- Duration é tempo de relógio.
- Period é tempo de calendário.
- ChronoUnit.DAYS.between conta dias corridos.
- Um dia nem sempre tem 24 horas.
- Idade é Period, em anos.

## formatar-e-interpretar-datas-em-java
- d é dia, M é mês, u é ano.
- H é hora, m é minuto: maiúscula importa.
- format escreve; parse lê.
- Para guardar e trocar, use o formato ISO.
- Texto de fora pode falhar: trate.

## path-e-files-em-java
- Path é só o endereço; nada precisa existir.
- Files cria, copia, move, apaga e lista.
- resolve junta partes do caminho.
- O caminho relativo parte de onde o programa rodou.
- Conferir e depois agir pode falhar no meio.

## ler-e-escrever-textos-em-java
- readString traz o arquivo inteiro.
- readAllLines traz uma lista de linhas.
- writeString apaga o que havia.
- APPEND acrescenta no fim.
- Para não perder dados, grave ao lado e troque.

## arquivos-grandes-em-java
- readString traz tudo; lines traz aos poucos.
- Files.lines precisa do try com parênteses.
- Não junte tudo em uma lista no fim.
- Escreva com BufferedWriter.
- Guarde a conta, e não as linhas.

## fluxos-de-bytes-e-caracteres-em-java
- Todo arquivo é feito de bytes.
- InputStream lê bytes; Reader lê letras.
- Foto, áudio e zip são bytes.
- transferTo copia tudo sem laço.
- Envolva em um buffer quando ler aos poucos.

## codificacao-de-caracteres-em-java
- Quem escreveu e quem lê precisam usar a mesma tabela.
- UTF-8 é a escolha para tudo.
- Desde o Java 18, é o padrão.
- Dois símbolos no lugar de um acento: tabela errada.
- length não conta o que o olho vê.

## json-com-jackson
- writeValueAsString: objeto vira texto.
- readValue: texto vira objeto.
- Os nomes dos campos precisam bater.
- Crie um mapper e use em todo o programa.
- Confira os valores depois de ler.

## csv-e-xml-em-java
- CSV é uma linha por registro, com separador.
- No Brasil, o separador costuma ser ponto e vírgula.
- Aspas protegem o separador dentro do texto.
- XML tem etiquetas de abrir e fechar.
- Desligue o DOCTYPE ao ler XML de fora.

## expressoes-regulares-em-java
- Descreve o formato, e não o texto exato.
- matches confere o texto inteiro.
- find procura pedaços dentro dele.
- Parênteses capturam uma parte.
- Compile uma vez e guarde.

## evitar-serializacao-nativa-em-java
- Serializar é transformar objeto em bytes.
- Ler bytes de fora pode criar objetos que você não pediu.
- O formato só serve ao Java e quebra com mudanças.
- Prefira JSON com uma classe definida.
- Se for obrigatório, ponha um filtro.

## propriedades-e-variaveis-de-ambiente-em-java
- Configuração fica fora do código.
- getenv lê variáveis de ambiente.
- Properties lê arquivos chave=valor.
- Senhas nunca vão para o Git.
- Confira tudo no começo e falhe cedo.

## mensagens-em-varios-idiomas-em-java
- Locale diz idioma e país.
- Um arquivo de textos para cada idioma.
- O código usa a chave, e nunca a frase.
- MessageFormat encaixa valores e plurais.
- Datas e dinheiro também mudam.

## pratica-importar-extrato-em-java
- Uma linha ruim não derruba o arquivo.
- Cada linha vira um objeto conferido.
- Dinheiro em BigDecimal, com a vírgula tratada.
- Conte e mostre o que foi recusado.
- Importar duas vezes não pode dobrar os valores.

## ferramentas-de-build-em-java
- Build é transformar código em algo que roda.
- À mão, são vários comandos e muita chance de esquecer um.
- A ferramenta baixa as bibliotecas por você.
- O mesmo comando funciona em qualquer computador.
- Em Java, as duas mais usadas são Maven e Gradle.

## maven-o-pom-xml
- Um pom.xml na raiz de cada projeto.
- groupId, artifactId e version identificam.
- release diz para qual Java compilar.
- Uma dependência são três linhas.
- O que falta no arquivo vem de um padrão.

## maven-ciclo-de-vida-e-plugins
- compile, test, package, verify, install, deploy.
- Pedir uma fase roda todas as de trás.
- Cada fase chama um ou mais plugins.
- verify é o comando do dia a dia.
- O wrapper garante o mesmo Maven para todos.

## gradle-com-kotlin-dsl
- Dois arquivos: settings e build.
- O arquivo é código Kotlin.
- Cada trabalho é uma tarefa.
- UP-TO-DATE quer dizer que nada mudou.
- Use sempre o ./gradlew do projeto.

## maven-ou-gradle
- As duas usam as mesmas pastas e bibliotecas.
- Maven: arquivo declarado, sem surpresas.
- Gradle: arquivo de código, muito ajustável.
- No Android, é Gradle.
- Na dúvida, comece com Maven.

## projetos-com-varios-modulos-em-java
- Um pom pai lista os módulos.
- Cada módulo é um projeto pequeno.
- Um módulo só enxerga quem ele declarou.
- O Maven calcula a ordem.
- Poucos módulos, com motivo claro.

## escopos-de-dependencia-em-java
- compile: usada em todo lugar. É o padrão.
- test: só nos testes, não vai no pacote.
- provided: quem roda o programa já tem.
- runtime: só na hora de rodar.
- O menor escopo que funciona é o certo.

## conflitos-de-versao-em-java
- Só uma versão de cada biblioteca entra.
- O Maven fica com a mais próxima do seu pom.
- O Gradle fica com a mais nova.
- NoSuchMethodError é o sintoma clássico.
- dependency:tree mostra quem trouxe o quê.

## bom-do-maven
- Uma lista de versões feita por quem publica.
- Você importa uma vez.
- As dependências ficam sem version.
- Atualizar vira trocar um número.
- Não confunda com SBOM.

## atualizar-dependencias-em-java
- Pequeno e frequente dói menos.
- O primeiro número avisa que algo quebra.
- Leia as notas da versão.
- Um robô pode abrir os pedidos.
- Sem testes, atualizar é torcer.

## estrutura-de-pastas-em-java
- main é o que vai para o cliente.
- test fica no seu computador.
- resources guarda o que não é código.
- target e build são descartáveis.
- Pacotes por assunto crescem melhor.

## modulos-do-java
- exports mostra um pacote.
- requires pede outro módulo.
- O que não foi exportado fica trancado.
- O próprio Java é feito de módulos.
- A maioria dos sistemas não precisa.

## jar-executavel-em-java
- JAR é um zip com classes.
- O manifesto diz qual classe tem o main.
- O JAR comum não leva as bibliotecas.
- O shade junta tudo em um arquivo.
- Quem recebe ainda precisa ter Java.

## formatacao-automatica-em-java
- Uma ferramenta decide o estilo.
- apply arruma, check confere.
- O servidor recusa o que está fora.
- As mudanças no Git ficam pequenas.
- Escolher é mais importante que o estilo.

## checkstyle-spotbugs-e-error-prone
- Checkstyle olha o texto.
- SpotBugs olha o arquivo compilado.
- Error Prone avisa enquanto compila.
- Comece pelo Error Prone.
- Aviso ignorado vira paisagem.

## lombok
- Uma anotação gera vários métodos.
- O código gerado não aparece no arquivo.
- Records cobrem boa parte dos casos.
- @Data em entidade de banco é armadilha.
- Em projeto novo, comece sem.

## jspecify
- @NullMarked: aqui nada é null, salvo aviso.
- @Nullable marca a exceção.
- As anotações sozinhas só informam.
- NullAway transforma o aviso em erro.
- Dá para adotar pacote por pacote.

## por-que-testar-em-java
- Teste é código que confere código.
- Roda igual hoje e daqui a um ano.
- Protege o que já funcionava.
- Muitos pequenos, alguns médios, poucos grandes.
- Um teste que nunca falhou ainda não provou nada.

## primeiro-teste-com-junit
- Uma dependência com escopo test.
- A classe fica em src/test/java.
- Cada @Test é um caso.
- assertEquals: esperado primeiro.
- mvn test roda todos.

## preparar-agir-e-conferir-em-java
- Preparar: a situação antes.
- Agir: uma chamada só.
- Conferir: o que devia ter mudado.
- Um motivo para falhar por teste.
- @BeforeEach guarda o preparo repetido.

## assertj
- Tudo começa com assertThat.
- A IDE sugere o que dá para conferir.
- Ótimo para listas e textos.
- A mensagem de erro já traz o diagnóstico.
- Use junto com o JUnit.

## testes-com-parametros-em-java
- @ParameterizedTest no lugar de @Test.
- @CsvSource é uma tabela dentro do teste.
- Cada linha roda e falha sozinha.
- Escolha os valores das bordas.
- Mesma regra, valores diferentes.

## testar-excecoes-e-tempo-em-java
- assertThatThrownBy confere o tipo e a mensagem.
- Teste também o que deve dar errado.
- Receba o relógio de fora.
- Clock.fixed para o tempo.
- Sem Thread.sleep em teste.

## mockito
- mock cria o objeto de mentira.
- when(...).thenReturn(...) ensina a resposta.
- verify confere se a chamada aconteceu.
- @Mock e @InjectMocks poupam linhas.
- Simule o que está fora do seu controle.

## tipos-de-dubles-em-java
- Dublê é o nome geral.
- Stub responde o combinado.
- Mock confere se foi chamado.
- Fake funciona de verdade, simplificado.
- Um fake bem feito serve a muitos testes.

## quando-nao-usar-mocks-em-java
- Teste o resultado, e não os passos.
- Objetos simples se usam de verdade.
- Simule só a borda do sistema.
- Muitos mocks pedem outro desenho.
- Não simule o que não é seu.

## testcontainers-em-java
- Usa o Docker da sua máquina.
- É o mesmo banco da produção.
- Começa limpo e some no fim.
- Um banco para vários testes.
- O Failsafe roda esses testes no verify.

## wiremock
- Um servidor falso, no seu computador.
- Você combina pedido e resposta.
- O código faz HTTP de verdade.
- Dá para simular erro e lentidão.
- O endereço vem de configuração.

## testes-de-contrato-em-java
- O contrato é um arquivo dos dois lados.
- Quem usa escreve o que precisa.
- Quem oferece prova que entrega.
- Campo a mais pode, campo a menos não.
- Vale quando os lados mudam em ritmos diferentes.

## cobertura-com-jacoco
- Cobertura é por onde os testes passaram.
- Vermelho é aviso de verdade.
- Verde não garante nada.
- Olhe os ramos, e não só as linhas.
- Não persiga 100%.

## testes-de-mutacao-com-pit
- Mutante é uma cópia com um defeito pequeno.
- Teste falhou: mutante morto, ótimo.
- Teste passou: mutante vivo, falta conferir algo.
- Mostra o que a cobertura esconde.
- Use só nas regras importantes, porque demora.

## testes-baseados-em-propriedades-em-java
- Em vez de exemplos, uma regra geral.
- A ferramenta inventa os valores.
- Achou um erro, ela reduz ao menor caso.
- Ótimo para contas e conversões.
- Completa os exemplos, não substitui.

## tdd-em-java
- Vermelho: um teste que falha.
- Verde: o mínimo para passar.
- Arrumar: melhorar sem mudar o resultado.
- Um passo pequeno por vez.
- O teste vira a primeira pessoa a usar o código.

## archunit
- Arquitetura escrita em documento é esquecida.
- O ArchUnit lê as classes compiladas.
- A regra é quase uma frase em inglês.
- Roda junto com os outros testes.
- Comece com duas ou três regras.

## pratica-carrinho-com-testes-em-java
- A lista de casos vem antes do código.
- Cada volta acrescenta uma regra.
- Os casos de erro também são regras.
- Dinheiro em centavos.
- No fim, a lista de testes explica o carrinho.

## threads-em-java
- Processo é o programa aberto.
- Thread é quem executa as linhas.
- Tarefa é o trabalho a fazer.
- Vale a pena quando há espera ou conta pesada.
- Threads dividem a mesma memória.

## criar-threads-em-java
- A tarefa costuma ser uma lambda.
- start começa outra thread.
- run não começa nada.
- join espera terminar.
- No dia a dia, use um executor.

## condicao-de-corrida-em-java
- contador++ são três passos.
- Outra thread entra no meio.
- Às vezes dá certo, e isso engana.
- Dado que muda e é dividido precisa de cuidado.
- A melhor saída é não dividir.

## synchronized-em-java
- Uma chave, uma pessoa por vez.
- A chave é um objeto.
- Leitura e escrita usam a mesma chave.
- Trecho protegido curto.
- Nunca espere a rede com a chave na mão.

## volatile-em-java
- Cada thread pode trabalhar com uma cópia.
- volatile obriga a olhar o valor de verdade.
- Serve para avisos de ligado e desligado.
- Não resolve contador++.
- Trava e atômico já incluem essa garantia.

## impasse-em-java
- Cada um segura o que o outro quer.
- Não há erro, só silêncio.
- O jstack mostra quem espera quem.
- Pegue as travas sempre na mesma ordem.
- Uma trava só evita o problema.

## executorservice
- Separe a tarefa de quem a executa.
- submit devolve um Future.
- get espera o resultado, ou lança o erro.
- Feche com try-with-resources.
- Contas pesadas: um por núcleo.

## locks-e-semaforos-em-java
- Lock: um por vez, com opção de desistir.
- unlock sempre no finally.
- tryLock espera só um tempo.
- Semáforo: até N por vez.
- Na dúvida, synchronized.

## variaveis-atomicas-em-java
- incrementAndGet no lugar de ++.
- Atômico quer dizer que ninguém entra no meio.
- compareAndSet: troca só se não mudou.
- LongAdder para contar muito.
- Vale para um valor, e não para dois juntos.

## colecoes-concorrentes-em-java
- HashMap dividido entre threads perde dados.
- ConcurrentHashMap é a troca natural.
- merge e compute fazem tudo em um passo.
- BlockingQueue liga quem produz a quem consome.
- CopyOnWrite: lê muito, muda pouco.

## completablefuture
- supplyAsync começa a tarefa.
- thenApply continua com o resultado.
- thenCombine junta dois.
- exceptionally trata o erro.
- Com threads virtuais, use bem menos.

## fork-join-em-java
- Partir, resolver, juntar.
- Para contas, e não para espera.
- Quem termina ajuda quem está atrasado.
- Os streams paralelos usam isto por dentro.
- Meça antes de adotar.

## threads-virtuais
- Leves: dá para criar uma por tarefa.
- Ao esperar, liberam a thread de verdade.
- O código continua em linhas simples.
- Ótimas para rede e banco.
- Não aceleram contas.

## migrar-para-threads-virtuais
- Troque o executor das tarefas de espera.
- O tamanho da equipe era um limite escondido.
- Ponha o limite onde ele pertence.
- Cuidado com objetos caros por thread.
- Meça antes e depois.

## concorrencia-estruturada-em-java
- Um bloco com começo e fim.
- fork abre uma subtarefa.
- join espera todas.
- Uma falhou, as irmãs param.
- No Java 25 ainda é prévia.

## scoped-values
- where(chave, valor).run(...) define o trecho.
- Dentro dele, get() lê em qualquer método.
- Acabou o trecho, o valor some.
- Ninguém muda no meio.
- Substitui a maior parte dos ThreadLocal.

## objetos-seguros-entre-threads-em-java
- Imutável é seguro de graça.
- Variável local não é dividida.
- Se muda e é dividido, uma trava só para tudo.
- Não devolva a lista de dentro.
- Leia a documentação da classe.

## interromper-threads-em-java
- interrupt é um pedido.
- Quem está esperando recebe InterruptedException.
- Quem está calculando precisa olhar a bandeira.
- Nunca engula a exceção.
- Toda espera tem tempo limite.

## testar-codigo-concorrente-em-java
- Teste a regra sem threads.
- Uma largada junta aumenta o aperto.
- Repita muitas vezes.
- Passar não prova que está certo.
- sleep em teste é defeito futuro.

## pratica-consultar-lojas-em-java
- Uma thread virtual por loja.
- Cada resposta vira um resultado: preço ou motivo.
- Tempo limite para o conjunto.
- Quem não respondeu é cancelado.
- Falha de uma não derruba as outras.

## carregamento-de-classes-em-java
- A classe só entra na memória quando é usada.
- Quem busca é o ClassLoader.
- Ele pergunta primeiro ao de cima.
- O bloco static roda uma vez só.
- Classe que sumiu é erro de entrega, não de código.

## bytecode-com-javap
- O .class guarda bytecode.
- javap -c mostra as instruções.
- A JVM trabalha com uma pilha de valores.
- Muita facilidade da linguagem vira código comum.
- Serve para tirar dúvidas, não para otimizar.

## interpretador-e-jit-do-java
- No começo, a JVM interpreta linha a linha.
- O que se repete é compilado.
- São dois compiladores: um apressado, outro caprichoso.
- Ela aposta e volta atrás quando erra.
- A primeira medida nunca vale.

## aot-em-java
- AOT é fazer antes o que se faria na hora.
- Uma execução de treino gera um arquivo.
- As próximas começam lendo esse arquivo.
- O código não muda.
- Mudou o jar, refaça o treino.

## pilha-heap-e-metaspace
- A pilha guarda os métodos em andamento.
- O heap guarda os objetos.
- O metaspace guarda as classes.
- Cada thread tem a sua pilha.
- Cada área tem o seu próprio erro.

## coletor-de-lixo-em-java
- Vive quem pode ser alcançado.
- O resto é apagado sozinho.
- Quase todo objeto morre cedo.
- Por isso há área jovem e área velha.
- Não chame System.gc().

## g1-zgc-shenandoah-e-serial
- G1 é o equilíbrio e o padrão.
- ZGC e Shenandoah têm paradas minúsculas.
- Serial é o mais simples e leve.
- Parallel termina o trabalho mais cedo.
- Mudar é uma opção na linha de comando.

## referencias-fracas-em-java
- A referência comum segura o objeto.
- A fraca aponta sem segurar.
- get() pode devolver null.
- Cleaner avisa que o objeto se foi.
- Para cache, prefira limite e prazo.

## vazamento-de-memoria-em-java
- Vazar em Java é guardar sem querer.
- O sinal é o piso que sobe.
- Coleção static sem limite é a causa número um.
- Quem registra precisa desregistrar.
- Reiniciar esconde, não conserta.

## parametros-da-jvm
- Comece com quase nada.
- O heap padrão é um quarto da memória.
- Em contêiner, use porcentagem.
- Deixe folga além do heap.
- Peça o dump para quando faltar memória.

## java-flight-recorder
- Vem no JDK, sem instalar nada.
- Grava métodos, memória, travas e esperas.
- Custa muito pouco.
- jfr view responde no terminal.
- O Mission Control mostra em gráficos.

## dump-de-threads-em-java
- É uma foto, com nome e estado.
- Tire três, com alguns segundos entre elas.
- Procure as suas classes no rastro.
- Muitas paradas no mesmo ponto é a pista.
- Impasse é apontado no fim.

## dump-de-heap-em-java
- O histograma é a contagem rápida.
- O dump é a cópia completa.
- Procure quem segura, não quem ocupa.
- Tirar a cópia para o programa.
- O arquivo contém dados de verdade.

## api-ffm-do-java
- Chama funções de bibliotecas em C.
- O Linker traduz a chamada.
- A Arena cuida da memória de fora.
- Acesso fora do limite vira exceção.
- Substitui o antigo JNI.

## jdbc-em-java
- JDBC é o combinado, o driver é quem fala.
- A conexão precisa de endereço, usuário e senha.
- O ResultSet anda uma linha por vez.
- Tudo dentro de um try, para fechar.
- Hibernate e outros usam JDBC por baixo.

## preparedstatement
- A interrogação é um lugar para um valor.
- O valor nunca é lido como SQL.
- Nunca junte texto do usuário com +.
- Nome de coluna não pode ser parâmetro.
- De quebra, o banco aproveita o plano.

## transacoes-em-java
- Uma transação junta vários comandos em um.
- commit confirma, rollback desfaz.
- O padrão do JDBC confirma a cada comando.
- Transação curta, sempre.
- Nada de chamar outro serviço no meio dela.

## hikaricp
- Conexões são abertas antes e reaproveitadas.
- close() devolve, não fecha.
- Pool pequeno costuma ser melhor.
- Quem não acha vaga espera, com prazo.
- Faltou conexão? Procure quem não devolveu.

## o-que-e-um-orm-em-java
- ORM liga classe a tabela.
- JPA é o combinado, Hibernate é quem cumpre.
- Ele escreve o SQL repetitivo.
- Você ainda precisa entender SQL.
- Para relatórios, SQL direto é melhor.

## mapear-uma-entidade-com-jpa
- @Entity marca a classe.
- @Id marca a chave.
- O banco pode gerar o número.
- Enum se grava como texto.
- Deixe um construtor vazio, protegido.

## relacionamentos-com-jpa
- Quem tem a chave estrangeira manda.
- mappedBy diz "a ligação está do outro lado".
- Tudo LAZY, sempre.
- cascade só de pai para filho.
- Ajuste os dois lados em um método.

## estados-da-entidade-no-jpa
- Nova, gerenciada, solta ou removida.
- Gerenciada: mudou, gravou.
- O contexto guarda uma cópia só de cada linha.
- Solta não grava e não busca listas.
- merge devolve outro objeto.

## n-mais-1-no-hibernate
- LAZY busca só quando alguém olha.
- Olhar dentro de um laço é uma consulta por volta.
- JOIN FETCH traz tudo de uma vez.
- EAGER não resolve, só espalha.
- Conte as consultas de cada tela.

## jpql-e-criteria
- JPQL fala de classes e campos.
- Parâmetros sempre com dois pontos.
- Peça records quando não for mudar nada.
- Criteria serve para filtros que variam.
- SQL nativo continua disponível.

## travas-otimista-e-pessimista-no-jpa
- Sem trava, a última gravação apaga a outra.
- @Version é uma linha e resolve quase tudo.
- Otimista confere no fim.
- Pessimista segura a linha.
- Quem perde precisa de uma boa mensagem.

## cache-do-hibernate
- O primeiro nível é o próprio contexto.
- O segundo é dividido por todas as transações.
- Bom para o que muda pouco e se lê muito.
- Cada servidor tem o seu.
- Conserte a consulta antes.

## jooq
- Ele lê o banco e gera classes.
- O código parece SQL.
- Coluna errada não compila.
- Não há contexto nem mágica.
- Ótimo para relatórios.

## mybatis
- O SQL é seu, em texto.
- Uma interface vira o acesso ao banco.
- Use #{ }, e não ${ }.
- XML para consultas grandes.
- Comum em sistemas com SQL antigo.

## mongodb-com-java
- O documento guarda tudo junto.
- Records viram documentos sozinhos.
- Filtros se montam com métodos.
- Crie índices, como em qualquer banco.
- Um cliente para o programa inteiro.

## redis-com-java-na-pratica
- Guarda chave e valor na memória.
- Toda chave de cache tem prazo.
- Procure no cache, depois no banco.
- INCR conta sem corrida.
- O programa precisa viver sem ele.

## flyway
- Uma mudança, um arquivo, um número.
- O banco guarda o que já recebeu.
- Arquivo aplicado não se edita.
- Errou? Escreva outro.
- A mesma ordem em todo lugar.

## liquibase
- Uma lista de mudanças, na ordem escrita.
- Cada uma tem autor e identificador.
- Pode trazer o jeito de desfazer.
- Aceita SQL, XML, YAML e JSON.
- Olhe a licença da versão 5.

## mudar-o-banco-sem-parar-em-java
- Duas versões do programa convivem.
- Primeiro acrescente, por último retire.
- Copie os dados aos poucos.
- Cuidado com comandos que travam a tabela.
- Um passo por entrega.

## pratica-agenda-de-consultas-em-java
- Migração cria a tabela e a regra.
- A regra do horário mora no banco.
- O erro do banco vira uma resposta do sistema.
- Um pool atende vinte pessoas.
- O teste é todo mundo junto.

## httpclient-do-java
- Já vem no Java, sem biblioteca.
- Um cliente só, reaproveitado.
- Sempre com tempo limite.
- Resposta 404 não é exceção.
- Confira o número antes de ler.

## servidor-http-sem-framework-em-java
- Um servidor escuta em uma porta.
- Para cada endereço, uma função.
- Ela lê o pedido e escreve a resposta.
- Tudo o mais o framework faz por você.
- Bom para aprender e para ferramentas pequenas.

## servlets
- O contêiner recebe, o servlet responde.
- Há um objeto só para todos os pedidos.
- Por isso, nada de campos que mudam.
- Filtros rodam antes e depois.
- Spring MVC é um servlet enorme.

## do-java-ee-ao-jakarta-ee
- São combinados, não um programa.
- Vários servidores cumprem os mesmos.
- Em 2020, javax virou jakarta.
- Não misture os dois.
- Há ferramenta que troca por você.

## spring-quarkus-ou-micronaut
- Todos criam APIs e falam com bancos.
- Spring tem a maior comunidade.
- Quarkus e Micronaut preparam mais ao compilar.
- Partida rápida importa em alguns casos.
- Na dúvida, comece com Spring Boot.

## bloqueante-reativo-ou-threads-virtuais
- Bloqueante: uma thread parada por espera.
- Reativo: ninguém para, e o código muda.
- Virtual: código simples, espera barata.
- Reativo ainda ganha em fluxos contínuos.
- O banco continua sendo o limite.

## o-que-e-spring-boot
- Spring liga as peças do programa.
- Boot traz tudo já combinado.
- O servidor vem dentro.
- Um arquivo, um comando para rodar.
- Você ainda precisa entender o que há embaixo.

## spring-initializr
- O endereço é start.spring.io.
- Escolha pouco no começo.
- O zip traz tudo, até o Maven.
- As versões vêm combinadas.
- As suas classes ficam abaixo da principal.

## inversao-de-controle-no-spring
- Não crie o que você usa, receba.
- Peça pelo construtor.
- O Spring acha e entrega.
- Com uma interface, dá para trocar.
- No teste, você mesmo entrega.

## beans-no-spring
- Bean é objeto cuidado pelo Spring.
- @Component para classes suas.
- @Bean para classes dos outros.
- @Service e @Repository dizem o papel.
- Dois que servem? Diga qual.

## escopo-dos-beans-no-spring
- O padrão é um só para todos.
- Muitas threads o usam juntas.
- Então ele não guarda dado de ninguém.
- Há um momento para abrir e outro para fechar.
- Outros escopos são raros.

## autoconfiguracao-do-spring-boot
- É um monte de "se".
- Se a biblioteca está aqui, configure.
- Se a pessoa já fez, não mexa.
- Dá para ver a decisão de cada uma.
- As propriedades ajustam sem código.

## configuracao-e-perfis-no-spring
- O código é o mesmo em todo lugar.
- Os valores mudam por fora.
- Um arquivo comum e um por ambiente.
- Variável de ambiente ganha do arquivo.
- O perfil ativo aparece no log.

## configuracao-com-tipos-no-spring
- Um record por assunto.
- Os tipos são conferidos.
- Dá para exigir limites.
- Erro aparece ao abrir, não no meio do dia.
- Tempo e tamanho têm unidade.

## segredos-fora-do-projeto-no-spring
- O repositório guarda o nome, nunca o valor.
- Variável de ambiente é o mínimo.
- Arquivo montado é melhor.
- Cofre troca a senha sozinho.
- Vazou? Troque a senha, não apague o commit.

## devtools-e-docker-compose-no-spring
- DevTools reinicia quando o código muda.
- É mais rápido que abrir de novo.
- O Compose sobe o banco para você.
- A senha do banco local vem do Compose.
- Nenhum dos dois vai para produção.

## aspectos-no-spring
- Serve para o que se repete em volta.
- O Spring põe um embrulho no bean.
- A chamada passa pelo embrulho.
- Chamada de dentro não passa.
- Use pouco, e com nome claro.

## eventos-no-spring
- O evento conta um fato que já aconteceu.
- Quem publica não sabe quem ouve.
- Por padrão, tudo roda na mesma hora.
- Depois do commit, há outra etiqueta.
- Se o programa cair, o evento se perde.

## controladores-rest-no-spring
- Uma etiqueta na classe, outra no método.
- O objeto devolvido vira JSON.
- O controlador só recebe e entrega.
- A regra mora em outra classe.
- O código 200 é o padrão.

## rotas-e-parametros-no-spring
- O caminho diz qual coisa.
- Depois da interrogação, os ajustes.
- O corpo leva os dados novos.
- O Spring converte o texto em tipo.
- Criou? Responda 201 e diga onde está.

## dtos-e-mapstruct
- DTO é o que entra e o que sai.
- A entidade fica dentro de casa.
- Escrever à mão é bom para poucos.
- O MapStruct escreve o conversor ao compilar.
- Campo esquecido deve parar a compilação.

## validacao-no-spring
- As regras ficam no DTO.
- Sem @Valid, nada é conferido.
- NotBlank é mais forte que NotNull.
- Você pode criar a sua regra.
- Formato aqui, regra de negócio lá dentro.

## erros-padronizados-no-spring
- Um lugar trata todos os erros.
- O formato é sempre o mesmo.
- 400 é culpa de quem pediu, 500 é sua.
- O detalhe técnico fica no log.
- Um código liga a resposta ao log.

## paginacao-no-spring
- Nenhuma lista sai inteira.
- O servidor impõe um limite.
- A ordem precisa ter desempate.
- Contar o total custa caro.
- Para listas enormes, use um cursor.

## versionar-api-no-spring
- Acrescentar campo não pede versão.
- Tirar ou mudar o sentido pede.
- O Spring escolhe o método pela versão.
- A regra é uma só; muda a casca.
- Toda versão velha tem data para sair.

## openapi-no-spring
- O arquivo é lido por gente e por máquinas.
- Ele nasce dos seus controladores.
- As regras de validação vão junto.
- Você escreve só o que o código não diz.
- Em produção, decida quem pode ver.

## upload-e-download-no-spring
- Limite o tamanho antes de tudo.
- O nome original é só uma informação.
- Confira o conteúdo, não a extensão.
- Copie em pedaços, sem carregar inteiro.
- Guarde fora da pasta do programa.

## graphql-no-spring
- O esquema vem primeiro.
- Um só endereço para tudo.
- Quem pede escolhe os campos.
- BatchMapping evita o N mais 1.
- Limite a profundidade dos pedidos.

## grpc-em-java
- O arquivo proto é o contrato.
- O código dos dois lados é gerado.
- A mensagem é binária e pequena.
- Toda chamada tem um prazo.
- Navegador não fala gRPC direto.

## websocket-e-sse-no-spring
- No SSE, só o servidor fala.
- No WebSocket, os dois falam.
- SSE é web comum e reconecta sozinho.
- A conexão ocupa memória enquanto dura.
- Com dois servidores, precisa de um meio-termo.

## webflux
- Mono traz um, Flux traz vários.
- Nada acontece até alguém pedir.
- Nunca bloqueie dentro dele.
- Quem recebe controla o ritmo.
- Threads virtuais resolvem a maioria dos casos.

## thymeleaf
- O modelo é um HTML comum.
- Os atributos th preenchem os espaços.
- O texto é protegido por padrão.
- Depois de gravar, redirecione.
- Para telas simples, basta.

## restclient-do-spring
- O RestClient é o atual.
- Uma interface pode bastar.
- Sempre defina os dois tempos limite.
- 404 e 500 viram exceção.
- O formato do outro não entra na sua regra.

## resiliencia-no-spring
- Primeiro, um tempo limite.
- Tente de novo só o que pode repetir.
- Espere mais a cada tentativa.
- O disjuntor poupa os dois lados.
- Tenha uma resposta reserva.

## idempotencia-no-spring
- Pedidos repetidos são normais.
- Quem chama cria a chave.
- A chave e o efeito vão na mesma transação.
- A repetição recebe a mesma resposta.
- Só o banco decide quem chegou primeiro.

## pratica-api-de-biblioteca-em-java
- Comece pelas regras, e não pelas telas.
- O banco garante a regra mais importante.
- Cada classe tem um trabalho.
- Os erros têm todos a mesma cara.
- Teste a corrida, e não só o caminho feliz.

## spring-data-jpa
- Uma interface já basta.
- Buscar, gravar e apagar vêm prontos.
- Quem trabalha é o Hibernate.
- Gravar nem sempre precisa de save.
- As consultas continuam sob sua responsabilidade.

## consultas-no-spring-data
- findBy mais o campo já funciona.
- O nome é conferido ao abrir.
- Mais de duas condições? Use @Query.
- JOIN FETCH evita o N mais 1.
- Mudança em massa pede @Modifying.

## projecoes-e-especificacoes-no-spring
- Traga só o que vai mostrar.
- Um record serve de projeção.
- Projeção é para ler, não para mudar.
- Cada filtro é um pedaço de encaixe.
- Filtro vazio não atrapalha.

## transactional-no-spring
- Um método, uma transação.
- Exceção comum desfaz tudo.
- Exceção checada não desfaz.
- Chamada de dentro não abre nada.
- Nada de rede lá dentro.

## auditoria-no-spring-data
- Quatro campos respondem quase tudo.
- O Spring preenche; ninguém esquece.
- Ele só vê o que passa pelo Hibernate.
- Para o histórico inteiro, use o Envers.
- Auditoria não é log.

## varias-fontes-de-dados-no-spring
- Cada banco tem a sua fonte.
- Uma é a principal.
- Cada uma tem as suas conexões.
- Uma transação não cobre as duas.
- Pense antes: talvez não precise.

## cache-no-spring
- Guarde o que é caro e muda pouco.
- Uma etiqueta guarda, outra joga fora.
- Todo cache tem prazo e tamanho.
- O cache local não é dividido.
- Meça antes de pôr.

## tarefas-agendadas-no-spring
- Uma etiqueta e um horário.
- Diga sempre o fuso.
- Dois servidores, duas execuções.
- Uma exceção não para as próximas.
- A tarefa deve poder repetir.

## metodos-assincronos-no-spring
- A chamada volta na hora.
- O trabalho segue em outra thread.
- A transação e o usuário não vão junto.
- Um erro ali ninguém vê.
- Se o programa cair, o trabalho some.

## spring-batch
- Ler, tratar, gravar, em pedaços.
- Cada pedaço é uma transação.
- O banco guarda até onde foi.
- Falhou? Continua, não recomeça.
- Para poucos registros, é demais.

## rabbitmq-com-spring
- A fila separa quem pede de quem faz.
- A mensagem espera, mesmo sem ninguém.
- Só sai da fila quando o trabalho termina.
- Mande um record em JSON.
- A mesma mensagem pode chegar duas vezes.

## kafka-com-spring
- A mensagem não some ao ser lida.
- Cada grupo tem o seu marcador.
- A chave mantém a ordem.
- As partições limitam os leitores.
- Repetição acontece: prepare-se.

## outbox-no-spring
- Banco e fila não têm transação juntos.
- O aviso vira uma linha no banco.
- Um carteiro lê e publica.
- Pode entregar duas vezes; nunca zero.
- O Spring Modulith já traz pronto.

## filas-de-erro-no-spring
- Anote o número de cada mensagem feita.
- A anotação vai na mesma transação.
- Tente de novo algumas vezes, com pausa.
- Depois, tire do caminho.
- Alguém precisa olhar a fila de erros.

## testes-por-fatias-no-spring
- Regra de negócio não precisa do Spring.
- Uma fatia testa a costura.
- A da web confere rotas e códigos.
- A de dados confere as consultas.
- O banco do teste é o mesmo da vida real.

## testes-de-ponta-a-ponta-no-spring
- Sobe tudo, com porta de verdade.
- O teste age como um cliente.
- O banco é real e começa limpo.
- Poucos: só os caminhos que importam.
- Aqui, desfazer sozinho não funciona.

## cadeia-de-filtros-do-spring-security
- A dependência já fecha tudo.
- São filtros, um depois do outro.
- Primeiro quem é, depois se pode.
- 401 é "quem é você?", 403 é "não pode".
- A última regra nega o resto.

## login-com-sessao-no-spring
- O cookie leva só um número.
- Os dados ficam no servidor.
- O número muda depois do login.
- Sair apaga dos dois lados.
- Dois servidores precisam dividir a lista.

## jwt-no-spring
- O token é assinado, e não escondido.
- Todos podem ler o que há nele.
- Confira assinatura, prazo e destino.
- Não dá para cancelar: dure pouco.
- Não escreva o conferidor você mesmo.

## oauth2-e-oidc-no-spring
- OAuth é permissão; OpenID é identidade.
- Você nunca vê a senha.
- Três papéis, três dependências.
- Programa com programa usa outro caminho.
- O endereço de volta é exato.

## passkeys-no-spring
- A chave secreta não sai do aparelho.
- O servidor guarda só a pública.
- Ela só funciona no site certo.
- Guarde as chaves no banco.
- Tenha um caminho de recuperação.

## autorizacao-no-spring
- O papel diz o que a pessoa faz.
- O dono diz de quem é a coisa.
- A segunda pergunta é a mais esquecida.
- Confira no serviço, e não só na porta.
- De quem não é, responda 404.

## cors-e-csrf-no-spring
- CSRF é uma proteção: deixe ligada.
- CORS é uma permissão: abra pouco.
- Há cookie? Precisa de CSRF.
- A origem é exata, sem asterisco.
- CORS não protege o servidor.

## senhas-no-spring
- Não cifre: não deve ter volta.
- A conta precisa ser lenta.
- Cada senha leva um tempero próprio.
- O rótulo permite trocar o algoritmo.
- Recuse as que já vazaram.

## injecao-em-java
- O dado não pode virar ordem.
- Nunca monte comando colando texto.
- SQL usa parâmetros.
- Programas externos recebem uma lista.
- O que vai na página sai codificado.

## desserializacao-insegura-em-java
- Os bytes escolhem as classes.
- O estrago ocorre antes do cast.
- JSON com record é o caminho seguro.
- Se for inevitável, filtre as classes.
- Assine o que vai e volta.

## arquivos-enviados-com-seguranca-em-java
- Tamanho, tipo e nome, nessa ordem.
- Imagem: abra e grave de novo.
- Zip: conte o que sai, e não o que entra.
- Zip: confira cada caminho.
- Entregue em outro endereço.

## log4shell
- Um texto no log virava ordem.
- Quase ninguém sabia que usava.
- A correção foi rápida; achar, não.
- Quem tinha lista respondeu em horas.
- Saída bloqueada teria segurado muita coisa.

## criptografia-com-jca
- Nunca invente a sua cifra.
- Peça AES-GCM pelo nome inteiro.
- O número único nunca se repete.
- A chave mora fora do código.
- Trocar de chave precisa ser possível.

## dependencias-vulneraveis-em-java
- Gere a lista de peças a cada build.
- Compare com as falhas conhecidas.
- Nem toda falha afeta você.
- Atualizar sempre é mais fácil.
- Bloqueie o build só no grave.

## codigo-limpo-em-java
- O nome diz para que serve.
- Um método faz uma coisa.
- Saia cedo dos casos especiais.
- Um número solto pede um nome.
- Comentário explica o porquê.

## coesao-e-acoplamento-em-java
- Coesão é estar junto por um motivo.
- Acoplamento é o quanto um sabe do outro.
- Zero acoplamento não existe.
- Peça, e não vasculhe.
- Mudança que se espalha é o sintoma.

## dry-kiss-e-yagni-em-java
- DRY fala de regras, e não de linhas.
- Repetir duas vezes é aceitável.
- Simples não é o mais curto.
- O futuro raramente vem como previsto.
- Apagar é mais difícil que acrescentar.

## refatorar-com-seguranca-em-java
- O comportamento não muda.
- Primeiro, um teste do que existe.
- Um passo, testa, outro passo.
- Deixe a IDE fazer o trabalho.
- Nunca junto com uma mudança de regra.

## maus-cheiros-em-java
- Cheiro é pista, e não prova.
- O mesmo switch em três lugares.
- Texto e número fazendo papel de tudo.
- Uma mudança que mexe em dez arquivos.
- Comece pelo que você mais altera.

## responsabilidade-unica-em-java
- Um motivo para mudar, e não um método.
- Pergunte quem pede cada mudança.
- Conta de um lado, papel do outro.
- Sem banco, a regra se testa sozinha.
- Separar demais também atrapalha.

## aberto-e-fechado-em-java
- Aberto para crescer, fechado para mexer.
- Um caso novo é um arquivo novo.
- O Spring junta as peças em uma lista.
- Adivinhar onde vai crescer dá errado.
- Com classes seladas, o switch é seguro.

## substituicao-de-liskov-em-java
- O filho cumpre a promessa do pai.
- Não peça mais, nem entregue menos.
- O compilador não confere promessas.
- Lançar "não suportado" é um sinal.
- Um teste único, para todos os filhos.

## segregacao-de-interfaces-em-java
- Interface é de quem usa, e não de quem faz.
- Método vazio denuncia promessa demais.
- Uma classe pode cumprir várias.
- Com um método só, cabe uma lambda.
- Dublês de teste ficam minúsculos.

## inversao-de-dependencia-em-java
- A regra não conhece o banco.
- A regra escreve a promessa.
- O detalhe cumpre a promessa.
- Receber pronto é injeção.
- Não inverta o que nunca muda.

## factory-e-builder-em-java
- Uma fábrica tem nome; o construtor, não.
- Ela pode devolver um objeto já pronto.
- O Builder monta por partes.
- A conferência fica no fim, no build.
- Com três campos, use o construtor.

## singleton-em-java
- Um só objeto, acessível de qualquer lugar.
- O problema é a segunda parte.
- Um teste suja o outro.
- Crie um e passe adiante.
- Se precisar mesmo, use enum.

## strategy-com-lambdas-em-java
- O passo que varia vira um parâmetro.
- Com um método só, use lambda.
- Lista fixa de opções: enum.
- Precisa de outros objetos: bean.
- Você já usa em todo sort.

## decorator-e-proxy-em-java
- Os dois embrulham com a mesma cara.
- O Decorator acrescenta um comportamento.
- O Proxy decide se e quando chamar.
- A ordem dos embrulhos importa.
- O Spring faz isso o tempo todo.

## adapter-e-facade-em-java
- O Adapter traduz uma cara para outra.
- O Facade esconde a confusão.
- O estranho para na borda.
- Traduza também os erros.
- Trocar de fornecedor muda um arquivo.

## observer-em-java
- Avise o fato, e não a ordem.
- Quem avisa não conhece os ouvintes.
- Um ouvinte com erro não derruba os outros.
- Quem se inscreve precisa poder sair.
- Se precisa da resposta, não é evento.

## template-method-e-chain-em-java
- No Template, a ordem é fixa.
- Só as lacunas mudam.
- Uma lambda preenche sem herança.
- Na corrente, cada um decide se passa.
- Decida o que acontece no fim da fila.

## repository-e-unit-of-work-em-java
- O repositório fala a língua do negócio.
- Ele esconde se é banco ou memória.
- A unidade de trabalho junta as mudanças.
- Ou grava tudo, ou nada.
- O JPA já faz a segunda parte.

## specification-em-java
- Uma pergunta de sim ou não, com nome.
- Junte com e, ou, não.
- O Predicate já faz isso.
- Diga também por que não.
- No banco, precisa virar SQL.

## separar-regras-de-detalhes-em-java
- Regra é o que existiria no papel.
- Detalhe é o meio usado hoje.
- Os dois mudam por motivos diferentes.
- Misturados, um arrasta o outro.
- Separar custa; veja se compensa.

## regra-da-dependencia-em-java
- As setas apontam para dentro.
- Dentro ficam as regras; fora, os meios.
- O import é a seta.
- Precisa sair? Crie uma interface dentro.
- Conferir é fácil e automático.

## do-mvc-a-arquitetura-limpa-em-java
- MVC separa a tela do resto.
- Três camadas separam web, regras e banco.
- Nelas, tudo depende do banco.
- A limpa vira a última seta.
- As três camadas ainda servem muito.

## limpa-hexagonal-e-cebola-em-java
- As três protegem as regras.
- A hexagonal fala de portas.
- A cebola fala de camadas.
- A limpa juntou e batizou.
- Escolha palavras e siga com elas.

## quando-a-arquitetura-limpa-nao-compensa-em-java
- Sem regras, não há o que proteger.
- Conte as decisões, e não as tabelas.
- Um sistema pode ter partes diferentes.
- Comece simples, com as regras juntas.
- Dá para crescer depois.

## entidades-sem-framework-em-java
- Uma entidade tem identidade.
- Só Java, sem anotações.
- Nada de setters.
- Ela nasce válida e continua válida.
- Os métodos têm nomes do negócio.

## objetos-de-valor-em-java
- Vale pelo conteúdo, e não por quem é.
- Não muda; cria-se outro.
- Confere ao nascer.
- Leva junto as suas contas.
- O record já compara por valor.

## casos-de-uso-em-java
- Uma ação do usuário, uma classe.
- O nome é um verbo.
- Ele coordena; quem decide é a entidade.
- Recebe e devolve dados simples.
- Lendo os nomes, entende-se o sistema.

## portas-de-entrada-e-de-saida-em-java
- Entrada é o que eu ofereço.
- Saída é o que eu preciso.
- As duas moram na aplicação.
- Elas falam a língua do negócio.
- A de entrada pode ser a própria classe.

## adaptadores-de-entrada-em-java
- Traduz o mundo para o caso de uso.
- Traduz a resposta de volta.
- Não tem regra nenhuma.
- Vários podem usar o mesmo caso.
- Cinco linhas costumam bastar.

## adaptadores-de-saida-em-java
- Cumpre uma porta da aplicação.
- Fala a língua da tecnologia.
- Não toma decisão de negócio.
- Traduz dados e também erros.
- Vários podem cumprir a mesma porta.

## mapear-entre-camadas-em-java
- Cada lado tem a sua forma.
- Quem traduz é o adaptador.
- O domínio não conhece os outros.
- Copiar tudo igual é um aviso.
- Escreva à mão até doer.

## erros-entre-camadas-em-java
- Erro de regra é resposta, e não acidente.
- Erro técnico não vira frase da tela.
- Quem está fora traduz.
- A causa original vai junto.
- Trate em um lugar só.

## transacoes-no-caso-de-uso-em-java
- Uma ação, uma transação.
- Quem sabe o tamanho é o caso de uso.
- O Spring pode embrulhar por fora.
- Nada de rede lá dentro.
- Aviso para fora vem depois.

## validacao-na-entrada-e-no-dominio-em-java
- Na entrada, a forma.
- No domínio, o sentido.
- A entrada é gentil: mostra tudo.
- O domínio é firme: recusa e pronto.
- Repetir um pouco é de propósito.

## pacotes-por-camada-ou-funcionalidade-em-java
- Por camada junta o que é parecido.
- Por funcionalidade junta o que muda junto.
- Assunto por fora, camada por dentro.
- Sem public, o pacote se protege.
- A pasta deve contar o que o sistema faz.

## arquitetura-em-modulos-do-gradle-em-java
- Cada módulo declara de quem depende.
- O que não foi declarado não existe.
- O erro aparece ao compilar.
- Só recompila o que mudou.
- Comece com três, e não com vinte.

## beans-fora-do-dominio-no-spring
- A classe não sabe que é um bean.
- Um arquivo de montagem apresenta todos.
- Esqueceu um? O programa não abre.
- Dá para automatizar por convenção.
- Aceitar @Service também é uma escolha.

## entidade-de-dominio-ou-jpa
- O JPA pede coisas à sua classe.
- Uma classe só: menos código.
- Duas: liberdade dos dois lados.
- Separando, perde-se a vigilância automática.
- Comece com uma, bem escrita.

## proteger-camadas-com-archunit
- O documento pede; o teste impede.
- Poucas regras, com motivo escrito.
- Proíba o que vem de fora também.
- Em projeto antigo, congele o que já existe.
- Quebrou? A conversa é antes do merge.

## testar-casos-de-uso-sem-spring
- Crie com new e pronto.
- Um dublê em memória para cada porta.
- Teste o que se vê, e não o caminho.
- Cada regra da cantina, um teste.
- Rápido o bastante para rodar sempre.

## testar-adaptadores-em-java
- Banco de verdade, e não de mentira.
- Um contrato para todas as versões.
- Ida e volta pega quase tudo.
- Na web, teste a tradução.
- Poucos testes, bem escolhidos.

## trocar-o-banco-sem-tocar-nas-regras
- Um adaptador novo, e nada mais.
- O contrato prova que serve.
- A troca acontece na montagem.
- Os dados antigos são o trabalho de verdade.
- Trocas pequenas são as que mais ocorrem.

## migrar-para-arquitetura-limpa-em-java
- Uma função por vez, e não o sistema.
- Comece pela que mais dói.
- Primeiro, um teste por fora.
- Velho e novo convivem.
- Pare quando parar de doer.

## exageros-da-arquitetura-limpa-em-java
- Camada que só repassa é peso.
- Interface com um só cumpridor, talvez.
- Cinco cópias iguais, com certeza.
- O livro não conhece o seu projeto.
- Apagar também é arquitetura.

## pratica-pedidos-com-arquitetura-limpa-em-java
- Comece pelas regras, com teste.
- Depois os casos de uso.
- Banco e web vêm por último.
- Uma regra nova entra em um lugar.
- Compare com o seu jeito de hoje.

## linguagem-ubiqua-em-java
- Uma palavra, um sentido só.
- A mesma na conversa e no código.
- Quem define é quem trabalha ali.
- Mudou a palavra? Mude o código.
- Dúvida sobre um nome é dúvida sobre a regra.

## contextos-delimitados-em-java
- Uma palavra só tem um sentido por contexto.
- Cada contexto tem as suas classes.
- Repetir um nome aqui é normal.
- Eles se falam por um número.
- A fronteira costuma seguir as pessoas.

## agregados-e-invariantes-em-java
- Invariante é o que vale sempre.
- O agregado protege as suas.
- Só a raiz é acessível de fora.
- Salva-se e trava-se inteiro.
- Quanto menor, melhor.

## eventos-de-dominio-em-java
- É um fato, com o verbo no passado.
- Quem o cria é o agregado.
- Quem publica é a aplicação, ao salvar.
- Um agregado avisa o outro assim.
- Fato não se muda nem se recusa.

## servicos-de-dominio-em-java
- Primeiro, tente pôr na entidade.
- Se envolve duas, pode ser um serviço.
- Ele decide; o caso de uso coordena.
- Não guarda nada entre chamadas.
- Muitos serviços, entidades vazias.

## camada-anticorrupcao-em-java
- O estranho para na fronteira.
- A tradução é de ideias, e não só de nomes.
- O que não faz sentido é recusado ali.
- Um lugar só para cada vizinho.
- Bom para substituir um sistema aos poucos.

## spring-modulith
- Um só programa, com paredes de verdade.
- Cada pacote de primeiro nível é um módulo.
- Subpacote é assunto interno.
- Um teste acusa quem pulou o muro.
- Eventos ficam guardados até dar certo.

## quando-ir-para-microsservicos-em-java
- Cada chamada vira uma viagem pela rede.
- O ganho principal é de equipes.
- Sem módulos claros, não comece.
- Saia um serviço por vez.
- Monitorar vem antes de dividir.

## cqrs-em-java
- Comando muda; consulta só lê.
- A leitura pode pular o domínio.
- Comece com o mesmo banco.
- Uma cópia pronta é o segundo passo.
- Cópia atrasa; mostre isso na tela.

## event-sourcing-em-java
- Guarda-se o que aconteceu.
- O estado é calculado.
- Nada se apaga; corrige-se com outro fato.
- Dá para ver qualquer dia do passado.
- É caro: use onde a história importa.

## saga-em-java
- Cada passo é uma transação local.
- Para cada passo, um jeito de desfazer.
- Desfazer é fazer o contrário.
- O que não tem volta fica por último.
- Anote onde parou.

## api-gateway-com-spring
- Quem está fora vê um endereço só.
- Ele encaminha pelo caminho.
- Login e limite moram bem ali.
- Regra de negócio, nunca.
- Se ele cai, tudo cai.

## descoberta-e-configuracao-no-spring-cloud
- Endereço fixo não combina com cópias.
- Cada um se apresenta ao abrir.
- Quem chama usa o nome.
- Configuração mora fora do pacote.
- No Kubernetes, isso já vem pronto.

## resilience4j
- O tempo limite vem antes de tudo.
- Repetir só o que pode dar certo.
- O disjuntor poupa quem já caiu.
- A divisória impede de afundar junto.
- A ordem entre elas importa.

## comunicacao-sincrona-ou-por-eventos-em-java
- Precisa da resposta agora? Ligue.
- Basta que aconteça? Deixe recado.
- Ligar amarra os dois ao mesmo tempo.
- Recado aceita que o outro esteja fora.
- Levar o dado junto evita a pergunta.

## contratos-entre-servicos-em-java
- Quem usa escreve o que precisa.
- Quem serve roda essa lista.
- Quebrou? O build avisa antes.
- Acrescentar é seguro; tirar, não.
- Leia só o que você usa.

## logs-com-slf4j-e-logback
- Log é escrito para quem investiga.
- O nível diz a importância.
- Use `{}`, e não o sinal de mais.
- A exceção vai por último, inteira.
- Senha e cartão nunca entram.

## logs-estruturados-em-java
- Frase é boa para gente; campo, para máquina.
- O contexto entra em todas as linhas.
- Um número junta a história inteira.
- Limpe o contexto ao terminar.
- Ele não atravessa threads sozinho.

## metricas-com-micrometer
- Contador só sobe.
- Medidor sobe e desce.
- Cronômetro guarda quantos e quanto.
- A média esconde quem sofre.
- Etiqueta com valor infinito derruba o painel.

## rastreamento-com-opentelemetry-em-java
- Um rastro é a viagem inteira.
- Um trecho é uma parada dela.
- O número viaja no cabeçalho HTTP.
- No Spring Boot 4, é um starter.
- Guarde uma parte, e não tudo.

## actuator-saude-da-aplicacao
- Vivo é uma pergunta; pronto é outra.
- Não está vivo? Reiniciam.
- Não está pronto? Param de mandar gente.
- O banco não entra no “vivo”.
- Só a saúde fica à mostra.

## medir-antes-de-otimizar-em-java
- Sem meta, não há quando parar.
- Procure a parte maior.
- Acelerar o que é pequeno não aparece.
- Uma mudança por vez.
- Sem antes e depois, não foi otimização.

## medir-com-jmh
- As primeiras voltas são lentas.
- O que ninguém usa, a JVM apaga.
- Várias rodadas, em processos novos.
- Leia o erro junto da nota.
- Pequeno demais pode não importar.

## perfis-de-cpu-e-memoria-em-java
- Perfil é uma pilha de fotos.
- Largura é tempo; altura é só chamada.
- Procure o platô no topo.
- CPU e espera são perguntas diferentes.
- Meça no servidor, com movimento real.

## ajustar-pool-threads-e-conexoes-em-java
- O recurso real é o processador, ou o disco.
- Além dele, só cresce a fila.
- Conexões = chegadas por segundo x duração.
- Prefira a fila do lado de fora.
- Tempo limite de dentro menor que o de fora.

## teste-de-carga-em-java
- Descubra o limite em um dia calmo.
- Mande gente em ritmo constante.
- Olhe o percentil e as falhas.
- Depois do limite, a fila explode.
- Só teste o que é seu.

## erros-de-desempenho-comuns-em-java
- Procurar em lista dentro de laço.
- Milhões de caixas onde cabiam números.
- Montar de novo o que não muda.
- Buscar um por um.
- Esperar em fila o que cabia junto.

## imagem-docker-enxuta-para-java
- A oficina não vai junto com o produto.
- JRE basta para rodar.
- O que muda pouco vem primeiro.
- Nada roda como administrador.
- Imagem menor tem menos para atacar.

## memoria-e-cpu-em-conteineres-java
- O limite vale para o processo todo.
- Por padrão, o heap usa um quarto.
- Passou do limite: morte sem aviso.
- Sair com 137 quer dizer isso.
- Na partida, a JVM quer CPU.

## imagem-nativa-com-graalvm
- Tudo é compilado antes de rodar.
- Abre em milésimos de segundo.
- Gasta pouca memória.
- O que não foi visto não existe.
- A compilação é lenta e pesada.

## cds-e-cache-aot-no-spring
- O trabalho repetido fica pronto.
- O treino entra no Dockerfile.
- O jar precisa estar aberto.
- Mesma JVM, mesma imagem.
- Custa espaço em disco.

## pipeline-de-java-com-github-actions
- Todo envio passa pela mesma vistoria.
- O computador começa limpo.
- O que falha cedo vem primeiro.
- Uma imagem só, para todos os ambientes.
- Permissão mínima para cada passo.

## java-no-kubernetes
- Você descreve o que quer; ele mantém.
- Três sondas, três perguntas.
- A sonda de partida dá tempo ao Java.
- Memória com limite, CPU com folga.
- Caiu uma cópia? Outra abre sozinha.

## desligamento-gracioso-em-java
- Primeiro vem um aviso; depois, a força.
- Pare de receber gente nova.
- Termine quem já está dentro.
- Há um prazo, e ele acaba.
- Escreva como se pudesse cair sempre.

## publicar-java-sem-parar-o-sistema
- A nova abre antes de a velha fechar.
- Só recebe gente quem está pronto.
- As duas versões convivem por um tempo.
- O banco muda em etapas.
- Voltar atrás precisa ser fácil.

## java-em-funcoes-serverless
- Paga-se pelo uso, e não pela espera.
- A primeira chamada é a mais lenta.
- O que é caro fica fora do método.
- Uma função pequena não precisa de Spring.
- Cuidado com as conexões do banco.

## publicar-uma-biblioteca-java
- Publicou, não dá para recolher.
- O número conta o que mudou.
- Público é promessa; o resto é seu.
- Compilar não é a única forma de quebrar.
- Poucas dependências.

## atualizar-o-java-de-versao
- Primeiro rode no novo; depois compile nele.
- As bibliotecas vão na frente.
- Quase tudo que quebra é porta fechada.
- Um degrau LTS por vez.
- Recursos novos ficam para depois.

## atualizar-o-spring-boot
- Cada versão tem cerca de um ano de vida.
- Suba para a última do andar antes de mudar de andar.
- Aviso de hoje é erro de amanhã.
- Não fixe versões à mão.
- Um degrau, uma publicação.

## openrewrite
- Ele entende o código, e não só o texto.
- Uma receita, mil arquivos.
- Veja antes de aplicar.
- Os testes são o juiz.
- Um pedido de mudança por receita.

## sistema-java-antigo
- Ele é feio porque funcionou por anos.
- Faça rodar antes de opinar.
- Fotografe o que ele faz hoje.
- Troque um pedaço por vez.
- Reescrever do zero quase nunca termina.

## quarkus
- Decide ao montar, e não ao abrir.
- Usa os padrões do Jakarta EE.
- Salvou o arquivo, a mudança já vale.
- O Panache encurta o acesso ao banco.
- O que ninguém usa é retirado.

## micronaut
- O compilador liga as peças.
- Quase nenhuma reflexão.
- A consulta errada não compila.
- O jeito lembra o do Spring.
- A comunidade é menor.

## jakarta-ee-na-pratica
- É um conjunto de regras, e não um programa.
- O servidor traz a implementação.
- O seu arquivo fica minúsculo.
- Trocar de servidor é possível.
- Parte dele você já usa no Spring.

## vertx-e-programacao-reativa
- Uma thread cuida de milhares.
- A regra é uma: nunca pare a thread.
- Quem espera deixa um recado.
- Parou o laço, parou todo mundo.
- Threads virtuais cobrem muitos desses casos.

## ferramentas-de-terminal-com-picocli
- Você descreve o comando com anotações.
- A ajuda se escreve sozinha.
- Erro de digitação ganha sugestão.
- O código de saída conta se deu certo.
- Saída limpa combina com outros programas.

## aplicativos-de-mesa-com-javafx
- O palco é a janela.
- A cena é o que está nela.
- Cada peça é um nó da árvore.
- Uma ligação mantém dois valores iguais.
- Trabalho demorado, fora da thread da tela.

## ia-com-spring-ai-e-langchain4j
- O modelo lê e escreve texto; as regras são suas.
- Ele não conhece os seus dados.
- Entregue o trecho certo com a pergunta.
- Ele pede; o seu código decide e executa.
- Trate a resposta como entrada de estranho.

## kotlin-e-java-no-back-end
- As duas viram o mesmo bytecode.
- Uma chama a outra diretamente.
- O nulo é a maior diferença.
- Na fronteira, o nulo volta a escapar.
- Java novo diminuiu a distância.

## futuro-do-java
- Grandes mudanças chegam em pedaços.
- Primeiro em teste, depois para valer.
- Amber cuida da escrita.
- Loom cuida da espera.
- Valhalla cuida da memória.

## cheat-sheet-de-java
- `equals` para textos e objetos; `==` só para primitivos e enums.
- Dinheiro em centavos inteiros ou `BigDecimal`.
- `record` para dados, `sealed` para “é um destes”.
- `var` quando o tipo está na cara.
- Feche o que abre com `try (...)`.

## cheat-sheet-de-colecoes-e-streams-em-java
- Na dúvida: `ArrayList` e `HashMap`.
- `List.of` não muda e não aceita nulo.
- `merge` conta; `computeIfAbsent` agrupa.
- `toList()` devolve lista que não muda.
- Um stream só é usado uma vez.

## cheat-sheet-de-maven-e-gradle
- Use sempre o `mvnw` ou o `gradlew` do projeto.
- `verify` testa tudo; `install` quase nunca faz falta.
- A árvore mostra quem trouxe o quê.
- A lista de versões mora em um lugar só.
- `clean` é remédio, e não hábito.

## cheat-sheet-do-spring-boot
- Peça o que precisa pelo construtor.
- `@Valid` na entrada, sempre.
- `@Transactional` no serviço, e não no controlador.
- Segredo vem do ambiente.
- Não abriu? Leia o último `Caused by`.

## cheat-sheet-de-anotacoes-do-jpa
- `LAZY` em todo relacionamento.
- Enum sempre como `STRING`.
- Quem tem a chave estrangeira manda.
- `@Version` protege de edição dupla.
- Leia o SQL gerado.

## cheat-sheet-de-diagnostico-da-jvm
- `jcmd` faz quase tudo.
- Guarde as provas antes de reiniciar.
- Três dumps de threads, com dez segundos entre eles.
- O dump de heap pausa e traz dados pessoais.
- Uma mudança por vez.

## perguntas-de-entrevista-de-java
- Responda em uma frase; depois dê um exemplo.
- Diga onde já usou.
- “Não sei, eu descobriria assim” é boa resposta.
- Pense em voz alta no exercício.
- Leve perguntas suas.

## glossario-de-java
- Uma frase por termo, sem outro termo difícil.
- JDK faz, JVM roda.
- Bean é um objeto que o Spring cuida.
- Artefato é o que o build produz.
- Não achou? Use a busca do site.

## loja-em-java
- Primeiro, o que não pode acontecer.
- Cada requisito tem um número ou um teste.
- O pedido é aceito rápido; o cartão, cobrado depois.
- Um só sistema, bem dividido.
- Medir faz parte do projeto.

## loja-em-java-dominio
- Dinheiro é um tipo, em centavos.
- Objeto inválido não chega a nascer.
- Só o pedido muda a própria situação.
- O preço é copiado para o pedido.
- Nenhum `import` de framework.

## loja-em-java-casos-de-uso
- Um caso de uso, uma coisa que alguém quer.
- A porta diz o que se precisa, e não como.
- Pedido, aviso e estoque: tudo ou nada.
- Chamada demorada fica fora da transação.
- O estoque vem por último.

## loja-em-java-banco
- O banco é a última linha de defesa.
- Conferir e descontar em um comando só.
- Chave repetida: quem decide é o `unique`.
- Uma consulta traz o pedido com os itens.
- Tabela só muda por migração.

## loja-em-java-api-e-seguranca
- Tudo fechado; abre-se só o necessário.
- Quem é o cliente vem da ficha, e nunca do corpo.
- Pedido alheio responde 404.
- A chave da compra é obrigatória.
- Métricas em outra porta.

## loja-em-java-pagamento-por-fila
- O aviso nasce na mesma transação do pedido.
- Entregar de novo é normal; cobrar de novo, não.
- `skip locked` divide o trabalho entre cópias.
- Falhou várias vezes? Fila de erros.
- Prove com `kill -9`.

## loja-em-java-testes
- Muitos rápidos embaixo, poucos completos em cima.
- Cada camada testa o que é dela.
- Banco e fila de verdade, em contêiner.
- Quebre a regra e veja o teste falhar.
- Um teste não pode depender do outro.

## loja-em-java-observabilidade-e-carga
- Meça o que o cliente sente.
- Alerta só para o que pede ação.
- O número do pedido vai em todo log.
- Ensaie com mais gente do que espera.
- O teste de carga tem nota de corte.

## loja-em-java-pipeline-e-publicacao
- Teste vermelho não publica.
- Uma imagem, um número de commit.
- A imagem não leva segredo.
- Duas cópias, trocadas uma por vez.
- Voltar atrás é um comando já ensaiado.

## loja-em-java-desempenho
- Uma mudança por vez, medida duas vezes.
- Tranque a linha disputada por último.
- A tela rápida esconde a fila parada.
- Guardar na memória só o que pode atrasar.
- Pare quando o requisito estiver cumprido.
