## o-que-e-csharp-e-onde-ele-e-usado
- C# se fala "ci charp" e é uma linguagem de programação de uso geral.
- Ela roda sobre o .NET, que funciona em Windows, Linux e macOS.
- É muito usada no lado do servidor: APIs, sistemas de empresa e bancos.
- O compilador confere os tipos e aponta muitos erros antes de rodar.
- O .NET recolhe sozinho a memória que não é mais usada.

## csharp-dotnet-e-aspnet-quem-e-quem
- C# é a linguagem: as palavras e as regras que você escreve.
- .NET é a plataforma: quem executa o programa e traz as peças prontas.
- ASP.NET Core é a parte do .NET que atende pedidos da internet.
- SDK serve para criar programas; runtime serve só para rodar.

## como-o-dotnet-funciona-il-clr-e-jit
- O compilador de C# não gera ordens para o processador: gera IL.
- IL é uma linguagem do meio, igual em Windows, Linux e macOS.
- CLR é o motor do .NET que carrega o IL, cuida da memória e roda o programa.
- JIT é a parte do CLR que traduz IL para o processador, na hora do uso.
- Native AOT é a opção de traduzir tudo antes, sem JIT.

## versoes-do-dotnet-lts-sts-e-qual-usar
- Sai um .NET novo por ano, sempre em novembro.
- Versões pares são LTS, com 3 anos de suporte; ímpares são STS, com 2 anos.
- Suporte quer dizer correções de erro e de segurança.
- Em janeiro de 2027 valem o .NET 10 e o .NET 11, os dois até 14 de novembro de 2028.
- Cada .NET traz a sua versão de C#: o 10 vem com o C# 14, o 11 com o C# 15.

## dotnet-framework-dotnet-core-e-dotnet-a-historia
- .NET Framework é o antigo, de 2002, preso ao Windows e parado na 4.8.1.
- .NET Core foi a reescrita de 2016, aberta e para todos os sistemas.
- Desde 2020 o nome é só .NET: 5, 6, 7 e assim por diante.
- Para projeto novo, use o .NET atual; o Framework é para manter sistema antigo.

## o-caminho-do-zero-ao-back-end-em-producao-em-csharp
- A trilha tem quatro partes: a linguagem, a API, a API séria e a produção.
- A linguagem vem antes da web, porque a web é feita com ela.
- Cada parte termina em práticas que rodam, sempre na Lavanderia da Rute.
- Não é preciso decorar: é preciso conseguir refazer com consulta.

## instalar-o-sdk-do-dotnet
- Instale o SDK, e não só o runtime: o SDK já traz o runtime.
- Windows: winget ou instalador. Ubuntu: apt. macOS: instalador do site.
- Depois de instalar, abra um terminal novo e rode dotnet --version.
- Se o terminal não achar o comando, quase sempre é janela antiga aberta.

## escolher-o-editor-vs-code-visual-studio-em-csharp
- O editor é onde se escreve; quem traduz e roda é o SDK.
- VS Code: leve, roda em todo sistema, precisa de extensão para C#.
- Visual Studio: completo e só para Windows; a edição Community é gratuita para pessoas.
- Rider: completo, em todo sistema, gratuito para uso não comercial.
- Para começar, qualquer um dos três serve.

## a-linha-de-comando-dotnet
- dotnet é um comando só, seguido de um verbo: new, build, run, test, publish.
- build traduz; run traduz se precisar e executa.
- new cria a partir de um modelo; publish prepara a pasta de entrega.
- O que vem depois de dois traços vai para o seu programa.
- Para ajuda em qualquer comando, acrescente --help.

## ola-mundo-um-arquivo-so-em-csharp
- Desde o .NET 10, um arquivo .cs sozinho já roda com dotnet run arquivo.cs.
- Console.WriteLine escreve uma linha na tela e pula para a próxima.
- Texto vai entre aspas duplas e a ordem termina em ponto e vírgula.
- Maiúscula e minúscula fazem diferença em C#.
- As ordens rodam de cima para baixo, uma por vez.

## projeto-solucao-e-o-arquivo-csproj-em-csharp
- Projeto é uma pasta com código e um arquivo .csproj, que vira um programa ou uma biblioteca.
- O .csproj diz a versão do .NET, o tipo de saída e os pacotes usados.
- Todo arquivo .cs da pasta entra no projeto sozinho.
- Solução é a lista que junta projetos que andam juntos; o formato novo é .slnx.

## instrucoes-de-nivel-superior-e-o-metodo-main-em-csharp
- Todo programa tem um único ponto de partida, que se chama Main.
- Com instruções de nível superior, o compilador escreve o Main por você.
- Só um arquivo do projeto pode ter instruções soltas.
- Classes vêm depois das instruções soltas, no fim do arquivo.
- args traz o que foi digitado no terminal; return devolve um código de saída.

## como-ler-um-erro-do-compilador-csharp
- Um erro diz arquivo, linha, coluna, código CS e uma frase.
- error impede o programa de rodar; warning é um conselho, e ele roda.
- Conserte o primeiro erro e rode de novo: muitos dos outros são eco dele.
- Erro de compilação vem antes de rodar; exceção acontece com o programa em uso.
- O código CS é o que se pesquisa.

## comentarios-e-convencoes-de-nome-em-csharp
- Duas barras começam um comentário; o compilador ignora o resto da linha.
- Um bom comentário explica o porquê; o código já diz o quê.
- Variáveis e parâmetros: comecamAssim. Métodos, classes e propriedades: ComecamAssim.
- Interfaces começam com I; campos privados costumam começar com underline.
- Um nome claro vale mais que um comentário.

## variaveis-constantes-e-var-em-csharp
- Variável é um nome ligado a um valor que pode ser trocado.
- Toda variável tem um tipo fixo, escolhido na criação.
- var pede ao compilador para descobrir o tipo; o tipo continua fixo.
- const trava o valor para sempre, já na hora de compilar.
- A variável só existe dentro das chaves em que nasceu.

## tipos-numericos-e-quando-usar-decimal-em-csharp
- int para contar; long quando passa de dois bilhões.
- double é rápido e aproximado: bom para medidas.
- decimal é exato em casas decimais: obrigatório para dinheiro.
- Número com ponto é double; com m no fim é decimal.
- No código o separador é sempre o ponto; na tela segue o idioma.

## bool-char-e-string-em-csharp
- bool só tem dois valores: true e false.
- char é um caractere só, entre aspas simples.
- string é um texto de qualquer tamanho, entre aspas duplas.
- Barra invertida escreve o que não dá para digitar: \n pula linha.
- CPF, CEP e telefone são string, e não número.

## tipos-por-valor-e-por-referencia-em-csharp
- Em tipo por valor, o igual copia o conteúdo: as duas variáveis ficam independentes.
- Em tipo por referência, o igual copia o endereço: as duas apontam para a mesma coisa.
- Números, bool, char, DateTime, enum e struct são por valor.
- Classes, arrays, listas e string são por referência.
- string se comporta como valor no dia a dia, porque nunca muda.

## null-e-tipos-anulaveis-em-csharp
- null quer dizer que não há valor; é diferente de zero e de texto vazio.
- Usar um objeto que é null derruba o programa com NullReferenceException.
- A interrogação no tipo, como string?, avisa que pode vir null.
- Sem interrogação, o compilador avisa se você tentar pôr null.
- Antes de usar um valor anulável, confira com if.

## conversao-entre-tipos-em-csharp
- Do menor para o maior, o C# converte sozinho, porque nada se perde.
- Do maior para o menor, você escreve o tipo entre parênteses e assume o risco.
- O cast de double para int corta as casas; não arredonda.
- Texto não vira número com cast: use Parse ou TryParse.
- Qualquer coisa vira texto com ToString ou dentro de um texto com cifrão.

## operadores-aritmeticos-e-de-atribuicao-em-csharp
- Há cinco contas: soma, subtração, multiplicação, divisão e o resto da divisão, que usa o sinal %.
- Inteiro dividido por inteiro dá inteiro: 10 / 4 é 2.
- Multiplicação e divisão vêm antes de soma e subtração; parênteses mandam em tudo.
- total += 5 é o mesmo que total = total + 5.
- Não existe sinal de potência: use Math.Pow.

## comparacao-logica-e-curto-circuito-em-csharp
- Comparar devolve um bool: ==, !=, <, >, <=, >=.
- && exige as duas verdadeiras; || aceita uma; ! inverte.
- Curto-circuito: se a primeira já decide, a segunda nem é avaliada.
- Um = guarda; dois == perguntam.
- && é resolvido antes de ||; na dúvida, parênteses.

## estouro-de-numero-e-checked-em-csharp
- Todo tipo inteiro tem um limite; passar dele se chama estouro.
- Por padrão, o int dá a volta e vira negativo, sem erro.
- Dentro de checked, o estouro vira OverflowException.
- decimal sempre avisa quando estoura.
- Se a contagem pode passar de dois bilhões, use long.

## operadores-de-bits-em-csharp
- Todo número é guardado como uma fila de bits, cada um 0 ou 1.
- | liga um bit, & confere um bit, ^ inverte e ~ inverte todos.
- << empurra os bits para a esquerda; cada passo dobra o número.
- 0b escreve um número em binário no código.
- No dia a dia, quase sempre se usa um enum com Flags.

## trabalhar-com-string-em-csharp
- string é imutável: todo método devolve um texto novo.
- Trim limpa as pontas; Split corta em pedaços; Join emenda.
- Contains, StartsWith e IndexOf procuram.
- Replace troca; Substring ou o intervalo com dois pontos recortam.
- IsNullOrWhiteSpace confere se veio algo que preste.

## interpolacao-e-formatacao-de-texto-em-csharp
- O cifrão antes das aspas permite pôr valores entre chaves no texto.
- Dois-pontos dentro da chave dizem o formato: {preco:C2}.
- Vírgula dentro da chave diz a largura: {nome,-10}.
- C é moeda, N é número, P é porcentagem, D é inteiro com zeros.
- O resultado segue o idioma do computador, a menos que você diga outro.

## textos-longos-raw-strings-e-stringbuilder-em-csharp
- Três aspas abrem um texto cru: vale tudo dentro, até aspas e barras.
- A posição das três aspas finais define quanto espaço da esquerda é retirado.
- Dois cifrões exigem duas chaves para encaixar um valor.
- StringBuilder monta texto em pedaços sem criar um texto novo a cada passo.
- Para poucos pedaços, a interpolação comum é melhor.

## cultura-acentos-e-comparacao-de-texto-em-csharp
- Cultura é o conjunto de costumes de um lugar: vírgula, moeda, data e ordem alfabética.
- O programa usa a cultura do computador se você não disser outra.
- Para arquivo e troca de dados, use InvariantCulture.
- Para comparar códigos e chaves, use StringComparison.Ordinal ou OrdinalIgnoreCase.
- Para ignorar acento em uma busca, use CompareOptions.IgnoreNonSpace.

## expressoes-regulares-em-csharp
- Regex descreve um formato de texto, como dois dígitos, um traço, três letras.
- IsMatch confere, Match acha o primeiro, Matches acha todos, Replace troca.
- ^ e $ prendem o começo e o fim; sem eles, basta um pedaço combinar.
- Parênteses com nome capturam partes do texto.
- GeneratedRegex cria o código da busca na compilação e é o jeito recomendado.

## ler-e-escrever-no-console-em-csharp
- Write escreve e fica na linha; WriteLine escreve e pula.
- ReadLine espera a pessoa digitar e apertar Enter.
- ReadLine sempre devolve texto, mesmo quando parecem números.
- O texto pode ser null quando a entrada acaba.
- Mensagens de erro têm um canal próprio: Console.Error.

## converter-com-tryparse-em-csharp
- TryParse devolve true ou false e entrega o número por out.
- Parse lança exceção quando o texto é ruim; use só em dado garantido.
- Quando falha, o número fica zero: confira o bool antes de usar.
- Para decimal e data, diga a cultura.
- Converter não é validar: menos 5 é número e não é quantidade.

## if-else-e-o-ternario-em-csharp
- if roda um bloco só quando a condição é verdadeira.
- else é o outro caminho; else if testa mais uma condição.
- A ordem importa: o primeiro que servir ganha e os demais são pulados.
- O ternário escolhe entre dois valores em uma linha.
- Use sempre as chaves, mesmo com uma linha só dentro.

## switch-e-a-expressao-switch-em-csharp
- switch compara um valor com uma lista de casos.
- A forma clássica executa comandos e exige break em cada caso.
- A expressão switch devolve um valor e usa setas.
- O sublinhado é o caso de qualquer outra coisa.
- Sem caso para o valor, a expressão switch derruba o programa.

## for-while-e-do-while-em-csharp
- for repete um número conhecido de vezes, com um contador.
- while repete enquanto a condição for verdadeira e pode não rodar nenhuma vez.
- do while roda uma vez e só depois pergunta se repete.
- Se nada dentro do laço muda a condição, ele nunca acaba.
- Ctrl + C interrompe um programa preso em um laço.

## foreach-e-como-ele-funciona-em-csharp
- foreach entrega um item por vez, do primeiro ao último.
- Serve para arrays, listas, textos, dicionários e quase todo conjunto.
- Por baixo há um marcador, o enumerador, que anda de item em item.
- Não se pode acrescentar ou remover itens durante o foreach.
- Para saber a posição, use Index ou um for.

## break-continue-e-return-em-csharp
- continue pula para a próxima volta do laço.
- break encerra o laço e segue na linha depois dele.
- return sai do método inteiro e pode devolver um valor.
- break e continue valem só para o laço mais próximo.
- Para sair de dois laços, ponha-os em um método e use return.

## criar-e-chamar-metodos-em-csharp
- Método é um bloco de código com nome, que roda quando é chamado.
- Parâmetros são o que ele recebe; return é o que ele devolve.
- void quer dizer que não devolve nada.
- Um bom método faz uma coisa só e tem um verbo no nome.
- Com a seta, um método de uma expressão cabe em uma linha.

## parametros-opcionais-nomeados-e-params-em-csharp
- Parâmetro com = valor é opcional: se não vier, vale o padrão.
- Opcionais ficam depois dos obrigatórios.
- Argumento nomeado, com dois-pontos, deixa claro o que é cada valor.
- params aceita zero, um ou muitos valores separados por vírgula.
- Nome de parâmetro faz parte do contrato: mudar quebra quem chama pelo nome.

## ref-out-e-in-em-csharp
- Sem nada, o método recebe uma cópia da variável.
- ref entrega a própria variável: o método lê e altera.
- out é uma variável que o método tem a obrigação de preencher.
- in entrega sem copiar e só para leitura.
- No dia a dia só se vê muito o out, nos métodos TryParse.

## sobrecarga-de-metodos-em-csharp
- Sobrecarga é ter métodos de mesmo nome com parâmetros diferentes.
- O compilador escolhe pela quantidade e pelo tipo dos argumentos.
- Mudar só o tipo de retorno não basta.
- Se dois servem igualmente, a chamada é ambígua e não compila.
- Sobrecarga não é sobrescrita: override é assunto de herança.

## metodos-locais-e-recursao-em-csharp
- Método local vive dentro de outro e só ele o enxerga.
- static no método local impede que ele use variáveis de fora.
- Recursão é um método chamar a si mesmo com um problema menor.
- Todo método recursivo precisa de um caso base, que para.
- Sem caso base, a pilha enche e o programa morre.

## tuplas-e-varios-retornos-em-csharp
- Tupla junta valores entre parênteses, cada um com seu tipo e nome.
- Serve para um método devolver mais de um valor.
- Desestruturar separa a tupla em variáveis.
- Duas tuplas são iguais se os valores forem iguais.
- Se ela anda por muitos lugares ou passa de três itens, crie um record.

## depurar-com-pontos-de-parada-em-csharp
- Ponto de parada é uma marca na linha: o programa congela antes de executá-la.
- F5 roda até a próxima marca; F10 anda uma linha; F11 entra no método.
- Com o programa parado, dá para ver e conferir todas as variáveis.
- Um ponto de parada condicional só para quando a pergunta dá verdadeiro.
- Antes de mudar o código, tenha um palpite e confira-o.

## pratica-calculadora-de-precos-da-lavanderia-em-csharp
- O programa lê a peça, a quantidade e a urgência, e mostra o recibo.
- A tabela de preços vira uma expressão switch.
- As contas ficam em métodos, separadas da conversa com a pessoa.
- Cada regra de desconto é testada com um caso no limite.
- Dinheiro em decimal, arredondado só no fim.

## pratica-jogo-de-adivinhacao-em-csharp
- O computador sorteia com Random.Shared.Next, que não inclui o limite de cima.
- O laço repete até acertar ou acabarem as tentativas.
- Cada palpite recebe uma dica de maior ou menor.
- Cortar o intervalo ao meio acha qualquer número de 1 a 100 em até 7 palpites.
- Uma semente fixa torna o sorteio repetível, o que ajuda a testar.

## arrays-em-csharp
- Array guarda vários valores do mesmo tipo em posições numeradas.
- A primeira posição é a 0 e a última é Length menos 1.
- O tamanho é decidido na criação e não muda.
- Ler fora dos limites lança IndexOutOfRangeException.
- Para algo que cresce e encolhe, use List.

## list-a-lista-que-cresce-em-csharp
- List guarda itens em ordem e cresce sozinha.
- Add põe no fim; Insert põe no meio; Remove tira pelo valor; RemoveAt pela posição.
- O tamanho é Count, e não Length.
- Por dentro há um array; quando enche, ela compra um com o dobro do tamanho.
- Procurar em uma lista grande é lento: para achar pela chave, use Dictionary.

## dictionary-achar-pela-chave-em-csharp
- Dictionary guarda pares de chave e valor.
- Achar pela chave é imediato, com dez itens ou um milhão.
- Cada chave aparece uma vez só; Add com chave repetida dá erro.
- Ler uma chave que não existe também dá erro: use TryGetValue.
- Não conte com a ordem dos itens.

## hashset-sem-repeticao-em-csharp
- HashSet não aceita itens repetidos: Add devolve false.
- Contains é imediato, mesmo com milhões de itens.
- Não tem posição nem ordem garantida.
- Une, cruza e subtrai conjuntos com uma chamada.
- Para tirar repetidos de uma lista, jogue-a em um HashSet.

## queue-stack-e-priorityqueue-em-csharp
- Queue é fila: o primeiro a entrar é o primeiro a sair.
- Stack é pilha: o último a entrar é o primeiro a sair.
- PriorityQueue entrega o de menor número de prioridade.
- Dequeue e Pop tiram; Peek só olha.
- Tirar de uma coleção vazia dá erro; as versões com Try respondem false.

## linkedlist-sorteddictionary-e-sortedset-em-csharp
- SortedDictionary mantém os pares em ordem de chave.
- SortedSet é um conjunto sempre ordenado, com menor, maior e faixa.
- OrderedDictionary lembra a ordem de chegada.
- LinkedList encaixa e tira no meio sem empurrar ninguém.
- São ferramentas de ocasião: na maioria dos casos List e Dictionary bastam.

## expressoes-de-colecao-e-espalhamento-em-csharp
- Colchetes criam array, List, HashSet e outras coleções com a mesma escrita.
- Quem decide o tipo é o lado esquerdo; por isso var não funciona sozinho.
- Dois-pontos seguidos espalham os itens de outra coleção.
- Colchetes vazios são a coleção vazia.
- No C# 15, with entre os colchetes passa opções, como a capacidade.

## indices-e-intervalos-em-csharp
- O acento circunflexo conta a partir do fim: [^1] é o último.
- Dois-pontos seguidos recortam um trecho: [1..3].
- O começo entra e o fim não entra: 1..3 pega as posições 1 e 2.
- Sem começo ou sem fim, vai até a borda.
- Em array, o recorte é uma cópia.

## colecoes-imutaveis-e-congeladas-em-csharp
- Coleção imutável nunca muda: Add devolve outra coleção.
- Congelada é criada uma vez e depois só lida, e ler é mais rápido.
- AsReadOnly é só uma vitrine: o dono ainda consegue mexer na lista.
- Servem para configurações, tabelas fixas e dados lidos por várias threads.
- Guarde o resultado de Add, senão o item se perde.

## colecoes-para-varias-threads-em-csharp
- List e Dictionary não foram feitas para várias threads escreverem ao mesmo tempo.
- O resultado são itens perdidos ou erros que só aparecem às vezes.
- ConcurrentDictionary, ConcurrentQueue e ConcurrentBag cuidam disso por dentro.
- AddOrUpdate e GetOrAdd fazem consultar e gravar em um passo só.
- Juntar duas operações seguras não dá uma operação segura.

## ienumerable-icollection-e-ireadonlylist-em-csharp
- Uma interface é uma lista de capacidades; a coleção concreta é quem faz.
- IEnumerable só promete percorrer.
- ICollection promete também contar, pôr e tirar; IList acrescenta a posição.
- IReadOnlyList conta e lê por posição, sem alterar.
- Peça o mínimo nos parâmetros e devolva algo já pronto.

## yield-produzir-um-item-por-vez-em-csharp
- yield return entrega um item e pausa o método.
- O próximo pedido continua da linha seguinte, com as variáveis como estavam.
- Nada roda até alguém começar a percorrer.
- Serve para sequências enormes ou infinitas sem encher a memória.
- yield break encerra a sequência.

## como-escolher-a-colecao-em-csharp
- Comece por List; mude quando houver um motivo.
- Acho pela posição, pela chave ou só quero saber se está?
- Procurar em List olha item por item; em Dictionary e HashSet é imediato.
- A ordem importa? Há repetidos? Várias threads?
- Trocar a coleção costuma render mais do que qualquer outro ajuste.

## pratica-cesto-de-roupas-com-colecoes-em-csharp
- Uma List recebe tudo o que chega, na ordem.
- Um Dictionary de listas separa as peças por programa de lavagem.
- Um HashSet descobre etiquetas repetidas.
- Uma Queue põe os lotes para lavar; uma PriorityQueue escolhe a entrega.
- No fim, um teste confere se nenhuma peça se perdeu.

## classes-e-objetos-em-csharp
- A classe é o molde; o objeto é a coisa feita com ele.
- Uma classe junta dados (campos e propriedades) e ações (métodos).
- new cria um objeto novo a partir da classe.
- Cada objeto tem os seus próprios dados.
- Copiar a variável não copia o objeto: as duas apontam para o mesmo.

## construtores-e-construtor-primario-em-csharp
- O construtor roda uma vez, no new.
- Tem o mesmo nome da classe e não diz tipo de retorno.
- Exija nele tudo sem o que o objeto não faz sentido.
- O construtor primário põe os parâmetros na linha do nome da classe.
- Um construtor pode chamar outro com dois-pontos e this.

## propriedades-init-e-required-em-csharp
- Propriedade parece um campo por fora e é um par de métodos por dentro.
- get devolve o valor; set recebe o novo, na palavra value.
- private set deixa ler de fora e mudar só de dentro.
- init permite preencher apenas na criação.
- required obriga quem cria a preencher.

## a-palavra-field-nas-propriedades-em-csharp
- field é o campo que o compilador cria para a propriedade.
- Chegou de vez no C# 14, com o .NET 10.
- Permite escrever só o set com regra e deixar o get automático.
- Fora da propriedade, o campo não existe para ninguém.
- Um campo seu chamado field pede a grafia @field.

## modificadores-de-acesso-em-csharp
- private: só a própria classe. É o padrão dos membros.
- internal: o projeto inteiro. É o padrão das classes.
- public: qualquer um, de qualquer projeto.
- protected: a classe e as filhas dela.
- Comece fechado e abra quando alguém precisar.

## membros-e-classes-static-em-csharp
- Membro static é um só para todos os objetos da classe.
- Chama-se pelo nome da classe: Math.Max, e não por um objeto.
- Um método static não tem this.
- Uma classe static não aceita new e só guarda membros static.
- Dado static que muda vira memória compartilhada pelo programa todo.

## classes-parciais-e-organizacao-em-csharp
- partial permite escrever uma classe em vários arquivos.
- O compilador junta tudo: por fora continua sendo uma classe.
- O uso principal é conviver com código gerado por ferramenta.
- O padrão é um tipo por arquivo, com o mesmo nome.
- O namespace é o sobrenome do tipo e acompanha as pastas.

## heranca-em-csharp
- A classe filha recebe os membros da classe base.
- Escreve-se com dois-pontos: class Secadora : Maquina.
- Cada classe tem uma base só; no topo está object.
- O construtor da base roda antes do da filha.
- Use quando a frase "é um tipo de" for verdadeira sempre.

## virtual-override-e-new-em-csharp
- virtual na base permite que a filha troque o método.
- override na filha troca de verdade: vale até quando o objeto é visto como base.
- new na filha só esconde: a resposta depende do tipo da variável.
- base.Metodo() chama a versão da base de dentro da nova.
- Sem virtual, a troca não é permitida.

## classes-abstratas-em-csharp
- Classe abstrata não aceita new: serve só de base.
- Método abstrato não tem corpo; cada filha é obrigada a escrever o seu.
- Ela pode ter também métodos prontos, campos e construtor.
- É boa para uma sequência fixa com um passo que varia.
- Para prometer capacidade sem dividir código, prefira interface.

## interfaces-em-csharp
- A interface lista o que a classe promete fazer.
- Uma classe pode cumprir várias interfaces.
- Quem usa depende do contrato, e não de uma classe certa.
- Isso permite trocar a peça, inclusive por uma falsa nos testes.
- Por costume, o nome começa com I.

## membros-padrao-e-estaticos-em-interfaces-em-csharp
- Um membro de interface pode ter corpo: é a resposta padrão.
- Serve para crescer um contrato sem quebrar quem já o cumpre.
- O membro padrão só aparece quando o objeto é visto pela interface.
- static abstract obriga a classe a ter um membro static.
- É o que faz a matemática genérica funcionar.

## sealed-fechar-a-familia-em-csharp
- sealed na classe impede que alguém herde dela.
- sealed override impede que a troca continue para baixo.
- Um tipo fechado é mais seguro de mudar e um pouco mais rápido.
- string, enum e todo struct já são fechados.
- closed, do C# 15, deixa herdar só dentro do mesmo projeto.

## composicao-em-vez-de-heranca-em-csharp
- Herança diz "é um"; composição diz "tem um".
- Com composição, o comportamento vem de objetos guardados dentro.
- Combinações viram peças, e não uma classe para cada mistura.
- Dá para trocar a peça com o programa rodando.
- Herança continua boa para famílias curtas e estáveis.

## igualdade-equals-gethashcode-em-csharp
- Em classes, == e Equals perguntam se é o mesmo objeto na memória.
- Para comparar pelos dados, troque Equals e GetHashCode juntos.
- Objetos iguais têm de dar o mesmo código em GetHashCode.
- HashSet e Dictionary dependem dos dois.
- Um record já vem com tudo isso pronto.

## tostring-e-a-exibicao-de-objetos-em-csharp
- Todo objeto tem ToString; sem ajuda, ele responde o nome do tipo.
- Troque com override para devolver algo que ajude.
- WriteLine e a interpolação chamam ToString sozinhos.
- Um record já mostra os seus dados.
- ToString é para gente ler, e não para gravar e ler de volta.

## sobrecarga-de-operadores-em-csharp
- Um operador é um método static com a palavra operator.
- Só faz sentido quando o sinal já tem significado: dinheiro, peso, medida.
- Alguns vêm em par: == com !=, menor com maior.
- Ao escrever +, o += passa a funcionar junto.
- Devolva um objeto novo; não altere os que entraram.

## indexadores-em-csharp
- Indexador é uma propriedade sem nome, que recebe algo entre colchetes.
- Escreve-se this seguido dos parâmetros entre colchetes.
- Aceita número, texto, ou mais de um valor.
- Pode ter só get, ou get e set com regras.
- Use quando a classe for, no fundo, um conjunto de coisas.

## idisposable-e-a-instrucao-using-em-csharp
- A memória volta sozinha; arquivo, conexão e trava, não na hora.
- Quem tem algo a devolver cumpre IDisposable, com o método Dispose.
- using garante o Dispose no fim, mesmo se houver erro.
- Com vários using, a devolução é na ordem contrária.
- Se você criou com new e o tipo é IDisposable, use using.

## pratica-modelar-a-lavanderia-com-objetos-em-csharp
- Comece pelos substantivos e pelas regras, no papel.
- Cada regra mora no objeto que tem os dados dela.
- O pedido controla a própria situação: ninguém a muda de fora.
- Máquinas dividem uma base abstrata; avisos dividem uma interface.
- Regras com exemplos viram conferências no fim do programa.

## struct-e-quando-usar-em-csharp
- struct é um tipo por valor: atribuir faz uma cópia.
- int, decimal, DateTime e Guid são structs.
- Serve para valores pequenos que não mudam: medida, ponto, dinheiro.
- Prefira readonly struct; um struct que muda engana.
- Sempre existe o valor padrão, com tudo zerado.

## record-e-record-struct-em-csharp
- record é um tipo para carregar dados que não mudam.
- Uma linha cria construtor, propriedades, igualdade e ToString.
- Dois records com os mesmos dados são iguais.
- record é classe; record struct é struct.
- A lista dentro de um record é comparada pelo objeto, e não item a item.

## copia-com-with-em-csharp
- with cria outro objeto e troca só o que você citar.
- O original fica como estava.
- Funciona com records, structs e tipos anônimos.
- A cópia é rasa: listas de dentro são divididas entre os dois.
- with não passa pelo construtor.

## enum-e-flags-em-csharp
- enum dá nome a um conjunto fechado de opções.
- Por baixo, cada opção é um número, a partir do zero.
- Enum.TryParse lê de um texto; confira também com IsDefined.
- Com Flags, um valor guarda várias opções ao mesmo tempo.
- Nas flags, cada opção vale uma potência de dois.

## tipos-anonimos-em-csharp
- new { Nome = x } cria um objeto sem declarar classe.
- O compilador faz o tipo; por isso a variável é var.
- As propriedades são só de leitura.
- Dois com os mesmos dados são iguais no Equals.
- Serve dentro de um método; para sair dele, use record.

## pattern-matching-is-e-switch-em-csharp
- is pergunta se o valor combina com um padrão.
- Se combina, já entrega uma variável do tipo certo.
- O switch aceita um padrão em cada caso.
- when acrescenta uma condição ao caso.
- is not null é o jeito recomendado de conferir vazio.

## padroes-de-propriedade-lista-e-relacao-em-csharp
- Chaves olham as propriedades: is { Pecas: > 10 }.
- Dá para descer vários níveis com ponto: { Cliente.Cidade: "Recife" }.
- Sinais de comparação formam faixas, com and, or e not.
- Colchetes descrevem a sequência; dois pontos pegam o que sobra.
- is { } quer dizer "não é nulo".

## unioes-um-tipo-ou-outro-em-csharp
- union diz: o valor é um destes tipos, e nenhum outro.
- Chegou no C# 15, com o .NET 11.
- O switch não precisa do caso qualquer: o compilador conhece a lista.
- Cada caso leva os seus próprios dados, o que um enum não faz.
- No .NET 10, records com uma base comum chegam perto.

## null-seguro-em-csharp
- ?. só entra no objeto se ele existir; senão, devolve null.
- ?? dá um valor de reserva; ??= preenche só se estiver vazio.
- ! cala o aviso do compilador e não protege nada.
- No C# 14, ?. também vale à esquerda do sinal de igual.
- Confira na entrada e trabalhe com tipos que não aceitam null.

## metodos-de-extensao-em-csharp
- É um método static que se chama como se fosse do objeto.
- O this no primeiro parâmetro diz qual tipo está sendo estendido.
- Precisa estar em uma classe static, e com o namespace aberto.
- Se o tipo já tem um método igual, o do tipo ganha.
- O LINQ inteiro é feito de métodos de extensão.

## blocos-extension-e-propriedades-de-extensao-em-csharp
- Chegou no C# 14, com o .NET 10.
- O bloco diz o tipo estendido uma vez, e agrupa os membros.
- Aceita métodos, propriedades, operadores e membros static.
- O C# 15 acrescentou os indexadores.
- A forma antiga, com this, continua valendo.

## conversoes-implicitas-e-explicitas-em-csharp
- implicit converte sem ninguém pedir; explicit exige os parênteses.
- Implícita só quando nada se perde e nunca dá erro.
- Explícita quando pode perder algo ou falhar.
- São métodos static, com a palavra operator.
- Para ler de texto, prefira Parse e TryParse.

## genericos-em-csharp
- O T entre sinais de menor e maior é um tipo a ser escolhido depois.
- List<T>, Dictionary<TKey, TValue> e Task<T> são genéricos.
- Quem usa escolhe o tipo, e o compilador confere.
- Evita repetir código e evita guardar tudo como object.
- Métodos genéricos costumam descobrir o T sozinhos.

## restricoes-de-genericos-em-csharp
- where T diz o que o tipo escolhido precisa ter.
- Em troca da exigência, o código pode usar aquilo.
- As mais comuns: uma interface, class, struct, new() e notnull.
- Dá para juntar várias, separadas por vírgula.
- Exija o mínimo que o código de fato usa.

## covariancia-e-contravariancia-em-csharp
- List<Camisa> não cabe em List<Peca>, e isso evita um defeito.
- IEnumerable<Camisa> cabe em IEnumerable<Peca>, porque dele só se lê.
- out marca um tipo que só sai: covariância.
- in marca um tipo que só entra: contravariância.
- Só interfaces e delegates aceitam essas marcas.

## matematica-generica-em-csharp
- where T : INumber<T> permite fazer contas e comparações com T.
- Chegou com o .NET 7 e o C# 11.
- T.Zero e T.One dão os valores de partida.
- T.CreateChecked converte entre tipos e acusa estouro.
- É recurso de biblioteca; em regra de negócio, use decimal.

## o-que-mudou-do-csharp-1-ao-csharp-15
- C# 1 é de 2002; o C# 15 saiu em novembro de 2026, com o .NET 11.
- Os grandes saltos: genéricos, LINQ, async, records e padrões.
- A versão da linguagem vem junto com a do .NET do projeto.
- Código antigo continua compilando nas versões novas.
- Nesta trilha o padrão é o C# 14, do .NET 10.

## delegates-func-e-action-em-csharp
- Delegate é um tipo cujo valor é um método.
- Func devolve algo; Action não devolve nada.
- Em Func, o último tipo da lista é o do retorno.
- Sem parênteses, o nome do método é o próprio método, e não a chamada.
- Um delegate pode guardar vários métodos em fila.

## lambdas-em-csharp
- À esquerda da seta vão os parâmetros; à direita, o que fazer.
- Com uma expressão só, o return fica subentendido.
- Com chaves cabem várias linhas, e o return volta.
- Os tipos dos parâmetros costumam ser descobertos sozinhos.
- Passou de três ou quatro linhas, vire um método com nome.

## closures-e-captura-de-variaveis-em-csharp
- Uma lambda pode usar variáveis do método em que nasceu.
- Ela guarda a variável, e não uma foto do valor.
- No for, todas as lambdas dividem o mesmo contador.
- No foreach, cada volta tem a sua variável.
- A variável capturada vive enquanto a lambda viver.

## eventos-em-csharp
- Evento é um aviso que a classe dá e outros podem ouvir.
- += inscreve um método; -= cancela.
- Só a própria classe pode disparar.
- Dispare com ?.Invoke, porque pode não haver ninguém.
- Quem dura pouco e ouve quem dura muito precisa cancelar.

## o-que-e-linq
- LINQ é um conjunto de métodos para consultar coleções.
- Você diz o que quer; o percurso fica por conta dele.
- Funciona em qualquer coisa que se percorra com foreach.
- As operações se encaixam uma na outra, como etapas.
- Não altera a coleção original.

## where-select-e-orderby-em-csharp
- Where deixa passar os que respondem sim.
- Select troca cada item por outra coisa.
- OrderBy ordena por um dado; ThenBy desempata.
- SelectMany junta listas de dentro em uma só.
- Take, Skip, Distinct e Chunk cortam a sequência.

## groupby-join-e-zip-em-csharp
- GroupBy separa os itens por uma chave; cada grupo tem Key.
- Join casa duas listas pelo mesmo código e descarta quem não tem par.
- LeftJoin mantém os da esquerda mesmo sem par; é novo no .NET 10.
- Zip emparelha pela posição, como um zíper.
- CountBy conta por chave sem montar os grupos.

## somar-e-resumir-sum-count-e-aggregate-em-csharp
- Count conta, Sum soma, Average tira a média.
- Min e Max devolvem o valor; MinBy e MaxBy devolvem o item.
- Aggregate acumula do jeito que você disser.
- Em uma sequência vazia, Sum dá zero, e Max e Average dão erro.
- Estes métodos rodam na hora: percorrem tudo.

## first-single-any-e-all-em-csharp
- First pega o primeiro que serve e para de procurar.
- Single exige que exista exatamente um.
- As versões OrDefault devolvem vazio em vez de erro.
- Any pergunta se há algum; All, se são todos.
- All em uma coleção vazia responde verdadeiro.

## execucao-adiada-a-consulta-que-ainda-nao-rodou-em-csharp
- Guardar uma consulta em uma variável não executa nada.
- Ela roda no foreach, no ToList, no Count, no First.
- Cada vez que for percorrida, roda de novo do começo.
- Ela vê a coleção como está na hora, e não como estava.
- ToList tira uma foto: executa uma vez e guarda.

## sintaxe-de-consulta-e-sintaxe-de-metodo-em-csharp
- A sintaxe de consulta começa com from e termina com select.
- A de método encadeia chamadas com ponto.
- O compilador traduz a primeira para a segunda.
- let guarda um cálculo no meio da consulta.
- A de método é mais comum e tem mais operações.

## iqueryable-e-arvores-de-expressao-em-csharp
- IEnumerable traz os itens e filtra aqui; IQueryable manda o pedido para lá.
- A lambda guardada em Expression não é código, é a descrição dele.
- O EF Core lê a descrição e escreve o SQL.
- Um método seu não tem tradução: a consulta falha.
- Depois de ToList ou AsEnumerable, o resto roda na memória.

## armadilhas-de-desempenho-do-linq
- O pior caso é procurar em uma lista dentro de um laço.
- Percorrer a mesma consulta várias vezes refaz o trabalho.
- ToList no meio do caminho copia tudo sem necessidade.
- Any para na primeira; Count vai até o fim.
- Em código comum o custo do LINQ não aparece; meça antes de trocar.

## pratica-relatorio-do-mes-com-linq
- Comece escrevendo as perguntas, e não o código.
- Filtre o mês uma vez e guarde com ToList.
- Cada bloco do relatório é uma consulta curta.
- Dias sem movimento precisam aparecer com zero.
- No fim, confira se as partes somam o todo.

## try-catch-e-finally-em-csharp
- Exceção é um aviso de erro que interrompe o caminho normal.
- try envolve o que pode falhar; catch diz o que fazer.
- O catch mais específico vem primeiro.
- finally roda sempre, com erro ou sem.
- Sem ninguém para pegar, o programa encerra.

## lancar-e-criar-excecoes-em-csharp
- throw interrompe ali mesmo e avisa quem chamou.
- Parâmetro ruim pede ArgumentException; hora errada, InvalidOperationException.
- A mensagem diz o que houve e qual valor chegou.
- throw sozinho repassa o erro; throw e apaga o caminho.
- Crie um tipo seu quando alguém for tratá-lo de um jeito próprio.

## filtros-de-excecao-e-boas-praticas-em-csharp
- when acrescenta uma condição ao catch.
- Se a condição for falsa, o erro continua subindo como se nada fosse.
- Pegue o tipo mais específico que você sabe tratar.
- Trate uma vez só, no lugar que pode decidir.
- Registre o erro inteiro, e não só a mensagem.

## erros-sem-excecao-o-tipo-result-em-csharp
- Result carrega o valor, se deu certo, ou o motivo, se não deu.
- Serve para falhas esperadas: cartão recusado, estoque acabou.
- Quem chama vê na assinatura que pode falhar.
- Exceção continua para o que não deveria acontecer.
- Comece com TryX ou null; use Result quando o motivo importa.

## datetime-datetimeoffset-e-dateonly-em-csharp
- DateOnly é um dia, sem hora: aniversário, vencimento.
- TimeOnly é uma hora, sem dia: abre às 8h.
- DateTimeOffset é um instante exato, com a diferença para o UTC.
- DateTime não diz de onde é a hora; por isso confunde.
- Para gravar o momento de algo, use UTC.

## fusos-horarios-em-csharp
- UTC é a hora de referência; cada lugar fica a uma distância dela.
- Guarde em UTC e converta só na hora de mostrar.
- Fuso é um nome, como America/Sao_Paulo, e não um número.
- A distância muda com o horário de verão e com leis novas.
- Para eventos futuros, guarde a hora local e o nome do fuso.

## timespan-medir-tempo-e-timeprovider-em-csharp
- TimeSpan é uma duração: 42 minutos, três dias.
- Subtrair duas datas dá um TimeSpan.
- Minutes é a parte dos minutos; TotalMinutes é tudo em minutos.
- Para medir quanto demorou, use Stopwatch, e não o relógio da parede.
- TimeProvider entrega o agora e pode ser trocado por um de mentira.

## ler-e-gravar-arquivos-em-csharp
- File lê e grava arquivos inteiros em uma linha.
- ReadLines lê linha a linha, sem carregar tudo.
- Path.Combine junta pastas do jeito certo em cada sistema.
- WriteAllText apaga o que havia; AppendAllText acrescenta.
- Caminho relativo depende de onde o programa foi chamado.

## streams-em-csharp
- Stream é uma sequência de bytes lida ou gravada aos poucos.
- Arquivo, rede e memória usam o mesmo tipo de peça.
- StreamReader e StreamWriter cuidam de texto.
- CopyTo liga uma ponta na outra.
- Streams se encaixam: compactar e gravar ao mesmo tempo.

## json-com-system-text-json-em-csharp
- Serialize transforma o objeto em texto; Deserialize faz a volta.
- JsonSerializerOptions.Web usa os nomes no estilo da internet.
- Campo que falta no texto vira valor vazio, sem avisar.
- As opções Strict, do .NET 10, acusam falta e sobra.
- Crie as opções uma vez e reaproveite.

## json-sem-reflexao-geradores-de-codigo-em-csharp
- Por padrão, o conversor descobre as propriedades com o programa rodando.
- Com um contexto, o compilador escreve esse código antes.
- Declara-se uma classe partial com um atributo por tipo.
- É obrigatório no Native AOT e acelera a partida.
- Cada tipo que vira JSON precisa estar na lista.

## xml-e-csv-em-csharp
- CSV é uma tabela em texto: uma linha por registro.
- Split erra quando um campo entre aspas tem o separador dentro.
- Combine o separador e o formato dos números com quem recebe.
- XML guarda dados em etiquetas que abrem e fecham.
- XDocument lê e monta XML com LINQ.

## compactar-e-criptografar-dados-em-csharp
- Compactar diminui o tamanho; qualquer um desfaz.
- Hash é uma impressão digital: mostra se algo mudou, e não tem volta.
- Criptografar esconde: só quem tem a chave lê.
- AES-GCM esconde e também percebe adulteração.
- Senha de usuário não se criptografa: usa-se hash lento próprio.

## guid-e-numeros-aleatorios-em-csharp
- Guid é um código de 128 bits que se cria sem combinar com ninguém.
- CreateVersion7 gera Guids em ordem de criação, bons para banco.
- Random.Shared sorteia para jogos, testes e exemplos.
- Para senhas, códigos e tokens, use RandomNumberGenerator.
- A mesma semente dá sempre a mesma sequência.

## pratica-diario-de-lavagens-em-arquivo-em-csharp
- Uma linha de JSON por lavagem: acrescentar não mexe no que já existe.
- O programa recebe comandos pelos argumentos.
- Entrada errada vira mensagem clara e código de saída 1.
- Uma linha estragada no arquivo é pulada, com aviso.
- O relógio e o arquivo ficam nas bordas; as regras, no meio.

## por-que-assincrono-em-csharp
- Rede, banco e disco são espera, e não trabalho do programa.
- No código síncrono, quem espera fica parado e não faz mais nada.
- No assíncrono, quem espera é liberado para cuidar de outra coisa.
- Assíncrono é esperar bem; paralelo é várias mãos ao mesmo tempo.
- Uma chamada sozinha não fica mais rápida; o conjunto, sim.

## async-await-e-task-no-dotnet
- Task é a promessa de um trabalho que ainda vai terminar.
- Task com um tipo entre os sinais traz um resultado no fim.
- await espera sem prender ninguém e entrega o resultado.
- async no método permite usar await dentro dele.
- O trabalho começa na chamada, e não no await.

## o-que-o-compilador-faz-com-async-no-dotnet
- O compilador corta o método em pedaços, um a cada await.
- As variáveis locais vão para um objeto, que guarda também onde parou.
- Se a espera já terminou, o método segue direto, sem pausa.
- Depois do await, outra thread pode continuar o trabalho.
- No .NET 11 o próprio motor pode fazer isso, se você ligar a opção.

## varias-tarefas-whenall-whenany-e-wheneach-no-dotnet
- WhenAll espera todas e devolve os resultados na ordem do pedido.
- WhenAny volta assim que a primeira termina.
- WhenEach entrega cada tarefa na ordem em que elas terminam.
- As tarefas começam quando são chamadas, e não no WhenAll.
- Mil tarefas de uma vez derrubam o outro lado; ponha um limite.

## cancelar-com-cancellationtoken-no-dotnet
- CancellationTokenSource é quem pede; CancellationToken é por onde se ouve.
- Cancelar é um pedido: o código precisa olhar o token para parar.
- Passe o token para todo método Async que o aceite.
- O cancelamento chega como OperationCanceledException, que não é defeito.
- CancelAfter cancela sozinho depois de um prazo.

## erros-em-codigo-assincrono-em-csharp
- A exceção de um método async fica guardada na Task.
- O await a tira de lá e lança de novo, com o caminho original.
- O try precisa estar em volta do await, e não da chamada.
- Com WhenAll, o await mostra só o primeiro erro; a Task tem todos.
- Sem await, o erro passa em silêncio.

## valuetask-e-quando-usar-no-dotnet
- ValueTask evita criar um objeto quando a resposta já está à mão.
- Só compensa em código chamado muitas vezes e que quase nunca espera.
- Use await uma vez só, na hora, e não guarde para depois.
- Precisa guardar, repetir ou usar WhenAll? AsTask converte.
- Na dúvida, devolva Task.

## streams-assincronos-iasyncenumerable-no-dotnet
- IAsyncEnumerable é uma sequência que pode esperar entre um item e outro.
- Produz-se com async e yield return; consome-se com await foreach.
- O primeiro item chega logo, sem esperar os demais.
- Parar de ler para também a produção.
- O token de cancelamento entra com EnumeratorCancellation.

## armadilhas-async-void-result-e-deadlock-no-dotnet
- async void não pode ser esperado, e um erro nele derruba o programa.
- .Result e .Wait() prendem a thread até a tarefa acabar.
- Em telas, isso trava para sempre: a tarefa precisa da thread presa.
- Em servidores, gasta threads até não sobrar nenhuma.
- A regra que evita quase tudo é usar await do começo ao fim.

## threads-e-o-pool-de-threads-do-dotnet
- Thread é uma linha de execução: um trabalhador dentro do programa.
- Criar uma custa tempo e memória; por isso o .NET guarda um grupo pronto.
- Task.Run pede um trabalhador emprestado a esse grupo.
- O programa não espera threads de segundo plano para encerrar.
- Crie uma Thread à mão só para trabalho longo e fixo.

## parallel-e-plinq-no-dotnet
- Parallel reparte um laço entre várias threads.
- PLINQ faz o mesmo com uma consulta LINQ, com AsParallel.
- Só compensa quando cada item dá trabalho de verdade.
- A ordem em que os itens são feitos não é garantida.
- Somar em uma variável comum estraga o resultado.

## condicao-de-corrida-em-csharp
- Há corrida quando o resultado depende da ordem entre threads.
- Acontece ao ler, decidir e gravar em passos separados.
- O teste pode passar mil vezes e falhar no dia de movimento.
- A melhor saída é não dividir dados que mudam.
- Se for preciso dividir, o conjunto de passos tem de ser um só.

## lock-monitor-e-o-tipo-lock-no-dotnet
- lock deixa uma thread por vez dentro do bloco; as outras esperam.
- Use um campo privado do tipo Lock, só para isso.
- Todo lugar que mexe no dado precisa usar o mesmo lock.
- Não cabe await dentro de um lock.
- Dois locks sempre na mesma ordem, ou o programa trava.

## semaphoreslim-mutex-e-readerwriterlockslim-no-dotnet
- SemaphoreSlim tem um número de vagas e aceita await.
- Com uma vaga só, ele é um lock para código assíncrono.
- Release vai sempre no finally.
- Mutex com nome funciona entre programas diferentes.
- ReaderWriterLockSlim deixa muitos lerem e um só escrever.

## interlocked-e-volatile-em-csharp
- Interlocked soma, troca e compara em um passo que ninguém interrompe.
- Increment substitui o contador com ++ dividido entre threads.
- CompareExchange grava só se o valor ainda for o que você viu.
- Sem Volatile, uma thread pode nunca enxergar a mudança da outra.
- Para mais de uma variável, volte ao lock.

## channels-a-esteira-entre-tarefas-no-dotnet
- Um Channel liga quem produz a quem consome, dentro do programa.
- O leitor espera com await quando a fila está vazia.
- Com limite, quem produz espera quando ela está cheia.
- Complete avisa que não vem mais nada, e os leitores terminam.
- Cada item vai para um leitor só.

## pratica-maquinas-de-lavar-em-paralelo-no-dotnet
- Um canal entrega cada pedido a uma máquina livre.
- Um semáforo protege a secadora, que é uma só.
- O erro de um pedido não para os outros.
- O token fecha a entrada, e o que está dentro termina.
- O dinheiro é somado no fim, por uma mão só.

## assemblies-e-carregamento-no-dotnet
- Assembly é o pacote .dll que sai da compilação, com código e etiqueta.
- A etiqueta traz nome, versão e de quais outros pacotes ele precisa.
- Cada um só é carregado no primeiro uso, e não na abertura.
- deps.json diz onde procurar; runtimeconfig.json, qual .NET usar.
- AssemblyLoadContext carrega plugins que o programa não conhecia.

## jit-em-camadas-e-pgo-dinamico-no-dotnet
- Na primeira chamada, o método é traduzido às pressas: camada 0.
- Se for muito chamado, é traduzido de novo, com capricho: camada 1.
- Entre as duas, o .NET observa como o método é usado.
- PGO dinâmico é usar essas observações para gerar código melhor.
- Por isso o programa acelera sozinho nos primeiros segundos.

## native-aot-no-dotnet
- Native AOT entrega um executável já na língua do processador.
- Ele abre em milissegundos e não precisa do .NET instalado.
- Serve a um sistema por vez: o de Linux não roda no Windows.
- Reflexão livre não funciona; use geradores de código.
- Leve os avisos da publicação a sério: eles são erros futuros.

## stack-heap-e-boxing-em-csharp
- A pilha guarda o que é do método e some quando ele termina.
- O heap guarda os objetos, e o coletor de lixo os recolhe.
- Boxing é embrulhar um valor em um objeto para caber em object.
- Cada embrulho cria um objeto novo, com uma cópia dentro.
- Coleções genéricas, como List de int, não embrulham.

## o-coletor-de-lixo-do-dotnet
- O coletor apaga os objetos que nenhuma parte do programa alcança.
- Os novos ficam na geração 0, que é limpa muitas vezes e depressa.
- Quem sobrevive sobe para a 1 e para a 2, limpas raramente.
- Objetos de 85 mil bytes ou mais vão para uma área à parte.
- Não chame GC.Collect; crie menos objetos.

## span-e-memory-no-dotnet
- Span é uma janela sobre uma memória que já existe.
- Recortar um Span não copia; Substring copia.
- Escrever no Span muda o original; ReadOnlySpan só lê.
- Span não pode ser campo de classe nem atravessar um await.
- Para guardar ou usar com await, existe Memory.

## arraypool-e-reuso-de-objetos-no-dotnet
- ArrayPool empresta arrays já criados, em vez de criar outros.
- O array que vem pode ser maior do que o pedido.
- Ele chega com restos do uso anterior.
- Devolva no finally, uma vez só, e não toque mais nele.
- Só compensa para arrays grandes ou usados o tempo todo.

## vazamento-de-memoria-no-dotnet
- Vazar, no .NET, é continuar segurando o que não se usa mais.
- Os culpados de sempre são listas static, eventos, caches e temporizadores.
- Quem assina um evento fica preso a quem o publica.
- Cache sem limite de tamanho é um vazamento com outro nome.
- Compare duas fotos da memória para descobrir o que cresce.

## reflexao-em-csharp
- Reflexão é olhar tipos, propriedades e métodos com o programa rodando.
- typeof usa o nome do tipo; GetType pergunta ao objeto.
- Dá para ler, escrever e chamar membros pelo nome, em texto.
- É mais lenta, e os erros só aparecem na execução.
- Não combina com Native AOT; prefira geradores de código.

## atributos-no-dotnet
- Atributo é uma etiqueta presa a uma classe, método ou propriedade.
- Sozinho ele não faz nada: alguém precisa ler.
- Quem lê pode ser o compilador, uma biblioteca ou você.
- Criar um é escrever uma classe que herda de Attribute.
- Os valores dentro dos colchetes têm de ser constantes.

## geradores-de-codigo-fonte-no-dotnet
- Um gerador lê o seu código e acrescenta mais C# antes de compilar.
- O que ele escreve entra por classes e métodos partial.
- Serve para evitar reflexão: o trabalho é feito uma vez, na compilação.
- O .NET já traz geradores para regex, JSON, logs e outros.
- Dá para ler o código gerado, e vale a pena ler.

## analisadores-roslyn-no-dotnet
- Roslyn é o compilador do C#, que também se usa como biblioteca.
- Um analisador examina o código e emite avisos próprios.
- O SDK já traz centenas de regras, com códigos como CA2000.
- Você pode escrever uma regra da sua equipe em um projeto pequeno.
- Os avisos aparecem no editor e na compilação.

## codigo-unsafe-e-interoperabilidade-nativa-no-dotnet
- Código gerenciado é vigiado pelo .NET; nativo é por sua conta.
- LibraryImport declara uma função de uma biblioteca em C.
- Os tipos dos dois lados precisam ter o mesmo tamanho.
- unsafe libera ponteiros e desliga as proteções de limite.
- Para quase tudo que pedia ponteiro, hoje há Span.

## organizar-uma-solucao-dotnet
- Código fica em src, testes em tests, e a solução na raiz.
- O nome do projeto, da pasta e do namespace é o mesmo.
- As regras não dependem da tela nem do banco; eles dependem delas.
- Dois projetos não podem depender um do outro.
- Comece com poucos projetos e divida quando houver motivo.

## bibliotecas-de-classes-no-dotnet
- Uma biblioteca vira uma .dll que outros projetos usam.
- Ela não tem começo: quem roda é o programa que a referencia.
- O que é public é promessa; o resto deve ser internal.
- InternalsVisibleTo abre o que é interno só para os testes.
- TargetFrameworks monta a mesma biblioteca para vários .NET.

## directory-build-props-e-configuracao-comum-no-dotnet
- Directory.Build.props vale para todo projeto da pasta para baixo.
- Ele é lido antes do csproj; por isso o projeto pode mudar um valor.
- Directory.Build.targets é lido depois e tem a última palavra.
- Só o arquivo mais próximo é lido, a não ser que ele chame o de cima.
- Para conferir o valor final, use -getProperty.

## versoes-centrais-de-pacotes-no-dotnet
- Directory.Packages.props guarda a versão de todos os pacotes.
- No csproj fica só o nome do pacote, sem versão.
- Atualizar vira mudar uma linha, para todos os projetos.
- VersionOverride permite uma exceção declarada.
- Vale a pena a partir de dois ou três projetos.

## nuget-usar-pacotes-no-dotnet
- NuGet é o sistema de pacotes do .NET, e nuget.org, a loja principal.
- dotnet package add acrescenta uma linha ao csproj.
- Um pacote traz outros de carona, e eles também são seus.
- A versão escrita é a mínima aceita, e não a mais nova.
- Antes de instalar, olhe a licença, a manutenção e o dono.

## criar-e-publicar-um-pacote-nuget-no-dotnet
- dotnet pack transforma uma biblioteca em um arquivo .nupkg.
- Nome, versão, licença e leia-me vão no csproj.
- Uma versão publicada não se altera; publica-se outra.
- Teste em uma pasta local antes de publicar para o mundo.
- No nuget.org, prefira Trusted Publishing a chaves guardadas.

## auditar-vulnerabilidades-dos-pacotes-no-dotnet
- O .NET confere os pacotes contra uma lista pública de falhas a cada restore.
- Os avisos vão de NU1901, leve, a NU1904, crítico.
- No .NET 10, os pacotes que vêm de carona também são conferidos.
- dotnet package update --vulnerable sobe só o necessário.
- A lista muda todo dia; confira também sem mudar o código.

## editorconfig-e-dotnet-format
- .editorconfig guarda as regras de espaço, chaves, nomes e estilo.
- Editores diferentes leem o mesmo arquivo.
- dotnet format arruma o projeto inteiro de uma vez.
- Com verify-no-changes ele só confere, bom para o servidor.
- Combine uma vez e pare de discutir espaços em revisão.

## analisadores-e-avisos-como-erros-no-dotnet
- Aviso ignorado vira paisagem; erro alguém conserta.
- TreatWarningsAsErrors faz qualquer aviso barrar a compilação.
- AnalysisLevel escolhe quantas regras do SDK ficam ligadas.
- A gravidade de cada regra se ajusta no .editorconfig.
- Para calar um caso, use pragma no lugar exato, com o motivo.

## ferramentas-globais-e-locais-do-dotnet
- Uma ferramenta é um programa de terminal entregue como pacote NuGet.
- Global vale para a sua conta; local vale para um projeto.
- A local fica anotada em um arquivo, com a versão, e vai para o Git.
- dotnet tool restore instala tudo o que o projeto pede.
- dnx roda uma ferramenta sem instalar, desde o .NET 10.

## publicar-dependente-do-runtime-autossuficiente-e-arquivo-no-dotnet
- dotnet publish junta em uma pasta tudo o que se entrega.
- Dependente do runtime é pequeno e exige o .NET na outra máquina.
- Autossuficiente leva o .NET junto e fica com dezenas de megabytes.
- Arquivo único junta tudo em um executável.
- Cortar o que não se usa diminui bem, e pode quebrar reflexão.

## hot-reload-e-dotnet-watch
- dotnet watch roda o programa e vigia os arquivos.
- Ao salvar, hot reload troca o código sem reiniciar.
- As variáveis guardadas na memória continuam como estavam.
- Algumas mudanças não cabem na troca, e o programa reinicia.
- É só para desenvolver; em produção não se usa.

## o-que-e-aspnet
- ASP.NET Core é a parte do .NET que recebe pedidos da internet e devolve respostas.
- Ele já traz servidor, roteamento, configuração, segurança e logs.
- O mesmo projeto pode ter API, páginas e conversa em tempo real.
- Um programa comum termina; um servidor fica ligado, esperando.

## http-para-quem-nunca-viu-com-o-aspnet
- HTTP é o combinado de como pedir e como responder na internet.
- Todo pedido tem verbo, endereço, cabeçalhos e, às vezes, um corpo.
- Toda resposta tem um número que diz se deu certo, cabeçalhos e corpo.
- No ASP.NET, tudo isso chega em um objeto chamado HttpContext.
- curl é o jeito de fazer um pedido pelo terminal e ver a conversa.

## a-primeira-api-no-aspnet
- CreateBuilder prepara as peças, Build monta e Run abre a porta.
- MapGet e MapPost ligam um endereço a um pedaço de código.
- Devolver um objeto já gera JSON.
- Os dados desta versão moram na memória e somem quando o programa para.

## kestrel-o-servidor-por-dentro-no-aspnet
- Kestrel é o servidor web que já vem dentro do ASP.NET Core.
- A porta pode vir do código, do appsettings, de uma variável ou da linha de comando.
- launchSettings.json só vale no seu computador, nunca no servidor.
- Os limites de tamanho e de tempo protegem contra abuso.

## o-caminho-de-uma-requisicao-middlewares-no-aspnet
- Middleware é uma etapa que todo pedido atravessa antes de chegar ao destino.
- Cada etapa pode agir antes, passar adiante com next e agir de novo depois.
- Uma etapa também pode encerrar ali mesmo e mandar a resposta.
- A ordem em que você escreve é a ordem em que elas rodam.

## criar-um-middleware-no-aspnet
- Um middleware de classe recebe o próximo da fila no construtor.
- O método InvokeAsync é chamado a cada pedido.
- A classe é criada uma vez só: não guarde nela dados de um pedido.
- Serviços por pedido entram como parâmetros do InvokeAsync.

## a-ordem-dos-middlewares-no-aspnet
- A fila segue a ordem das linhas no Program.cs.
- O tratamento de erros vem primeiro, para enxergar os erros de todos.
- Autenticação vem antes de autorização: primeiro quem é, depois se pode.
- Arquivos públicos antes do login; arquivos privados, depois.

## roteamento-no-aspnet
- Rota é o par verbo mais endereço que leva a um pedaço de código.
- Chaves criam buracos no endereço, e o valor vira parâmetro.
- Restrições como :int fazem a rota recusar o que não combina.
- A rota mais específica ganha da mais geral, em qualquer ordem.

## injecao-de-dependencia-no-aspnet
- Uma classe diz o que precisa no construtor e não cria nada sozinha.
- O Program.cs registra quem atende cada pedido.
- Trocar a implementação muda uma linha, e o resto não percebe.
- Nos testes, entra uma versão de mentira no mesmo lugar.

## tempo-de-vida-singleton-scoped-e-transient-no-aspnet
- Singleton é um só para o programa inteiro.
- Scoped é um por pedido HTTP.
- Transient é um novo a cada vez que alguém pede.
- Um singleton nunca pode segurar um scoped.

## servicos-com-chave-e-varias-implementacoes-no-aspnet
- Registrar duas classes no mesmo contrato não dá erro: a última vence.
- Pedir IEnumerable entrega todas as registradas, na ordem.
- A chave dá nome a cada uma e permite pedir a certa.
- TryAdd registra só se ainda não houver ninguém.

## configuracao-appsettings-ambiente-e-segredos-no-aspnet
- Configuração é o que muda de um lugar para outro sem mudar o código.
- As fontes se empilham, e a última que falar vence.
- No ambiente, dois sublinhados separam os níveis.
- Senha nunca vai no appsettings.json, porque ele vai para o Git.

## o-padrao-options-no-aspnet
- Options junta um pedaço da configuração em uma classe com tipos.
- Com ValidateOnStart, ajuste errado impede o programa de ligar.
- IOptions lê uma vez; IOptionsSnapshot relê a cada pedido; IOptionsMonitor avisa da mudança.
- A classe que usa não sabe de qual fonte o valor veio.

## ambientes-development-staging-e-production-no-aspnet
- O ambiente é um nome que vem de fora, na variável ASPNETCORE_ENVIRONMENT.
- Sem dizer nada, o ASP.NET assume Production.
- Em Development os erros aparecem com detalhes; em Production, nunca.
- O nome do ambiente escolhe o appsettings que será lido.

## logs-com-ilogger-no-aspnet
- Log é o diário que conta o que aconteceu quando você não estava olhando.
- Seis níveis vão de Trace a Critical, e a configuração decide quais aparecem.
- Use campos com nome entre chaves, nunca texto montado com interpolação.
- Exceção entra como primeiro argumento, para levar a pilha junto.

## arquivos-estaticos-no-aspnet
- Arquivo estático é entregue como está, sem nenhum código decidir nada.
- Tudo o que fica em wwwroot é público.
- MapStaticAssets comprime no build e dá nome novo a cada versão.
- Arquivo privado mora fora de wwwroot e sai por um endpoint com login.

## host-generico-e-ciclo-de-vida-da-aplicacao-no-aspnet
- Host é o dono da casa: junta configuração, logs, serviços e o servidor.
- Programas sem web usam o mesmo host, com Host.CreateApplicationBuilder.
- Ele avisa quando ligou, quando vai parar e quando parou.
- Ao receber o sinal de parada, há um prazo para terminar o que começou.

## minimal-apis-rotas-e-verbos-no-aspnet
- Em uma minimal API, cada endpoint é uma função ligada a um verbo e a um endereço.
- GET lê, POST cria, PUT troca, PATCH ajusta e DELETE remove.
- A função pode ser assíncrona e receber serviços como parâmetros.
- Método com nome é mais legível e testável do que uma lambda enorme.

## ler-rota-query-cabecalho-e-corpo-no-aspnet
- Nome igual ao da rota vem da rota; tipo simples vem da consulta; objeto vem do corpo.
- Serviço registrado vem da injeção de dependência.
- Os atributos From deixam a origem explícita.
- Parâmetro que não pode ser nulo é obrigatório e, se faltar, a resposta é 400.

## devolver-respostas-com-typedresults-no-aspnet
- Devolver um objeto dá 200 com JSON; devolver um resultado permite escolher o status.
- TypedResults guarda o tipo da resposta; Results esconde.
- Results com vários tipos lista no C# todas as respostas possíveis.
- A documentação da API é gerada a partir desses tipos.

## grupos-de-rotas-no-aspnet
- MapGroup cria um prefixo comum para vários endpoints.
- Regras aplicadas no grupo valem para todos os de dentro.
- Grupos podem morar dentro de grupos.
- Proteger o grupo é mais seguro do que lembrar em cada rota.

## organizar-endpoints-em-arquivos-no-aspnet
- O Program.cs deve caber em uma tela: peças, etapas e mapas.
- Cada assunto ganha um arquivo com um método de extensão que mapeia as suas rotas.
- Serviços do assunto são registrados do mesmo jeito, perto dele.
- Pastas por assunto envelhecem melhor do que pastas por tipo de arquivo.

## filtros-de-endpoint-no-aspnet
- Filtro roda em volta de um endpoint, depois que os parâmetros já foram preenchidos.
- Ele pode barrar, medir, trocar argumentos ou mudar a resposta.
- Vários filtros formam uma fila: o primeiro registrado é o de fora.
- Use middleware para tudo; use filtro quando precisa ver os argumentos.

## enviar-e-receber-arquivos-no-aspnet
- IFormFile representa o arquivo que chegou por um formulário.
- Nunca use o nome que a pessoa mandou para gravar no disco.
- Para devolver, TypedResults.File define o tipo e o nome.
- Arquivo grande passa em pedaços, sem caber inteiro na memória.

## server-sent-events-no-aspnet
- SSE é uma resposta HTTP que fica aberta e manda eventos aos poucos.
- O caminho é de mão única: do servidor para o cliente.
- O .NET 10 tem TypedResults.ServerSentEvents, que recebe um IAsyncEnumerable.
- O navegador reconecta sozinho e diz qual foi o último evento que viu.

## json-nas-respostas-nomes-enums-e-ciclos-no-aspnet
- Por padrão os nomes saem em camelCase e os enums saem como número.
- ConfigureHttpJsonOptions muda a regra para as minimal APIs inteiras.
- Ciclo entre objetos dá erro, e a cura é devolver um DTO.
- Controllers têm a sua própria configuração de JSON.

## pratica-api-da-lavanderia-com-minimal-apis-no-aspnet
- O pedido só anda para a frente: recebido, lavando, pronto, entregue.
- A regra mora em uma classe, e o endpoint só traduz.
- O preço usa decimal, e a hora vem de TimeProvider para dar para testar.
- Os desafios do fim preparam os próximos módulos.

## controllers-e-acoes-no-aspnet
- Controller é uma classe que reúne as ações de um mesmo assunto.
- Cada método público com um atributo de verbo é uma ação.
- O atributo ApiController liga validação automática e respostas de erro padrão.
- O ASP.NET cria um controller novo para cada pedido.

## model-binding-no-aspnet
- Model binding monta os parâmetros da ação a partir de rota, consulta, formulário e corpo.
- O que não converte vai para o ModelState, com o nome do campo.
- Com ApiController, ModelState com erro já vira resposta 400.
- Receba só os campos que a pessoa pode preencher.

## filtros-do-mvc-no-aspnet
- Filtros do MVC rodam em volta das ações de controllers.
- Há cinco tipos: autorização, recurso, ação, exceção e resultado.
- Um filtro vale para uma ação, um controller ou a aplicação toda.
- Em código novo, o filtro de ação resolve a maioria dos casos.

## negociacao-de-conteudo-no-aspnet
- O cliente diz no cabeçalho Accept o formato que entende.
- O controller devolve o objeto, e um formatador escreve no formato pedido.
- Sem configurar nada, sai sempre JSON.
- Formato próprio, como CSV, é uma classe curta.

## minimal-apis-ou-controllers-no-aspnet
- Os dois atendem HTTP com a mesma base por baixo.
- Minimal APIs têm menos cerimônia, menos custo e funcionam com Native AOT.
- Controllers têm negociação de conteúdo, filtros mais ricos e páginas.
- Podem conviver no mesmo projeto.

## rest-na-pratica-com-aspnet
- REST organiza a API em torno de coisas, chamadas recursos, e não de ações.
- O endereço é um substantivo no plural; a ação é o verbo HTTP.
- Ação que não cabe nos verbos vira um sub-recurso.
- Coerência vale mais do que pureza: escolha uma regra e siga em tudo.

## dtos-e-mapeamento-no-aspnet
- DTO é um objeto feito só para entrar ou sair da API.
- Ele impede que um campo interno vaze e que um campo proibido entre.
- Record é o formato ideal: curto e imutável.
- Mapear à mão com um método de extensão resolve a maioria dos projetos.

## paginacao-filtro-e-ordenacao-no-aspnet
- Nenhuma lista sai da API sem limite.
- Página por número usa Skip e Take e permite pular para qualquer página.
- Cursor continua de onde parou, e é rápido até no fim da lista.
- Ordenação aceita só campos de uma lista que você escreveu.

## versionar-a-api-no-aspnet
- Acrescentar campo opcional não quebra ninguém; tirar ou renomear, sim.
- Versão nova só quando a mudança quebra quem já usa.
- A versão pode ir no endereço, na consulta ou em um cabeçalho.
- Avise com antecedência e meça quem ainda usa a antiga.

## idempotencia-no-aspnet
- Idempotente é a operação que, repetida, deixa tudo igual à primeira vez.
- GET, PUT e DELETE são assim por natureza; POST não.
- O cliente cria uma chave única e a repete se precisar tentar de novo.
- O servidor guarda a resposta da chave e devolve a mesma.

## etag-e-concorrencia-em-http-com-aspnet
- ETag é um código que muda quando o recurso muda.
- If-None-Match economiza: se nada mudou, a resposta é 304, sem corpo.
- If-Match protege: se mudou, a gravação é recusada com 412.
- A versão pode sair de uma coluna do banco.

## patch-e-atualizacao-parcial-no-aspnet
- PUT manda o objeto inteiro; PATCH manda só a mudança.
- Campo ausente quer dizer não mexa; campo nulo quer dizer apague.
- Um DTO comum não distingue os dois casos.
- Muitas vezes um endereço por ação é mais claro do que um PATCH genérico.

## validacao-com-atributos-no-aspnet
- Atributos como Required e Range dizem a regra em cima da propriedade.
- O ASP.NET confere antes de chamar o seu código e responde 400 com a lista de erros.
- Regra com dois campos usa IValidatableObject.
- Validação do navegador ajuda a pessoa, mas quem protege é a do servidor.

## validacao-embutida-nas-minimal-apis-no-aspnet
- Desde o .NET 10, AddValidation confere parâmetros e corpos das minimal APIs.
- Vale para consulta, cabeçalho, corpo e objetos dentro de objetos.
- Um gerador de código prepara as conferências no build.
- DisableValidation desliga em um endpoint específico.

## fluentvalidation-no-aspnet
- As regras ficam em uma classe separada do objeto validado.
- Aceita condições, mensagens próprias e consultas assíncronas.
- É gratuita, com licença Apache 2.0.
- O pacote que ligava sozinho ao ASP.NET foi descontinuado: use um filtro.

## validacao-de-formato-e-regra-de-negocio-no-aspnet
- Formato se confere olhando só o que chegou.
- Regra de negócio precisa do estado atual do sistema.
- O formato fica na borda; a regra, dentro do domínio.
- O domínio nunca deve aceitar um objeto impossível, venha de onde vier.

## problem-details-no-aspnet
- Problem Details é um padrão da internet para descrever erros em JSON.
- Os campos são type, title, status, detail e instance.
- AddProblemDetails faz até os 404 vazios ganharem corpo.
- Campos extras levam o código do erro e o número do pedido.

## tratamento-global-de-excecoes-com-iexceptionhandler-no-aspnet
- UseExceptionHandler é a rede de proteção embaixo de toda a aplicação.
- IExceptionHandler decide o que responder para cada tipo de exceção.
- Vários podem ser registrados, e o primeiro que tratar encerra.
- O cliente recebe um número; o detalhe fica no log.

## openapi-no-aspnet
- OpenAPI é um arquivo que descreve todos os endereços, parâmetros e respostas.
- O ASP.NET gera esse arquivo sozinho a partir dos tipos dos endpoints.
- TypedResults e comentários XML deixam a descrição mais rica.
- O documento pode sair também no build, para comparar versões.

## scalar-e-swagger-ui-no-aspnet
- O ASP.NET gera o documento; a tela vem de outro pacote.
- Scalar e Swagger UI leem o mesmo arquivo OpenAPI.
- As duas permitem fazer pedidos de verdade pelo navegador.
- Deixe a tela só em desenvolvimento, ou atrás de login.

## arquivos-http-e-testes-manuais-no-aspnet
- Um arquivo .http guarda pedidos em texto, junto do código.
- Visual Studio, Rider e VS Code mostram um botão para enviar cada um.
- Variáveis evitam repetir o endereço e o token.
- Ele serve para explorar; o teste automático é quem garante.

## gerar-cliente-a-partir-do-openapi-em-csharp
- Com o documento OpenAPI, uma ferramenta escreve o cliente inteiro.
- Renomear um campo na API vira erro de compilação em quem usa.
- NSwag gera C# e TypeScript; Kiota gera para várias linguagens.
- O código gerado não se edita: gera-se de novo.

## o-que-e-um-orm-e-o-que-e-o-ef-core
- Um ORM traduz objetos em linhas de tabela, e linhas em objetos.
- O Entity Framework Core é o ORM oficial do .NET.
- Você escreve LINQ, e ele escreve o SQL.
- Conhecer SQL continua necessário para entender o que ele fez.

## dbcontext-e-dbset-no-ef-core
- O DbContext é uma conversa curta com o banco.
- Cada DbSet representa uma tabela.
- Em uma API, cada pedido HTTP recebe o seu contexto.
- Um contexto não serve para duas tarefas ao mesmo tempo.

## conectar-ao-postgresql-com-ef-core
- Npgsql é a biblioteca que fala PostgreSQL no .NET.
- A string de conexão diz onde está o banco e com quem se entra.
- A senha fica fora do código, em segredo ou variável de ambiente.
- CanConnect testa a ligação antes de qualquer outra coisa.

## modelar-entidades-e-chaves-no-ef-core
- Uma entidade é uma classe com identidade, que vira tabela.
- A propriedade Id ou PedidoId vira chave primária sozinha.
- string aceita nulo só se for string?.
- Chaves podem ser números do banco ou Guid criado pelo programa.

## fluent-api-e-configuracao-por-classe-no-ef-core
- A Fluent API descreve a tabela com métodos, no OnModelCreating.
- Uma classe por entidade mantém cada desenho no seu arquivo.
- ApplyConfigurationsFromAssembly acha todas sozinho.
- Ela vence os atributos, e os atributos vencem as convenções.

## migrations-no-ef-core
- Uma migration é um arquivo com a mudança e com o caminho de volta.
- dotnet ef migrations add compara o modelo com o da última vez.
- dotnet ef database update aplica o que falta.
- O banco guarda em uma tabela quais já foram aplicadas.

## inserir-atualizar-e-remover-com-ef-core
- Add marca para inserir, Remove marca para apagar, e mudar uma propriedade marca para atualizar.
- Nada chega ao banco antes do SaveChanges.
- O UPDATE leva só as colunas que mudaram.
- O SaveChanges grava tudo ou não grava nada.

## consultar-com-linq-no-ef-core
- A consulta é um IQueryable: uma pergunta que ainda não foi feita.
- Ela vai ao banco no ToListAsync, no FirstAsync, no CountAsync ou no foreach.
- Filtre e projete antes do ToListAsync, e o banco faz o trabalho.
- O que não tem tradução para SQL estoura, em vez de ficar lento em silêncio.

## relacionamentos-no-ef-core
- Uma lista de um lado e uma referência do outro formam um para muitos.
- A chave estrangeira é a coluna que guarda o número do dono.
- Duas listas apontando uma para a outra formam muitos para muitos.
- Decida o que acontece com os filhos quando o pai some.

## carregar-dados-relacionados-include-e-projecao-no-ef-core
- Sem pedir, as ligações vêm vazias.
- Include traz junto os objetos ligados.
- Projetar com Select traz só as colunas usadas, e costuma ser o melhor para telas.
- AsSplitQuery separa em várias consultas quando há várias listas.

## rastreamento-de-mudancas-e-asnotracking-no-ef-core
- Cada objeto lido é fotografado e fica sob vigilância.
- O SaveChanges compara com a foto e grava a diferença.
- Consulta só para mostrar não precisa disso: use AsNoTracking.
- Um contexto nunca tem dois objetos para a mesma linha.

## transacoes-no-ef-core
- Cada SaveChanges já é uma transação.
- BeginTransaction serve para juntar mais de uma operação.
- Sem o Commit, tudo é desfeito.
- Nunca deixe uma transação aberta esperando outro sistema.

## value-objects-e-tipos-complexos-no-ef-core
- Um value object não tem número próprio: vale pelo que contém.
- ComplexProperty espalha os campos dele na tabela do dono.
- Dá para filtrar por dentro dele nas consultas.
- Trocar o valor inteiro é melhor do que mexer em uma parte.

## conversores-de-valor-e-enums-no-banco-no-ef-core
- HasConversion traduz um tipo do C# para um tipo que o banco conhece.
- Enum vira número por padrão, e a ordem passa a ser perigosa.
- Guardar enum como texto deixa o banco legível.
- O conversor vale na gravação, na leitura e no filtro.

## colunas-json-no-ef-core
- ToJson guarda um objeto inteiro, com listas, em uma coluna.
- No PostgreSQL, o tipo é jsonb, que aceita índice e filtro por dentro.
- LINQ alcança os campos de dentro do JSON.
- O que se liga a outras tabelas continua como coluna e chave.

## heranca-no-banco-de-dados-com-ef-core
- Banco de dados não tem herança, então o EF precisa escolher um desenho.
- TPH põe todos em uma tabela, com uma coluna dizendo o tipo.
- TPT separa a parte comum da parte específica, e paga com JOIN.
- TPC dá uma tabela completa para cada tipo.

## filtros-globais-exclusao-logica-e-multilocatario-no-ef-core
- HasQueryFilter acrescenta uma condição a todas as consultas da entidade.
- Serve para esconder apagados e para separar os dados de cada empresa.
- Desde o EF Core 10, cada filtro tem nome e pode ser desligado sozinho.
- SQL escrito fora do EF não passa pelo filtro.

## interceptadores-e-auditoria-automatica-no-ef-core
- Um interceptador roda no meio do caminho entre o seu código e o banco.
- Ele preenche datas e autor sem ninguém lembrar.
- Também troca apagar por marcar como apagado.
- ExecuteUpdate e ExecuteDelete não passam por ele.

## o-problema-n-1-no-ef-core
- N+1 é buscar a lista e depois ir ao banco uma vez por item.
- Com dez itens ninguém percebe; com mil, a tela trava.
- Aparece em consulta dentro de laço e no carregamento preguiçoso.
- Resolve-se pedindo tudo de uma vez, com Select ou Include.

## atualizar-em-massa-executeupdate-e-executedelete-no-ef-core
- ExecuteUpdate e ExecuteDelete viram um único comando no banco.
- Nada é carregado na memória nem rastreado.
- Eles agem na hora, sem esperar o SaveChanges.
- Interceptadores de SaveChanges e regras da entidade não são chamados.

## concorrencia-otimista-no-ef-core
- Sem proteção, a última gravação apaga a anterior em silêncio.
- Um número de versão muda a cada gravação.
- O UPDATE só vale se a versão ainda for a que você leu.
- Quem perdeu recebe uma exceção, e a API responde 409 ou 412.

## sql-a-mao-no-ef-core
- FromSql devolve entidades; SqlQuery devolve qualquer formato.
- Com a cifra na frente do texto, cada valor vira parâmetro.
- Nunca junte texto do usuário em FromSqlRaw.
- Dá para continuar a consulta com LINQ por cima do SQL.

## indices-e-planos-de-consulta-com-ef-core
- Sem índice, o banco lê a tabela inteira para achar uma linha.
- HasIndex cria o atalho na próxima migration.
- EXPLAIN ANALYZE mostra o caminho que o banco escolheu.
- Todo índice acelera leituras e encarece gravações.

## migrations-em-producao-no-ef-core
- Gere um script ou um pacote e aplique como etapa separada do deploy.
- O script idempotente pode rodar duas vezes sem estragar nada.
- Migrar na partida da aplicação é arriscado quando há várias cópias.
- Mudanças que quebram vão em duas entregas: primeiro expandir, depois contrair.

## resiliencia-de-conexao-e-pool-de-dbcontext-no-ef-core
- EnableRetryOnFailure repete sozinho as falhas passageiras.
- O pool de conexões é do Npgsql, e já vem ligado.
- O pool de contextos reaproveita os objetos DbContext.
- Muitas cópias da API multiplicam as conexões no banco.

## ado-net-e-npgsql
- ADO.NET é a camada básica, usada por dentro pelo EF Core e pelo Dapper.
- Conexão abre a porta, comando leva o SQL e leitor traz as linhas.
- Todo valor vai como parâmetro.
- NpgsqlDataSource guarda as conexões para reutilizar.

## dapper-no-aspnet
- O Dapper transforma linhas em objetos, e mais nada.
- O SQL é seu, do começo ao fim.
- Parâmetros vêm de um objeto com os mesmos nomes.
- Não rastreia mudanças nem cria tabelas.

## ef-core-ou-dapper
- EF Core ganha em gravar, em relacionamentos e em mudar o banco com o tempo.
- Dapper ganha em consultas complicadas e em controle total do SQL.
- A diferença de tempo por consulta é pequena perto da rede e do banco.
- Usar os dois no mesmo projeto é comum e funciona.

## sql-server-e-sqlite-com-dotnet
- SQLite é um arquivo, sem servidor: bom para estudo, aplicativos e testes rápidos.
- SQL Server é o banco da Microsoft, muito comum em empresas com .NET.
- No EF Core, troca-se o pacote e uma linha.
- Tipos e comportamentos diferem, então teste no banco que vai para produção.

## cache-em-memoria-no-aspnet
- Cache é uma cópia rápida de algo demorado de obter.
- IMemoryCache guarda dentro do próprio processo.
- Toda entrada precisa de prazo de validade.
- Com várias cópias da API, cada uma tem o seu cache.

## hybridcache-e-redis-no-aspnet
- HybridCache junta a memória local e um cache compartilhado, como o Redis.
- Cem pedidos iguais ao mesmo tempo viram uma consulta só.
- Etiquetas apagam várias entradas de uma vez.
- Sem Redis configurado, ele funciona só com a memória.

## output-caching-no-aspnet
- O servidor guarda a resposta pronta, com corpo e cabeçalhos.
- Uma linha liga, no endpoint: CacheOutput.
- Diga o que faz a resposta variar: consulta, rota, cabeçalho.
- Nunca guarde assim uma resposta que depende de quem está logado.

## mongodb-com-csharp-no-aspnet
- Cada objeto vira um documento, com listas e objetos dentro.
- IMongoCollection é a porta para uma coleção.
- Dá para consultar com LINQ ou com construtores de filtro.
- O MongoClient é um só para o programa inteiro.

## guardar-arquivos-em-s3-e-azure-blob-com-csharp
- Arquivos ficam em um armazenamento de objetos; o banco guarda só a chave.
- O disco do servidor some quando o contêiner reinicia.
- URL assinada deixa o navegador enviar direto, sem passar pela API.
- MinIO fala a mesma língua do S3 e roda no seu computador.

## busca-com-elasticsearch-e-dotnet
- Contains lê a tabela inteira e não entende plural nem acento.
- O PostgreSQL já faz busca por palavras, em português.
- Elasticsearch entra quando a busca é o centro do produto.
- Ele é uma cópia: o banco continua sendo a verdade.

## autenticacao-e-autorizacao-no-aspnet
- Autenticar é descobrir quem é; autorizar é decidir se pode.
- 401 quer dizer "não sei quem é você"; 403, "sei, e não pode".
- O usuário é um ClaimsPrincipal, com uma lista de afirmações.
- Feche tudo por padrão e abra só o que é público.

## cookies-no-aspnet
- O navegador guarda o cookie e o envia sozinho em cada pedido.
- O conteúdo vai cifrado: nem o dono consegue ler ou alterar.
- HttpOnly, Secure e SameSite são as três proteções básicas.
- Para um site no mesmo endereço da API, é a escolha mais segura.

## jwt-no-aspnet
- JWT é um texto com três partes: cabeçalho, dados e assinatura.
- Os dados são legíveis por qualquer um; a assinatura impede a alteração.
- A API confere assinatura, emissor, destino e prazo.
- Token não se cancela com facilidade, então dure pouco.

## refresh-token-no-aspnet
- O token de acesso vence em minutos; o de renovação, em dias.
- O de renovação é um código sorteado, guardado no banco, e dá para cancelar.
- A cada uso, ele é trocado por um novo.
- Um código já usado que reaparece indica roubo: cancele a família.

## aspnet-identity
- O Identity guarda usuários, senhas cifradas, papéis e bloqueios no seu banco.
- MapIdentityApi cria os endereços de cadastro, entrada e renovação.
- Senha errada várias vezes bloqueia a conta por um tempo.
- Ele resolve o login da sua aplicação, e não o de várias empresas.

## passkeys-no-aspnet
- Uma passkey é um par de chaves: a privada fica no aparelho.
- O servidor guarda só a chave pública, que não serve para entrar.
- Ela funciona apenas no endereço certo, e por isso resiste a sites falsos.
- O Identity aceita passkeys desde o .NET 10.

## login-com-google-e-openid-connect-no-aspnet
- A pessoa digita a senha no site do Google, e não no seu.
- O Google devolve um código, que o seu servidor troca por dados da pessoa.
- OAuth trata de permissão; OpenID Connect acrescenta a identidade.
- Depois disso, o seu site usa o próprio cookie.

## keycloak-e-microsoft-entra-com-aspnet
- Um provedor de identidade centraliza contas, senhas e segundo fator.
- Keycloak é gratuito e roda na sua casa; o Entra ID é o da Microsoft.
- A API só precisa do endereço do provedor e do nome dela.
- Cada um guarda os papéis em um lugar diferente do token.

## chaves-de-api-no-aspnet
- Chave de API identifica um sistema parceiro.
- Ela vai em um cabeçalho, nunca no endereço.
- No banco fica o resumo da chave, e a chave aparece uma vez só.
- Um AuthenticationHandler a encaixa no sistema normal de autorização.

## papeis-claims-e-policies-no-dotnet
- Papel é um rótulo da pessoa; claim é qualquer afirmação sobre ela.
- Policy é uma regra com nome, montada com papéis, claims ou código.
- Endpoints pedem a policy, e não o papel.
- Regra que precisa de conta ou de banco vira um AuthorizationHandler.

## autorizacao-por-recurso-no-dotnet
- Estar logado não dá direito a todo registro.
- Trocar o número no endereço é o teste mais antigo que existe.
- Filtre pelo dono na própria consulta sempre que der.
- Para regras com várias condições, use IAuthorizationService.

## multilocatario-cada-cliente-ve-o-que-e-seu-no-dotnet
- Locatário é cada empresa que usa o mesmo sistema.
- Descubra de quem é o pedido uma vez, no começo, a partir do login.
- Filtro na leitura, preenchimento automático na gravação.
- Cache, arquivos e filas também precisam do dono na chave.

## sql-injection-e-parametros-em-csharp
- A falha nasce ao colar texto de fora dentro do comando SQL.
- Parâmetro separa a ordem do dado, e resolve de vez.
- LINQ e FromSql interpolado já usam parâmetros.
- Nome de coluna não vira parâmetro: escolha de uma lista fechada.

## xss-e-csrf-no-aspnet
- XSS é texto de visitante sendo executado como código na página.
- Razor e Blazor escapam o texto sozinhos; Html.Raw desliga isso.
- CSRF é outro site disparando pedidos com o cookie da pessoa.
- SameSite e o antiforgery fecham o CSRF.

## cors-no-aspnet
- O navegador impede que um site leia respostas de outro.
- CORS é a lista de exceções que a sua API dá.
- Ele protege a pessoa no navegador, e não a API.
- Com cookies, a origem precisa ser escrita por extenso.

## mass-assignment-e-excesso-de-dados-no-aspnet
- Receber a entidade direto deixa o cliente preencher qualquer campo.
- Devolver a entidade direto mostra campos que ninguém pediu.
- Um tipo para entrar e outro para sair resolve os dois.
- Dá para recusar campos desconhecidos no JSON.

## upload-seguro-no-aspnet
- Nome, extensão e tipo são escritos por quem envia.
- Confira os primeiros bytes para saber o que o arquivo é.
- Guarde com um nome seu, fora da pasta do site.
- Limite tamanho, quantidade e quem pode enviar.

## https-hsts-e-cabecalhos-de-seguranca-no-aspnet
- HTTPS cifra o caminho e prova que o site é o certo.
- HSTS manda o navegador nunca mais tentar sem HTTPS.
- CSP diz de onde podem vir scripts, estilos e imagens.
- Um middleware pequeno põe os cabeçalhos em todas as respostas.

## limite-de-requisicoes-no-aspnet
- O limite protege contra abuso, engano e conta alta.
- Conte por usuário ou por chave; por IP, só na falta deles.
- Responda 429 com Retry-After.
- O contador vive na memória de cada cópia da API.

## guardar-senhas-em-csharp
- Nunca guarde a senha, nem cifrada.
- Guarde um resumo lento, com um tempero sorteado para cada pessoa.
- PasswordHasher, do Identity, já faz isso certo.
- SHA-256 é rápido demais para senhas.

## data-protection-no-aspnet
- Data Protection cifra e lacra textos que saem e voltam.
- Cookies de login e antiforgery dependem dele.
- As chaves precisam ser guardadas fora do contêiner.
- O propósito impede usar um texto lacrado no lugar de outro.

## segredos-em-producao-no-dotnet
- No seu computador, use user-secrets.
- Em produção, variáveis de ambiente, arquivos montados ou um cofre.
- Melhor do que guardar bem é não ter segredo: identidade gerenciada.
- Vazou no Git? Troque o segredo; apagar o commit não adianta.

## lista-de-verificacao-de-seguranca-do-aspnet
- Percorra por camada: entrada, identidade, dados, configuração e pacotes.
- Autorização por registro é a falha mais comum em APIs.
- O NuGet avisa sobre pacotes com falha conhecida.
- Metade da lista pode virar teste automático.

## testes-com-xunit-no-dotnet
- Um teste prepara uma situação, age e confere o resultado.
- Fact marca um teste; dotnet test roda todos.
- Cada teste ganha uma classe nova, limpa.
- Um teste que nunca falhou ainda não provou nada.

## assercoes-teorias-e-organizacao-no-dotnet
- Theory roda o mesmo teste com vários dados.
- Teste as bordas: o último que passa e o primeiro que não.
- Escolha a asserção que explica melhor a falha.
- Fixture divide o que é caro; builder monta o que é comprido.

## dubles-com-nsubstitute-e-moq-no-dotnet
- Dublê substitui uma dependência dentro do teste.
- NSubstitute cria um a partir da interface, em uma linha.
- Confira o resultado antes de conferir chamadas.
- Uma classe de mentira escrita à mão costuma bastar.

## testar-tempo-sorte-e-codigo-assincrono-no-dotnet
- Receba TimeProvider em vez de chamar DateTime.Now.
- FakeTimeProvider avança o tempo na hora, sem esperar.
- Sorteio se testa com semente fixa ou com uma propriedade que vale sempre.
- Nunca use Thread.Sleep para esperar algo ficar pronto.

## tunit-nunit-e-a-microsoft-testing-platform-no-dotnet
- xUnit, NUnit, MSTest e TUnit fazem o mesmo, com outro vocabulário.
- A Microsoft.Testing.Platform é o motor que substitui o VSTest.
- Com ela, o projeto de testes é um programa que se roda direto.
- Trocar de biblioteca raramente vale o trabalho.

## testar-a-api-com-webapplicationfactory-no-dotnet
- WebApplicationFactory liga a sua API na memória do teste.
- O teste faz pedidos HTTP de verdade, com rotas, filtros e JSON.
- ConfigureTestServices troca peças, como o envio de mensagens.
- Uma API ligada serve para a classe inteira.

## testar-com-banco-real-usando-testcontainers-no-dotnet
- O banco em memória do EF não se comporta como o de produção.
- Testcontainers sobe um PostgreSQL de verdade em um contêiner.
- Suba um por rodada e limpe os dados entre os testes.
- Aplicar as migrations no teste já confere as migrations.

## testar-autenticacao-no-aspnet
- Troque só quem confere o crachá; as regras continuam as de verdade.
- O crachá falso existe apenas no projeto de testes.
- Teste mais as recusas do que as permissões.
- Um único teste pode percorrer todos os endereços sem login.

## testes-de-arquitetura-em-csharp
- As regras do desenho viram testes que rodam no CI.
- O mais importante é quem pode depender de quem.
- Separar em projetos já impede muita coisa no compilador.
- Poucas regras, com o motivo escrito.

## testes-de-aprovacao-com-verify-no-dotnet
- O teste guarda a resposta em um arquivo, que você aprova.
- Na próxima vez, compara e mostra a diferença.
- Ideal para JSON grande, e-mail, relatório e documento da API.
- Datas e Guids são trocados por marcas fixas.

## cobertura-e-testes-de-mutacao-em-dotnet
- Cobertura mostra o que nenhum teste visitou.
- Passar por uma linha não é conferi-la.
- Teste de mutação estraga o código e vê se alguém percebe.
- Use os números para achar buracos, e não como meta.

## testes-de-ponta-a-ponta-com-playwright-para-dotnet
- Playwright controla Chromium, Firefox e WebKit a partir do C#.
- Procure pelo que a pessoa vê: papel, rótulo e texto.
- Ele espera sozinho o elemento ficar pronto.
- Tenha poucos: só os caminhos que não podem quebrar.

## testes-de-carga-em-uma-api-aspnet
- Teste de carga simula muita gente ao mesmo tempo.
- Olhe o p95 e o p99, e não a média.
- Defina antes o que é aceitável, e deixe o teste reprovar.
- Nunca aponte para um sistema que não é seu.

## tdd-em-csharp
- Vermelho: um teste pequeno que falha.
- Verde: o mínimo de código para passar.
- Arrumar: melhorar sem mudar o comportamento.
- Serve mais a regras do que a telas e configuração.

## responsabilidade-unica-em-csharp
- Uma classe deve ter um motivo para mudar.
- Motivo quer dizer quem pede a mudança.
- Separe a regra, a gravação e o aviso.
- Dividir demais também atrapalha.

## aberto-e-fechado-em-csharp
- Aberto para crescer, fechado para remendo.
- Caso novo vira classe nova, e não mais um if.
- Vale onde a variação já se repetiu.
- Um switch em um lugar só não é pecado.

## substituicao-de-liskov-em-csharp
- Quem usa o tipo base não pode ser surpreendido pelo derivado.
- Lançar NotSupportedException costuma ser o sintoma.
- Não exija mais, nem entregue menos.
- Um teste só, rodando em todas as versões, prova o contrato.

## segregacao-de-interfaces-em-csharp
- Ninguém deve depender de método que não usa.
- A interface pertence a quem usa, e não a quem implementa.
- Uma classe pode cumprir várias interfaces pequenas.
- Um delegate pode ser a menor interface de todas.

## inversao-de-dependencia-em-csharp
- A regra de negócio não deve conhecer banco nem e-mail.
- A interface mora junto da regra, e o detalhe a implementa.
- Inversão é o desenho; injeção é a entrega das peças.
- Nem toda dependência precisa de interface.

## strategy-e-factory-com-injecao-de-dependencia-no-dotnet
- Strategy: várias formas de fazer a mesma coisa, trocáveis.
- Factory: um lugar só que escolhe qual usar.
- Keyed services guardam várias versões, cada uma com um nome.
- Uma estratégia de uma linha pode ser só uma função.

## decorator-em-csharp
- O decorator tem a mesma interface da peça que ele envolve.
- Ele faz algo antes ou depois, e repassa o resto.
- Cache, log e medição são os usos mais comuns.
- A ordem dos embrulhos muda o resultado.

## builder-em-csharp
- O builder junta as partes e confere tudo no fim.
- Cada método devolve o próprio builder, e as chamadas se encadeiam.
- Em C#, required, init e with resolvem a maioria dos casos.
- Ele brilha em testes e em montagens com passos.

## observer-e-eventos-de-dominio-em-csharp
- Quem publica não conhece quem escuta.
- Evento é fato passado: PedidoFechado, e não FecharPedido.
- Um event do C# exige cancelar a inscrição, ou a memória vaza.
- Para avisar outro sistema, use outbox e fila.

## repository-e-unit-of-work-com-ef-core
- DbSet já é um repositório, e DbContext já é a unidade de trabalho.
- O repositório genérico esconde o que o EF tem de melhor.
- Um repositório por agregado, com nomes do negócio, pode valer.
- Consultas de tela não precisam passar por ele.

## arquitetura-em-camadas-no-dotnet
- Três camadas: apresentação, negócio e dados.
- Cada camada só fala com a de baixo.
- É um bom começo e resolve a maioria dos sistemas pequenos.
- O ponto fraco é o negócio depender do banco.

## arquitetura-limpa-no-aspnet
- As setas apontam sempre para dentro, para o domínio.
- Domínio, Aplicação, Infraestrutura e Api: quatro projetos.
- O domínio não referencia nenhum pacote.
- Vale quando as regras são muitas e vão durar.

## casos-de-uso-em-csharp
- Cada ação do sistema vira uma classe com um método.
- O nome é um verbo: FecharPedido, CancelarPedido.
- Ele busca, pede ao domínio que decida, e salva.
- Não sabe se foi chamado por HTTP, fila ou teste.

## ports-and-adapters-em-csharp
- Porta é uma interface do miolo; adaptador liga a porta ao mundo.
- Portas de entrada usam o sistema; as de saída são usadas por ele.
- O mesmo miolo roda por HTTP, pelo terminal ou em um teste.
- O adaptador traduz, e nunca decide.

## vertical-slices-no-aspnet
- Junte o que muda junto: a rota, a regra e a consulta.
- Cada fatia escolhe o seu jeito, direto ou elaborado.
- Uma funcionalidade nova quase não toca nas outras.
- Um pouco de repetição entre fatias é o preço, e costuma valer.

## monolito-modular-em-dotnet
- Uma publicação só, dividida em módulos com fronteira.
- Cada módulo mostra um contrato e esconde o resto com internal.
- Cada um é dono das suas tabelas, e ninguém lê as do outro.
- É o ensaio barato para microsserviços, e muitas vezes o destino final.

## como-escolher-a-arquitetura-no-dotnet
- Olhe para as regras, a equipe e o tempo de vida.
- Comece pelo menor desenho que atende hoje.
- Deixe o próximo passo aberto, em vez de dá-lo antes.
- Anote a decisão e o motivo.

## pratica-refatorar-um-controller-gigante-no-dotnet
- Antes de mexer, tire uma fotografia do comportamento.
- Passos pequenos, com os testes verdes em cada um.
- Primeiro a regra, depois o banco, por último o nome das coisas.
- Arrumar e mudar comportamento são tarefas separadas.

## entidades-e-value-objects-em-csharp
- Entidade tem identidade e muda com o tempo.
- Value object vale pelo conteúdo e não muda.
- Em C#, record faz value objects quase prontos.
- Um value object nunca existe com valor inválido.

## agregados-e-invariantes-em-csharp
- Agregado é um grupo de objetos salvo e mudado junto.
- Só a raiz é acessada de fora.
- Invariante é a regra que nunca pode estar quebrada.
- Agregados pequenos, e um por transação.

## servicos-e-eventos-de-dominio-em-csharp
- Serviço de domínio guarda a regra que envolve vários objetos.
- Ele não conhece banco nem HTTP, e não guarda estado.
- O evento nasce na entidade e é publicado ao salvar.
- Antes de salvar: mesma transação. Depois: só com outbox.

## contextos-delimitados-em-uma-solucao-dotnet
- Uma palavra pode ter sentidos diferentes em cada área.
- Cada contexto tem o seu modelo, com as suas palavras.
- Entre contextos, um tradutor, e não uma classe dividida.
- Um contexto costuma virar um módulo da solução.

## cqrs-em-csharp
- Comando muda e quase não devolve; consulta devolve e não muda.
- O lado da escrita usa o domínio, e o da leitura vai direto.
- Não pede dois bancos, nem mediador, nem fila.
- Comece pelo mesmo banco, com dois jeitos de acessar.

## mediador-mediatr-e-as-alternativas-no-dotnet
- O mediador recebe um pedido e acha quem sabe tratá-lo.
- O MediatR é o mais conhecido, e hoje tem licença comercial.
- Dá para escrever o seu em poucas linhas.
- Chamar a classe direto continua sendo uma boa opção.

## pipeline-de-comportamentos-no-dotnet
- Cada comportamento envolve o próximo, como cascas.
- Log, validação e transação são os mais comuns.
- A ordem decide o que protege o quê.
- Middleware cuida do HTTP; o pipeline, do caso de uso.

## rabbitmq-com-dotnet
- Quem publica entrega a uma exchange; quem lê tira de uma fila.
- Confirme só depois de terminar o trabalho.
- O prefetch limita quantas cada um segura.
- Mensagem que sempre falha vai para uma fila à parte.

## masstransit-wolverine-e-licencas-no-dotnet
- Elas cuidam de filas, repetição, outbox e sagas.
- O MassTransit 9 é comercial; o 8 segue aberto.
- Wolverine e Rebus têm licença aberta.
- Com uma fila só, a biblioteca do RabbitMQ pode ser suficiente.

## outbox-em-csharp
- Gravar no banco e publicar na fila são duas coisas que falham separadas.
- A outbox grava a mensagem na mesma transação do pedido.
- Um trabalhador lê a tabela e publica.
- SKIP LOCKED deixa vários trabalharem sem brigar.

## consumidor-idempotente-em-csharp
- Toda fila confiável pode entregar a mesma mensagem de novo.
- Guarde o Id da mensagem na mesma transação do efeito.
- Uma chave única no banco decide, e não um if.
- Algumas operações já nascem repetíveis.

## sagas-em-dotnet
- Entre serviços, não há uma transação única.
- A saga faz um passo por vez e guarda onde está.
- Se um passo falha, os anteriores são compensados.
- Compensar não é apagar: é fazer o contrário.

## kafka-com-dotnet
- No Kafka, a mensagem lida continua lá.
- Cada grupo guarda a página em que parou.
- Mesma chave, mesma partição, ordem garantida.
- O número de partições limita quantos trabalham juntos.

## event-sourcing-em-csharp
- Os fatos são gravados, e o estado é calculado a partir deles.
- Nada é alterado nem apagado: só se acrescenta.
- As telas leem projeções, montadas a partir dos fatos.
- É caro. Use onde a história vale dinheiro.

## backgroundservice-e-tarefas-hospedadas-no-dotnet
- BackgroundService roda um laço enquanto o programa viver.
- Cada volta cria o seu próprio escopo.
- Uma exceção sem tratamento derruba o programa inteiro.
- Com várias cópias da API, todas rodam a tarefa.

## hangfire-e-quartz-net
- O agendador guarda as tarefas no banco.
- Hangfire tem painel, filas e novas tentativas prontas.
- Quartz é forte em calendários complicados.
- A tarefa pode rodar mais de uma vez: prepare-se.

## fila-em-memoria-com-channels-no-aspnet
- O Channel liga quem produz a quem consome, sem trava.
- A API enfileira e responde 202 na hora.
- Dê um tamanho à fila, e decida o que fazer quando encher.
- Ela vive na memória: reiniciou, perdeu.

## desligamento-gracioso-no-aspnet
- SIGTERM é o pedido educado para encerrar; SIGKILL não espera.
- O Kestrel para de aceitar e termina o que já começou.
- Há um prazo: 30 segundos por padrão.
- No Kubernetes, espere alguns segundos antes de fechar a porta.

## httpclient-e-ihttpclientfactory-no-dotnet
- Não crie um HttpClient por chamada.
- A fábrica reaproveita conexões e renova o endereço.
- O cliente tipado junta endereço, cabeçalhos e conversão.
- Confira o status antes de ler o corpo.

## resiliencia-timeout-retry-e-circuit-breaker-no-dotnet
- Todo pedido para fora precisa de um prazo.
- Tente de novo só o que é passageiro e pode repetir.
- Espere cada vez mais, com um pouco de sorteio.
- Circuito aberto: pare de insistir em quem está caído.

## refit-api-como-interface-no-dotnet
- Cada método da interface é uma rota.
- O código do cliente é gerado ao compilar.
- ApiResponse dá o status sem exceção.
- Para API com documento OpenAPI, um gerador faz até a interface.

## grpc-com-aspnet
- Um arquivo .proto descreve os métodos e as mensagens.
- Servidor e cliente são gerados a partir dele.
- As mensagens vão em binário, sobre HTTP/2.
- Ótimo entre serviços; para o navegador, prefira JSON.

## graphql-com-hot-chocolate-no-dotnet
- O cliente escreve quais campos quer, e recebe só eles.
- Classes C# viram o esquema.
- O DataLoader junta as buscas repetidas em uma.
- Limite o tamanho das perguntas desde o primeiro dia.

## signalr-no-aspnet
- O servidor chama métodos no navegador.
- Um hub é a central; grupos separam quem recebe.
- Ele escolhe o transporte e religa quando cai.
- Com várias cópias da API, precisa de um ponto em comum.

## websocket-no-aspnet
- Começa como HTTP e vira uma conexão livre.
- As mensagens podem chegar em pedaços.
- Cada conexão vive dentro do seu método, até fechar.
- Para quase tudo, o SignalR faz isso por você.

## webhooks-enviar-e-receber-com-seguranca-em-csharp
- Webhook é um POST que outro sistema faz na sua API.
- Confira a assinatura sobre os bytes exatos que chegaram.
- Recuse mensagens velhas e ignore repetidas.
- Responda rápido e trabalhe depois.

## yarp-um-gateway-em-dotnet
- Um proxy reverso recebe e repassa ao serviço certo.
- No YARP, rotas apontam para clusters, e clusters têm destinos.
- É um projeto ASP.NET comum: login e limites funcionam nele.
- Regra de negócio não mora no gateway.

## microsservicos-com-dotnet-quando-valem-a-pena
- Servem para times publicarem sem esperar uns pelos outros.
- Trocam chamadas de método por chamadas de rede, que falham.
- Cada serviço é dono do seu banco.
- Antes deles, um monólito modular bem feito.

## e-mail-e-mensagens-com-dotnet
- Use MailKit ou a API de um provedor; o SmtpClient do .NET é antigo.
- Envie fora do pedido HTTP, com fila e nova tentativa.
- Mande sempre uma versão em texto puro.
- SPF, DKIM e DMARC decidem se cai no lixo.

## razor-html-com-csharp
- O arroba avisa que dali em diante é C#.
- Tudo que sai pelo arroba é codificado contra XSS.
- O layout é a moldura comum das páginas.
- A página é montada no servidor, e o navegador recebe HTML pronto.

## razor-pages-no-aspnet
- O caminho do arquivo é o endereço da página.
- OnGet prepara; OnPost recebe o formulário.
- Depois de um POST que deu certo, redirecione.
- Ótimo para sistemas internos e cadastros.

## mvc-com-views-no-aspnet
- O controller recebe e escolhe a view.
- A view só desenha o que recebeu.
- O ViewModel tem o formato da tela, e não o da tabela.
- Muitos sistemas de empresa são assim.

## tag-helpers-e-componentes-no-aspnet
- Tag helper é um atributo que o servidor transforma em HTML.
- Partial repete um pedaço de HTML.
- View component busca os próprios dados.
- Você pode criar os seus.

## formularios-e-validacao-na-pagina-no-aspnet
- Atributos na classe viram regras no servidor e no navegador.
- Com erro, devolva a mesma página, preenchida.
- A conferência do navegador é gentileza; a do servidor é a que vale.
- Regra que depende do banco entra com AddModelError.

## o-que-e-blazor-e-os-modos-de-renderizacao
- Blazor monta a tela com componentes escritos em C#.
- Sem modo escolhido, a página é só HTML pronto.
- Server roda no servidor; WebAssembly, no navegador.
- Escolha por componente, e comece pelo mais leve.

## componentes-parametros-e-eventos-no-blazor
- Um arquivo .razor é um componente, e seu nome é a etiqueta.
- Parâmetros descem do pai; eventos sobem para ele.
- ChildContent recebe HTML de quem usa.
- Testar um componente não precisa de navegador.

## estado-e-formularios-no-blazor
- EditForm valida com os mesmos atributos das classes.
- Estado de um componente mora nele; estado dividido, em um serviço.
- No modo Server, scoped dura a visita inteira.
- O que precisa sobreviver a um F5 vai para a URL ou para o banco.

## javascript-junto-com-blazor
- O C# chama JavaScript com IJSRuntime.
- Só funciona depois que o componente está na tela.
- Um arquivo .razor.js ao lado do componente fica isolado.
- No modo Server, cada chamada atravessa a rede.

## react-angular-ou-vue-com-api-aspnet
- O front é um projeto próprio, e conversa por HTTP.
- No mesmo endereço, não há CORS e o cookie funciona.
- Gere os tipos do TypeScript a partir do OpenAPI.
- Login com cookie, e nada de token no localStorage.

## logs-estruturados-com-serilog-no-aspnet
- Log estruturado guarda campos, e não só uma frase.
- O código usa ILogger; o Serilog cuida do destino.
- Uma linha por pedido vale mais que dez soltas.
- Nunca registre senha, token ou documento.

## logs-de-alto-desempenho-com-loggermessage-no-aspnet
- Um log desligado ainda gasta memória para montar os argumentos.
- Com [LoggerMessage], o compilador gera o código.
- O nível é conferido antes de qualquer gasto.
- Vale onde o código roda milhares de vezes por segundo.

## metricas-no-dotnet
- Métrica é um número somado ao longo do tempo.
- Counter só sobe; UpDownCounter sobe e desce; Histogram mede a distribuição.
- O ASP.NET já publica várias sem você pedir.
- Etiquetas precisam ter poucos valores possíveis.

## rastreamento-com-opentelemetry-no-dotnet
- Um rastro junta tudo que aconteceu em um pedido.
- Cada etapa é um span; no .NET, uma Activity.
- ASP.NET, HttpClient e banco já criam os seus.
- Você acrescenta só as etapas do negócio.

## health-checks-no-aspnet
- Vivo e pronto são perguntas diferentes.
- Vivo não olha o banco; pronto olha.
- Errar isso faz a plataforma reiniciar tudo à toa.
- A resposta detalhada não é pública.

## diagnostico-dotnet-counters-dump-e-trace
- counters mostra os números vitais, ao vivo.
- trace mostra onde o tempo foi gasto.
- gcdump mostra o que ocupa a memória.
- dump é uma foto completa, com os dados dentro.

## o-que-e-o-aspire
- O Aspire liga todos os pedaços com um comando.
- Você descreve os pedaços em código, no AppHost.
- Vem com um painel de logs, métricas e rastros.
- É para a sua máquina; publicar é opcional.

## apphost-subir-tudo-com-um-comando-no-aspnet
- Cada pedaço é uma linha no AppHost.
- WithReference entrega o endereço de um ao outro.
- WaitFor segura a partida até o outro estar bem.
- Nada de porta ou senha escrita na API.

## painel-e-integracoes-do-aspire
- O painel junta registros, métricas e rastros.
- Clique em um pedido lento e veja onde ele parou.
- A linha de comando mostra o mesmo, em texto.
- Integrações trazem o outro lado já configurado.

## medir-com-benchmarkdotnet
- Medir com um cronômetro comum engana.
- O BenchmarkDotNet aquece, repete e faz a estatística.
- Olhe também a coluna da memória.
- Rode sempre em Release, com a máquina sossegada.

## achar-o-gargalo-de-uma-api-aspnet
- Comece por um número, e não por um palpite.
- Em APIs, o culpado quase sempre é o banco.
- Mude uma coisa por vez, e meça de novo.
- Olhe o p95, e não a média.

## menos-alocacoes-mais-velocidade-no-dotnet
- Criar objetos é barato; recolher muitos, não.
- Span corta um texto sem copiar.
- Reaproveite vetores grandes em vez de criar.
- Só mexa no caminho que a medição apontou.

## comparar-formas-de-montar-texto-e-listas-no-dotnet
- Um texto nunca muda; somar cria outro.
- Em laço, use StringBuilder ou string.Join.
- Fora de laço, use o cifrão e siga a vida.
- Diga o tamanho da lista, se você já sabe.

## compressao-e-http-3-no-aspnet
- Texto comprime muito; imagem e vídeo, não.
- Se há um proxy na frente, deixe a compressão com ele.
- HTTP/2 leva vários pedidos em uma conexão só.
- HTTP/3 sofre menos em rede ruim.

## consultas-rapidas-compiladas-e-projetadas-no-dotnet
- Projetar com Select costuma ser o maior ganho.
- Só leitura? AsNoTracking.
- Consulta compilada poupa o trabalho de traduzir.
- Pagine sempre; nunca traga a tabela toda.

## pool-threads-presas-e-assincrono-de-ponta-a-ponta-no-dotnet
- Cada espera parada prende uma thread.
- O pool cria threads novas devagar, de propósito.
- Sintoma clássico: tudo lento, e processador baixo.
- A cura é await do começo ao fim.

## native-aot-em-uma-api-no-dotnet
- A API vira um executável do sistema, sem .NET instalado.
- Parte em milissegundos e usa menos memória.
- O JSON precisa de um contexto gerado na compilação.
- Controllers e várias bibliotecas ficam de fora.

## publicar-uma-api-aspnet
- dotnet publish junta tudo que é preciso em uma pasta.
- O servidor não precisa do código nem do SDK.
- A porta e os segredos vêm de fora, por variáveis.
- A mesma pasta serve para teste e para produção.

## dockerfile-para-aspnet
- Uma etapa compila, outra só carrega o resultado.
- Copie o .csproj antes do resto, para aproveitar o cache.
- A API escuta na porta 8080 dentro da imagem.
- Rode com o usuário app, e nunca como root.

## imagem-sem-dockerfile-com-dotnet-publish
- Um comando cria a imagem a partir do projeto.
- Não precisa de Dockerfile, nem de Docker ligado.
- As escolhas viram linhas no .csproj.
- Use Dockerfile quando precisar instalar algo.

## docker-compose-para-api-e-banco-em-dotnet
- Um arquivo descreve a API, o banco e a rede.
- Um container chama o outro pelo nome do serviço.
- depends_on sozinho não espera o banco ficar pronto.
- O volume guarda os dados quando o container some.

## integracao-e-entrega-continuas-com-github-actions-no-dotnet
- Todo pull request compila, testa e confere o estilo.
- Só o que passou em tudo é entregue.
- A imagem leva o código do commit como etiqueta.
- Trave as versões das bibliotecas com o arquivo de lock.

## aspnet-em-um-servidor-linux-com-nginx
- O Nginx cuida do HTTPS e repassa para a API.
- O systemd liga a API no boot e a levanta se cair.
- A API só escuta no próprio computador.
- Sem UseForwardedHeaders, ela acha que todos usam HTTP.

## aspnet-no-kubernetes
- O Deployment mantém o número de cópias que você pediu.
- As sondas usam /vivo e /pronto.
- Dê limite de memória; o .NET o respeita.
- Várias cópias precisam dividir chaves e cache.

## aspnet-no-azure
- App Service é o caminho mais direto para uma API.
- Container Apps recebe uma imagem e vai até zero.
- Troque de versão por um slot, e não por cima.
- Identidade gerenciada dispensa senha de banco.

## aspnet-na-aws
- Com uma imagem pronta, o caminho direto é o ECS Express Mode.
- O App Runner não aceita clientes novos desde abril de 2026.
- A API prova quem é por uma função do IAM, sem chave.
- Segredos ficam no Secrets Manager.

## dotnet-serverless-azure-functions-e-lambda
- Você escreve um método; a nuvem o liga quando há trabalho.
- Parado, não custa. Na primeira chamada, demora um pouco.
- No Azure, use o modelo isolado: o antigo acabou em 2026.
- Não guarde nada na memória entre uma chamada e outra.

## iis-e-servidores-windows-no-dotnet
- Instale o Hosting Bundle antes de tudo.
- O pool de aplicativos fica em "Sem código gerenciado".
- O app_offline.htm libera os arquivos para trocar a versão.
- Erro 500.30 é a API que não conseguiu ligar.

## configuracao-por-ambiente-e-feature-flags-no-dotnet
- O programa é um só; a configuração muda por ambiente.
- Um interruptor separa publicar de ligar.
- Ligue para poucos, olhe, e aumente.
- Interruptor velho precisa ser apagado.

## atualizar-a-versao-do-dotnet
- Sai uma versão por ano, em novembro.
- As pares têm três anos de suporte; as ímpares, dois.
- Sem suporte, não há correção de segurança.
- Mude uma linha, leia os avisos, rode os testes.

## migrar-do-dotnet-framework
- O .NET Framework 4.8 só roda em Windows e não evolui mais.
- Ele continua recebendo correções: não há incêndio.
- Comece pelas bibliotecas, e termine pela web.
- Troque rota por rota, com um proxy na frente.

## checklist-de-producao-do-aspnet
- Confira antes de abrir, e a cada mudança grande.
- Um pequeno roteiro testa o que dá para testar.
- Ter backup é pouco: é preciso já ter restaurado um.
- Combine quem atende quando algo cair.

## projeto-lista-de-tarefas-com-aspnet
- Um projeto pequeno que usa quase tudo que você viu.
- Comece pelas regras no papel, e só depois o código.
- Cada rota devolve o código HTTP certo.
- Um teste percorre o caminho inteiro.

## projeto-encurtador-de-links-em-csharp
- Um código curto aponta para um endereço comprido.
- Sorteie o código, e deixe o banco garantir que é único.
- Redirecione com 302 para conseguir contar as visitas.
- Só aceite http e https, e cuide do abuso.

## projeto-loja-com-pagamento-e-estoque-em-csharp
- O estoque diminui com uma condição, em um só comando.
- Uma chave por compra evita cobrar duas vezes.
- Quem confirma o pagamento é o aviso da empresa de cartão.
- Não pagou em trinta minutos? O item volta à prateleira.

## projeto-chat-em-tempo-real-com-signalr
- O servidor empurra a mensagem, sem ninguém perguntar.
- Cada sala é um grupo.
- Guarde antes de avisar: quem chega depois vê o histórico.
- O nome vem do login, e nunca da mensagem.

## ia-no-dotnet-microsoft-extensions-ai
- IChatClient é a mesma interface para vários modelos.
- Trocar de fornecedor muda uma linha.
- O modelo pede uma ferramenta; quem executa é você.
- Trate a resposta como texto de um desconhecido.

## busca-por-significado-com-vetores-em-csharp
- Um vetor é uma lista de números que representa o sentido.
- Textos de sentido parecido ficam com números parecidos.
- A semelhança é medida pelo ângulo entre os dois.
- Junte com a busca por palavra: cada uma acha o que a outra perde.

## servidor-mcp-em-csharp
- MCP é um padrão para ligar assistentes a ferramentas.
- Cada método com [McpServerTool] vira uma ferramenta.
- Por terminal, para uso local; por HTTP, para uma equipe.
- A descrição é lida pelo modelo: escreva para ele.

## o-que-estudar-para-vagas-de-back-end-dotnet
- C#, ASP.NET Core, SQL e Git vêm antes de tudo.
- Um projeto no ar vale mais que dez certificados.
- SQL é o que mais falta, e o que mais aparece.
- Leia dez anúncios e conte as palavras que se repetem.

## perguntas-de-entrevista-de-csharp-e-aspnet
- Responda curto, e depois dê um exemplo seu.
- "Não sei, e faria assim para descobrir" é boa resposta.
- As de banco e de async são as que mais derrubam.
- Pergunte também: entrevista tem dois lados.

## ler-codigo-e-contribuir-com-o-ecossistema-dotnet
- O código do .NET e do ASP.NET está no GitHub.
- Leia com uma pergunta na mão, e não do começo ao fim.
- A primeira contribuição pode ser uma frase da documentação.
- Converse antes de escrever código.

## cheat-sheet-de-csharp
- Página para consultar, e não para ler de uma vez.
- Todo o código daqui compila no .NET 10.
- Na dúvida entre duas formas, use a primeira.
- Cada assunto tem um artigo próprio na trilha.

## cheat-sheet-de-linq
- Quase todos só rodam quando alguém lê o resultado.
- ToList, Count, First e foreach fazem rodar.
- First quebra se não achar; FirstOrDefault devolve nulo.
- No EF Core, a mesma linha vira SQL.

## cheat-sheet-de-colecoes-do-dotnet
- Na dúvida, List.
- Procura por chave o tempo todo? Dictionary.
- Só quer saber se está lá? HashSet.
- Receba a interface mais simples que servir.

## cheat-sheet-de-async-em-csharp
- await do começo ao fim, sem .Result.
- Receba e repasse o CancellationToken.
- async void só em eventos de tela.
- WhenAll para juntar; semáforo para limitar.

## cheat-sheet-de-csharp-versao-por-versao
- A versão do C# vem junto com a do .NET.
- Código antigo continua compilando no novo.
- O .NET Framework para no C# 7.3.
- Não force uma versão maior que a do seu .NET.

## cheat-sheet-de-aspnet
- Antes do Build, você registra serviços.
- Depois do Build, você monta a fila de peças e as rotas.
- A ordem das peças importa.
- 400 é formato, 401 é quem, 403 é pode, 409 é conflito.

## cheat-sheet-de-ef-core
- Select com o que precisa, e não a entidade inteira.
- AsNoTracking quando for só ler.
- ToListAsync por último.
- Olhe o SQL: LogTo ou ToQueryString.

## cheat-sheet-da-cli-dotnet
- dotnet run arquivo.cs roda sem projeto.
- dotnet watch recarrega a cada mudança.
- --list-sdks mostra o que há na máquina.
- Todo comando aceita -h.

## erros-comuns-do-compilador-e-do-aspnet
- Conserte o primeiro erro da lista, e compile de novo.
- O número entre parênteses é a linha e a coluna.
- Procure pelo código: CS e quatro números.
- No ASP.NET, a resposta está no terminal, e não no navegador.

## glossario-de-dotnet
- C# é a linguagem; .NET é onde ela roda.
- SDK compila; runtime só roda.
- Assembly é o .dll que saiu.
- Framework, Core e .NET são três épocas da mesma história.

## lavanderia-em-rede-o-desafio
- Comece pelo que não pode acontecer.
- Cada requisito vira um número ou um teste.
- O projeto tem API, banco, fila e um avisador separado.
- Todo código e toda medida destas páginas foram executados.

## lavanderia-em-rede-arquitetura-limpa
- O domínio não conhece ninguém.
- A aplicação diz o que precisa, em interfaces.
- A infraestrutura cumpre, com banco e fila.
- Um teste quebra se alguém furar a regra.

## lavanderia-em-rede-o-dominio-e-as-regras
- Um pedido errado não chega a existir.
- Dinheiro é um tipo, e recusa fração de centavo.
- Falha esperada é uma resposta, e não uma exceção.
- O pedido anota o que aconteceu, e outro conta.

## lavanderia-em-rede-banco-concorrencia-e-dinheiro
- Ler e depois gravar deixa um buraco no meio.
- Um UPDATE com a condição dentro não tem buraco.
- O banco recusa a chave repetida e a lotação impossível.
- O filtro por dono fica no contexto, e não em cada consulta.

## lavanderia-em-rede-a-api-e-a-seguranca
- Rota nova já nasce exigindo login.
- Quem é a pessoa vem do crachá, e nunca do corpo.
- Login errado demora o mesmo tanto, com ou sem conta.
- Cada falha do domínio tem o seu número HTTP.

## lavanderia-em-rede-outbox-fila-e-avisos
- O recado é gravado na mesma transação do pedido.
- O mensageiro só risca da lista depois que a fila confirma.
- A fila pode entregar duas vezes: conte com isso.
- O avisador lembra do que já avisou.

## lavanderia-em-rede-desempenho-medido
- Meça antes, mude uma coisa, meça de novo.
- O maior ganho veio de perguntar menos ao banco.
- A ordem de dois comandos mudou o resultado quase três vezes.
- Os números valem para esta máquina; a comparação, para a sua também.

## lavanderia-em-rede-testes-e-entrega
- O teste usa um PostgreSQL de verdade.
- Estrague o código: se nada falhar, o teste não vigia.
- A imagem pronta também se testa.
- Passou na sua máquina não quer dizer que roda no contêiner.
