## o-que-e-o-swift
- Swift é a linguagem de programação da Apple, gratuita e de código aberto desde 2015.
- O compilador confere o código e aponta enganos antes de o aplicativo existir.
- Um valor que pode faltar é marcado no tipo, e você é obrigado a tratar a falta.
- Swift é a língua; SwiftUI é a ferramenta de telas; Xcode é o programa onde se trabalha.
- Esta trilha usa o Swift 6.4, o mesmo que vem no Xcode 27.

## onde-o-swift-e-usado
- O uso mais comum é aplicativo para os aparelhos da Apple.
- As regras de negócio podem ser as mesmas no iPhone, no iPad, no Mac e no relógio.
- No servidor, o Swift roda em Linux, com ferramentas como Vapor e Hummingbird.
- Há kits oficiais para Android, navegador e chips pequenos, com ecossistema menor.
- A tela não acompanha: SwiftUI e UIKit só existem nas plataformas da Apple.

## swift-e-objective-c
- Objective-C é a linguagem que fez os aplicativos do iPhone antes do Swift.
- As duas podem conviver no mesmo projeto, arquivo por arquivo.
- Um cabeçalho de ponte mostra as classes antigas ao código Swift.
- A marca @objc mostra código Swift ao lado antigo.
- Para projeto novo, use Swift; aprenda a ler Objective-C, não a escrever.

## como-o-swift-vira-programa
- O swiftc lê o texto, confere os tipos e gera instruções do processador.
- Nenhum intérprete acompanha o aplicativo: ele já sai pronto.
- No meio do caminho, o código passa por uma linguagem interna chamada SIL.
- O modo de desenvolvimento compila rápido; o de publicação gera código mais veloz.
- No iPhone, o resultado vira um pacote .app, assinado antes de ser instalado.

## xcode-e-o-que-e-preciso-ter
- O Xcode é o programa da Apple onde se escreve, testa e publica o aplicativo.
- O Xcode 27 pede um Mac com processador da Apple e macOS 26.6 ou mais novo.
- A linguagem pode ser aprendida em qualquer computador, sem Mac.
- Rodar no seu próprio iPhone é gratuito, com validade de sete dias por instalação.
- Publicar na App Store exige a assinatura anual do programa da Apple.

## swift-playgrounds
- O aplicativo Swift Playground ensina a programar no iPad e no Mac, de graça.
- Ele também cria aplicativos de verdade, com SwiftUI.
- Dentro do Xcode, a macro #Playground roda um trecho e mostra os valores ao lado.
- O aplicativo costuma ficar atrás do Xcode nas novidades do sistema.
- Quando a ideia deu certo, leve o código para um projeto comum.

## o-primeiro-programa-em-swift
- O print escreve uma linha na tela preta do terminal.
- Num arquivo chamado main.swift, as ordens rodam de cima para baixo.
- O readLine espera a pessoa digitar e devolve um texto, que pode faltar.
- O swift package init cria uma pasta de projeto pronta para rodar.
- Em um aplicativo, quem marca o começo é a palavra @main.

## estrutura-de-um-projeto-no-xcode
- Um projeto novo tem dois arquivos de código, uma pasta de imagens e o arquivo do projeto.
- O arquivo com @main é o ponto de partida do aplicativo.
- O arquivo .xcodeproj guarda as configurações e é cuidado pelo Xcode.
- Target é um produto que o projeto gera; scheme é a receita para rodá-lo.
- O bundle identifier é o nome único do aplicativo no mundo inteiro.

## simulador-e-iphone-de-verdade-em-swift
- O simulador é um iPhone de mentira que roda numa janela do Mac.
- No Xcode 27, simuladores e aparelhos de verdade ficam no programa Device Hub.
- O simulador usa a força do Mac: ele não serve para medir velocidade.
- No aparelho de verdade é preciso ligar o Modo de Desenvolvedor e assinar o aplicativo.
- Com conta gratuita, a instalação vence em sete dias.

## swift-fora-do-mac
- Linguagem, biblioteca padrão, pacotes e testes funcionam em Linux e Windows.
- No Linux e no Mac, o Swiftly instala e troca versões do Swift.
- SwiftUI, UIKit e o Xcode não existem fora do Mac.
- As regras do aplicativo podem ser escritas e testadas em um pacote, sem Mac.
- Para gerar e publicar o aplicativo de iPhone, um Mac é necessário, próprio ou alugado.

## ler-as-mensagens-do-compilador-em-swift
- Leia primeiro o arquivo, a linha e a frase depois de error.
- Resolva o primeiro erro e compile de novo; os outros costumam ser eco dele.
- Erro impede o programa de existir; aviso deixa passar e quase sempre tem razão.
- A nota explica o motivo e muitas vezes sugere o conserto.
- Erro de compilação é diferente de queda, que só acontece com o programa rodando.

## let-e-var-em-swift
- let cria um nome que recebe um valor só.
- var cria um nome que pode receber outros valores depois.
- Comece com let e troque para var quando precisar mudar.
- Com lista e struct, let trava também o conteúdo.
- Com classe, let trava só o nome: o objeto por dentro ainda muda.

## inferencia-de-tipos-em-swift
- Todo valor tem um tipo, escrito por você ou descoberto pelo compilador.
- O tipo é decidido na compilação e não muda depois.
- Número com ponto vira Double; sem ponto, vira Int.
- Lista vazia e nil precisam que você escreva o tipo.
- Funções exigem o tipo dos parâmetros e do retorno.

## tipos-basicos-e-conversoes-em-swift
- Int guarda inteiros, Double guarda números com casas, Bool guarda sim ou não.
- Dividir dois Int joga fora a parte quebrada.
- O Swift não converte sozinho: você escreve Double(x) ou Int(x).
- Int(12.9) corta e dá 12; para arredondar, use rounded().
- Conta que não cabe no tipo derruba o programa, em vez de dar número errado.

## strings-e-caracteres-em-swift
- Aspas criam um texto, e a barra com parênteses põe um valor dentro dele.
- Um caractere é o que a pessoa vê como uma letra, mesmo que use vários bytes.
- count conta caracteres, e não bytes.
- A posição em um texto é um String.Index, e não um número inteiro.
- Para buscar ignorando acento e maiúscula, use localizedStandardContains.

## tuplas-em-swift
- Uma tupla junta dois ou mais valores entre parênteses.
- Cada valor pode ter nome, e o nome deixa a leitura clara.
- O uso mais comum é devolver dois resultados de uma função.
- O sublinhado ignora o valor que não interessa.
- Se o grupo circula pelo aplicativo, crie uma struct.

## numeros-dinheiro-e-decimal-em-swift
- Double guarda aproximações, porque conta em base dois.
- Decimal conta em base dez e serve para dinheiro.
- Crie Decimal a partir de texto ou de centavos inteiros, e nunca de um número com ponto.
- Formate com o idioma da pessoa; não monte a vírgula na mão.
- Dividir dinheiro sobra centavo, e alguém precisa decidir com quem ele fica.

## datas-e-fusos-horarios-em-swift
- Date é um instante no tempo, sem fuso e sem formato.
- Calendar faz as contas de dia, mês e ano.
- Somar um dia não é somar 24 horas.
- Para mostrar, use formatted; para guardar e enviar, use o formato ISO 8601.
- Aniversário e dia de rega são dias do calendário, e não instantes.

## expressoes-regulares-em-swift
- Uma expressão regular descreve o formato do que você procura.
- No Swift ela fica entre barras, e o compilador confere se está bem escrita.
- Os grupos com nome viram campos com tipo no resultado.
- O RegexBuilder escreve a mesma ideia em palavras, linha por linha.
- Para trocar ou cortar texto fixo, os métodos comuns bastam.

## if-guard-e-switch-em-swift
- if escolhe um caminho conforme uma pergunta de sim ou não.
- guard barra o que não serve logo na entrada e deixa o resto reto.
- switch compara um valor com vários casos e exige que todos sejam tratados.
- No Swift, um caso do switch não escorrega para o seguinte.
- A condição precisa ser um Bool; número não vale como verdadeiro ou falso.

## repeticoes-e-intervalos-em-swift
- for in percorre uma lista ou um intervalo, um item por vez.
- 1...5 inclui o cinco; 0..<5 para antes dele.
- stride conta com passo, para a frente ou para trás.
- while repete enquanto a pergunta der verdadeiro.
- repeat while faz uma vez antes de perguntar.

## casamento-de-padroes-em-swift
- Um padrão descreve o formato de um valor, e não só um valor exato.
- Intervalos, tuplas, tipos e enums podem ser casos do switch.
- let dentro do caso tira o pedaço e dá um nome a ele.
- where acrescenta uma condição ao caso.
- if case e for case usam os mesmos padrões fora do switch.

## rotulos-break-e-continue-em-swift
- break encerra a repetição inteira.
- continue pula para a próxima volta.
- Um rótulo dá nome ao laço, para break e continue saberem de qual sair.
- Dentro de um switch, break sai do switch, e não do laço em volta.
- Uma função com return quase sempre substitui o rótulo com vantagem.

## if-e-switch-como-expressoes-em-swift
- Um if ou um switch pode ficar do lado direito do igual.
- Cada caminho tem uma expressão só, e todos dão o mesmo tipo.
- O else é obrigatório, porque sempre precisa sair um valor.
- Também funcionam como retorno de função, sem a palavra return.
- O operador ternário serve para escolhas curtas, de uma linha.

## funcoes-e-rotulos-de-argumento-em-swift
- Uma função dá nome a um trabalho e pode devolver um resultado.
- Cada parâmetro pode ter dois nomes, um para quem chama e outro para dentro.
- O sublinhado dispensa o nome na chamada.
- Os rótulos fazem parte do nome da função.
- O parâmetro é uma constante: a função não muda o valor que recebeu.

## valores-padrao-e-parametros-variaveis-em-swift
- Um valor padrão é usado quando quem chama não diz nada.
- Deixe os parâmetros com padrão no fim da lista.
- O valor padrão é calculado a cada chamada, e não uma vez só.
- Três pontos depois do tipo aceitam zero ou mais valores.
- Uma lista pronta não entra em parâmetro variável; ofereça também uma versão com array.

## parametros-inout-em-swift
- Por padrão, a função recebe um valor que não pode mudar.
- Com inout, ela altera a variável de quem chamou.
- O sinal & na chamada avisa que a variável pode voltar diferente.
- Só entra var; constante e conta pronta não servem.
- Duas partes não podem mexer na mesma variável ao mesmo tempo.

## closures-em-swift
- Uma closure é uma função sem nome, escrita entre chaves.
- Antes do in ficam os parâmetros; depois dele, o que fazer.
- Quando é o último argumento, ela pode ficar fora dos parênteses.
- $0 é o primeiro parâmetro, $1 é o segundo.
- Ela lembra das variáveis do lugar onde nasceu, e enxerga as mudanças delas.

## closures-que-escapam-em-swift
- Uma closure que não escapa é usada antes de a função terminar.
- A que escapa é guardada e chamada depois que a função já voltou.
- A marca @escaping no parâmetro avisa quem chama.
- Numa closure que escapa, o uso de propriedades de uma classe pede self escrito.
- Closures guardadas em propriedades e listas escapam sempre.

## modulos-e-controle-de-acesso-em-swift
- Um módulo é um conjunto de arquivos compilados juntos, como um aplicativo ou uma biblioteca.
- Sem escrever nada, tudo é internal, visível dentro do módulo.
- private esconde dentro do próprio tipo; public mostra para outros módulos.
- private(set) deixa todos lerem e só o dono mudar.
- Esconder o que pode mudar permite reformar sem quebrar os outros.

## defer-em-swift
- O bloco defer roda quando o trecho em volta termina.
- Ele roda por qualquer saída, seja return, erro ou fim normal.
- Vários defer rodam na ordem inversa em que foram escritos.
- Um defer que não chegou a ser lido não roda.
- Escreva o defer logo depois de abrir ou ligar o recurso.

## o-que-e-um-optional-em-swift
- Um optional tem um valor dentro ou tem nil, que é a falta de valor.
- A interrogação faz parte do tipo, e String? não é a mesma coisa que String.
- O compilador obriga a olhar dentro antes de usar.
- Um tipo sem interrogação nunca está vazio.
- Por dentro, é um enum com dois casos, none e some.

## if-let-e-guard-let-em-swift
- if let abre o optional e usa o valor só dentro das chaves.
- guard let abre o optional e deixa o valor disponível até o fim da função.
- if let nome, sem o igual, reaproveita o mesmo nome.
- Várias caixas podem ser abertas juntas, separadas por vírgula.
- Se uma falhar, nenhuma vale, e o else é executado.

## encadeamento-opcional-e-valor-padrao-em-swift
- O sinal ?. continua se houver valor e devolve nil se não houver.
- O resultado de uma cadeia com ?. é sempre um optional.
- O ?? escolhe um valor reserva quando o da esquerda é nil.
- O lado direito do ?? só é calculado se for preciso.
- Um reserva mal escolhido esconde o problema em vez de resolver.

## o-perigo-da-exclamacao-em-swift
- A exclamação abre o optional sem olhar.
- Se estiver vazio, o aplicativo fecha na hora.
- A mesma promessa existe em try! e em as!.
- Um tipo com exclamação, como String!, é um optional que se abre sozinho.
- Quase sempre há um guard let que resolve com uma linha a mais.

## map-e-flatmap-em-optionals-em-swift
- map aplica uma transformação ao valor de dentro, se houver.
- Se a caixa estiver vazia, map devolve nil sem chamar a transformação.
- Use flatMap quando a transformação também devolve um optional.
- compactMap percorre uma lista e descarta os nil.
- Se a leitura ficar difícil, um if let diz a mesma coisa.

## optionals-em-propriedades-em-swift
- Um campo com interrogação obriga todo mundo que o usa a tratar a falta.
- Marque como optional só o que pode faltar de verdade.
- Uma var optional já nasce com nil sem você escrever.
- Campos que só fazem sentido juntos pedem um tipo próprio.
- Quando os campos se excluem, um enum impede combinações sem sentido.

## conversoes-que-podem-falhar-em-swift
- Um init? é um construtor que pode responder que não dá.
- as? tenta tratar o valor como outro tipo e devolve um optional.
- try? transforma um erro em nil e joga fora o motivo.
- Um enum com rawValue ganha de graça um construtor que pode falhar.
- Se quem chama precisa do motivo, use throws no lugar de nil.

## array-set-e-dictionary-em-swift
- Array guarda itens em ordem e aceita repetidos.
- Set guarda itens únicos, sem ordem, e responde rápido se algo está lá.
- Dictionary guarda pares de chave e valor.
- Ler uma chave do dicionário devolve um optional.
- A ordem de Set e Dictionary muda de uma execução para outra.

## map-filter-e-reduce-em-swift
- map transforma cada item e devolve uma lista do mesmo tamanho.
- filter fica só com os itens que passam na pergunta.
- reduce junta tudo em um valor só.
- compactMap descarta os vazios e flatMap junta listas de listas.
- Nenhum deles muda a lista original.

## ordenar-agrupar-e-juntar-em-swift
- sorted devolve uma lista nova; sort muda a lista que você tem.
- Para dois critérios, compare tuplas.
- Texto com acento precisa de comparação do idioma.
- Dictionary(grouping:) separa a lista em grupos por uma chave.
- zip anda com duas listas ao mesmo tempo e para na mais curta.

## hashable-equatable-e-comparable-em-swift
- Equatable permite usar o sinal de igual duplo.
- Hashable permite entrar em um Set e ser chave de dicionário.
- Comparable permite usar menor e maior, e ordenar sem dizer como.
- Em structs e enums, o compilador escreve a igualdade por você.
- Itens iguais precisam ter o mesmo hash, sempre.

## colecoes-preguicosas-em-swift
- lazy adia o trabalho de map e filter até alguém pedir o item.
- Vale a pena quando você só precisa de alguns resultados.
- Não cria listas temporárias entre uma etapa e outra.
- O resultado não é guardado, e pedir duas vezes calcula duas vezes.
- Para fixar o resultado, transforme em Array.

## fatias-de-colecoes-em-swift
- Uma fatia é uma vista de um pedaço da coleção, sem copiar os itens.
- As posições da fatia são as mesmas da lista original.
- Use startIndex ou first, e nunca o zero fixo, em uma fatia.
- prefix e suffix nunca passam do limite; colchetes com intervalo passam.
- Para guardar, transforme em Array ou String.

## filas-e-pilhas-em-swift
- Na pilha, o último que entra é o primeiro que sai.
- Na fila, o primeiro que entra é o primeiro que sai.
- Um Array é uma ótima pilha, com append e popLast.
- Um Array é uma fila ruim, porque tirar do começo empurra todos os outros.
- O Deque, do pacote swift-collections, é rápido nas duas pontas.

## criar-a-sua-propria-sequencia-em-swift
- Quem funciona no for in é quem segue o protocolo Sequence.
- O iterador tem um método só, next, que devolve o próximo ou nil.
- Ao seguir Sequence, o tipo ganha map, filter, prefix e muitos outros.
- Uma sequência pode não ter fim, desde que alguém pare de pedir.
- Para casos curtos, sequence(first:next:) dispensa criar um tipo.

## structs-em-swift
- Uma struct junta valores que pertencem à mesma coisa e dá um nome ao conjunto.
- Ela guarda dados, as propriedades, e sabe fazer coisas, os métodos.
- O construtor com todos os campos vem de graça.
- Ao passar uma struct adiante, o outro recebe uma cópia.
- No Swift, quase todo tipo seu começa como struct.

## construtores-e-inicializacao-em-swift
- O init prepara a instância e precisa preencher todos os campos.
- Structs ganham um construtor pronto; classes, não.
- Escrever um init dentro da struct faz o pronto desaparecer.
- Um init escrito numa extensão convive com o pronto.
- Em classes, os campos da filha são preenchidos antes de chamar o init da mãe.

## metodos-que-modificam-em-swift
- Num tipo de valor, um método comum não pode mudar a própria instância.
- A palavra mutating libera a mudança e avisa quem lê.
- Um método mutating só pode ser chamado em uma var.
- Mudar um item de uma lista exige mexer pela posição, e não pela cópia do for.
- Classes não usam mutating.

## classes-em-swift
- Uma classe cria objetos, e a variável guarda o endereço do objeto.
- Copiar a variável não copia o objeto: os dois nomes veem o mesmo.
- Três iguais perguntam se é o mesmo objeto; dois perguntam se o conteúdo é igual.
- O deinit roda quando ninguém mais usa o objeto.
- Classes podem herdar de outra; structs, não.

## struct-ou-classe-em-swift
- Struct é valor: cada um tem a sua cópia.
- Classe é referência: todos olham para o mesmo objeto.
- Pergunte se a mudança feita aqui deve aparecer lá.
- Comece por struct e troque quando houver motivo.
- Um projeto comum tem muitas structs e poucas classes.

## enums-com-valores-associados-em-swift
- Um enum lista as possibilidades, e o valor é sempre uma delas.
- Cada caso pode carregar os seus próprios dados.
- O switch abre o caso e exige resposta para todos.
- rawValue é um valor fixo por caso, útil para arquivos e servidores.
- Um enum bem feito torna impossível escrever uma combinação sem sentido.

## propriedades-e-observadores-em-swift
- Uma propriedade armazenada guarda um valor na memória.
- Uma propriedade calculada faz a conta a cada leitura e não guarda nada.
- willSet e didSet rodam antes e depois de cada troca de valor.
- lazy var faz a conta no primeiro uso e guarda o resultado.
- Os observadores não rodam enquanto o init está preenchendo os campos.

## extensions-em-swift
- Uma extensão acrescenta métodos e contas a um tipo pronto.
- Funciona com tipos seus, do Swift e da Apple.
- Ela não pode guardar dados novos.
- Também serve para dizer que o tipo segue um protocolo.
- Dentro do projeto, ajuda a separar um arquivo grande por assunto.

## propriedades-estaticas-em-swift
- static põe o valor no tipo, e existe um só para todas as instâncias.
- Acessa-se pelo nome do tipo, como Planta.limite.
- Um static let é criado no primeiro uso, uma única vez.
- No modo Swift 6, um static var solto não compila sem proteção.
- Um singleton é prático e dificulta testes; receba-o de fora quando puder.

## subscripts-em-swift
- Um subscript define o que acontece quando alguém escreve colchetes.
- Pode ler, ler e escrever, e receber mais de um valor.
- Um tipo pode ter vários, desde que os parâmetros sejam diferentes.
- Um subscript com rótulo deixa claro que o acesso é especial.
- Use quando a leitura for uma busca simples e óbvia.

## tipos-aninhados-em-swift
- Um tipo pode ser declarado dentro de outro.
- De fora, o nome completo usa ponto, como Planta.Porte.
- De dentro, o nome curto basta.
- Evita nomes compridos e choques entre tipos de nome igual.
- O tipo de dentro não enxerga os campos de uma instância do de fora.

## key-paths-em-swift
- Um key path aponta para uma propriedade, sem apontar para uma instância.
- Escreve-se com barra invertida, o tipo e o caminho.
- Ele pode ser guardado, passado a uma função e usado mais tarde.
- Onde cabe uma função que lê um campo, cabe o key path.
- Os que permitem escrita também servem para alterar o campo.

## heranca-e-final-em-swift
- Só classes herdam, e cada uma tem uma mãe só.
- A filha recebe tudo da mãe e pode substituir com override.
- super chama a versão da mãe.
- final proíbe herdar da classe ou substituir um método.
- Em código novo, protocolos e composição quase sempre servem melhor.

## composicao-no-lugar-de-heranca-em-swift
- Compor é ter uma parte; herdar é ser uma versão de outra coisa.
- As partes são pequenas, trocáveis e testadas sozinhas.
- Características independentes combinam sem multiplicar classes.
- Uma closure ou um protocolo servem de encaixe entre as partes.
- No SwiftUI, tudo é composição: telas dentro de telas.

## protocolos-em-swift
- Um protocolo diz o que um tipo precisa ter, sem dizer como.
- Structs, enums e classes podem seguir o mesmo protocolo.
- O compilador confere se nada faltou.
- Um tipo pode seguir vários protocolos ao mesmo tempo.
- Quem usa o protocolo não precisa saber qual é o tipo de verdade.

## programacao-orientada-a-protocolos-em-swift
- Uma extensão de protocolo dá métodos prontos a todos os que o seguem.
- O tipo escreve só o que é dele e ganha o resto.
- Structs e enums também ganham, sem herança nenhuma.
- Um método que está na lista de exigências pode ser substituído.
- Um método que só está na extensão não é substituído de verdade.

## generics-em-swift
- Um tipo genérico tem um espaço em branco, preenchido por quem usa.
- O compilador descobre o tipo pelo que você entrega.
- Depois de preenchido, o tipo é fixo e conferido como qualquer outro.
- Uma exigência com dois pontos diz o que o tipo precisa saber fazer.
- Array, Dictionary e Optional são genéricos.

## tipos-associados-em-swift
- Um protocolo pode ter um tipo em aberto, declarado com associatedtype.
- Cada tipo que segue o protocolo escolhe o seu.
- O compilador costuma descobrir a escolha pelos métodos escritos.
- O nome entre sinais, como em Fonte<Planta>, permite pedir um tipo certo.
- Sequence e Collection funcionam assim, com o tipo Element.

## some-e-any-em-swift
- some quer dizer um tipo só, que o compilador sabe e você não precisa dizer.
- any quer dizer uma caixa que aceita qualquer tipo que siga o protocolo.
- Uma lista com tipos diferentes precisa de any.
- some é mais rápido e guarda mais informação.
- Comece por some e troque por any quando os tipos variarem.

## property-wrappers-em-swift
- Um property wrapper guarda o campo por você e cuida de ler e escrever.
- Aplica-se com um arroba na frente da propriedade.
- wrappedValue é o valor que o resto do código vê.
- O cifrão dá acesso a uma segunda face, o projectedValue.
- @State, @Binding e @AppStorage do SwiftUI são feitos assim.

## macros-em-swift
- Uma macro recebe o seu código e devolve mais código, antes de compilar.
- As que começam com jogo da velha ficam no lugar de uma expressão ou declaração.
- As que começam com arroba acrescentam algo a um tipo ou função.
- Uma macro só acrescenta: nunca apaga nem altera o que você escreveu.
- Usar é simples; escrever uma exige um pacote separado e o swift-syntax.

## extensoes-com-condicoes-em-swift
- Uma extensão com where só vale para os tipos que cumprem a condição.
- Dois iguais exigem um tipo exato; dois-pontos exigem um protocolo.
- Um tipo pode seguir um protocolo só quando a parte de dentro também segue.
- É por isso que uma lista de Equatable é Equatable.
- Fora da condição, chamar o método não compila.

## result-builders-em-swift
- Um result builder junta as linhas soltas de um bloco em um valor só.
- É o que faz o SwiftUI aceitar vários itens sem vírgula nem return.
- buildBlock recebe todas as linhas; outros métodos tratam if e for.
- O if ali dentro é traduzido pelo builder, e não é o if como expressão.
- Usar é comum; escrever um próprio é raro.

## operadores-proprios-em-swift
- Um operador é uma função com nome de sinal.
- Você pode ensinar os sinais existentes aos seus tipos.
- Também pode criar sinais novos, dizendo em que ordem são resolvidos.
- Use só quando o significado for o mesmo da matemática.
- Operador demais deixa o código ilegível e a compilação lenta.

## throws-try-e-catch-em-swift
- throws na declaração avisa que a função pode falhar.
- throw interrompe a função e entrega o erro a quem chamou.
- try marca, em cada chamada, o ponto em que algo pode dar errado.
- do e catch tratam a falha; quem não trata passa adiante.
- O erro é um retorno comum, e não um salto caro como em outras linguagens.

## erros-proprios-e-erros-com-tipo-em-swift
- Qualquer tipo que siga o protocolo Error pode ser lançado.
- Um enum lista as falhas possíveis e carrega os detalhes de cada uma.
- LocalizedError permite escrever a frase que a pessoa vai ler.
- throws(Tipo) promete que só aquele tipo de erro sai dali.
- Em código de aplicativo, o throws sem tipo continua sendo o padrão.

## result-em-swift
- Result é um enum com dois casos, success e failure.
- Serve para guardar um resultado que será olhado mais tarde.
- get() devolve o valor ou lança o erro.
- Result { } transforma uma chamada com try em um valor.
- Com async e await, throws resolve quase tudo; Result ficou para casos próprios.

## precondition-assert-e-fatalerror-em-swift
- São para defeitos do programa, e não para problemas da vida real.
- assert só confere durante o desenvolvimento.
- precondition confere também na versão publicada.
- fatalError para sempre, sem pergunta.
- Na versão publicada, a mensagem do precondition se perde; a do fatalError fica.

## registro-de-logs-com-oslog-em-swift
- print só aparece com o aparelho ligado ao Xcode; o Logger fica registrado no sistema.
- Cada mensagem tem um assunto e um nível de gravidade.
- Textos variáveis são escondidos por padrão, para proteger a pessoa.
- O nível decide se a mensagem vai para o disco ou some da memória.
- Os registros são lidos no Xcode, no programa Console ou pelo comando log.

## tipos-de-valor-e-de-referencia-na-memoria-em-swift
- Um valor mora direto na variável; um objeto de classe mora longe, e a variável guarda o endereço.
- A pilha é rápida e se limpa sozinha quando a função acaba.
- O heap aceita dados de qualquer tamanho e duração, e custa mais.
- Array e String são valores por fora e guardam o conteúdo no heap.
- MemoryLayout mostra quantos bytes um tipo ocupa.

## contagem-automatica-de-referencias-arc-em-swift
- Cada objeto de classe tem um contador de quantos o seguram.
- Guardar o objeto em uma variável soma um; a variável sumir tira um.
- No zero, o deinit roda e a memória é devolvida na hora.
- Structs e enums não são contados; os objetos dentro deles são.
- Não há coletor de lixo nem pausa para limpeza.

## weak-unowned-e-ciclos-de-referencia-em-swift
- Dois objetos que se seguram formam um ciclo e nunca são apagados.
- weak não conta e vira nil quando o objeto some.
- unowned não conta e derruba o programa se o objeto já sumiu.
- O dono segura o filho com força; o filho aponta de volta com weak.
- O sinal do problema é um deinit que nunca aparece.

## copia-so-quando-muda-em-swift
- Copiar uma lista copia só um endereço; o conteúdo fica dividido.
- A cópia de verdade acontece quando um dos lados vai mudar.
- Se só um usa a lista, ela é alterada no lugar.
- Array, Dictionary, Set, String e Data funcionam assim.
- As suas structs não ganham isso sozinhas, e raramente precisam.

## closures-que-prendem-objetos-em-swift
- Uma closure segura com força os objetos que menciona.
- Se o objeto também guarda a closure, forma-se um ciclo.
- A lista entre colchetes muda como cada valor é capturado.
- weak self solta o objeto, e o guard let self o recupera só durante a execução.
- Closure que não escapa não precisa de nada disso.

## tipos-que-nao-podem-ser-copiados-em-swift
- O til em ~Copyable retira de um tipo a permissão de ser copiado.
- Passar adiante entrega o valor, e quem entregou não pode mais usar.
- borrowing empresta para leitura; consuming leva embora.
- Uma struct assim pode ter deinit, sem precisar ser classe.
- É ferramenta para recursos únicos, e não para dados comuns.

## inlinearray-e-span-em-swift
- InlineArray tem tamanho fixo e guarda os itens dentro do próprio valor.
- O tamanho faz parte do tipo e é conferido na compilação.
- Span é uma janela para ler itens de outro, sem copiar.
- O compilador não deixa a janela viver mais do que o dono.
- São para trechos que você mediu e que rodam muitas vezes.
