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

## funcoes-assincronas-em-swift
- async diz que a função pode parar no meio e continuar depois.
- await marca o ponto exato onde a parada pode acontecer.
- Enquanto uma função espera, o aplicativo segue respondendo ao toque.
- Dois awaits seguidos rodam um depois do outro, e não ao mesmo tempo.
- Uma função comum não chama uma async direto: é preciso abrir uma Task.

## task-thread-e-fila-em-swift
- Task é o trabalho a fazer; thread é quem executa; fila é onde o trabalho espera.
- O sistema mantém poucas threads, perto do número de núcleos do processador.
- Uma Task pode começar em uma thread e terminar em outra.
- Bloquear uma thread tira um trabalhador de todos os outros.
- A thread principal cuida da tela e precisa ficar livre.

## task-e-cancelamento-em-swift
- Task abre um trabalho que corre por fora e devolve um recibo.
- cancel é um pedido; o trabalho precisa olhar e decidir parar.
- Task.sleep e as buscas de rede já olham sozinhas e lançam erro.
- Em laços de conta, confira o pedido a cada volta.
- Jogar o recibo fora não cancela nada.

## async-let-e-taskgroup-em-swift
- async let serve para um número fixo de esperas, escritas uma a uma.
- TaskGroup serve para uma lista de tamanho qualquer.
- As tarefas filhas nunca vivem mais que a função que as criou.
- Os resultados de um grupo chegam na ordem em que terminam.
- Se uma filha falha e o erro sai do grupo, as outras são canceladas.

## asyncsequence-em-swift
- É uma sequência em que cada item pode demorar a chegar.
- for await espera o próximo item e segue quando ele aparece.
- O laço termina quando a sequência acaba, quando você dá break ou quando ela falha.
- map, filter e prefix funcionam nela sem esperar tudo chegar.
- Uma sequência que nunca acaba segura a tarefa até ser cancelada.

## continuations-em-swift
- Uma continuation é a função parada, guardada para ser acordada depois.
- Você a acorda com resume, passando o valor ou o erro.
- Cada continuation pede exatamente um resume: nem zero, nem dois.
- Sem nenhum, a tarefa espera para sempre; com dois, o aplicativo cai.
- Se a API já tem versão async, use-a e não escreva a ponte.

## asyncstream-em-swift
- De um lado, yield deixa um valor na caixa; do outro, for await o recolhe.
- finish fecha a caixa e encerra o laço.
- Os valores esperam guardados até alguém recolher.
- A política de espera decide o que jogar fora quando a caixa enche.
- Um AsyncStream é para um ouvinte só.

## prioridades-em-swift
- A prioridade é uma dica sobre urgência, e não uma promessa de ordem.
- userInitiated é para o que a pessoa pediu e está olhando.
- background é para o que ninguém está esperando.
- Tarefas filhas herdam a prioridade de quem as criou.
- Se algo urgente espera por algo lento, o lento sobe de prioridade.

## grand-central-dispatch-em-swift
- GCD é o sistema de filas da Apple, anterior ao async e await.
- Uma fila serial faz um trabalho por vez; a concorrente faz vários.
- async deixa o trabalho e segue; sync espera terminar.
- Chamar sync na própria fila trava ou derruba o aplicativo.
- Em código novo, prefira Task, actors e MainActor.

## actors-em-swift
- Um actor é parecido com uma classe, mas atende um trabalho por vez.
- Quem está fora precisa de await para falar com ele.
- Dentro dele, o código mexe nos campos sem await.
- O compilador recusa quem tenta mexer nos campos por fora.
- Ele protege contra corrida de dados, e não contra decisões velhas.

## reentrancia-em-actors-em-swift
- Durante um await, o ator atende outros pedidos.
- O que você conferiu antes do await pode não valer depois.
- Confira de novo depois de esperar, ou mude o estado antes.
- Guardar a Task em andamento evita fazer o mesmo trabalho duas vezes.
- Um trecho sem await dentro do ator nunca é interrompido.

## mainactor-em-swift
- MainActor é o ator que cuida da tela, na thread principal.
- Marque com ele as classes que guardam o que a tela mostra.
- O trabalho pesado sai dele com uma função marcada com @concurrent.
- Depois do await, o código volta sozinho para o MainActor.
- Aplicativos novos do Xcode põem tudo nele, até você dizer o contrário.

## sendable-e-a-verificacao-do-swift-6
- Sendable marca o que pode atravessar de uma tarefa para outra com segurança.
- Structs e enums de partes seguras já ganham o selo sozinhas.
- Actors e classes de MainActor também são seguros.
- Uma classe comum com var não é, e o compilador recusa.
- @unchecked Sendable desliga a conferência e deixa a culpa com você.

## atores-globais-proprios-em-swift
- Um ator global é um ator único que vira uma marca com arroba.
- Tipos e funções com a mesma marca se chamam sem await.
- Serve quando várias peças precisam dividir a mesma fila.
- Para proteger um dado só, um actor comum basta.
- Poucos aplicativos precisam de mais de um ator global próprio.

## mutex-e-atomics-em-swift
- Mutex é uma trava que guarda o valor dentro dela.
- withLock abre, deixa mexer e fecha sozinho.
- Ele não usa await, e por isso serve em código comum.
- Atomic protege um número só, sem trava nenhuma.
- Os dois pedem o iOS 18; antes dele há OSAllocatedUnfairLock e NSLock.

## migrar-para-o-modo-swift-6
- Ter o compilador 6 não obriga a usar o modo 6 da linguagem.
- Ligue primeiro os avisos, ainda no modo 5.
- Migre um módulo por vez, começando pelo aplicativo.
- A maior parte dos avisos some com MainActor, let e struct.
- As saídas de emergência existem, e cada uma merece um comentário.

## combine-em-swift
- Um publisher manda valores com o tempo, e um subscriber os recebe.
- Entre os dois, operadores filtram, transformam e juntam valores.
- A ligação vive enquanto alguém guarda o AnyCancellable.
- Combine continua funcionando, e código novo tem opções mais diretas.
- A propriedade values transforma um publisher em for await.

## o-que-e-o-swiftui
- SwiftUI monta telas a partir de uma descrição, e não de uma lista de ordens.
- Cada pedaço da tela é uma struct que segue o protocolo View.
- body devolve a descrição da tela para o estado de agora.
- Quando o estado muda, o SwiftUI pede a descrição de novo e altera só a diferença.
- Ele funciona no iPhone, iPad, Mac, Apple Watch, Apple TV e Vision Pro.

## text-image-e-button-em-swift
- Text mostra texto e ocupa só o espaço de que precisa.
- Image não muda de tamanho sem o resizable.
- Button junta uma ação e uma aparência, que pode ser qualquer view.
- Label é o par de ícone e texto, pronto para menus e listas.
- Dê ao botão uma função, como destructive, e o sistema escolhe a cor.

## previews-em-swift
- Uma preview mostra a tela ao lado do código, sem rodar o aplicativo inteiro.
- Escreva várias: vazia, cheia, com erro, com texto enorme.
- @Previewable permite criar um estado dentro da preview.
- Dados de exemplo ficam em um lugar só e servem a todas.
- Tela difícil de prever costuma ser tela que depende de coisas demais.

## vstack-hstack-e-zstack-em-swift
- VStack põe um embaixo do outro, HStack ao lado, ZStack na frente.
- spacing é a distância entre as peças, e alignment é onde elas se encostam.
- Spacer é uma mola que empurra o resto para as pontas.
- A pilha atende primeiro as peças rígidas e divide a sobra entre as flexíveis.
- ViewThatFits troca de arrumação quando a primeira não cabe.

## modificadores-em-swift
- Um modificador não altera a view: devolve outra, que embrulha a primeira.
- A ordem importa, e padding antes ou depois do fundo dá desenhos diferentes.
- Leia de cima para baixo, de dentro para fora.
- Alguns modificadores descem para todos os filhos, como a fonte e a cor.
- Trocar um valor é melhor que pôr um if em volta da view.

## list-e-form-em-swift
- List mostra uma coluna de linhas e já sabe rolar, separar e apagar.
- Cada item precisa de um id que não mude.
- Section agrupa linhas, com título e rodapé.
- swipeActions põe botões ao arrastar, e refreshable atualiza ao puxar.
- Form é o recipiente dos controles, com a cara dos Ajustes.

## grades-e-scrollview-em-swift
- ScrollView faz rolar o conteúdo; a arrumação é da pilha ou grade dentro dela.
- LazyVStack e LazyVGrid só criam o que está perto de aparecer.
- adaptive calcula sozinho quantas colunas cabem.
- Grid é uma tabela pequena, com linhas e colunas alinhadas.
- scrollTargetBehavior faz a rolagem parar no lugar certo.

## campos-de-texto-e-teclado-em-swift
- TextField recebe texto e escreve direto no seu estado.
- O tipo de teclado ajuda, mas não impede texto colado; confira o valor.
- textContentType deixa o iPhone sugerir e-mail, senha e código.
- FocusState diz e muda qual campo está ativo.
- Número com vírgula precisa ser lido com o idioma da pessoa.

## escolhas-datas-e-botoes-de-ligar-em-swift
- Toggle liga e desliga; Picker escolhe uma entre várias opções.
- Stepper conta de um em um, e Slider desliza por uma faixa.
- DatePicker escolhe data, hora ou as duas, dentro de limites.
- No Picker, o tipo da tag precisa ser igual ao tipo do valor.
- Todos recebem um caminho com cifrão para o seu estado.

## barras-de-ferramentas-e-menus-em-swift
- toolbar descreve os botões, e o sistema escolhe o lugar pela função deles.
- Diga o papel do botão, como confirmar ou cancelar, e não a posição.
- Menu guarda as ações menos usadas; contextMenu aparece ao segurar o dedo.
- No iOS 27, a prioridade decide quem some primeiro quando falta espaço.
- Uma ação que só existe no menu escondido é uma ação que ninguém acha.

## imagens-remotas-em-swift
- AsyncImage baixa a foto e mostra algo no lugar enquanto espera.
- Reserve o espaço antes, para a tela não pular quando a foto chega.
- As fases dizem se está vazio, pronto ou com falha.
- Só a partir do iOS 27 ela guarda as fotos já baixadas.
- Peça ao servidor uma foto do tamanho que vai aparecer.

## sf-symbols-em-swift
- São mais de 7.000 ícones, escolhidos pelo nome.
- Eles crescem com a fonte e acompanham o negrito do texto.
- Há quatro formas de colorir, de uma cor só até as cores próprias.
- symbolEffect faz o ícone reagir, como pular ou girar.
- A licença proíbe usá-los como ícone do aplicativo ou logotipo.

## modificadores-proprios-em-swift
- Um ViewModifier junta vários ajustes e pode ter estado próprio.
- Uma extension de View dá a ele um nome curto.
- ButtonStyle muda a cara do botão sem perder o comportamento.
- Se o conjunto não guarda estado, a extension sozinha basta.
- Nomeie pelo papel, como cartao, e não pela aparência.

## layout-proprio-em-swift
- Um layout próprio responde duas perguntas: qual o tamanho, e onde fica cada peça.
- sizeThatFits mede; placeSubviews posiciona.
- As duas contas precisam concordar, e por isso moram em uma função só.
- AnyLayout troca de arrumação com animação, sem recriar as peças.
- GeometryReader lê o espaço, e costuma ser usado onde não precisa.

## liquid-glass-e-o-visual-do-sistema-em-swift
- Liquid Glass é o material das barras e botões desde o iOS 26.
- Quem usa as peças do sistema já o recebe, sem escrever nada.
- Ele fica na camada dos controles, e não no conteúdo.
- glassEffect aplica o vidro em uma peça sua, e deve ser raro.
- Teste com transparência reduzida e contraste aumentado.

## state-e-binding-em-swift
- State guarda um valor da tela e pede uma descrição nova quando ele muda.
- Binding dá a outra view o direito de ler e escrever nesse valor.
- O cifrão antes do nome entrega o binding, e não o valor.
- Cada valor tem um dono só; o resto lê ou recebe a chave.
- O que se calcula a partir do estado não precisa ser outro estado.

## observable-e-environment-em-swift
- Observable torna uma classe visível para as telas.
- A tela só se refaz se leu a propriedade que mudou.
- Environment entrega o objeto a todas as telas de baixo.
- Quem cria o objeto guarda em um State; quem usa só recebe.
- ObservableObject, Published e EnvironmentObject são o jeito antigo.

## ciclo-de-vida-de-uma-view-em-swift
- A struct da view é uma descrição, criada e descartada muitas vezes.
- O que dura é o lugar na tela, com o estado guardado nele.
- O body roda de novo quando muda algo que ele leu ou recebeu.
- O init e o body devem ser rápidos e não causar efeitos.
- Aparecer e sumir da tela são os momentos para começar e parar trabalho.

## bindable-e-formularios-em-swift
- Bindable cria ligações para os campos de um objeto Observable.
- Editar o objeto direto muda o dado na hora, sem volta.
- Para ter um cancelar de verdade, edite um rascunho.
- As regras do formulário ficam no rascunho, longe da tela.
- O botão de salvar só acende quando o rascunho está válido.

## preferencias-que-sobem-na-arvore-em-swift
- O ambiente leva valores para baixo; a preferência leva para cima.
- A chave diz o valor padrão e como juntar vários em um.
- O navigationTitle é o caso mais conhecido desse caminho.
- Para só medir uma peça, onGeometryChange é mais curto.
- Um valor que sobe e muda o que desce pode dar volta sem fim.

## identidade-das-views-em-swift
- O SwiftUI reconhece cada view pela posição no código ou por um id seu.
- O estado acompanha a identidade: mudou o id, o estado recomeça.
- Em listas, use um id próprio do dado, e nunca a posição.
- Um if com dois lados cria duas views diferentes.
- Trocar o id de propósito serve para começar do zero.

## task-onappear-e-onchange-em-swift
- task começa junto com a view e é cancelado quando ela some.
- onAppear serve para um ajuste rápido, que não espera nada.
- onChange reage quando um valor muda.
- task com id cancela o trabalho antigo e recomeça quando o valor muda.
- scenePhase avisa quando o aplicativo sai da frente.

## navigationstack-em-swift
- NavigationStack guarda uma pilha de telas e mostra a de cima.
- NavigationLink diz qual valor abrir; navigationDestination diz qual tela o mostra.
- O caminho é uma lista sua, e mexer nela é navegar.
- Esvaziar a lista volta para a primeira tela.
- NavigationView é o nome antigo e está obsoleto.

## navegacao-com-tipos-em-swift
- Um enum lista todos os destinos, cada um com os dados de que precisa.
- Um só navigationDestination transforma cada destino em tela.
- O compilador avisa quando você cria um destino e esquece a tela.
- NavigationPath aceita tipos misturados, mas esconde o que há dentro.
- Passe ids nas rotas, e não objetos inteiros.

## sheets-e-alertas-em-swift
- sheet abre uma folha por cima, para uma tarefa curta.
- Com item, a folha abre quando o valor existe e fecha quando vira nil.
- presentationDetents deixa a folha parar no meio da tela.
- alert interrompe; use só para o que é importante e pede ação.
- confirmationDialog pergunta antes de algo que a pessoa pediu e não tem volta.

## tabview-em-swift
- TabView divide o aplicativo em poucas seções principais.
- Cada Tab tem título, ícone, valor e uma tela.
- Cada aba tem a própria NavigationStack e guarda onde parou.
- Mudar o valor da seleção troca de aba pelo código.
- Aba é lugar, e não ação; botões de fazer ficam na barra de ferramentas.

## links-universais-em-swift
- É um endereço https comum, que abre o aplicativo se ele estiver instalado.
- Quem não tem o aplicativo vê a página do site.
- O site e o aplicativo precisam declarar um ao outro.
- onOpenURL entrega o endereço, e você o transforma em uma rota.
- Trate o endereço como texto de um estranho e confira tudo.

## navigationsplitview-no-ipad-em-swift
- NavigationSplitView mostra duas ou três colunas lado a lado.
- Escolher na primeira coluna muda o que aparece na seguinte.
- No iPhone e em janelas estreitas, ela vira uma pilha sozinha.
- A ligação entre as colunas é a seleção da List.
- Trate o caso em que nada está escolhido.

## busca-na-lista-em-swift
- searchable põe o campo de busca na barra e escreve no seu texto.
- Quem filtra é você, com uma propriedade calculada.
- localizedStandardContains ignora maiúsculas e acentos.
- Para buscar no servidor, espere a pessoa parar de digitar.
- Diga quando não achou nada, e com qual palavra.

## guardar-e-restaurar-a-navegacao-em-swift
- O iPhone encerra aplicativos parados, e a pessoa espera voltar ao mesmo lugar.
- SceneStorage guarda valores pequenos, um conjunto por janela.
- Um caminho de rotas Codable vira texto e volta a ser caminho.
- O que não puder ser lido deve virar a tela inicial, e não uma queda.
- Dados de verdade não se guardam assim.

## varias-janelas-em-swift
- WindowGroup é o molde de onde saem as janelas do aplicativo.
- Cada janela tem o próprio State; os dados ficam acima de todas.
- openWindow abre uma janela com um valor, como o id da planta.
- Se já há uma janela com aquele valor, ela vem para a frente.
- No iPad, é preciso ligar a permissão no Info.plist.

## animacoes-e-transicoes-em-swift
- Você muda o estado, e o SwiftUI calcula os quadros intermediários.
- withAnimation anima tudo o que mudar por causa daquela linha.
- animation com value anima uma view quando um valor muda.
- transition é a entrada e a saída de uma view que aparece ou some.
- Movimento explica uma mudança; sem motivo, ele só cansa.

## gestos-em-swift
- Um gesto avisa enquanto acontece e quando termina.
- GestureState volta ao valor inicial sozinho quando o dedo solta.
- Ao soltar, decida pela distância e pela velocidade.
- contentShape aumenta a área que aceita o toque.
- Todo gesto precisa de um botão que faça o mesmo.

## canvas-e-desenhos-proprios-em-swift
- Shape descreve uma forma e se comporta como qualquer view.
- Path é a sequência de riscos: vá até aqui, trace até ali.
- O eixo vertical cresce para baixo.
- Canvas desenha muitas coisas de uma vez, como uma pintura.
- O que está dentro do Canvas não recebe toque nem é lido em voz alta.

## animacoes-em-fases-e-por-quadros-chave-em-swift
- Fases são poses em ordem; o SwiftUI anima de uma para a próxima.
- Quadros-chave dão a cada propriedade a sua linha do tempo.
- Um gatilho faz a sequência tocar uma vez.
- Sem gatilho, as fases se repetem sem parar.
- Quadros-chave seguem um roteiro e não acompanham o estado no meio.

## matchedgeometryeffect-em-swift
- Duas views com o mesmo id no mesmo Namespace dividem posição e tamanho.
- Quando uma sai e a outra entra, parece uma só se movendo.
- As duas não podem ser a origem ao mesmo tempo.
- Entre telas do NavigationStack, use a transição de zoom.
- Sem animação em volta, nada se move.

## efeitos-de-rolagem-em-swift
- scrollTransition muda a peça que entra e sai da área visível.
- visualEffect dá a posição da peça e aceita só mudanças de aparência.
- onScrollGeometryChange avisa quanto já se rolou.
- Peça ao sistema só a resposta de que precisa, como sim ou não.
- O sistema já cuida das bordas embaixo das barras.

## shaders-com-metal-em-swift
- Um shader decide a cor de um ponto, sem saber dos vizinhos.
- A placa de vídeo o executa para todos os pontos ao mesmo tempo.
- colorEffect muda cores, distortionEffect move pontos, layerEffect lê a imagem.
- O shader é escrito em outra linguagem, em um arquivo .metal.
- Antes de escrever um, veja se um modificador pronto resolve.

## resposta-tatil-em-swift
- sensoryFeedback toca quando um valor muda.
- Cada tipo tem um significado: sucesso, aviso, erro, escolha, impacto.
- Alguns tipos existem no código e não fazem nada no iPhone.
- Chaves, seletores e barras do sistema já têm a sua resposta.
- Se tudo vibra, nada quer dizer nada.

## graficos-com-swift-charts
- Um gráfico é uma lista de marcas, e cada marca vem de um dado.
- value liga um campo seu ao eixo, à cor ou à forma.
- Escolha a marca pela pergunta: comparar, evoluir ou relacionar.
- Prepare os dados antes; dias sem registro precisam de decisão.
- Barras começam no zero, ou a comparação engana.

## uiview-e-o-ciclo-de-desenho-em-swift
- UIKit é a biblioteca de telas anterior ao SwiftUI, ainda muito usada.
- Uma UIView é um objeto que vive e que você altera.
- setNeeds marca o que mudou, e o trabalho vem depois, junto.
- Conteúdo, posição e desenho têm cada um o seu método.
- Desde o iOS 26, o UIKit percebe sozinho a mudança em um Observable.

## uiviewcontroller-e-ciclo-de-vida-em-swift
- O controller cuida de uma tela: monta, atualiza e responde a toques.
- viewDidLoad roda uma vez; os de aparecer rodam a cada visita.
- Em viewIsAppearing, tamanho e ambiente já estão certos.
- O que se liga ao aparecer se desliga ao sumir.
- Chame sempre o super.

## auto-layout-em-swift
- Uma regra liga uma borda ou medida a outra.
- Cada view precisa de posição e tamanho nos dois sentidos.
- Desligue a tradução automática em cada view criada por código.
- A prioridade decide quem cede quando não cabe tudo.
- UIStackView resolve filas e colunas com poucas regras.

## uinavigationcontroller-em-swift
- Um controller que guarda outros, em pilha.
- push põe uma tela por cima, e pop tira.
- Cada tela diz o que a barra mostra, pelo navigationItem.
- Dados vão pelo init e voltam por closure ou delegate.
- viewControllers é a pilha, e pode ser trocada inteira.

## delegates-e-data-sources-em-swift
- Delegate é um objeto a quem outro avisa e pergunta.
- O combinado é um protocolo.
- A data source responde sobre os dados, e o delegate, sobre o comportamento.
- A referência ao delegate é weak, para não formar um ciclo.
- Para um aviso só, um bloco costuma bastar.

## uicollectionview-em-swift
- A coleção mostra itens, e um layout à parte diz onde.
- As células são poucas e voltam para ser preenchidas de novo.
- CellRegistration liga um tipo de célula a um tipo de dado.
- O layout por composição monta item, grupo e seção.
- Toda célula precisa receber todos os seus valores, sempre.

## uikit-e-swiftui-juntos
- UIHostingController leva SwiftUI para dentro do UIKit.
- UIViewRepresentable leva uma UIView para dentro do SwiftUI.
- O Coordinator recebe os avisos do UIKit e os passa adiante.
- Um objeto Observable serve aos dois lados.
- Tamanho e posição são de quem hospeda.

## fontes-de-dados-com-snapshot-em-swift
- Um snapshot é a lista de ids, em ordem, por seção.
- apply compara com o anterior e anima a diferença.
- Não há mais insert e delete para errar.
- Use ids, e não o objeto inteiro.
- Conteúdo que mudou sem mudar de id pede reconfigureItems.

## gestos-no-uikit
- Um reconhecedor olha os toques de uma view e avisa.
- Toque avisa uma vez; arrasto avisa muitas.
- O estado diz se começou, mudou, terminou ou foi cancelado.
- Entre dois gestos, o normal é só um ganhar.
- Imagens e rótulos vêm com o toque desligado.

## migrar-do-uikit-para-o-swiftui
- Ninguém precisa parar tudo para migrar.
- Primeiro, tire as regras de dentro das telas.
- Comece por peças pequenas ou por telas novas.
- A navegação antiga pode abrir telas novas por muito tempo.
- A entrada do aplicativo é a última troca, e é opcional.

## urlsession-em-swift
- URLSession faz o pedido, e await espera a resposta sem travar a tela.
- A volta traz duas coisas: os dados e a resposta, com o código de status.
- Um 404 ou um 500 não lança erro; conferir o status é tarefa sua.
- URLRequest guarda o método, os cabeçalhos e o corpo do pedido.
- Tenha uma sessão para o aplicativo todo, e não uma por pedido.

## codable-em-swift
- Decodable lê, Encodable escreve, e Codable é os dois juntos.
- O compilador escreve a conversão se todos os campos também forem Codable.
- CodingKeys liga o nome do JSON ao nome do seu campo.
- Um campo que falta derruba a leitura inteira, a menos que seja opcional.
- O erro diz o caminho exato do problema; leia-o antes de mexer.

## cliente-de-api-com-tipos-em-swift
- Cada pedido é um valor que descreve caminho, método e corpo.
- O tipo da resposta faz parte do pedido, e o compilador cobra.
- Só o cliente sabe de URLSession, status e JSON.
- Trocar o transporte por um falso deixa testar sem internet.
- As telas nunca escrevem endereços.

## erros-novas-tentativas-e-tempo-limite-em-swift
- Só vale insistir em falha passageira: rede que caiu, tempo esgotado, 503.
- Cada nova espera é maior que a anterior, com um pouco de sorteio.
- Há dois relógios: um conta o silêncio, o outro conta a transferência toda.
- Repetir um envio pode criar dois registros; uma chave única evita isso.
- waitsForConnectivity espera a rede voltar em vez de falhar na hora.

## login-e-renovacao-de-token-em-swift
- O token de acesso acompanha cada pedido e dura pouco.
- O token de renovação serve só para pedir outro de acesso.
- Um 401 pede uma renovação e uma segunda tentativa, e só uma.
- Vários pedidos com o token vencido precisam dividir a mesma renovação.
- Os dois tokens ficam na Keychain, nunca no UserDefaults.

## envio-e-download-em-segundo-plano-em-swift
- Uma sessão de segundo plano entrega a transferência a outro processo do sistema.
- Ela trabalha com arquivos e avisa por delegate, e não por await.
- O arquivo baixado some se você não o mover na hora.
- Se o aplicativo for reaberto, recrie a sessão com o mesmo nome.
- Fechar o aplicativo à força cancela as transferências.

## websocket-no-swift
- Em um WebSocket, o servidor fala sem esperar pergunta.
- receive traz uma mensagem só; para ouvir sempre, chame de novo.
- Um AsyncThrowingStream transforma a conversa em um for await.
- A conexão cai; planeje reconectar e buscar o que perdeu.
- Em segundo plano a conversa para; quem avisa ali é o push.

## cache-http-e-de-imagens-em-swift
- Quem decide a validade é o servidor, com o cabeçalho Cache-Control.
- O ETag permite perguntar se mudou, em vez de baixar de novo.
- URLCache guarda a resposta em bytes; NSCache guarda a imagem pronta.
- O iOS pode apagar os dois a qualquer momento, e isso é normal.
- Desde o iOS 27, AsyncImage segue o cache do HTTP.

## userdefaults-em-swift
- UserDefaults guarda pares de nome e valor, para preferências pequenas.
- @AppStorage lê, grava e redesenha a tela quando o valor muda.
- register dá o valor de quem nunca mexeu, e precisa rodar a cada abertura.
- O arquivo não é cifrado: senha e token não entram aqui.
- Plantas, fotos e listas grandes pedem um banco ou um arquivo.

## arquivos-e-filemanager-em-swift
- Cada aplicativo tem a sua pasta e não enxerga a dos outros.
- Documents é da pessoa, Application Support é do aplicativo, Caches pode sumir.
- Grave com a opção atomic para nunca deixar um arquivo pela metade.
- Guarde o nome do arquivo, e não o endereço completo, que muda.
- Marque como fora do backup o que dá para baixar de novo.

## keychain-em-swift
- A Keychain guarda segredos cifrados, separados por aplicativo.
- Cada item é achado por serviço e conta, como gaveta e etiqueta.
- A opção de acesso diz quando o segredo pode ser lido.
- Os itens com ThisDeviceOnly não passam para um aparelho novo.
- Embrulhe a API antiga em um tipo pequeno e use só ele.

## swiftdata
- @Model transforma uma classe em algo que o banco sabe guardar.
- O container é o arquivo; o contexto é a mesa onde você mexe.
- @Query busca, ordena e redesenha a tela quando os dados mudam.
- O contexto principal salva sozinho; em importações, chame save.
- Trabalho pesado vai para um ModelActor, e entre atores viaja só o identificador.

## relacoes-e-consultas-no-swiftdata
- Uma lista de outro @Model já é uma relação de um para muitos.
- A regra de apagar decide o que acontece com os filhos.
- #Predicate é um filtro que o compilador confere e o banco executa.
- Um filtro que muda exige montar o @Query no init da view.
- fetchLimit, fetchCount e índices evitam trazer o banco inteiro.

## migracoes-do-swiftdata
- O banco da pessoa tem o desenho da versão antiga do aplicativo.
- Campo novo com valor padrão ou opcional costuma migrar sozinho.
- Renomear pede originalName; sem ele, o dado antigo se perde.
- Converter valores pede um plano, com versões e etapas.
- Teste com um banco de verdade da versão antiga, e não com um vazio.

## core-data-em-swift
- O Core Data guarda objetos e as ligações entre eles, desde 2009 no iPhone.
- As peças são as mesmas do SwiftData, com outros nomes.
- Cada contexto tem a sua fila, e objeto não troca de fila.
- Os dois podem abrir o mesmo banco e conviver no mesmo aplicativo.
- Projeto novo em SwiftUI começa em SwiftData; o antigo não precisa correr.

## aplicativo-offline-primeiro-em-swift
- A tela lê e grava no aparelho, e nunca espera a rede.
- Cada mudança deixa um recado em uma fila gravada no banco.
- A mudança e o recado são gravados juntos, ou nenhum dos dois.
- Quem envia a fila respeita a ordem e usa uma chave única por recado.
- O monitor de rede serve de gatilho; quem diz a verdade é o pedido.

## cloudkit-e-sincronizacao-em-swift
- CloudKit é o servidor da Apple, ligado à conta iCloud da pessoa.
- O banco privado é dela, e ocupa a cota dela.
- Com SwiftData, a sincronização é uma configuração e algumas regras no modelo.
- CKSyncEngine serve para quem tem o próprio banco.
- A sincronização não é imediata, e a pessoa pode estar sem iCloud.

## sqlite-com-grdb-em-swift
- SQLite é o banco que já vem no iPhone; o GRDB é um jeito seguro de usá-lo em Swift.
- As fichas são structs comuns, e podem passar entre tarefas.
- Toda leitura é em read, e toda escrita, em write.
- As migrações são uma lista que só cresce.
- ValueObservation avisa a tela quando o resultado de uma consulta muda.

## sincronizacao-e-conflitos-em-swift
- Conflito é quando dois lados mudam o mesmo dado a partir da mesma versão.
- O último que grava vence é a regra mais curta, e perde trabalho em silêncio.
- Guardar a versão de origem permite juntar campo por campo.
- Somar eventos, em vez de gravar o total, evita muitos conflitos.
- Apagar também é uma mudança, e precisa deixar uma marca.

## permissoes-e-privacidade-em-swift
- O sistema pergunta uma vez só; depois do não, só os Ajustes mudam a resposta.
- Cada recurso exige um texto que explica o motivo, ou o acesso falha.
- Peça na hora em que a pessoa toca em algo que precisa daquilo.
- O aplicativo continua útil depois de um não.
- Muitas vezes há um caminho que não pede permissão nenhuma.

## camera-e-fotos-em-swift
- PhotosPicker entrega só o que a pessoa escolheu, sem pergunta do sistema.
- O item escolhido é uma promessa; os bytes vêm com loadTransferable.
- Para uma foto rápida, a câmera pronta da Apple basta.
- AVCaptureSession é para quem precisa da sua própria tela de câmera.
- Reduza a foto antes de guardar; a original é grande demais para uma lista.

## localizacao-e-mapkit-em-swift
- Desde o iOS 17, a localização chega por um for await.
- Pedir menos precisão gasta menos bateria e assusta menos.
- Pare de escutar assim que tiver o que queria.
- Map aceita marcadores, círculos e a posição da pessoa.
- CLGeocoder ficou obsoleto no iOS 26; use os pedidos do MapKit.

## notificacoes-em-swift
- A notificação local é agendada no aparelho e dispara sem internet.
- O pedido junta conteúdo, gatilho e um identificador.
- Agendar de novo com o mesmo identificador troca o anterior.
- Com o aplicativo aberto, ela só aparece se você disser que sim.
- O sistema guarda um número limitado de avisos; agende poucos.

## notificacoes-push-em-swift
- O seu servidor nunca fala direto com o iPhone; quem entrega é a APNs.
- O endereço do aparelho é um token, que pode mudar.
- O conteúdo é um JSON de até 4 KB.
- O push silencioso é um palpite, e não uma garantia.
- O texto que vai na notificação passa pela tela bloqueada; cuide dele.

## tarefas-em-segundo-plano-em-swift
- Fora da tela, o aplicativo é suspenso em segundos.
- Você pede o trabalho, e o sistema escolhe a hora.
- Atualização leve tem até 30 segundos; manutenção pode levar minutos.
- Desde o iOS 26, uma ação da pessoa pode terminar fora da tela, com progresso visível.
- Faça em pedaços e salve a cada um, porque o tempo pode acabar no meio.

## face-id-e-touch-id-em-swift
- O aplicativo recebe só sim ou não. O rosto e a digital nunca chegam até ele.
- Use a política que aceita o código do aparelho como saída.
- A biometria não substitui o login: ela só confirma quem está com o aparelho na mão.
- Para proteger um segredo de verdade, peça a biometria no Keychain, e não num if.
- O texto do motivo do Face ID é obrigatório.

## entrar-com-a-apple-em-swift
- A pessoa entra sem criar senha e pode esconder o e-mail.
- O nome vem só na primeira vez. Guarde na hora, antes de falar com o servidor.
- Quem identifica a pessoa é o user, e não o e-mail.
- O aplicativo entrega o token, e o servidor confere a assinatura.
- Confira o estado da credencial ao abrir: a pessoa pode ter cancelado.

## sensores-com-core-motion-em-swift
- Prefira os dados já combinados do device motion aos sensores crus.
- Tenha um só CMMotionManager no aplicativo inteiro.
- Peça só a frequência de que a tela precisa.
- Suavize a leitura antes de mostrar: o número cru treme.
- Pare o sensor quando a tela some.

## audio-e-video-com-avfoundation-em-swift
- A categoria da sessão diz ao sistema que papel tem o seu som.
- Com playback, o som toca até com o aparelho no silencioso.
- Ligação, alarme e outro aplicativo interrompem: pare e saiba voltar.
- Para vídeo comum, o VideoPlayer já traz os controles prontos.
- Gravar pede permissão de microfone e um motivo escrito.

## bluetooth-em-swift
- Quem anuncia é o periférico, e quem procura e conecta é a central.
- Só comece depois que o estado virar poweredOn.
- Procure pelo serviço que interessa, nunca por tudo.
- Guarde uma referência ao periférico, ou a conexão some.
- Os dados chegam em bytes: confira o tamanho antes de ler.

## saude-com-healthkit-em-swift
- A pessoa libera cada tipo de dado em separado, para ler e para gravar.
- Você não fica sabendo se a leitura foi negada: só vê uma lista vazia.
- Some com as consultas de estatística, que não contam o relógio e o celular em dobro.
- Só use se o aplicativo tiver um propósito claro de saúde ou exercício.
- Com o aparelho bloqueado, ler pode falhar.

## nfc-e-qr-code-em-swift
- Ponha um endereço na etiqueta, e não os dados da planta.
- Com link universal, o iPhone abre o aplicativo sem que ele esteja aberto.
- O QR Code funciona de longe e se imprime; o NFC pede o toque.
- Tudo que vem de uma etiqueta é texto de um estranho: confira.
- DataScannerViewController já traz a câmera e a leitura prontas.

## widgets-e-live-activities-em-swift
- O widget não fica rodando: ele entrega uma lista de telas prontas, com hora marcada.
- O sistema dá um orçamento de atualizações por dia.
- O widget mora em outro processo e lê os dados por um App Group.
- Botão no widget executa um App Intent.
- Live Activity é para algo que começa e termina, e dura até oito horas.

## app-intents-e-siri-em-swift
- Um App Intent é um verbo do aplicativo: regar, abrir, anotar.
- Uma App Entity é um substantivo: a planta, o canteiro.
- O mesmo intent serve à Siri, aos Atalhos, ao Spotlight e ao botão do widget.
- A frase falada precisa conter o nome do aplicativo.
- O intent chama a regra que já existe. Ele não a repete.

## compras-no-aplicativo-com-storekit-em-swift
- Conteúdo digital usado no aplicativo passa pela compra da Apple.
- Escute Transaction.updates desde a abertura.
- Pergunte ao sistema o que a pessoa tem direito: não guarde um pago = true.
- Entregue primeiro e só depois chame finish.
- O preço na tela vem do displayPrice, nunca do código.

## apple-watch-em-swift
- O uso no pulso dura segundos: uma tela, uma decisão.
- O aplicativo do relógio funciona sozinho, com rede própria.
- O iPhone pode estar longe. Mande a conversa como quem deixa um bilhete.
- Contexto guarda só o último valor; informação entra numa fila.
- A complicação é o caminho mais curto até o seu aplicativo.

## extensoes-do-aplicativo-em-swift
- Uma extensão é outro programa, que vai na mesma caixa.
- Ela não conversa com o aplicativo por variáveis: usa uma pasta em comum.
- Ela tem pouca memória e pouco tempo: receba, guarde e saia.
- Sempre avise ao sistema que terminou.
- Diga exatamente o que aceita, ou ela aparece onde não devia.

## core-ml-e-vision-em-swift
- O Vision já reconhece texto, rostos, códigos e objetos comuns.
- Para o que é só seu, treine um modelo no Create ML e rode com Core ML.
- O modelo devolve um palpite com nota, e nunca uma certeza.
- A regra do que fazer com a dúvida é sua, e se testa sem modelo.
- Tudo roda no aparelho: funciona sem internet, e a foto não sai dali.

## modelos-da-apple-no-aparelho-em-swift
- O modelo já está no aparelho: sem servidor, sem chave e sem conta.
- Ele falta em muitos iPhones. Tenha sempre o caminho sem ele.
- Peça uma struct, e não um texto para recortar.
- Ele escreve bem e calcula mal. Conta e data ficam com o seu código.
- Confira tudo que voltar, como se viesse de um formulário.

## apple-pay-em-swift
- Produto físico e serviço fora do aplicativo: Apple Pay. Conteúdo digital: StoreKit.
- O aplicativo recebe um pacote cifrado, e nunca o número do cartão.
- Quem cobra é o seu servidor, com a empresa de pagamentos.
- A folha só mostra o sinal verde depois que o servidor confirmar.
- O total é a última linha, com o nome da sua loja.

## ipad-mac-e-visionos-em-swift
- Um alvo só atende iPhone, iPad, Mac e Vision Pro. O relógio fica à parte.
- Decida pelo espaço que a janela tem, e não pelo nome do aparelho.
- No iPad e no Mac, a janela muda de tamanho a qualquer hora.
- No Mac, espera-se menu, teclado e várias janelas.
- As regras ficam iguais em todo lugar. Só o palco muda.

## app-clips-em-swift
- Um App Clip resolve uma tarefa, sem loja, sem cadastro e sem instalação.
- Quem o abre é um endereço: QR Code, NFC, mapa ou site.
- O tamanho é limitado, e a conta é sobre o arquivo descomprimido.
- Vários frameworks compilam, mas não funcionam lá dentro.
- Ao instalar o aplicativo completo, os dados seguem pela pasta em comum.

## por-que-separar-em-camadas-em-swift
- Separar em camadas é dar um lugar para cada assunto: regra, dados e tela.
- Regra dentro da tela só se testa abrindo a tela.
- O ganho aparece quando algo muda: mexe-se num lugar só.
- Separação custa arquivos e passos. Num aplicativo de uma tela, pode não valer.
- Comece tirando a regra. É o corte que mais rende.

## dominio-aplicacao-dados-e-tela-em-swift
- Domínio: o que é verdade sobre plantas, com ou sem aplicativo.
- Aplicação: o que a pessoa consegue fazer, passo a passo.
- Dados: de onde vem e onde fica guardado.
- Tela: o que aparece e o que foi tocado.
- Um quinto lugar, a raiz de composição, junta as peças uma única vez.

## a-regra-da-dependencia-em-swift
- O código de fora cita o de dentro. O de dentro nem sabe que o de fora existe.
- O centro é a regra; a rede, o banco e a tela são a borda.
- Quando o centro precisa da borda, ele declara um protocolo, e a borda obedece.
- A chamada pode sair do centro. A dependência, não.
- Um import fora do lugar é o primeiro sinal, e um script de poucas linhas acha.

## entidades-e-casos-de-uso-em-swift
- A entidade protege a verdade: não deixa existir uma planta impossível.
- O caso de uso é uma tarefa da pessoa, com começo, meio e fim.
- Regra que vale em qualquer tarefa é da entidade.
- Sequência de passos e consulta a outros dados são do caso de uso.
- Os dois se testam sem tela, sem rede e sem banco.

## solid-em-swift
- S: um motivo para mudar por tipo.
- O: um caso novo entra sem mexer nos antigos.
- L: quem cumpre um protocolo cumpre também a promessa, e não só a assinatura.
- I: protocolos pequenos, do tamanho de quem usa.
- D: a regra pede por protocolo, e o detalhe obedece.

## mvvm-com-swiftui
- O view model guarda o que mostrar e o que fazer com cada toque.
- A tela lê e avisa. Ela não decide.
- Ele não importa SwiftUI, e por isso se testa sem aparelho.
- A tela guarda o seu em um State privado.
- Tela sem decisão nenhuma não precisa de view model.

## estado-e-eventos-da-tela-em-swift
- A tela está sempre em um estado só. Escreva os estados como casos de um enum.
- Vários booleanos permitem combinações que não existem na vida real.
- A tela manda eventos; quem muda o estado é uma função.
- O estado desce, o evento sobe: um sentido só.
- Resposta atrasada de um pedido velho precisa ser reconhecida e jogada fora.

## injecao-de-dependencia-em-swift
- Injetar é receber pelo init o que o código usa.
- Singleton, Date.now e UUID() dentro da regra são dependências escondidas.
- O relógio também se injeta, e o teste deixa de esperar.
- A montagem fica em um lugar só, na abertura do aplicativo.
- Em Swift, um init e uma struct resolvem. Biblioteca é opcional.

## protocolos-como-portas-em-swift
- A porta é um protocolo escrito por quem usa, com as palavras do assunto.
- O adaptador é a peça que traduz para a rede, o banco ou a biblioteca.
- Porta boa não deixa vazar URL, SQL nem tipo de biblioteca.
- Um mesmo conjunto de testes roda em todos os adaptadores.
- Biblioteca de terceiros atrás de uma porta se troca em um arquivo.

## repositorios-rede-banco-e-cache-em-swift
- O repositório esconde de onde o dado veio, mas conta se ele é velho.
- A ordem comum: memória, banco, rede.
- Se a rede cair, mostre o que tem e avise a idade.
- Dois pedidos iguais ao mesmo tempo viram uma ida só.
- Escrever apaga ou atualiza o cache, sempre.

## mapear-dados-entre-camadas-em-swift
- O formato da API é da API. O domínio não copia os nomes nem os buracos dela.
- A tradução é uma função comum, na camada de dados, e se testa com um JSON.
- Um item estragado não pode derrubar a lista inteira.
- Valor desconhecido no JSON vai acontecer. Decida antes o que fazer.
- A tela recebe texto pronto, e não o objeto do domínio para formatar.

## navegacao-fora-das-views-em-swift
- A tela conta o que aconteceu. Quem decide o destino é o navegador.
- O caminho é uma lista de valores, e por isso se testa sem tela.
- Link, notificação e botão entram pela mesma porta.
- Destino que pede login fica guardado e continua depois da entrada.
- Um navegador por fluxo ou por aba, e não um para o aplicativo todo.

## erros-de-ponta-a-ponta-em-swift
- Cada camada traduz o erro para as suas palavras, e a causa vai junto para o log.
- O domínio conhece poucos erros: os que mudam o que a pessoa pode fazer.
- A mensagem diz o que houve e o que fazer agora.
- Cancelamento não é erro: não mostre nada.
- localizedDescription não é texto para tela.

## the-composable-architecture-em-swift
- Tudo que acontece é uma ação, e só o redutor muda o estado.
- O redutor devolve o trabalho a fazer, sem executá-lo.
- O teste conta a história passo a passo e reclama do que você não previu.
- Recursos grandes são a soma de redutores pequenos.
- É uma dependência que atravessa o aplicativo todo. Decida com calma.

## swift-package-manager
- Um pacote é uma pasta com um Package.swift e o código em Sources.
- Alvo é o que se compila; produto é o que se mostra para fora.
- from: "1.3.0" aceita tudo até antes da 2.0.0.
- O Package.resolved trava as versões. Guarde-o no git do aplicativo.
- Cada dependência é código de estranhos no seu aplicativo: escolha poucas.

## pacotes-por-funcionalidade-em-swift
- Um módulo por assunto do usuário: hoje, plantas, ajustes. Não por tipo de arquivo.
- Uma funcionalidade não importa a outra. As duas conhecem o centro.
- O aplicativo é o único que conhece todas.
- Um pacote local com vários alvos basta para quase todo mundo.
- O ganho de tempo vem de mexer num módulo sem tocar o centro.

## regras-de-dependencia-entre-pacotes-em-swift
- As setas vão das bordas para o centro, e nunca entre funcionalidades.
- O SwiftPM recusa ciclos na hora.
- O import não declarado pode passar por sorte. Um teste não depende de sorte.
- package abre um tipo para os alvos do mesmo pacote, e para mais ninguém.
- Precisa de algo do vizinho? O assunto desce para o centro.

## feature-flags-em-swift
- A chave decide se um caminho está ligado, sem nova versão na loja.
- O valor padrão mora no aplicativo e precisa ser o seguro.
- A mesma pessoa vê sempre o mesmo lado: use uma conta estável, e não um sorteio.
- Leia a chave uma vez, na entrada do recurso, e não em vinte lugares.
- Toda chave nasce com data para morrer.

## targets-schemes-e-configuracoes-em-swift
- Target é o que se constrói: aplicativo, widget, testes.
- Configuração é o jeito de construir: Debug ou Release.
- Scheme é a receita: qual target, em qual configuração, para rodar, testar ou publicar.
- Dois ambientes pedem duas configurações, e não dois targets copiados.
- O que está no xcconfig vai dentro do aplicativo. Nada de segredo ali.

## migrar-um-projeto-antigo-aos-poucos-em-swift
- Reescrever do zero para tudo e perde regras que ninguém lembrava.
- Antes de mexer, fotografe o comportamento com testes.
- Ponha uma porta na frente do código velho, e troque o que há atrás dela.
- Rode o velho e o novo lado a lado e compare antes de trocar.
- Cada passo vai para a loja. Se der errado, volta com uma chave.

## os-8-milissegundos-de-cada-quadro-em-swift
- Numa tela de 120 por segundo, cada quadro tem 8,3 ms. Na de 60, 16,7 ms.
- Quadro atrasado espera a próxima vez da tela. Atrasar 1 ms custa um intervalo inteiro.
- Engasgo é movimento que tropeça. Travamento é toque sem resposta.
- A Apple sugere menos de 5 ms por quadro na thread principal.
- O Xcode mede o engasgo em milissegundos de atraso por segundo de movimento.

## medir-em-aparelho-antigo-e-em-modo-release-em-swift
- Meça a versão Release: é a que a pessoa instala.
- O simulador usa o processador do Mac, e o número dele não serve.
- Escolha o aparelho mais antigo que o seu aplicativo aceita.
- Uma medida só é sorte. Repita, e olhe a mediana e os piores casos.
- Aparelho quente ou no modo de pouca energia trabalha mais devagar.

## instruments-em-swift
- Instruments grava o aplicativo rodando e mostra tudo numa linha do tempo.
- Cada instrumento responde a uma pergunta. Comece pela pergunta.
- Thread principal ocupada pede menos trabalho; presa pede achar quem a prende.
- Selecione o trecho ruim antes de ler as tabelas.
- Grave antes e depois, no mesmo documento, e compare.

## time-profiler-e-allocations-em-swift
- O Time Profiler tira fotos do programa e conta quem aparece nelas.
- Peso total inclui as funções chamadas; peso próprio é só dela.
- Ele não sabe quantas vezes uma função foi chamada.
- O Allocations mostra a memória pedida e quem a pediu.
- Marque gerações para ver o que sobrou de cada ida e volta.

## instrumento-do-swiftui
- O modelo SwiftUI do Instruments mostra cada atualização de view.
- Body acima de 0,5 ms sai em laranja; acima de 1 ms, em vermelho.
- Há dois defeitos diferentes: o body demorado e o body repetido demais.
- O gráfico de causa e efeito diz qual mudança provocou a atualização.
- Dentro do body, só leia o que já está pronto.

## os-signpost-e-trechos-proprios-em-swift
- Um signpost marca no tempo onde um trecho seu começou e acabou.
- O Instruments mostra cada trecho com o nome que você deu.
- Trechos que correm juntos precisam de identificadores diferentes.
- Feche o trecho em toda saída, inclusive quando há erro.
- O mesmo nome serve depois em testes de performance.

## views-redesenhadas-a-toa-em-swift
- O SwiftUI refaz a view quando muda algo que o body dela leu.
- Ler uma coleção inteira para saber de um item liga a linha a todos os itens.
- Entregue à linha o valor pronto, e não o objeto de onde tirar o valor.
- O que muda depressa fica numa view pequena, só dele.
- Avise só quando a mudança importa, e não a cada ponto da rolagem.

## listas-longas-e-lazyvstack-em-swift
- VStack monta todas as linhas de uma vez; List e LazyVStack, só as que vão aparecer.
- List reaproveita linhas; é a primeira escolha para muitas linhas parecidas.
- Id novo a cada desenho faz a lista jogar tudo fora.
- Ordenar e agrupar acontece quando os dados mudam, e não no body.
- Peça a próxima página antes do fim, e uma de cada vez.

## imagens-no-tamanho-certo-em-swift
- Aberta, uma foto gasta 4 bytes por ponto, seja qual for o arquivo.
- O tamanho certo é o da moldura em pontos vezes a escala da tela.
- Diminua ao abrir, com ImageIO, e nunca abra inteira para depois reduzir.
- Faça isso fora da thread principal e guarde o resultado.
- resizable e frame mudam o desenho, e não a memória.

## trabalho-pesado-fora-da-thread-principal-em-swift
- A thread principal cuida dos toques e da tela. Ocupada, ela congela tudo.
- Task sozinha não muda de thread; quem muda é a função marcada com @concurrent.
- Passe valores para lá e traga valores de volta.
- Trabalho longo avisa o progresso e pergunta se foi cancelado.
- Trabalho de poucos microssegundos fica onde está.

## tempo-de-abertura-em-swift
- A abertura vai do toque no ícone ao primeiro quadro seu na tela.
- Abertura fria carrega tudo do disco; retomada só acorda quem já estava vivo.
- Antes da primeira tela, faça só o que ela mostra.
- Mostre os dados de ontem e atualize depois.
- Se demorar demais, o iOS encerra o aplicativo.

## vazamentos-de-memoria-em-swift
- Vazou o objeto que não serve mais e continua na memória.
- O sinal mais barato é um deinit que nunca aparece.
- O grafo de memória do Xcode mostra as setas de quem segura quem.
- Uma Task com laço infinito segura tudo o que ela usa.
- Um teste com referência weak impede o vazamento de voltar.

## struct-classe-e-custo-de-copia-em-swift
- Copiar uma struct de números é copiar bytes: quase nada.
- Cada texto, lista ou objeto dentro dela soma uma contagem de referência por cópia.
- Criar objeto pede memória ao sistema; criar struct, quase nunca.
- Structs em sequência na memória são lidas mais depressa que objetos espalhados.
- Para mover muito, mova as posições, e não as fichas.

## despacho-estatico-e-dinamico-em-swift
- No despacho estático, o compilador já sabe qual função chamar.
- No dinâmico, o programa consulta uma tabela enquanto roda.
- O maior ganho do estático é poder copiar a função para dentro de quem chama.
- Structs, generics e final class dão o estático; herança e any, o dinâmico.
- Só importa em laços muito quentes. No resto, escolha o código mais claro.

## consultas-lentas-no-swiftdata
- Sem índice, o banco lê a tabela inteira para achar dez linhas.
- Quem conta com fetch e count traz tudo para jogar fora.
- Ler a relação dentro de um laço faz uma consulta por volta.
- Traga só as linhas e os campos que a tela mostra.
- Peça para ver o SQL antes de mudar qualquer coisa.

## bateria-e-rede-em-swift
- Rede, localização, tela e processador são os grandes gastadores.
- Dez pedidos juntos gastam menos que dez pedidos espalhados.
- O que não tem pressa espera o Wi-Fi e a tomada.
- Respeite o modo de pouca energia e o modo de poucos dados.
- Meça com o Power Profiler, sempre no mesmo aparelho.

## tamanho-do-aplicativo-em-swift
- Há dois tamanhos: o que se baixa e o que fica instalado.
- O arquivo que você envia não é o que a pessoa recebe.
- Fotos, vídeos e sons pesam muito mais que código.
- O relatório de afinamento do Xcode mostra o tamanho por aparelho.
- O que poucos usam pode ser baixado depois, com Background Assets.

## testes-de-performance-com-xctest-em-swift
- O bloco measure roda dez vezes e guarda a média e a variação.
- A linha de base é o número combinado; piorou além da folga, o teste falha.
- Tempo, memória, disco, abertura e engasgos têm uma métrica cada.
- Prepare os dados fora do trecho medido.
- Rode em Release, no mesmo aparelho, sem cobertura de código.

## metrickit-e-xcode-organizer
- O Organizer mostra, no Xcode, os números de quem usa a versão da loja.
- O MetricKit entrega os números ao seu código, uma vez por dia.
- Diagnósticos de queda e travamento chegam logo depois do problema.
- Olhe a mediana e os 10% piores, versão contra versão.
- No iOS 27, MetricManager substituiu o MXMetricManager.

## orcamento-de-performance-no-iphone-em-swift
- Orçamento é um limite escrito, com dono e com consequência.
- Escolha poucas medidas, todas que a pessoa sente.
- O limite vale num aparelho e numa situação definidos.
- Uma máquina confere a cada mudança; ninguém precisa lembrar.
- Estourou: corta-se algo, ou muda-se o limite em voz alta.

## tempo-de-compilacao-em-swift
- Meça antes, com o resumo de tempos do Xcode.
- A compilação que importa no dia a dia é a segunda, depois de uma mudança pequena.
- Uma expressão com muitos números e sinais pode custar segundos.
- Escrever o tipo e quebrar a conta em partes resolve quase sempre.
- Módulos ajudam muito em Release e podem atrasar a compilação do zero.

## app-transport-security-em-swift
- O iOS bloqueia endereços http e aceita só https bem configurado.
- A regra vale para o URLSession e para o que usa ele por baixo.
- O primeiro conserto é no servidor, e não no aplicativo.
- Exceção, só para um domínio, e nunca para todos.
- Várias exceções pedem justificativa na hora de enviar à loja.

## dados-sensiveis-no-aparelho-em-swift
- O dado mais seguro é o que você não guardou.
- Segredos na Keychain, arquivos com proteção completa, preferências no UserDefaults.
- A proteção de arquivo amarra a leitura ao aparelho desbloqueado.
- Logs, área de transferência, foto do seletor e backup são frestas comuns.
- Um tipo que se recusa a ser impresso evita vazamento por descuido.

## cryptokit-em-swift
- Um hash é a impressão digital de um dado, sem volta.
- AES.GCM cifra e, ao abrir, acusa se alguém mexeu.
- HMAC e assinatura provam quem escreveu.
- A chave vai na Keychain, nunca no código.
- Para senhas de pessoas, hash comum não serve.

## certificate-pinning-em-swift
- O iOS já confere certificados; o pinning só aperta mais.
- A Apple diz que, na maioria dos casos, ele deve ser evitado.
- Fixe a chave pública, nunca o arquivo do certificado.
- Tenha sempre uma chave reserva já fixada.
- O caminho atual é declarar no Info.plist, sem código.

## chaves-que-nao-podem-ir-no-aplicativo-em-swift
- O que vai no aplicativo está na mão de quem o instalou.
- xcconfig, Info.plist e texto embaralhado não escondem nada.
- O segredo fica no seu servidor, que faz o pedido no lugar do aplicativo.
- Algumas chaves são feitas para serem públicas, com limites do outro lado.
- Vazou? Troque a chave; apagar o código não resolve.

## app-attest-em-swift
- O aplicativo não pode atestar a si mesmo; quem confere é o servidor.
- A chave nasce no Secure Enclave e a Apple confirma de quem ela é.
- Depois disso, cada pedido importante vai assinado.
- O desafio de uso único e o contador impedem a repetição.
- Prepare um caminho para os aparelhos em que o serviço não existe.

## manifesto-de-privacidade-em-swift
- O arquivo se chama PrivacyInfo.xcprivacy e vai dentro do aplicativo.
- Ele responde a quatro perguntas, sobre rastreio, domínios, dados e APIs.
- Algumas funções comuns, como UserDefaults, exigem um motivo da lista.
- Bibliotecas de terceiros trazem o seu próprio manifesto.
- Sem o motivo declarado, a loja não aceita o envio.

## autorizacao-de-rastreamento-em-swift
- Rastrear é juntar dados do seu aplicativo com dados de outras empresas, para publicidade.
- Medir o uso só para você não é rastrear.
- Quem rastreia precisa pedir, e a resposta vale para tudo.
- O pedido só aparece com o aplicativo ativo, e uma vez.
- Não vale dar prêmio nem travar tela para conseguir o sim.

## acessibilidade-e-voiceover-em-swift
- O VoiceOver lê em voz alta o que está na tela, um elemento por vez.
- Rótulo diz o que é, valor diz como está, dica diz o que acontece.
- Junte num elemento só o que se lê junto.
- Todo gesto escondido precisa de um caminho alternativo.
- Feche os olhos e use o seu aplicativo por cinco minutos.

## dynamic-type-e-contraste-em-swift
- A pessoa escolhe o tamanho da letra nos Ajustes, e o aplicativo obedece.
- Use os estilos do sistema, como body e title, e não tamanhos fixos.
- Quando a linha não cabe deitada, ponha em pé.
- Texto comum pede contraste de 4,5 para 1.
- Cor sozinha não informa nada; junte uma forma ou uma palavra.

## reduzir-movimento-em-swift
- Zoom, giro e camadas em velocidades diferentes causam enjoo real.
- A pessoa liga Reduzir Movimento, e o aplicativo lê esse ajuste.
- Troque o deslizar por um esmaecer, em vez de tirar tudo.
- Movimento que não para precisa de um botão de parar.
- Concentre a decisão em um lugar só.

## traducao-com-string-catalogs-em-swift
- O Xcode acha as frases do código e as reúne no catálogo.
- Traduza a frase inteira, nunca pedaços colados.
- Plural é regra de cada língua, e não um s no fim.
- Data, número e moeda se formatam pela região, e não por tradução.
- Teste com a língua falsa que dobra o tamanho do texto.

## auditoria-de-acessibilidade-em-swift
- Uma linha no teste de tela audita a tela atual.
- Ela acha contraste baixo, texto cortado, alvo pequeno e botão sem nome.
- Ela não sabe se o nome faz sentido.
- Exceção tem motivo escrito e prazo.
- A loja mostra o que o seu aplicativo atende, tarefa por tarefa.

## o-que-testar-em-cada-camada-em-swift
- Teste cada regra no lugar mais barato em que ela pode falhar.
- Os defeitos moram nas beiradas: zero, um, o limite e um a mais.
- Regra se testa sozinha; tradução de dados, com o arquivo de verdade.
- Teste de tela é caro: guarde-o para os poucos caminhos que não podem quebrar.
- Todo defeito corrigido deixa um teste para trás.

## swift-testing
- `@Test` marca a função, e `#expect` confere uma condição.
- `#require` confere e para o teste ali, se não valer.
- Cada teste ganha uma cópia nova da suíte, e eles rodam ao mesmo tempo.
- Características, como tag e tempo máximo, vão dentro dos parênteses.
- Swift Testing e XCTest convivem no mesmo alvo: migre aos poucos.

## testes-de-tela-com-xctest-em-swift
- O teste mora fora do aplicativo e só enxerga o que a acessibilidade mostra.
- Procure pelo identificador, e não pela posição nem pelo texto traduzido.
- Espere o elemento aparecer; nunca durma um tempo fixo.
- Abra o aplicativo num estado conhecido, com argumentos de partida.
- Guarde esse teste para os poucos caminhos que não podem quebrar.

## testes-parametrizados-em-swift
- Um teste, uma lista de valores, um resultado para cada valor.
- O `for` dentro do teste para de ser necessário, e a falha diz qual valor.
- Duas listas dão todas as combinações; com `zip`, dão os pares.
- Dê um nome curto a cada caso, para a falha se explicar.
- O esperado vai escrito à mão, e não calculado pela mesma regra.

## dubles-com-protocolos-em-swift
- O dublê cumpre o mesmo protocolo da peça de verdade.
- O fixo responde, o de memória funciona, o espião anota, o que falha falha.
- Prefira conferir o resultado; conte chamadas só quando a chamada é o resultado.
- Um dublê pequeno escrito à mão resolve quase tudo em Swift.
- O dublê também mente: rode nele os mesmos testes da peça real.

## testar-codigo-assincrono-em-swift
- Função `async` se testa com um teste `async` e um `await`.
- Tarefa solta não dá para esperar: guarde-a e espere o valor dela.
- Para um evento, use `confirmation` e diga quantas vezes ele deve vir.
- Troque o relógio por um que anda quando o teste manda.
- Dormir no teste é lento e, ainda assim, falha às vezes.

## testes-de-imagem-da-tela-em-swift
- A primeira rodada grava a foto; as seguintes comparam com ela.
- A foto aprovada vai para o Git e é revista como código.
- Fotografe o que quebra calado: letra grande, tema escuro, texto comprido.
- Grave e compare sempre no mesmo simulador.
- Data, rede e sorteio ficam de fora: a foto tem de sair sempre igual.

## planos-de-teste-e-cobertura-em-swift
- O plano de teste é um arquivo do projeto: quais testes, em que condições.
- Tenha ao menos dois: um rápido, de toda hora, e um completo.
- Cada configuração roda a bateria outra vez, com outro idioma ou outro vigia.
- Cobertura mostra a linha que nenhum teste executou.
- Cem por cento de cobertura não prova que o resultado está certo.

## swiftlint-e-formatacao-em-swift
- O formatador muda o desenho: espaço, linha, recuo. O sentido não muda.
- O lint lê o código e aponta o que costuma dar errado.
- O swift-format já vem com o Swift; o SwiftLint se instala à parte.
- Num projeto antigo, comece com a linha de base e cobre só o que é novo.
- Regra que só irrita, desligue; mas por escrito, no arquivo do projeto.

## icone-tela-de-abertura-e-identidade-em-swift
- Um ícone só, quadrado e em camadas: o sistema arredonda e ilumina.
- Ele aparece claro, escuro, transparente e tingido, e precisa ser reconhecido em todos.
- A tela de abertura imita a primeira tela; não é lugar de logotipo.
- Uma cor de destaque no catálogo pinta botões, abas e links.
- Ícone sem texto miúdo, sem foto e sem borda arredondada à mão.

## versoes-e-numeros-de-build-em-swift
- Versão é para gente: 2.4.0. Build é para máquina: 57.
- Vários builds podem ter a mesma versão; o par precisa ser único.
- No iOS, o build pode voltar para 1 quando a versão muda.
- Compare por partes numéricas: 1.10 vem depois de 1.9.
- Anote o par em todo relatório de falha e em toda mensagem ao suporte.

## ambientes-e-arquivos-de-configuracao-em-swift
- O código é um só; o que muda entre ambientes cabe num arquivo.
- Cada ambiente é outro aplicativo no aparelho: outro identificador, outros dados.
- Confira a configuração na abertura, e pare ali se faltar algo.
- Nada de `if` de ambiente espalhado: um tipo só responde.
- O arquivo separa ambientes, e não esconde segredo.

## certificados-e-perfis-em-swift
- O iPhone só abre aplicativo autorizado, e a autorização é um arquivo assinado.
- O certificado diz quem assinou; a chave privada prova.
- O perfil junta quem, o quê, onde, quando e com quais permissões.
- Deixe o Xcode cuidar da assinatura até ter um motivo para não deixar.
- A chave privada não vai para o Git nem para o grupo do time.

## testflight-em-swift
- Interno é gente da sua conta: até 100 pessoas, sem revisão.
- Externo é qualquer pessoa: até 10 mil, e o primeiro build passa por revisão.
- Cada build dura 90 dias, e depois para de abrir.
- Diga o que testar. “Testem aí” não produz resposta.
- O build aprovado no teste é o mesmo que vai para a loja.

## app-store-connect-e-a-revisao-em-swift
- O App Store Connect é o painel: ficha, preço, builds, revisão e números.
- A ficha tem limites de letras, e alguns são contados em bytes.
- Quem revisa é uma pessoa sem contexto: escreva para ela.
- A maioria das revisões termina em um ou dois dias; não conte com horas.
- Aprovado não é publicado: você escolhe quando soltar.

## motivos-comuns-de-recusa-em-swift
- A campeã é a 2.1: aplicativo que falha, incompleto ou que não dá para testar.
- O texto do pedido de permissão precisa dizer para quê, com exemplo.
- Conteúdo digital se vende pela compra da Apple, com o botão de restaurar.
- Quem cria conta no aplicativo precisa poder apagá-la nele.
- A recusa é uma conversa: leia o número da regra, responda ou corrija.

## liberacao-em-fases-em-swift
- Em sete dias, a versão vai de 1% a 100% dos aparelhos.
- Vale para quem tem atualização automática; à mão, qualquer um baixa.
- Dá para pausar por até 30 dias, somando todas as pausas.
- Não existe voltar atrás: o conserto é uma versão nova.
- Combine antes o número que faz pausar.

## ci-cd-com-xcode-cloud
- A cada mudança, um computador limpo monta e testa o aplicativo.
- O fluxo tem três partes: quando começa, o que faz e o que entrega.
- A assinatura é automática: ninguém copia certificado.
- Três scripts, com nomes fixos, na pasta ci_scripts.
- São 25 horas de computação por mês incluídas; teste demorado gasta depressa.

## relatorio-de-falhas-em-producao-em-swift
- O relatório traz endereços; o arquivo dSYM os transforma em função e linha.
- Cada build tem o seu dSYM, e só ele serve: guarde todos.
- Comece pelo tipo da falha e pela primeira linha que é sua.
- 0x8badf00d não é defeito de memória: a tela ficou parada demais.
- Conserte primeiro o que derruba mais gente, e não o mais recente.

## fastlane-em-swift
- O fastlane junta em uma receita os passos que você faz à mão.
- A receita se chama lane e mora no arquivo Fastfile.
- O match guarda certificados e perfis num cofre do time, cifrados.
- Use a chave da API da App Store, e não a senha de alguém.
- Trave a versão no Gemfile, como qualquer dependência.

## cheat-sheet-de-swift
- É página de consulta: ache a linha, copie e volte ao trabalho.
- Vale para o Swift 6.4, no modo de linguagem 6.
- A coluna da direita é a saída real de cada expressão.
- Cada tabela termina com os artigos que explicam com calma.
- No fim: as mensagens do compilador que mais assustam.

## cheat-sheet-de-swiftui
- É página de consulta: ache a linha, copie e volte à tela.
- Onde não há versão escrita, a linha vale do iOS 17 em diante.
- Uma tela inteira abre a página: serve de molde.
- A ordem dos modificadores muda o resultado.
- Escolha o estado por uma pergunta: quem é o dono deste valor?

## horta-da-vila-com-swift
- Vizinhos cuidam dos mesmos vasos, e cada celular funciona sozinho, sem sinal.
- Cinco perigos guiam o desenho: duas mãos no mesmo vaso, carta perdida, servidor curioso, morte no meio e volume.
- O servidor guarda e entrega cartas fechadas. Ele não sabe o que é uma planta.
- O núcleo é um pacote Swift que compila, roda e é testado fora do Mac.

## horta-da-vila-com-swift-arquitetura
- As regras não conhecem banco, rede, criptografia nem tela.
- As portas dizem o que a aplicação precisa, com as garantias escritas.
- Trocar o correio de verdade por um que perde cartas é trocar uma linha.
- Um teste lê os imports e reprova quem furar a regra.

## horta-da-vila-com-swift-regras
- Cada aparelho escreve só no próprio caderno, com páginas numeradas de 1 em diante.
- Um contador, e não a hora do celular, diz o que veio depois do quê.
- Rega que ninguém viu segura o vaso arrancado; no nome, vence o último, com desempate fixo.
- O teste embaralha a mesma história de vinte jeitos e exige a mesma horta.

## horta-da-vila-com-swift-caderno
- Um ator é o único que escreve, e não espera ninguém entre escolher o número e gravar.
- Páginas e posição no correio são gravadas juntas, ou nenhuma das duas.
- Um retrato a cada 500 páginas faz a horta abrir rápido.
- Matamos o programa dez vezes com kill -9, e nenhuma página garantida sumiu.

## horta-da-vila-com-swift-cofre
- O servidor guarda bytes: não lê a horta e não consegue mudar uma letra dela.
- Uma chave da vila fecha as cartas, e a assinatura de cada um diz quem escreveu.
- Quando alguém entra ou sai, a zeladora cria uma chave nova e a entrega trancada para cada pessoa.
- As chaves privadas nascem no iPhone, moram no Keychain e nunca saem.

## horta-da-vila-com-swift-correio
- Mandar a mesma carta duas vezes não faz mal, e isso dispensa muita precaução.
- Dois pedidos de sincronização ao mesmo tempo viram uma viagem só.
- As páginas vão em lotes de até cem, e as cartas são abertas em paralelo.
- O teste com o servidor de verdade achou o que o de mentira escondia.

## horta-da-vila-com-swift-tela
- O caderno avisa quais vasos mudaram, e não só que algo mudou.
- Cada linha tem o seu modelo, e a rega de um vaso redesenha uma linha entre trezentas.
- Falta de internet não vira mensagem de erro: a página está guardada.
- As frases ficam fora do SwiftUI e são testadas no computador.

## horta-da-vila-com-swift-desempenho-e-entrega
- O caos sorteia toques, quedas e cortes de rede, com semente para repetir os sorteios.
- Um teste só merece confiança depois de pegar um defeito plantado.
- O maior ganho veio de gravar uma linha, e não o arquivo inteiro.
- Lotes maiores que cem páginas e retratos mais raros quase não mudaram nada.
