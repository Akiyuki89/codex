## o-que-sao-o-flutter-e-o-dart
- Dart é a linguagem: palavras e regras para dar ordens ao computador.
- Flutter é o kit feito em Dart que desenha telas e responde a toques.
- Um código só vira aplicativo de Android, iPhone, web e computador.
- O Flutter leva o próprio desenhista dentro do aplicativo, em vez de pedir botões ao celular.
- Dá para usar Dart sem Flutter, mas não Flutter sem Dart.

## flutter-react-native-ou-nativo
- Nativo: um aplicativo por sistema, cada um na linguagem do dono do sistema.
- React Native: um código que pede as peças prontas do sistema.
- Flutter: um código que desenha as próprias peças.
- Marca com visual próprio e time pequeno favorecem o Flutter.
- Teste primeiro a tela mais arriscada do seu projeto, e só então decida.

## como-o-flutter-desenha-a-tela
- Cada quadro passa por três passos: montar, medir e pintar.
- Montar decide o que existe; medir decide tamanho e lugar; pintar dá as ordens de desenho.
- O Impeller recebe essas ordens e fala com a placa gráfica.
- Só refaz o passo quem mudou, e por isso a troca de cor não obriga a medir de novo.
- A 60 quadros por segundo, tudo isso tem cerca de 16 milissegundos.

## quando-nao-usar-flutter
- Site de texto, para ser achado no Google, pede HTML.
- Widget da tela inicial, relógio e outros extras do sistema pedem código nativo.
- Um aplicativo minúsculo sente o peso do motor que vai junto.
- Aplicativo de um sistema só aproveita metade do que o Flutter oferece.
- Uma parte difícil pode ser nativa sem abandonar o resto.

## como-o-dart-e-compilado
- O processador não entende Dart; alguém precisa traduzir.
- JIT traduz enquanto o programa roda, e permite trocar código no ar.
- AOT traduz tudo antes, e o programa abre depressa.
- No Flutter, debug usa JIT; profile e release usam AOT.
- Para o navegador, o Dart vira JavaScript ou WebAssembly.

## dartpad-no-flutter
- DartPad é um editor com botão de rodar, dentro do navegador.
- Roda Dart puro e telas de Flutter, com o resultado ao lado.
- Serve para aprender, tirar dúvida e mostrar um trecho a alguém.
- Não acessa câmera, arquivos nem nada do celular.
- Não cole senha nem código da empresa: o texto pode ir para um servidor.

## instalar-o-flutter
- O caminho recomendado é a extensão Flutter do VS Code, que baixa o resto.
- O Flutter já traz o Dart; não instale os dois.
- Cada destino pede a sua ferramenta: Android Studio, Xcode ou um navegador.
- O comando flutter doctor confere tudo e diz o que falta.
- Para gerar aplicativo de iPhone, é preciso um Mac.

## o-primeiro-aplicativo-no-flutter
- flutter create monta o projeto e flutter run põe na tela.
- runApp entrega ao Flutter a primeira peça, a de fora.
- Cada peça se chama widget e fica dentro de outra.
- Peça que muda precisa de um State, que guarda o que ela lembra.
- setState avisa que algo mudou; sem ele, a tela fica velha.

## emulador-simulador-e-celular-de-verdade-no-flutter
- Emulador imita o Android inteiro, inclusive o aparelho.
- Simulador imita o iPhone por fora e só existe no Mac.
- Velocidade, câmera e toque só se julgam no celular de verdade.
- flutter devices lista onde dá para rodar; -d escolhe.
- Teste também no aparelho mais fraco que o seu público usa.

## hot-reload-e-hot-restart-no-flutter
- Hot reload troca o código e mantém o que o aplicativo lembra.
- Hot restart recomeça do zero, em cerca de um segundo.
- main e initState não rodam de novo no hot reload.
- Variável global já lida mantém o valor velho até um restart.
- Mudou algo em Kotlin, Swift ou no pubspec? Pare e rode outra vez.

## estrutura-de-pastas-do-projeto-no-flutter
- O seu código mora em lib, e começa em lib/main.dart.
- android, ios, web e linux são a casca de cada sistema.
- pubspec.yaml é a ficha do projeto: nome, versão e pacotes.
- build e .dart_tool são geradas; pode apagar.
- pubspec.lock vai para o Git; build não vai.

## pubspec-yaml-e-os-pacotes-no-flutter
- pubspec.yaml diz o que o projeto precisa.
- pubspec.lock anota a versão exata que veio.
- flutter pub add escreve a linha certa por você.
- O sinal ^ aceita melhorias e recusa mudanças que quebram.
- Só cabe uma versão de cada pacote por aplicativo; por isso há conflito.

## ler-as-mensagens-de-erro-no-flutter
- O erro aparece ao escrever, ao rodar ou ao desenhar a tela.
- A primeira linha diz o que houve; procure depois o seu arquivo.
- Na pilha de chamadas, pule as linhas do Flutter e ache a primeira que é sua.
- Faixa amarela e preta quer dizer que a peça não coube.
- Corrija o primeiro erro da lista; os outros costumam ser consequência.

## convencoes-e-analise-de-codigo-no-flutter
- dart format arruma espaços e linhas; não discuta estilo, rode.
- flutter analyze acha defeitos sem executar o programa.
- dart fix corrige sozinho uma parte do que o analyze achou.
- Classes em UpperCamelCase, variáveis em lowerCamelCase, arquivos com sublinhado.
- As regras ligadas ficam em analysis_options.yaml.

## variaveis-final-e-const-em-dart
- var pode receber outro valor do mesmo tipo.
- final recebe um valor uma vez, durante a execução.
- const já está decidido antes de o programa rodar.
- Uma lista final não troca de lista, mas o conteúdo dela muda.
- Na dúvida, final; se o editor sugerir const, aceite.

## tipos-basicos-em-dart
- int conta, double mede, String escreve e bool responde sim ou não.
- O Dart não converte de um tipo para outro sem você pedir.
- A barra / sempre dá double; ~/ dá a parte inteira.
- int.tryParse devolve null quando o texto não é número.
- Só bool vale como condição; zero e texto vazio não valem.

## textos-e-interpolacao-em-dart
- $nome encaixa um valor; ${conta} encaixa uma conta.
- Aspas simples e duplas fazem a mesma coisa.
- Texto não muda: cada método devolve um novo.
- Três aspas permitem várias linhas.
- length conta pedaços internos, e não letras; use characters para emojis.

## null-safety-em-dart
- null quer dizer que não há valor.
- String nunca é null; String? pode ser.
- O compilador só libera o uso depois da conferência.
- Depois de um if, ele lembra e não pede de novo.
- O ! é uma promessa sua; se for falsa, o programa cai.

## late-e-inicializacao-tardia-em-dart
- late adia a exigência de ter valor.
- Usar antes de preencher derruba o programa.
- late com valor na mesma linha só calcula no primeiro uso.
- late final aceita preencher uma vez só.
- Se o valor pode mesmo faltar, o certo é o tipo com ?.

## dynamic-object-e-var-em-dart
- var tem tipo: o do primeiro valor.
- Object aceita qualquer valor, e exige conferir antes de usar.
- dynamic aceita qualquer coisa e desliga a conferência.
- Erro com dynamic só aparece rodando.
- JSON chega como dynamic; converta na entrada e esqueça dele.

## numeros-dinheiro-e-datas-em-dart
- double serve para medir; dinheiro se conta em centavos, com int.
- O pacote intl escreve valores e datas no jeito do Brasil.
- DateTime é um instante; Duration é um intervalo.
- Somar 24 horas não é o mesmo que ir para o dia seguinte.
- Para contar dias de calendário, use datas em UTC.

## expressoes-regulares-em-dart
- Uma expressão regular descreve um formato, e não um texto exato.
- Escreva com r antes das aspas, para as barras passarem intactas.
- ^ e $ obrigam o texto inteiro a combinar.
- \w não reconhece letras com acento; use \p{L} com unicode.
- Repetição dentro de repetição pode travar a tela por segundos.

## condicoes-e-switch-como-expressao-em-dart
- if decide se um trecho roda ou não.
- O ternário escolhe entre dois valores, em uma linha.
- O switch como expressão devolve um valor direto.
- Com enum, o compilador cobra os casos que faltam.
- when acrescenta uma condição a um caso.

## repeticoes-em-dart
- for in passa por cada item, sem contador.
- while repete enquanto a resposta for sim.
- break sai; continue pula para a próxima volta.
- indexed entrega a posição e o item juntos.
- Não remova itens de uma lista durante o for.

## operadores-que-tratam-null-em-dart
- ?. só continua se houver valor; senão, o resultado é null.
- ?? dá um valor reserva no lugar do null.
- ??= preenche só se ainda estiver vazio.
- ?[ ] é o mesmo cuidado para listas e mapas.
- Um ? antes do item o deixa fora da lista quando é null.

## assert-em-dart
- assert para o programa quando algo que deveria ser verdade não é.
- Só funciona durante o desenvolvimento.
- No aplicativo da loja, a linha é ignorada.
- Serve para erro de quem programa, nunca para erro de quem usa.
- Não ponha dentro dele nada que o programa precise fazer.

## funcoes-e-parametros-nomeados-em-dart
- Uma função recebe valores, trabalha e pode devolver um resultado.
- Parâmetros entre chaves são chamados pelo nome.
- required obriga quem chama a informar.
- Sem required, dê um valor padrão ou aceite null.
- A seta => serve para função de uma expressão só.

## escopo-em-dart
- Um nome vale dentro das chaves em que foi criado.
- De dentro se enxerga o que está fora; o contrário não.
- Um nome igual, mais perto, esconde o de fora.
- Uma variável local precisa ser criada antes de ser usada.
- Quanto menor o alcance, menos lugares para procurar um erro.

## funcoes-anonimas-e-closures-em-dart
- Uma função pode ser escrita sem nome e guardada em uma variável.
- Closure é a função que lembra das variáveis em volta dela.
- Ela lembra da variável, e não de uma cópia do valor.
- No for do Dart, cada volta tem a sua própria variável.
- Enquanto a closure viver, o que ela lembra ocupa memória.

## funcoes-que-recebem-funcoes-em-dart
- Uma função pode ser entregue a outra, como qualquer valor.
- Quem recebe decide quando e quantas vezes chamar.
- Sem parênteses, você entrega; com parênteses, você executa.
- VoidCallback é o tipo de uma função sem parâmetros e sem retorno.
- ValueChanged<T> é o tipo de uma função que recebe um valor novo.

## typedef-em-dart
- typedef cria um apelido para um tipo que já existe.
- Fica melhor de ler quando o tipo é uma função.
- Serve também para mapas, listas e records.
- Apelido não protege: os dois nomes são o mesmo tipo.
- Para um tipo novo de verdade, use extension type ou classe.

## bibliotecas-imports-e-visibilidade-em-dart
- Cada arquivo .dart é uma biblioteca.
- import traz o que outra biblioteca oferece.
- Nome que começa com _ só existe no próprio arquivo.
- show, hide e as resolvem nomes repetidos.
- export junta várias bibliotecas em uma porta só.

## geradores-com-sync-e-async-em-dart
- yield entrega um valor, e a função continua depois dele.
- O gerador síncrono devolve um Iterable, que se percorre com for.
- O assíncrono devolve um Stream, com valores que chegam com o tempo.
- Nada roda até alguém pedir o primeiro valor.
- yield com asterisco entrega todos os valores de outra sequência.

## list-set-e-map-em-dart
- List guarda em ordem e aceita repetidos.
- Set não repete e responde depressa se algo está lá.
- Map liga uma chave a um valor.
- Listas começam na posição zero.
- Procurar em um Map pode devolver null.

## spread-if-e-for-dentro-de-colecoes-em-dart
- ... despeja os itens de uma coleção dentro de outra.
- if escolhe se um item entra.
- for cria vários itens de uma vez.
- Um ? antes do item o deixa de fora quando é null.
- É assim que se montam as listas de peças no Flutter.

## iterable-e-transformacoes-em-dart
- where escolhe; map transforma; fold resume em um valor.
- As operações se encadeiam, uma depois da outra.
- A coleção original não muda.
- O resultado é um Iterable; toList faz dele uma lista.
- any, every e contains respondem sim ou não.

## ordenar-agrupar-e-juntar-em-dart
- sort muda a própria lista e não devolve nada.
- sorted e sortedBy, do pacote collection, devolvem outra.
- compareTo diz quem vem antes.
- groupListsBy separa em montes, por uma chave.
- O sort do Dart não garante a ordem entre empatados.

## filas-e-pilhas-em-dart
- Fila: sai primeiro quem chegou primeiro.
- Pilha: sai primeiro quem chegou por último.
- Para pilha, uma List resolve, com add e removeLast.
- Para fila, use Queue; removeAt(0) em List é lento.
- PriorityQueue atende primeiro o mais urgente.

## colecoes-que-nao-mudam-em-dart
- final não protege o conteúdo da lista.
- List.unmodifiable tira uma cópia que ninguém altera.
- UnmodifiableListView é uma janela: só olha, e vê as mudanças.
- const congela tudo, por dentro também.
- A tentativa de mudar só falha rodando, e não ao compilar.

## operacoes-preguicosas-em-dart
- where e map só trabalham quando alguém pede um item.
- Cada item percorre a esteira inteira antes do próximo.
- Parar cedo economiza tudo o que viria depois.
- Percorrer duas vezes faz o trabalho duas vezes.
- toList executa na hora e guarda o resultado.

## classes-e-construtores-em-dart
- Classe é o modelo; objeto é cada um feito a partir dele.
- O construtor recebe os valores e monta o objeto.
- Livro(this.titulo) já guarda o valor no campo.
- Desde o Dart 3.13, os campos podem vir no próprio cabeçalho.
- Um campo com sublinhado só é visto no próprio arquivo.

## construtores-nomeados-const-e-factory-em-dart
- Uma classe pode ter vários construtores, com nomes diferentes.
- const permite objetos prontos antes de o programa rodar.
- factory pode devolver um objeto que já existia.
- factory pode decidir qual classe criar.
- fromJson é o construtor nomeado mais comum no Flutter.

## getters-setters-e-cascata-em-dart
- get calcula na hora e se lê como um campo.
- set confere antes de guardar.
- Não escreva get e set que só repassam o campo.
- .. dá várias ordens seguidas ao mesmo objeto.
- Um getter lento engana quem lê; use um método.

## igualdade-e-hashcode-em-dart
- Por padrão, dois objetos só são iguais se forem o mesmo.
- Reescreva == para comparar pelo conteúdo.
- Quem reescreve == reescreve hashCode com os mesmos campos.
- Listas com o mesmo conteúdo também dão false.
- Records já comparam pelo conteúdo.

## heranca-interfaces-e-mixins-em-dart
- extends herda o que o outro faz; só um por classe.
- implements promete ter tudo o que o outro tem, e escreve por conta própria.
- with acrescenta uma habilidade pronta, um mixin.
- Uma classe comum do Dart também serve de interface.
- abstract marca a classe que não pode ser criada direto.

## enums-em-dart
- enum é um conjunto fechado de opções com nome.
- Trocar texto solto por enum acaba com erro de digitação.
- Cada opção pode ter dados e métodos.
- values lista todas; byName acha pelo nome.
- index muda se você trocar a ordem; não o guarde no banco.

## records-em-dart
- Um record junta valores entre parênteses.
- As partes podem ter nome ou só posição.
- $1 é a primeira parte sem nome.
- Records iguais por dentro são iguais.
- Depois de criado, não muda.

## padroes-e-desestruturacao-em-dart
- Um padrão descreve a forma que um valor deve ter.
- Se combinar, as partes viram variáveis.
- Funciona em switch, if case, for e declarações.
- when acrescenta uma condição.
- É o jeito mais seguro de abrir um JSON.

## classes-sealed-em-dart
- sealed fecha a família: só o mesmo arquivo cria filhos.
- Cada caso leva os próprios dados.
- O switch não precisa de caso para o resto.
- Caso novo? O compilador aponta onde falta tratar.
- É o jeito mais seguro de representar os estados de uma tela.

## extensions-e-extension-types-em-dart
- extension acrescenta métodos a um tipo que já existe.
- O tipo original não muda; o método só aparece para quem importa.
- extension type cria um tipo novo em volta de um valor.
- Ele impede misturar centavos com dias.
- Rodando, some: sobra só o valor de dentro.

## generics-em-dart
- T é um espaço para um tipo que será escolhido no uso.
- Uma lista de textos recusa números por causa disso.
- extends limita quais tipos são aceitos.
- Quase sempre o Dart descobre o tipo sozinho.
- Diferente de dynamic, a conferência continua ligada.

## classes-base-final-e-interface-em-dart
- Sem modificador, a classe aceita extends e implements.
- interface só aceita implements, fora do arquivo.
- base só aceita extends, fora do arquivo.
- final não aceita nenhum dos dois, fora do arquivo.
- Dentro do mesmo arquivo, as restrições não valem.

## sobrecarga-de-operadores-em-dart
- Um operador é um método com nome de símbolo.
- Você escolhe o que o + faz na sua classe.
- [] e []= dão acesso por posição ou chave.
- O resultado deve ser um objeto novo.
- Só vale quando qualquer pessoa adivinha o sentido.

## composicao-no-lugar-de-heranca-em-dart
- Herdar diz que uma coisa é a outra; compor diz que tem a outra.
- Quem herda leva tudo, inclusive o que não queria.
- Peças separadas se trocam e se testam sozinhas.
- O Flutter inteiro é montado assim: peça dentro de peça.
- Herança ainda serve quando é mesmo um tipo de.

## future-async-e-await-em-dart
- Future é a promessa de um valor que ainda não chegou.
- async marca a função que pode esperar.
- await pausa a função, e não o aplicativo.
- Sem await, você recebe a promessa no lugar do valor.
- Erro em um Future se trata com try e catch, desde que haja await.

## o-event-loop-do-dart
- O seu código Dart roda em uma linha só, uma tarefa por vez.
- Toques, respostas e temporizadores entram em uma fila.
- Há uma fila preferencial: a das microtasks.
- Uma tarefa longa segura todas as outras.
- await divide a espera, e não a conta pesada.

## varios-futures-ao-mesmo-tempo-em-dart
- Um await depois do outro soma os tempos.
- .wait em um record espera todos e mantém os tipos.
- Future.wait serve para uma lista de pedidos iguais.
- Se um falhar, os outros continuam rodando.
- Limite quantos pedidos saem de uma vez.

## streams-em-dart
- Future entrega um valor; Stream entrega vários, com o tempo.
- listen assina e devolve uma assinatura, que se cancela.
- await for percorre até o fim.
- Um Stream comum aceita um ouvinte só.
- Não cancelou a assinatura? Ela continua chegando.

## streamcontroller-e-transformacoes-em-dart
- StreamController tem duas pontas: uma recebe, outra entrega.
- add põe um valor; close avisa que acabou.
- Mostre só o stream para fora; esconda o add.
- Entre as pontas, map, where e distinct filtram.
- Debounce espera a pessoa parar de digitar.

## async-com-geradores-em-dart
- A função com asterisco entrega vários valores, com esperas entre eles.
- Ela só começa quando alguém assina.
- Se quem ouve demora, ela espera.
- Ao cancelar, ela para no yield seguinte e roda o finally.
- Um erro lançado chega a quem ouve e encerra tudo.

## isolates-em-dart
- Um isolate roda ao mesmo tempo que o principal.
- Cada um tem a sua memória; nada é compartilhado.
- Eles conversam por mensagens.
- Para uma conta só, use Isolate.run.
- Na web, isolates não existem.

## isolate-run-e-trabalho-longo-em-dart
- Isolate.run recebe uma função e devolve um Future.
- O isolate nasce, trabalha, responde e some.
- O total pode demorar mais; quem ganha é a tela.
- A função leva junto tudo o que ela usa de fora.
- Erros voltam para o try e catch de quem chamou.

## cancelar-e-limitar-o-tempo-em-dart
- Um Future não tem botão de cancelar.
- timeout desiste de esperar; o trabalho continua.
- Numerar os pedidos evita a resposta velha na tela.
- CancelableOperation descarta o resultado.
- Para parar de fato, quem trabalha precisa colaborar.

## zones-em-dart
- Uma zone envolve um trecho e tudo o que ele agenda.
- runZonedGuarded recebe os erros que ninguém tratou.
- zoneValues leva um dado sem passar de mão em mão.
- Também dá para trocar o que print faz.
- No Flutter de hoje, há um gancho mais direto para os erros.

## excecoes-em-dart
- throw interrompe a função e avisa quem chamou.
- on escolhe o tipo de erro; catch dá acesso a ele.
- Trate só o que você sabe resolver.
- finally roda dando certo ou errado.
- rethrow passa o erro adiante, com o rastro intacto.

## erros-proprios-em-dart
- Uma classe com implements Exception já é um erro seu.
- Guarde os dados do problema, e não só uma frase.
- Uma família sealed permite tratar todos com switch.
- Traduza o erro de fora na fronteira.
- O texto para a pessoa fica na tela, e não no erro.

## error-e-exception-em-dart
- Exception: um problema previsto, vindo de fora.
- Error: um engano de quem programou.
- Trate Exception; conserte Error.
- on Exception não pega um Error, e isso é bom.
- Só a rede de segurança pega tudo.

## erros-como-valores-em-dart
- O tipo do retorno avisa que pode falhar.
- Uma classe sealed com dois casos resolve.
- O switch obriga a tratar os dois.
- Exceção continua boa para o que é inesperado.
- Converta de exceção para valor na fronteira.

## registro-de-logs-em-dart
- print serve para um teste rápido, e sai do código depois.
- Um log tem nível, hora, origem e mensagem.
- O pacote logging separa quem anota de quem guarda.
- Só anote aviso e erro no aplicativo da loja.
- Nunca registre senha, token ou dado pessoal.

## tudo-e-widget-no-flutter
- Widget é a descrição de um pedaço da tela, e não o pedaço em si.
- Texto, botão, espaço, alinhamento, tema e até o toque são widgets.
- Uma peça vai dentro da outra, e o conjunto forma uma árvore.
- Quer um comportamento a mais? Envolva a peça em outra.
- Cores, estilos e medidas não são widgets: são valores que você entrega a eles.

## statelesswidget-e-statefulwidget-no-flutter
- StatelessWidget mostra o que recebeu e não lembra de nada.
- StatefulWidget tem ao lado um State, que guarda o que muda.
- setState guarda o valor novo e pede para desenhar de novo.
- O widget é trocado muitas vezes; o State continua o mesmo.
- Comece sem estado e só mude quando a própria peça precisar lembrar.

## composicao-de-widgets-no-flutter
- No Flutter você junta peças prontas em vez de herdar de uma peça maior.
- Um build comprido vira várias classes pequenas, cada uma com um nome.
- Uma peça pode receber outra pelo construtor: é um lugar vago.
- Classe própria tem vida própria; um método que devolve widget, não.
- Divida quando o pedaço tiver nome, se repetir ou mudar sozinho.

## ciclo-de-vida-do-state-no-flutter
- initState roda uma vez, na chegada: é onde se liga o que precisa ser ligado.
- build pode rodar muitas vezes, então só monta peças.
- didUpdateWidget avisa que a mãe mandou uma descrição nova.
- dispose roda uma vez, na saída: desligue tudo o que ligou.
- Depois de um await, confira mounted antes de mexer na tela.

## buildcontext-no-flutter
- BuildContext é o lugar de uma peça dentro da árvore.
- Algo.of(context) sobe a partir dali até achar o que procura.
- Só se enxerga quem está acima, nunca ao lado ou dentro.
- Perguntar com of também assina: se a resposta mudar, a peça se redesenha.
- Depois de um await, confira context.mounted antes de usar o context.

## keys-no-flutter
- Sem key, o Flutter reconhece a peça pelo tipo e pela posição.
- Com key, ele reconhece pelo nome, mesmo que a posição mude.
- Use em listas de peças com memória que mudam de ordem ou perdem itens.
- A key vem do dado, como o código do livro, e nunca do índice.
- Trocar a key de propósito faz a peça recomeçar do zero.

## as-tres-arvores-do-flutter
- Widget é a descrição: barata, fixa e trocada a toda hora.
- Element ocupa o lugar na tela, guarda o State e compara descrições.
- RenderObject mede, posiciona e pinta; é o que custa caro.
- Mesmo tipo e mesma key: o Flutter aproveita o que existe.
- Tipo diferente: joga fora aquele galho inteiro e monta outro.

## const-e-widgets-que-nao-mudam-no-flutter
- const cria o widget uma vez, antes de o programa rodar.
- No redesenho, o Flutter vê o mesmo objeto e não entra nele.
- Só serve quando todos os valores já são conhecidos ao escrever.
- Uma peça const ainda se redesenha se consultar o tema ou o tamanho da tela.
- O efeito vem de ser o mesmo objeto; uma variável final também consegue.

## quando-o-flutter-reconstroi
- O build roda porque a peça pediu, porque a mãe rodou ou porque algo consultado mudou.
- A reconstrução desce pela árvore; nunca sobe.
- Ela para em peças que são o mesmo objeto de antes.
- Vários setState no mesmo quadro geram um desenho só.
- Rodar o build não é repintar: sem diferença, nada é pintado.

## globalkey-no-flutter
- GlobalKey é única no aplicativo e dá acesso à peça que a usa.
- currentState alcança o State, e currentContext, o lugar.
- O uso mais comum é validar um formulário.
- Com ela, uma peça muda de lugar na árvore sem perder a memória.
- Crie uma vez, no State; dentro do build ela apaga tudo.

## text-image-e-icon-no-flutter
- Text escreve; o estilo vem do tema, com ajustes por cima.
- maxLines e overflow decidem o que fazer com texto comprido.
- Image mostra uma figura do aplicativo, da internet ou do aparelho.
- fit diz como a figura se acomoda em um espaço de outra proporção.
- Icon é um desenho de uma cor só, que cresce sem perder nitidez.

## container-padding-e-sizedbox-no-flutter
- Padding dá folga por dentro, entre a borda e o conteúdo.
- SizedBox fixa um tamanho ou abre um espaço vazio.
- Container junta margem, borda, cor, folga e tamanho em uma peça só.
- Precisa de uma coisa só? Use a peça só daquela coisa.
- color e decoration juntos no Container são um erro.

## botoes-e-toques-no-flutter
- O tipo do botão diz a importância da ação.
- Um botão cheio por tela; o resto com menos destaque.
- onPressed com null desliga o botão e muda a aparência.
- Durante um pedido ao servidor, desligue para evitar o toque duplo.
- Para deixar qualquer peça tocável, com efeito de onda, use InkWell.

## scaffold-e-appbar-no-flutter
- Scaffold é a estrutura de uma tela, com lugares já definidos.
- appBar fica no alto, body no meio, e o botão flutuante no canto.
- Cada tela tem o seu próprio Scaffold.
- A seta de voltar aparece sozinha quando há para onde voltar.
- O corpo encolhe quando o teclado abre, para o campo não ficar escondido.

## dialogos-folhas-e-avisos-no-flutter
- O aviso rápido informa e some; não exige resposta.
- A folha sobe de baixo com opções ligadas ao que se está fazendo.
- O diálogo para tudo e exige uma decisão.
- showDialog devolve a resposta; tocar fora devolve null.
- Aviso com botão fica na tela até a pessoa agir, desde o Flutter 3.38.

## icones-e-imagens-da-rede-no-flutter
- Reserve o espaço da figura antes de ela chegar, para a tela não pular.
- loadingBuilder cuida da espera, e errorBuilder, da falha.
- Um ícone é um ótimo substituto quando a capa não existe.
- cacheWidth guarda na memória uma versão do tamanho certo.
- No Android, o aplicativo da loja precisa pedir a permissão de internet.

## gestos-com-gesturedetector-no-flutter
- GestureDetector dá ouvidos a uma peça, e não desenha nada.
- Toque, toque longo, arraste e pinça têm cada um a sua função.
- Vários podem escutar o mesmo dedo; só um ganha.
- Escutar o toque duplo atrasa o toque simples.
- Área transparente não recebe toque, a menos que você peça.

## builder-futurebuilder-e-streambuilder-no-flutter
- Um builder é uma função que devolve a peça, chamada na hora certa.
- FutureBuilder espera uma resposta; StreamBuilder acompanha várias.
- O snapshot traz a situação: esperando, com dado ou com erro.
- Crie o Future uma vez, fora do build, senão o pedido se repete.
- Trate os três casos, e não só o do sucesso.

## widgets-proprios-e-parametros-no-flutter
- Os parâmetros do construtor são a porta de entrada da peça.
- Valores descem pelo construtor; avisos sobem por funções.
- required no que não pode faltar, valor padrão no resto.
- Um enum de variações é mais claro do que três valores bool.
- Desde o Dart 3.13, a classe pode declarar os campos em uma linha só.

## uma-biblioteca-de-componentes-no-flutter
- Uma biblioteca reúne as peças que se repetem, com nome e regras da casa.
- Um arquivo exporta o que é público; o resto fica em src.
- Ela depende do Flutter, e nunca dos livros e das reservas.
- Um catálogo mostra cada peça em cada situação.
- Comece com uma pasta e só vire pacote quando houver motivo.

## widget-previewer-no-flutter
- Uma função marcada com Preview aparece em um painel, sozinha.
- Dá para ver a mesma peça clara, escura, ocupada e com letra grande.
- Ele roda no navegador, então código nativo e dart:io não funcionam ali.
- O que a anotação recebe precisa ser constante e público.
- O previewer é estável desde o Flutter 3.47.

## row-column-e-expanded-no-flutter
- Row põe lado a lado; Column, de cima para baixo.
- O eixo principal é o da fila; o cruzado é o outro.
- Quem tem tamanho próprio é medido primeiro.
- Expanded fica com o que sobrou; vários dividem.
- spacing abre um vão igual entre todas as peças.

## flex-espaco-e-estouro-da-tela-no-flutter
- A fila mede primeiro quem não é flexível, sem impor limite no eixo dela.
- A faixa amarela e preta quer dizer que a soma passou do espaço.
- Texto comprido em uma Row pede Expanded.
- Formulário com teclado aberto pede rolagem.
- Lista dentro de Column pede Expanded em volta da lista.

## wrap-e-fluxo-no-flutter
- Wrap enfileira e, sem espaço, passa para a linha seguinte.
- spacing separa na linha; runSpacing separa as linhas.
- É ideal para etiquetas, filtros e grupos de botões.
- Cada peça fica do seu tamanho; não há Expanded ali.
- Ele monta tudo de uma vez, então não serve para listas longas.

## stack-e-positioned-no-flutter
- Stack empilha; a última da lista fica por cima.
- Positioned prende a peça pela distância até as bordas.
- O tamanho da pilha vem das peças sem Positioned.
- O que passa da borda da pilha aparece cortado e não recebe toque.
- IndexedStack mostra uma de cada vez e guarda a memória das outras.

## como-as-restricoes-funcionam-no-flutter
- Os limites descem, os tamanhos sobem, e a mãe decide a posição.
- Limite é um par: mínimo e máximo de largura e de altura.
- Quando mínimo e máximo são iguais, a filha não tem escolha.
- Limite infinito é o que há dentro de algo que rola.
- O tamanho pedido só vale se couber nos limites recebidos.

## safearea-e-telas-diferentes-no-flutter
- A tela inteira é sua, inclusive atrás do relógio e da câmera.
- SafeArea empurra o conteúdo para longe do que o sistema ocupa.
- Uma dentro da outra não soma: a folga só entra uma vez.
- AppBar, NavigationBar e listas já cuidam da própria parte.
- Fundo e fotos podem ir até a borda; texto e botão, não.

## layout-responsivo-e-adaptativo-no-flutter
- Responsivo é caber no espaço; adaptativo é combinar com o aparelho.
- Decida pela largura da janela, e nunca pelo nome do aparelho.
- 600 e 840 são os pontos de virada do Material.
- A navegação desce para a barra no estreito e vai para a lateral no largo.
- Mude a estrutura de fora e reaproveite as mesmas peças de dentro.

## layoutbuilder-e-mediaquery-no-flutter
- MediaQuery fala da janela inteira do aplicativo.
- LayoutBuilder fala do espaço que aquela peça recebeu.
- Peça reutilizável decide por LayoutBuilder; moldura da tela, por MediaQuery.
- Use sizeOf, e não of, para não se redesenhar à toa.
- Largura de janela não é largura do aparelho.

## layouts-proprios-no-flutter
- Quase sempre Row, Column e Stack resolvem; tente primeiro.
- CustomSingleChildLayout posiciona uma peça com uma regra sua.
- CustomMultiChildLayout mede várias e usa o tamanho de uma para colocar outra.
- O tamanho do conjunto não pode depender das filhas; se precisar, é RenderObject.
- shouldRelayout diz quando a conta precisa ser refeita.

## dobraveis-tablets-e-orientacao-no-flutter
- Trate dobrável aberto e tablet como o que são: mais largura.
- Lista e detalhe lado a lado é o arranjo que mais aproveita o espaço.
- displayFeatures diz onde está a dobra; não ponha um botão em cima dela.
- Nas telas grandes com Android 17, o pedido de travar a orientação é ignorado.
- Guarde o que estava aberto para a virada da tela não recomeçar tudo.

## material-3-e-themedata-no-flutter
- O tema guarda cores, letras e estilos do aplicativo inteiro.
- Uma cor semente gera a paleta completa, já combinando.
- Cada cor tem um papel, e a dupla com on é a cor do que vai por cima.
- Peça a cor pelo papel, e nunca pelo valor.
- O estilo de um tipo de peça também mora no tema.

## cupertino-no-flutter
- Cupertino é o conjunto de peças que imita o visual do iPhone.
- Ele vive no pacote cupertino_ui, separado do Flutter.
- As versões adaptive trocam de cara conforme o sistema.
- Rolagem e gesto de voltar já mudam sozinhos em cada um.
- Escolha entre marca própria e jeito local; meio a meio confunde.

## fontes-imagens-e-recursos-no-flutter
- Um recurso é um arquivo que viaja dentro do aplicativo.
- Só entra o que está declarado no pubspec.yaml.
- Declarar uma pasta não inclui as subpastas dela.
- As pastas 2.0x e 3.0x guardam versões para telas mais densas.
- Mudou o pubspec? Pare e rode de novo; hot reload não basta.

## tema-claro-e-escuro-no-flutter
- MaterialApp aceita dois temas e escolhe pelo aparelho.
- themeMode deixa a pessoa decidir: claro, escuro ou o do sistema.
- Gere os dois da mesma semente, mudando só o brilho.
- Cor escrita na mão é o que some no escuro.
- Leia a escolha guardada antes de abrir a primeira tela.

## cores-dinamicas-no-flutter
- A paleta pode vir do papel de parede, em Android 12 ou mais novo.
- Onde não houver cor do sistema, chega null: tenha a sua de reserva.
- Harmonizar puxa uma cor fixa para perto da paleta do momento.
- Dá também para tirar a paleta de uma imagem, como a capa do livro.
- Cor de marca e cor dinâmica disputam: escolha qual manda.

## extensoes-de-tema-e-tokens-de-design-no-flutter
- Token é uma decisão de design com nome: folga média, livro atrasado.
- ThemeExtension põe os seus tokens dentro do ThemeData.
- copyWith troca uma parte; lerp mistura dois temas na transição.
- O que não muda com o tema pode ser só uma constante.
- Dê nome pelo uso, e não pela cor.

## animacoes-de-tema-no-flutter
- O MaterialApp já troca de tema aos poucos, em 200 ms.
- Durante a troca, quem lê o tema se reconstrói a cada quadro.
- themeAnimationStyle ajusta o tempo e a curva, ou desliga tudo.
- As suas cores entram na transição se o lerp estiver certo.
- Cores lidas fora do tema trocam de uma vez, e destoam.

## svg-e-icones-proprios-no-flutter
- SVG guarda instruções de desenho, e por isso serve em qualquer tamanho.
- O Flutter não lê SVG sozinho: use flutter_svg ou vector_graphics.
- Um SVG com bloco style perde as cores e aparece preto.
- colorFilter pinta o desenho todo de uma cor do tema.
- Muitos símbolos de uma cor só? Uma fonte de ícones resolve.

## listview-e-gridview-no-flutter
- ListView rola em uma direção; GridView arruma em colunas.
- O construtor builder monta cada item só quando ele vai aparecer.
- A lista com children pronta serve para poucos itens fixos.
- Diga a altura do item, se for sempre igual: a lista calcula menos.
- maxCrossAxisExtent faz a grade escolher quantas colunas cabem.

## separadores-secoes-e-cabecalhos-no-flutter
- ListView.separated põe uma peça entre os itens, e nunca depois do último.
- Uma lista com seções é uma lista só, com dois tipos de linha.
- Uma classe sealed diz qual linha é título e qual é livro.
- Para o título grudar no topo, use PinnedHeaderSliver dentro de um grupo.
- Espaço em branco separa tão bem quanto um risco.

## puxar-para-atualizar-no-flutter
- RefreshIndicator envolve a lista e escuta o gesto.
- onRefresh devolve um Future, e a rodinha gira até ele acabar.
- Mantenha a lista antiga na tela enquanto a nova não chega.
- Lista curta não rola: ligue o AlwaysScrollableScrollPhysics.
- Com mouse o gesto não existe; ofereça também um botão.

## slivers-no-flutter
- Sliver é um pedaço de uma área que rola.
- CustomScrollView junta vários em uma rolagem só.
- SliverAppBar encolhe, gruda ou some enquanto a pessoa rola.
- Peça comum entra embrulhada em SliverToBoxAdapter.
- ListView é, por dentro, uma rolagem com um sliver.

## rolagem-infinita-no-flutter
- A lista chega em páginas, e a próxima é pedida antes do fim.
- Uma trava impede pedir a mesma página duas vezes.
- A última linha da lista mostra espera, erro ou fim.
- Paginar por cursor não repete nem pula itens quando a lista muda.
- O pacote infinite_scroll_pagination já traz tudo isso pronto.

## arrastar-reordenar-e-deslizar-itens-no-flutter
- ReorderableListView troca a ordem; Dismissible desliza para fora.
- Os dois exigem uma key que venha do dado.
- onReorderItem já entrega a posição certa, sem descontar um.
- Deslizou? Tire o item dos dados na hora e ofereça desfazer.
- Todo gesto precisa de um caminho alternativo à vista.

## manter-a-posicao-da-rolagem-no-flutter
- Abrir uma tela por cima não perde a posição; destruir a lista, sim.
- PageStorageKey guarda a posição quando a lista some e volta.
- ScrollController lê a posição e manda a lista a um ponto.
- restorationId guarda a posição se o sistema encerrar o aplicativo.
- Itens novos no topo empurram o que a pessoa lia.

## tabelas-e-grades-com-duas-direcoes-no-flutter
- Table alinha colunas; DataTable traz o visual e a ordenação.
- As duas montam todas as células de uma vez.
- TableView monta só as células à vista, nas duas direções.
- Prenda o cabeçalho e a primeira coluna, senão o número perde o sentido.
- No celular, uma lista de cartões costuma ler melhor que uma tabela.

## textfield-e-controladores-no-flutter
- TextField é o campo; o controlador guarda e muda o texto dele.
- Crie o controlador no State e descarte no dispose.
- onChanged avisa a cada letra; onSubmitted, quando a pessoa conclui.
- O rótulo fica sempre à vista; a dica some ao digitar.
- Só precisa saber o que foi digitado no fim? Use o controlador.

## formularios-e-validacao-no-flutter
- Form reúne os campos e valida todos de uma vez.
- validator devolve a mensagem de erro, ou null se estiver certo.
- Valide ao enviar e, depois do erro, a cada correção.
- A mensagem diz como consertar, e não só que está errado.
- A regra fica fora da tela, em uma função que se testa sozinha.

## foco-e-teclado-no-flutter
- Só um campo tem o foco por vez, e é ele que recebe as teclas.
- textInputAction next já passa ao campo seguinte.
- FocusNode serve para mandar o foco a um campo por código.
- Tirar o foco fecha o teclado.
- No celular, tocar fora do campo não fecha o teclado sozinho.

## mascaras-e-formatos-no-flutter
- inputFormatters passa pelo texto antes de ele aparecer.
- O filtro recusa o que não serve; a máscara acrescenta os pontos.
- Guarde o valor limpo e formate só para mostrar.
- Texto colado vem com espaços, traços e o +55: trate também.
- Máscara não valida: um CPF com pontos certos pode ser falso.

## escolhas-datas-e-arquivos-no-flutter
- Poucas opções ficam à vista; muitas, em uma lista que se abre.
- RadioGroup guarda a escolha de um grupo de botões redondos.
- showDatePicker devolve a data, ou null se a pessoa desistir.
- Sem o idioma configurado, o calendário aparece em inglês.
- file_selector abre a janela de arquivos do próprio sistema.

## validacao-no-servidor-no-flutter
- Algumas regras só o servidor conhece: e-mail repetido, livro já levado.
- validator não espera: não dá para pôr um pedido dentro dele.
- Guarde os erros do servidor por campo e mostre com forceErrorText.
- Apague o erro do campo assim que a pessoa mexer nele.
- Falha de rede não é erro de preenchimento: a mensagem é outra.

## navigator-no-flutter
- As telas formam uma pilha, e só a de cima é vista.
- push põe uma tela; pop tira a do topo.
- A de baixo continua viva, com rolagem e texto no lugar.
- pushReplacement troca a de cima; pushAndRemoveUntil limpa a pilha.
- Links e endereços pedem o go_router, e não o Navigator sozinho.

## passar-dados-e-receber-de-volta-no-flutter
- Para levar dados, use o construtor da tela.
- Para trazer de volta, push devolve um Future com o valor do pop.
- Se a pessoa só voltar, o valor é null: trate esse caso.
- Depois do await, confira mounted.
- Com endereço, passe o código do livro, e não o livro inteiro.

## botao-voltar-e-gesto-de-voltar-no-flutter
- Voltar vem de vários lugares: seta, botão, gesto da borda.
- PopScope diz de antemão se a tela pode ser fechada.
- Com canPop false, o aviso chega com didPop false, e você decide.
- Só impeça a saída enquanto houver algo a perder.
- WillPopScope ficou para trás; não use em código novo.

## go-router-no-flutter
- Cada tela ganha um caminho, como /livros/42.
- go vai ao endereço e monta a pilha dele; push empilha por cima.
- Um trecho com dois-pontos é um parâmetro: /livros/:id.
- Rotas dentro de rotas definem quem fica embaixo.
- Crie o GoRouter uma vez, fora do build.

## abas-e-rotas-aninhadas-no-flutter
- A moldura fica; só o miolo troca.
- Cada aba tem a própria pilha de telas.
- StatefulShellRoute guarda a pilha e a rolagem de cada aba.
- goBranch troca de aba; tocar na aba atual volta ao começo dela.
- Uma tela que deve cobrir a barra vai fora da moldura.

## deep-links-no-flutter
- Deep link abre o aplicativo em uma tela, e não só no início.
- App Link e Universal Link usam o endereço do seu próprio site.
- Site e aplicativo precisam se reconhecer, com um arquivo publicado.
- No Flutter, a rota do go_router recebe o caminho sem código a mais.
- Trate o que chega como dado de fora: confira antes de usar.

## rotas-protegidas-por-login-no-flutter
- redirect é consultado antes de mostrar qualquer tela.
- Devolve null para deixar passar, ou outro caminho para desviar.
- Leve o destino original junto, para voltar a ele depois.
- refreshListenable refaz a pergunta quando a sessão muda.
- A tela escondida não é segurança: quem protege é o servidor.

## transicoes-proprias-no-flutter
- A transição padrão já segue o costume de cada sistema.
- PageRouteBuilder troca a de uma rota; o tema, a de todas.
- animation vai de 0 a 1 na ida e de 1 a 0 na volta.
- secondaryAnimation move a tela que está ficando para trás.
- Curta e com sentido: a direção precisa contar algo.

## rotas-com-tipos-no-flutter
- Endereço escrito como texto só dá erro quando alguém toca.
- Com go_router_builder, cada rota é uma classe com os seus campos.
- LivroRoute(id: 42).go(context) monta o endereço por você.
- O id chega já convertido para int; um texto inválido vira página não encontrada.
- Mudou uma rota? Rode o build_runner outra vez.

## guardar-e-restaurar-a-navegacao-no-flutter
- O sistema pode encerrar um aplicativo parado para liberar memória.
- A pessoa volta e espera achar tudo onde deixou.
- restorationScopeId liga o recurso; restorationId dá nome a cada parte.
- RestorationMixin guarda os valores que são seus.
- É para coisas pequenas e passageiras; dados de verdade vão para o banco.

## modais-e-folhas-como-rotas-no-flutter
- showDialog e showModalBottomSheet empilham uma rota.
- Por isso pop fecha, voltar fecha e o PopScope funciona neles.
- Em abas, o diálogo vai por padrão à pilha de fora.
- Um modal com endereço abre por link e sobrevive ao recarregar.
- Só dê endereço ao modal que alguém compartilharia.

## estado-da-tela-e-estado-do-aplicativo-no-flutter
- Estado é todo dado que a tela precisa para se desenhar.
- Estado da tela interessa a um widget só e pode se perder com ele.
- Estado do aplicativo interessa a várias telas e vive fora delas.
- O que dá para calcular a partir de outro dado não se guarda: calcula-se.
- Comece perto do widget e suba só quando outra tela precisar.

## setstate-e-valuenotifier-no-flutter
- setState muda o dado e pede uma nova montagem do widget inteiro.
- Vários setState antes do próximo quadro geram uma montagem só.
- ValueNotifier guarda um valor e avisa quando ele é trocado.
- Mexer por dentro de uma lista não avisa ninguém: troque a lista.
- Depois de um await, confira mounted antes de chamar setState.

## changenotifier-e-listenablebuilder-no-flutter
- ChangeNotifier junta dados, regras e o aviso de mudança em uma classe.
- notifyListeners toca o sino, e quem está inscrito se refaz.
- ListenableBuilder faz a inscrição, a montagem e o cancelamento por você.
- O sino toca para todos, mesmo para quem não usa o dado que mudou.
- Os dados saem só para leitura; mudar, só pelos métodos da classe.

## inheritedwidget-no-flutter
- O dado fica no alto da árvore, e qualquer descendente o pega pelo context.
- Quem lê fica inscrito e se refaz quando o dado muda.
- Os widgets do meio do caminho não recebem nem repassam nada.
- updateShouldNotify decide se a troca merece um aviso.
- Theme.of, MediaQuery.of e o pacote provider funcionam sobre ele.

## imutabilidade-e-copywith-no-flutter
- Um objeto imutável não muda depois de criado: para mudar, faz-se outro.
- copyWith cria a cópia e troca só os campos que você citar.
- Sem uma igualdade própria, duas cópias iguais são consideradas diferentes.
- Guardar as versões antigas dá o “desfazer” quase de graça.
- O copyWith comum não consegue trocar um campo por null.

## estados-de-espera-erro-e-sucesso-no-flutter
- Uma tela que busca dados pode estar parada, esperando, com resultado ou com erro.
- Três variáveis soltas permitem combinações que não existem, como esperar e falhar ao mesmo tempo.
- Com uma classe sealed, o compilador cobra que a tela trate todos os casos.
- Lista sem nenhum item é sucesso, mas merece uma tela própria.
- A resposta de uma busca antiga pode chegar depois da nova: descarte-a.

## comparar-as-opcoes-no-flutter
- Comece com o que vem no Flutter e adote uma biblioteca quando doer.
- Provider é o passo curto a partir do ChangeNotifier.
- Riverpod cuida de dados que vêm da rede e dependem uns dos outros.
- Bloc impõe um formato único, o que ajuda equipes grandes.
- Regra de negócio fora dos widgets importa mais que a biblioteca escolhida.

## provider-no-flutter
- Provider é um InheritedWidget com criação, descarte e leitura prontos.
- watch lê e se inscreve; read só lê; select se inscreve em um pedaço.
- No build use watch ou select; dentro de um toque, read.
- create é para objeto novo; .value é para objeto que já existe.
- ProviderNotFoundException quase sempre é o context errado.

## riverpod
- Um provider é a receita de um dado, declarada fora dos widgets.
- ref.watch cria a ligação: mudou a origem, o resultado se refaz.
- AsyncValue traz espera, erro e valor juntos, para a tela tratar.
- Com isAutoDispose, o dado é descartado quando ninguém mais o usa.
- Uma falha é tentada de novo sozinha, até dez vezes, e isso pode ser desligado.

## bloc-e-cubit-no-flutter
- Um Cubit tem métodos que emitem estados; um Bloc recebe eventos e emite estados.
- BlocBuilder desenha, e BlocListener reage uma vez, com aviso ou navegação.
- Emitir um estado igual ao atual não avisa ninguém, salvo na primeira vez.
- Os eventos do Bloc deixam rastro e permitem regras de concorrência.
- Comece com Cubit e suba para Bloc quando o evento importar.

## signals-no-flutter
- Um signal guarda um valor e percebe sozinho quem o leu.
- computed é uma fórmula: recalcula quando uma origem muda, e só se alguém ler.
- SignalBuilder refaz só o pedaço da tela que leu o signal.
- batch junta várias trocas em um aviso só.
- Desde a versão 7, Watch e .watch(context) estão obsoletos.

## freezed-no-flutter
- O Freezed gera copyWith, ==, hashCode e toString a partir dos campos.
- O copyWith dele aceita null e alcança objetos dentro de objetos.
- Listas saem só para leitura.
- Com sealed, várias formas de estado cabem em poucas linhas.
- Desde a versão 3, a classe é declarada abstract ou sealed.

## hooks-no-flutter
- Um hook guarda algo entre montagens e o descarta quando o widget sai.
- useState, useEffect e useMemoized são os três que mais aparecem.
- Hooks são reconhecidos pela ordem: nunca os chame dentro de if ou laço.
- useFuture pede um Future memorizado, ou a busca se repete.
- É um pacote de terceiros: ótimo para controladores, dispensável no resto.

## testar-o-estado-no-flutter
- A classe do estado se testa sozinha, sem widget e sem emulador.
- Teste a sequência de estados, e não só o último.
- Troque a rede por uma versão falsa que você controla.
- Riverpod usa overrides; Bloc usa bloc_test; ChangeNotifier não precisa de nada.
- Sem igualdade nos estados, a comparação falha mesmo com tudo certo.

## http-e-dio-no-flutter
- http é pequeno e mantido pela equipe do Dart; Dio traz mais coisas prontas.
- No http, um 404 não é erro: confira o statusCode. No Dio, vira exceção.
- Crie um cliente só e reaproveite: as conexões ficam abertas e o próximo pedido sai mais rápido.
- Dados na consulta vão em um Uri, nunca colados à mão no texto.
- No Android, a versão final só acessa a rede com a permissão INTERNET no manifesto principal.

## json-e-geracao-de-codigo-no-flutter
- jsonDecode devolve mapas e listas sem tipo: converta logo na entrada.
- fromJson lê o mapa e monta o objeto; toJson faz a volta.
- Um campo que pode faltar é opcional no tipo, ou tem valor padrão.
- json_serializable escreve as duas conversões a partir dos campos da classe.
- Número com casas decimais: leia como num e converta, porque 12 chega como int.

## cliente-de-api-com-tipos-no-flutter
- Junte todos os endereços em uma classe: a tela pede livros, e não URLs.
- Cada método recebe e devolve tipos: o compilador confere os dois lados.
- O Retrofit escreve o corpo dos métodos a partir de anotações, em cima do Dio.
- Listas em páginas ganham um tipo próprio, reaproveitado por qualquer item.
- Um cliente tipado se testa com um servidor falso, sem internet.

## erros-novas-tentativas-e-tempo-limite-no-flutter
- Tempo esgotado, falta de rede e erros 5xx podem passar sozinhos: vale tentar de novo.
- Erros 4xx, como 404 e 422, dão a mesma resposta amanhã: não repita.
- Espere cada vez mais entre as tentativas, com um pouco de sorteio.
- Repetir um POST pode criar duas reservas: só com uma chave que o servidor reconheça.
- Traduza a exceção técnica para poucos casos que a tela saiba explicar.

## interceptadores-no-flutter
- O interceptador vê cada pedido na saída, cada resposta na chegada e cada erro.
- Toda passagem precisa terminar em next, resolve ou reject, uma vez só.
- resolve no pedido responde sem ir à rede; reject vira erro.
- Eles rodam na ordem em que foram adicionados, inclusive na volta.
- Não registre senhas nem credenciais: o registro também vaza.

## login-e-renovacao-de-token-no-flutter
- O token de acesso dura minutos e vai em cada pedido; o de renovação dura semanas e só serve para trocar.
- Quando o servidor responde 401, renove e refaça o pedido, sem incomodar a pessoa.
- Cinco pedidos vencidos ao mesmo tempo devem gerar uma renovação, e não cinco.
- Falha de rede ao renovar não é motivo para deslogar ninguém.
- Os tokens moram no armazenamento seguro do sistema, e não nas preferências.

## websocket-no-flutter
- Em um WebSocket, os dois lados falam quando querem, pela mesma conexão.
- web_socket_channel entrega as mensagens em um Stream e recebe as suas em um sink.
- A conexão vai cair: reconecte sozinho, esperando mais a cada tentativa.
- Ao voltar, busque o que perdeu; o WebSocket não guarda mensagens.
- Feche quando o aplicativo sair da frente e reabra quando voltar.

## graphql-no-flutter
- Em GraphQL, o aplicativo escreve quais campos quer e recebe só eles.
- Uma tela pode juntar livro, autor e fila em um pedido só.
- Erro vem dentro da resposta, muitas vezes com o número 200: confira hasException.
- O cliente guarda cada objeto uma vez, pelo tipo e pelo id, e atualiza todas as telas que o mostram.
- Gere as classes a partir do esquema: o campo errado aparece antes de rodar.

## grpc-no-flutter
- O arquivo .proto é o contrato; dele saem as classes e o cliente em Dart.
- As mensagens viajam em bytes, com números no lugar dos nomes dos campos.
- O servidor pode mandar um fluxo de respostas, que chega como Stream.
- Todo pedido leva um prazo; sem ele, a espera pode não ter fim.
- No navegador, o gRPC comum não funciona: é preciso gRPC-Web e um tradutor no caminho.

## cache-de-rede-e-de-imagens-no-flutter
- Cache é uma cópia que pode ser jogada fora: sem ela, o aplicativo fica lento, e não quebrado.
- O servidor diz o prazo de validade no cabeçalho Cache-Control.
- Vencido o prazo, o ETag permite perguntar se mudou, sem baixar tudo de novo.
- O Image.network guarda só na memória; cached_network_image guarda também no aparelho.
- Ao sair da conta, limpe o cache: ele tem dados da pessoa.

## envio-e-download-de-arquivos-no-flutter
- Arquivo grande passa aos pedaços: nunca carregue tudo na memória.
- FormData monta o envio com arquivo e campos; onSendProgress conta o andamento.
- Baixe com nome provisório e só renomeie quando terminar e conferir.
- O cabeçalho Range pede só o que falta, se o servidor aceitar.
- Com o aplicativo fora da frente, só um pacote que usa o sistema termina a transferência.

## shared-preferences-no-flutter
- Serve para escolhas pequenas: tema, idioma, ordem da lista.
- Guarda texto, número, sim ou não e lista de textos, cada um com uma chave.
- SharedPreferencesAsync e SharedPreferencesWithCache substituem o antigo SharedPreferences.
- Não é lugar de senha, nem de lista de livros.
- Junte todas as chaves em uma classe, com valor padrão para cada uma.

## dados-sensiveis-no-flutter
- Tokens e chaves vão para o armazenamento seguro; preferências comuns, não.
- No iPhone, o cofre é o Keychain; no Android, uma chave do Keystore cifra os dados.
- Escreva como se o cofre pudesse voltar sem nada: a pessoa entra de novo.
- No iPhone, o que está no Keychain costuma sobreviver à desinstalação.
- Segredos também vazam por registros, cópias de segurança e capturas de tela.

## arquivos-e-pastas-no-flutter
- Cada aplicativo tem as suas pastas, e os outros não entram nelas.
- Temporária: o sistema apaga quando quiser. Documentos: fica até a pessoa desinstalar.
- Guarde no banco só o caminho relativo; no iPhone, o começo dele muda.
- Grave em um arquivo provisório e renomeie, para nunca deixar um pela metade.
- Entregar um arquivo à pessoa é outra coisa: use a janela de salvar ou o compartilhar.

## banco-local-com-drift
- O Drift usa o SQLite, um banco que é um arquivo só dentro do aplicativo.
- Você descreve as tabelas em Dart, e o gerador cria as classes e as consultas.
- Coluna errada é erro de compilação, e não falha na mão da pessoa.
- watch devolve um Stream que emite de novo quando a tabela muda.
- Em teste, o banco roda na memória, com o mesmo SQL de verdade.

## relacoes-e-migracoes-no-drift
- Uma relação é uma coluna que guarda o id da outra tabela.
- O SQLite só cobra as relações se você ligar foreign_keys a cada abertura.
- Mudou uma tabela? Aumente schemaVersion e escreva o passo entre as versões.
- make-migrations guarda o desenho de cada versão e gera os testes dos passos.
- Quem ficou um ano sem atualizar passa por todos os passos, um por um.

## aplicativo-offline-primeiro-no-flutter
- A tela nunca espera a rede: ela mostra o que está no banco local.
- A resposta do servidor vai para o banco, e a tela se atualiza pela observação.
- Falhar ao atualizar é um aviso discreto, e não uma tela de erro.
- Diga de quando são os dados: “atualizado há 2 horas”.
- Nem tudo cabe offline: decida, ação por ação, o que exige o servidor.

## fila-de-acoes-pendentes-no-flutter
- A mudança e a anotação “falta enviar” são gravadas na mesma transação.
- Cada ação leva uma chave única, para o servidor reconhecer repetições.
- Entregue em ordem, e pare na primeira falha de rede.
- Ação recusada pelo servidor sai da fila, é desfeita e avisada à pessoa.
- A fila anda ao abrir o aplicativo, quando a rede volta e em segundo plano.

## sincronizacao-e-conflitos-no-flutter
- Peça só o que mudou desde a última vez, com um marcador dado pelo servidor.
- Apagar também é uma mudança: sem uma marca, o item volta.
- “O último ganha” perde o trabalho de alguém em silêncio.
- Guardar a versão de partida permite juntar campos mudados por pessoas diferentes.
- Relógio de celular não serve para decidir quem veio depois.

## firebase-no-flutter
- O Firebase oferece login, banco de documentos, arquivos e outros serviços sem servidor próprio.
- O comando `flutterfire configure` liga o projeto do Google ao seu aplicativo.
- O Firestore guarda documentos e avisa a tela quando algo muda.
- Quem protege os dados são as regras de segurança, que rodam no Google, e não o seu código.
- A conta vem por documento lido: uma consulta sem limite sai cara.

## supabase-no-flutter
- O Supabase entrega um PostgreSQL com login, arquivos e API prontos.
- Os dados ficam em tabelas, com SQL, chaves estrangeiras e junções.
- A chave publicável vai no aplicativo; a secreta, nunca.
- Quem protege cada linha é a política escrita no banco (RLS).
- As chaves antigas, anon e service_role, saem de uso no começo de 2027.

## notificacoes-push-com-firebase-no-flutter
- O servidor entrega a mensagem ao Firebase, e o sistema do celular a mostra.
- O endereço de cada instalação agora é o FID; o antigo token está obsoleto.
- Aplicativo aberto, no fundo e fechado são três casos, com três caminhos.
- Mande um dado que diga qual tela abrir, e confira esse dado antes de usar.
- Push pode atrasar ou não chegar: a verdade continua no servidor.

## animacoes-implicitas-no-flutter
- Troque Container por AnimatedContainer, dê uma duração, e a mudança vira movimento.
- Mudou no meio do caminho? A animação parte de onde está, sem pulo.
- AnimatedSwitcher troca uma peça por outra, desde que as chaves sejam diferentes.
- TweenAnimationBuilder anima qualquer valor, até um número na tela.
- Quando é preciso repetir, pausar ou voltar, passe ao AnimationController.

## curvas-e-tempos-no-flutter
- Uma curva transforma tempo que passou em caminho andado.
- O que entra na tela freia no fim; o que sai acelera.
- Movimento pequeno pede de 100 a 200 ms; tela inteira, de 300 a 500 ms.
- A volta costuma ser mais rápida do que a ida.
- Respeite quem pediu menos movimento: no iPhone, isso fica por sua conta.

## animationcontroller-no-flutter
- O controlador é um número que anda de 0 a 1 durante o tempo que você disser.
- Você manda: forward, reverse, repeat, stop.
- O vsync acerta o passo com a tela e para a animação que ninguém vê.
- Todo controlador criado precisa de um dispose.
- Para só repetir, use RepeatingAnimationBuilder, que cuida de tudo.

## hero-no-flutter
- Envolva a peça das duas telas em Hero, com a mesma tag.
- A tag precisa ser única dentro de cada tela.
- Na lista, monte a tag com o id do item, e nunca com o título.
- Dentro do voo, o texto precisa do estilo da própria tela.
- As duas imagens devem ser a mesma, já carregada, para não piscar.

## animatedbuilder-e-tween-no-flutter
- O controlador diz quanto andou; o Tween diz o que isso significa.
- Um controlador pode mover vários Tween ao mesmo tempo.
- O AnimatedBuilder refaz só o seu pedaço, a cada quadro.
- O que não muda vai no child, montado uma vez só.
- Transições prontas, como FadeTransition, custam ainda menos.

## animacoes-em-sequencia-no-flutter
- Use um controlador para tudo, e não um por peça.
- Cada peça anda em um Interval, uma fatia de 0 a 1.
- Fatias que se cruzam parecem um movimento só.
- Em lista, limite a cascata aos primeiros itens.
- Uma tabela em milissegundos evita contas espalhadas.

## animacao-ligada-a-rolagem-no-flutter
- Aqui não existe duração: a posição da rolagem é que comanda.
- Para o cabeçalho que encolhe, use SliverAppBar, que já faz tudo.
- Transforme pixels rolados em um andamento de 0 a 1.
- Nunca chame setState da tela a cada pixel rolado.
- Efeito demais na rolagem atrapalha quem quer ler.

## fisica-e-molas-no-flutter
- Quando um dedo solta uma peça, use mola, e não duração com curva.
- A mola recebe a velocidade do dedo, e a troca não dá tranco.
- Duração e quique bastam para descrever uma mola.
- animateWith toca uma simulação no controlador.
- A velocidade também diz a intenção: um peteleco descarta o cartão.

## lottie-e-rive-no-flutter
- Lottie toca um filme vetorial exportado, em geral, do After Effects.
- Rive toca uma animação que reage: tem estados e recebe valores do aplicativo.
- Os dois arquivos são vetoriais e nítidos em qualquer tela.
- Guarde o arquivo no aplicativo e mostre algo parado se ele falhar.
- Muitas animações na mesma tela gastam bateria: pause as escondidas.

## resposta-tatil-no-flutter
- HapticFeedback vem no Flutter e não pede permissão.
- Escolha pelo significado: seleção, impacto, sucesso ou erro.
- Cada sistema traduz o pedido à sua maneira.
- Vibre na mudança, e não a cada quadro do arrasto.
- O tato reforça a tela: nunca é o único aviso.

## custompainter-no-flutter
- CustomPaint reserva o espaço; CustomPainter desenha nele.
- O ponto zero é o canto de cima, à esquerda, e y cresce para baixo.
- O que se desenha depois fica por cima.
- shouldRepaint responde se algo que afeta o desenho mudou.
- Para animar, passe a animação em repaint: nada é remontado.

## graficos-no-flutter
- Comece pela pergunta que o gráfico responde, e não pelo tipo dele.
- Barras comparam; linhas mostram o tempo; a pizza quase nunca ajuda.
- O fl_chart cobre os casos comuns, com toque e animação.
- Desenhar o seu é questão de uma conta: valor vira posição.
- Com milhares de pontos, reduza antes de desenhar.

## renderobject-proprio-no-flutter
- Widgets descrevem; os RenderObject medem, pintam e recebem o toque.
- Use quando o tamanho depende do conteúdo de um jeito que nenhum widget faz.
- performLayout recebe limites e define o próprio tamanho.
- Cada propriedade avisa só o necessário: medir de novo ou só repintar.
- Quase nunca é preciso: tente a escada de opções antes.

## recortes-filtros-e-desfoque-no-flutter
- Canto redondo em cor de fundo não precisa de recorte: use a decoração.
- ImageFiltered desfoca o filho; BackdropFilter, o que está atrás.
- Sempre ponha um recorte em volta do BackdropFilter.
- Vários vidros na mesma tela devem dividir um BackdropGroup.
- Opacity em lista custa caro; prefira cor com transparência.

## shaders-no-flutter
- O shader responde uma pergunta: que cor tem este ponto?
- Todos os pontos são calculados ao mesmo tempo, na placa gráfica.
- Os uniforms são os valores que o Dart entrega: tamanho, tempo, cor.
- O arquivo é escrito em GLSL e declarado no pubspec.
- Carregue antes de precisar, e tenha um plano sem shader.

## permissoes-no-flutter
- Toda permissão aparece em dois lugares: declarada no projeto e pedida com o aplicativo aberto.
- Peça no toque do botão que precisa dela, nunca na abertura.
- No iPhone, falta de texto no Info.plist fecha o aplicativo na hora do pedido.
- No Android, só o resultado do pedido diz se a pessoa negou de vez.
- Quem nega continua usando o resto do aplicativo.

## camera-e-galeria-no-flutter
- image_picker abre a câmera ou o seletor do sistema e devolve o arquivo pronto.
- camera mostra a imagem dentro da sua tela, e o trabalho de cuidar dela passa a ser seu.
- Peça a foto já reduzida: maxWidth e imageQuality.
- A foto escolhida mora em uma pasta temporária; copie para guardar.
- No Android, recupere a foto perdida quando o aplicativo reabrir.

## localizacao-e-mapas-no-flutter
- São dois assuntos separados: saber a posição e desenhar o mapa. Um funciona sem o outro.
- A pessoa pode dar só a posição aproximada. O aplicativo precisa aceitar.
- Limite o tempo da espera e tenha uma saída sem localização.
- distanceFilter evita receber um aviso a cada passo.
- Mapa aberto exige crédito visível e identificação do aplicativo.

## notificacoes-no-flutter
- Notificação local é criada no próprio aparelho. Push vem de um servidor.
- Quem mostra o aviso agendado é o sistema, mesmo com o aplicativo fechado.
- No Android, todo aviso pertence a um canal, e a pessoa controla cada canal.
- Horário exato no Android 14 em diante precisa de autorização à parte.
- O toque leva um payload, que diz qual tela abrir.

## tarefas-em-segundo-plano-no-flutter
- Você pede; quem decide a hora é o sistema.
- No Android, tarefa periódica tem intervalo mínimo de 15 minutos.
- No iPhone, o sistema pode rodar uma vez por dia, ou nenhuma.
- A tarefa roda em outro isolate: sem telas e sem as variáveis do aplicativo.
- Escreva a tarefa para poder ser repetida sem estrago.

## audio-e-video-no-flutter
- just_audio toca som; video_player toca vídeo. Os dois precisam de dispose.
- Diga ao sistema que tipo de som é o seu: fala pausa, música abaixa.
- Fone desconectado pausa. Sempre.
- Tocar com a tela apagada pede audio_service e declarações nos dois sistemas.
- O estado do tocador já vem em streams: a tela só mostra.

## sensores-no-flutter
- O acelerômetro sente a gravidade: parado na mesa, ele marca 9,8 e não zero.
- Os números tremem. Filtre antes de mostrar.
- Um gesto se reconhece por um limite e um tempo de descanso.
- Cancele a leitura quando a tela sai: sensor ligado gasta bateria.
- Sempre ofereça um botão que faça o mesmo.

## bluetooth-no-flutter
- BLE é o Bluetooth de baixo consumo, para mensagens curtas. Caixa de som usa o outro.
- O aparelho se divide em serviços, e cada serviço em características.
- O que chega são bytes: a especificação diz como ler.
- A conexão cai, e isso é normal. Reconectar faz parte do código.
- Leia a licença do pacote antes de escolher.

## qr-code-e-codigo-de-barras-no-flutter
- O mobile_scanner abre a câmera e entrega o texto do código pronto.
- Limite os formatos: a leitura fica mais rápida e erra menos.
- A câmera vê o mesmo código muitas vezes. Trate só uma.
- Confira o dígito verificador antes de ir à internet.
- O conteúdo de um QR é texto de estranho: nunca abra sem olhar.

## biometria-no-flutter
- O aplicativo nunca vê a digital nem o rosto: recebe só um sim ou um não.
- Deixe a senha do aparelho como alternativa.
- Cancelar não é erro. Não mostre alerta.
- Biometria não substitui o login: ela protege o aparelho já conectado.
- O sim é uma resposta do aparelho; a trava de verdade fica no cofre do sistema.

## compras-no-aplicativo-no-flutter
- Conteúdo digital é vendido pela loja. Produto físico, não.
- A resposta da compra chega por um stream, e pode chegar em outro dia.
- Quem decide se a compra vale é o seu servidor, perguntando à loja.
- Só confirme a compra depois de entregar.
- O botão Restaurar compras é obrigatório na App Store.

## compartilhar-com-outros-aplicativos-no-flutter
- A folha de compartilhar é do sistema: você entrega o conteúdo e a pessoa escolhe o destino.
- Nenhuma permissão é necessária para enviar.
- Compartilhe um link que abre no seu aplicativo, e não só um texto.
- No iPad, diga de onde a folha nasce.
- Para receber, é preciso se declarar no Android e criar uma extensão no iPhone.

## widgets-da-tela-inicial-no-flutter
- O widget da tela inicial não é um widget do Flutter: é código nativo de cada sistema.
- Aplicativo e widget conversam por um punhado de valores guardados.
- Quem escolhe a hora de redesenhar é o sistema, e com economia.
- Mande textos prontos: a conta fica no Dart, uma vez só.
- Mostre sempre de quando é a informação.

## platform-channels-e-pigeon-no-flutter
- O Dart não enxerga o Kotlin nem o Swift. Os dois trocam mensagens por um canal com nome.
- Toda chamada volta em um Future e pode falhar.
- Com MethodChannel, nomes e tipos são texto livre, e o erro só aparece com o aplicativo aberto.
- O Pigeon lê um contrato em Dart e escreve os dois lados.
- Procure um pacote pronto antes de escrever a ponte.

## ffi-com-dart
- O FFI chama uma função em C direto, sem mensagem e sem Future.
- O coletor de lixo do Dart não enxerga a memória do C. Quem pede, devolve.
- O gancho de build compila o C junto com o aplicativo.
- C não é sinônimo de mais rápido. Copiar dados custa, e medimos um caso em que o Dart ganhou.
- Um erro de memória derruba o aplicativo inteiro, sem exceção para capturar.

## criar-um-plugin-no-flutter
- Pacote é Dart. Plugin é Dart mais código nativo de cada sistema.
- O comando de criação já monta o projeto com Pigeon e um aplicativo de exemplo.
- Quem usa o plugin fala com uma classe. Atrás dela, uma interface que cada sistema cumpre.
- A tela pode existir ou não, então o plugin precisa ouvir quando ela chega e vai embora.
- Publicar é para sempre. Nem toda ponte precisa virar pacote público.

## telas-nativas-dentro-do-flutter
- O Flutter desenha tudo sozinho. Um componente nativo entra por um buraco reservado na tela.
- No Dart são dois widgets: AndroidView e UiKitView.
- Mapas, vídeos e navegadores embutidos costumam ser telas nativas por dentro.
- Cada uma custa caro. Uma por tela vai bem, uma por item de lista não.
- Os gestos são disputados pelos dois lados, e é você quem desempata.

## colocar-flutter-em-um-aplicativo-que-ja-existe
- O Flutter pode ser uma biblioteca dentro de um aplicativo nativo, e não o dono dele.
- Cada tela Flutter precisa de um motor. Ligá-lo demora, então ligue antes.
- Motores do mesmo grupo dividem recursos e custam pouco a mais.
- Dois motores não dividem variáveis. O que é comum mora no lado nativo.
- Comece por uma tela só, de ponta, com volta atrás.

## escolher-bons-pacotes-no-flutter
- Todo pacote é código que você passa a manter sem ter escrito.
- Olhe a data, quem publica, a licença, as plataformas e os problemas abertos.
- Pontos e curtidas ajudam a filtrar. Não decidem.
- Deixe o pacote atrás de uma classe sua, e trocá-lo mexe em um arquivo.
- Às vezes trinta linhas suas valem mais que um pacote.

## por-que-separar-em-camadas-no-flutter
- Uma tela que busca, guarda, decide e desenha muda por quatro motivos diferentes.
- Separar é pôr cada motivo de mudança em um arquivo.
- O ganho aparece no segundo pedido de mudança, e não no primeiro.
- A regra sem Flutter se testa em menos de um milissegundo.
- Aplicativo de duas telas não precisa de tudo isso.

## dominio-aplicacao-dados-e-tela-no-flutter
- Domínio: o que é verdade na biblioteca, com ou sem aplicativo.
- Aplicação: os passos de uma tarefa, na ordem.
- Dados: servidor, banco, arquivo e plugins do aparelho.
- Tela: mostrar, ouvir e escolher as palavras.
- Os guias usam nomes diferentes. A pergunta que separa é a mesma.

## a-regra-da-dependencia-no-flutter
- A regra cabe em uma linha: import só para dentro.
- O centro muda pouco. A borda muda toda hora.
- Quando o centro precisa da borda, ele declara uma interface, e a borda obedece.
- Chamar para fora pode. Conhecer o que está fora, não.
- Um teste de trinta linhas confere todos os imports do projeto.

## entidades-e-casos-de-uso-no-flutter
- Objeto de valor: um dado que já nasce conferido, como um ISBN ou um preço.
- Entidade: algo com identidade, que muda e sabe o que pode mudar.
- Caso de uso: uma tarefa da pessoa, do começo ao fim, com um nome só.
- Estado impossível é o que o tipo não deixa escrever.
- Caso de uso que só repassa a chamada pode ser apagado.

## solid-em-dart
- S: uma classe, um motivo para mudar.
- O: acrescentar sem reescrever o que já funciona.
- L: o filho cumpre o que o pai prometeu.
- I: peça só o que você usa.
- D: dependa do pedido, e não de quem atende.

## pastas-por-funcionalidade-no-flutter
- Pasta por tipo espalha uma mudança por cinco lugares.
- Pasta por funcionalidade põe a mudança em um lugar só.
- Cada funcionalidade tem uma porta: um arquivo com o que os outros podem usar.
- A pasta comum só recebe o que três lugares já usam.
- Se duas funcionalidades se importam nos dois sentidos, a divisão está errada.

## arquitetura-em-camadas-no-flutter
- Oito arquivos pequenos, cada um com um assunto.
- Os dados descem por um caminho só, e as ordens sobem por outro.
- Um lugar guarda a verdade, e todas as telas olham para ele.
- Cada camada tem o seu teste, e um teste só atravessa todas.
- Comece com menos. Cada arquivo aqui responde a um problema que apareceu.

## injecao-de-dependencia-no-flutter
- Injetar é receber pelo construtor. Nenhum pacote é necessário.
- Um lugar só cria tudo. Os outros recebem.
- O pacote serve para levar o objeto até o fundo da árvore de widgets.
- Singleton guarda estado entre testes e esconde de quem a classe depende.
- Escolha o pacote que você já usa para estado.

## mvvm-no-flutter
- View desenha. ViewModel guarda o que ela mostra. Model são os dados e as regras.
- O ViewModel não conhece widget nem contexto.
- Cada ação tem três estados: rodando, deu certo, deu errado.
- Um Command guarda esses três estados e impede o toque duplo.
- Aviso é um acontecimento. Mostre uma vez e apague.

## repositorios-rede-banco-e-cache-no-flutter
- Quem pede não sabe se o dado veio da memória, do banco ou da rede.
- Mostre o guardado na hora e troque quando o novo chegar.
- Todo dado guardado precisa de uma idade.
- Dez pedidos iguais ao mesmo tempo viram um só.
- No logout, o repositório esquece tudo.

## mapear-dados-entre-camadas-no-flutter
- O servidor, o banco e a tela querem formatos diferentes. Tudo bem.
- Converta na borda, uma vez, assim que o dado chega.
- Todo campo de fora pode faltar, mudar de tipo ou trazer um valor novo.
- Um item torto não derruba a lista inteira.
- Se os formatos são iguais, uma classe só basta.

## telas-sem-regra-de-negocio-no-flutter
- Um if no build pode ser de desenho ou de decisão. Só o primeiro fica.
- Calcule antes tudo o que a tela mostra, em um objeto simples.
- Esse objeto se testa como tabela: entrada, saída.
- O widget recebe pronto e desenha.
- Cada condição que sai do build é um teste de tela a menos.

## erros-de-ponta-a-ponta-no-flutter
- Capture onde dá para fazer algo a respeito. No resto, deixe passar.
- Cada fronteira traduz o erro para as palavras de quem está dentro.
- A causa original vai junto, para o registro.
- A pessoa lê o que aconteceu e o que ela pode fazer.
- Defeito de programação não vira aviso educado. Vira relatório.

## projeto-em-varios-pacotes-no-flutter
- Pasta é um combinado. Pacote tem uma lista escrita do que pode usar.
- Um pacote em Dart puro testa sem Flutter, e mais rápido.
- Só o que está fora de lib/src é para os outros.
- Comece por um pacote, com as regras. O resto vem quando doer.
- Dividir cedo demais custa mais que dividir tarde.

## workspaces-do-dart-e-melos
- O workspace é do Dart: uma lista no pubspec da raiz e uma linha em cada pacote.
- Um pub get e um pubspec.lock para o repositório inteiro.
- Todos os pacotes usam a mesma versão de cada dependência.
- O Melos roda testes, análise e versões em vários pacotes, e só nos que mudaram.
- Comece sem o Melos. Ele entra quando os comandos se repetem.

## regras-de-dependencia-entre-pacotes-no-flutter
- No workspace, um import não declarado compila. Só o analisador avisa.
- Suba dois avisos do Dart para erro, e metade do problema some.
- Escreva em uma tabela quem pode usar quem.
- O Dart aceita um círculo entre pacotes. Você não deveria.
- Pacote novo só entra com a regra dele escrita.

## geracao-de-codigo-com-build-runner-no-flutter
- Um gerador lê um arquivo seu e escreve outro ao lado.
- O gerado não se edita. Muda-se a origem e gera-se de novo.
- A primeira vez é lenta. As seguintes refazem só o que mudou.
- Gerou no Git? Então confira no servidor se está em dia.
- Um gerador seu cabe em cinquenta linhas.

## feature-flags-no-flutter
- Publicar e liberar são duas decisões, em dois momentos.
- Toda chave tem um valor de fábrica, para quando a rede não responde.
- A mesma pessoa vê sempre a mesma coisa.
- Troque no começo da tela, e não no meio do uso.
- Chave sem data de morte vira parede.

## migrar-um-projeto-baguncado-aos-poucos-no-flutter
- Reescrever do zero para tudo, e perde regras que só o código velho sabe.
- Antes de mexer, escreva um teste do que ele faz hoje, certo ou errado.
- Abra uma fresta: uma interface entre a tela e o código velho.
- Rode o velho e o novo com os mesmos dados e compare.
- Uma catraca impede a bagunça de crescer enquanto você limpa.

## os-16-milissegundos-de-cada-quadro-no-flutter
- A 60 quadros por segundo, cada um tem 16,7 ms. A 120, tem 8,3 ms.
- Duas threads trabalham no quadro: a de UI, com o seu Dart, e a de raster, que pinta.
- Passou um pouco do prazo, o quadro só aparece na próxima batida da tela.
- A média esconde o engasgo. Olhe os piores quadros.
- Com a tela parada, o Flutter não desenha nada.

## modo-profile-e-aparelho-fraco-no-flutter
- O modo debug troca velocidade por conforto de quem programa. Não meça nele.
- O modo profile é o de loja, com uma janela para as ferramentas de medida.
- O modo release é o que a pessoa instala, sem janela nenhuma.
- Emulador e simulador não aceitam o modo profile.
- Meça no aparelho mais fraco que o seu público usa de verdade.

## o-impeller-motor-de-desenho-no-flutter
- O Impeller recebe as ordens de pintura e fala com a placa gráfica.
- Os programinhas de desenho dele são compilados junto com o motor, e não durante o uso.
- Isso acaba com o engasgo da primeira vez de cada animação.
- É o único motor no iPhone e o padrão no Android 10 ou mais novo. Na web, continua o Skia.
- Só desligue para comparar, e conte o problema a quem cuida do Flutter.

## flutter-devtools
- DevTools vem com o Flutter e abre no navegador ou dentro do editor.
- Cada aba responde uma pergunta. Comece pela pergunta, e não pela aba.
- Layout e reconstrução se investigam em debug; tempo e memória, em profile.
- Com o modo release, ele não se conecta.
- Seu código pode mandar marcas para lá, com dart:developer.

## linha-do-tempo-e-quadros-perdidos-no-flutter
- Cada quadro vira um par de barras: uma da thread de UI, outra da de raster.
- A barra que passou da linha diz de que lado está o problema.
- A linha do tempo mostra as etapas dentro do quadro, uma embaixo da outra.
- Dê nome aos seus trechos com Timeline.timeSync, e eles aparecem lá.
- Conserte o maior bloco, meça de novo e só então vá ao próximo.

## memoria-e-vazamentos-no-flutter
- O coletor de lixo só recolhe o que ninguém mais alcança.
- Vazamento é um objeto inútil que alguém ainda segura.
- Os suspeitos de sempre: escuta sem cancelar, controlador sem dispose, timer ligado.
- O leak_tracker, que vem com o Flutter, aponta os dois tipos em teste.
- Memória alta nem sempre é vazamento: pode ser só imagem grande.

## reconstrucoes-desnecessarias-no-flutter
- Reconstruir é barato; reconstruir a tela inteira a cada tecla não é.
- Conte antes de mexer: o Flutter avisa cada peça remontada.
- Quem lê o estado é quem reconstrói. Leia o mais embaixo possível.
- Conta pesada sai do build e roda só quando a entrada muda.
- Peça à MediaQuery só o que você usa.

## const-divisao-de-widgets-e-repaintboundary-no-flutter
- const e child evitam montar de novo. RepaintBoundary evita pintar de novo.
- Uma peça que anima repinta os vizinhos da mesma camada.
- O RepaintBoundary põe a peça em uma folha só dela.
- Cada folha custa memória e trabalho de juntar. Use onde a medida mandar.
- Listas já separam cada item sozinhas.

## listas-longas-sem-travar-no-flutter
- Uma lista preguiçosa monta o que aparece, mais uma folga pequena.
- shrinkWrap e Column dentro de rolagem acabam com a preguiça.
- Se a altura é conhecida, conte à lista: pular para longe fica barato.
- IntrinsicHeight mede cada linha duas vezes ou mais.
- Linha leve: imagem reduzida, sem camada extra, sem conta no build.

## imagens-no-tamanho-certo-no-flutter
- A memória gasta depende dos pontos da figura, e não do peso do arquivo.
- cacheWidth abre a figura já reduzida; o widget continua do mesmo tamanho.
- Com useLogicalCacheSize, a conta da densidade da tela é do Flutter.
- Informe largura ou altura, uma só, para não amassar a figura.
- O melhor corte é o do servidor: a foto pequena nem viaja grande.

## trabalho-pesado-em-isolates-no-flutter
- O que importa não é o tempo da resposta, e sim o tempo em que a tela ficou parada.
- Antes do isolate, veja se dá para trabalhar menos: guarde o que já calculou.
- Isolate.run copia os dados a cada chamada. Para muitas chamadas, mantenha um vivo.
- Numere os pedidos, para a resposta velha não cobrir a nova.
- Na web não há isolates: divida o trabalho ou deixe-o no servidor.

## opacidade-recortes-e-camadas-caras-no-flutter
- Transparência, filtro e desfoque em um grupo pedem uma folha à parte.
- Uma folha não pesa. Uma por linha de lista pesa.
- Quase sempre há um jeito de obter o mesmo visual sem ela.
- Transparência peça por peça só serve quando elas não se cruzam.
- Se a thread de raster está vermelha, procure aqui primeiro.

## tempo-de-abertura-no-flutter
- Enquanto o main espera, a pessoa vê a tela de abertura parada.
- Antes do runApp fica só o que a primeira tela não consegue desenhar sem.
- Esperas que não dependem uma da outra correm juntas, com .wait.
- A primeira tela pode aparecer com o que ficou guardado da última visita.
- Meça em profile, com --trace-startup, abrindo o aplicativo do zero.

## codigo-carregado-depois-no-flutter
- deferred as marca um import que só chega quando alguém pede.
- loadLibrary busca a parte; antes dela, usar o import é um erro.
- Na web, a parte vira um arquivo .js separado, sem configuração.
- No Android, exige módulos de recurso e publicação pelo Google Play.
- No iPhone, tudo vai no pacote desde o começo.

## tamanho-do-aplicativo-no-flutter
- O pacote de debug não serve de medida: ele carrega ferramentas de desenvolvimento.
- --analyze-size mostra quanto cada pacote e cada recurso ocupa.
- --split-debug-info tira os nomes de dentro e os guarda em um arquivo à parte.
- O compilador já descarta o que não é usado, até ícones, se os nomes forem constantes.
- Na maioria dos aplicativos, figuras e fontes pesam mais que o código.

## rede-bateria-e-segundo-plano-no-flutter
- O rádio do celular continua ligado por segundos depois de cada pedido.
- Dez pedidos juntos gastam menos bateria que dez espalhados.
- Um Timer não sabe que a tela sumiu; quem pausa é o seu código.
- Uma animação escondida em outra aba continua pedindo quadros.
- O trabalho sem pressa vai para o sistema, que escolhe a hora.

## testes-de-performance-no-flutter
- Contagem não depende da máquina: roda a cada mudança e dá sempre o mesmo número.
- Tempo depende do aparelho: só vale em profile, em um celular de verdade.
- watchPerformance observa os quadros de uma ação e resume os tempos.
- Compare a rodada do meio de várias, e nunca uma contra uma.
- O teste guarda o ganho: sem ele, a lentidão volta em silêncio.

## orcamento-de-performance-no-flutter
- O aplicativo não fica lento de uma vez: ele engorda um pouco por semana.
- Orçamento é um número por medida, escrito em um arquivo do projeto.
- Um script compara e termina com erro quando o limite estoura.
- Avisar aos 90% dá tempo de agir antes de travar o time.
- Aumentar um limite é permitido, com motivo e com nome.

## performance-nos-aparelhos-dos-usuarios-no-flutter
- O seu celular não representa os dos clientes: meça nos deles.
- addTimingsCallback entrega os tempos de cada quadro, também em release.
- Guarde contagens por faixa, e não a lista de quadros.
- Percentil 95 mostra quem sofre; a média esconde.
- Sem dado pessoal, por amostra e junto com outros envios.

## chaves-que-nao-podem-ir-no-aplicativo-no-flutter
- Tudo o que está no aplicativo pode ser lido por quem o baixou.
- dart-define, .env, base64 e ofuscação não escondem uma chave.
- Chave que gasta dinheiro ou abre dados fica no servidor.
- Chave feita para ser pública vai no aplicativo, com restrições ligadas.
- Vazou? Troque a chave primeiro, e limpe o código depois.

## https-e-certificate-pinning-no-flutter
- O HTTPS cifra a conversa e confere quem está do outro lado.
- Devolver true no badCertificateCallback desliga essa conferência inteira.
- Pinning aceita só a chave combinada, mesmo que o certificado seja válido.
- Fixe a chave pública e leve sempre uma reserva.
- Pinning mal cuidado tira o aplicativo do ar: a maioria não precisa.

## ofuscacao-do-codigo-no-flutter
- Ofuscar troca nomes de classes e funções; textos e lógica continuam lá.
- Dificulta a leitura do código, e não protege segredos.
- Exige --split-debug-info, que gera o arquivo de símbolos.
- Sem o arquivo daquela versão, o erro de produção não pode ser lido.
- Código que compara nomes de tipos quebra só em release.

## integridade-do-aparelho-e-do-aplicativo-no-flutter
- O aplicativo não consegue provar que é honesto: quem o modifica muda a resposta.
- Quem atesta é o Google ou a Apple, e quem confere é o servidor.
- App Check junta os dois serviços em um pacote só para o Flutter.
- Comece só observando, e bloqueie depois de conhecer os números.
- Aparelho com root nem sempre é golpe: prefira restringir a proibir.

## privacidade-e-lgpd-no-aplicativo-no-flutter
- Dado pessoal é o que identifica alguém, sozinho ou combinado.
- O dado que você não coleta não vaza e não precisa de explicação.
- Consentimento é separado por finalidade, e voltar atrás é tão simples quanto aceitar.
- Quem cria conta no aplicativo precisa poder apagá-la ali dentro.
- O que os pacotes coletam também conta como seu.

## dependencias-seguras-no-flutter
- Um pacote roda com as mesmas permissões que o seu código.
- O pub get avisa de falhas conhecidas, mas termina com sucesso.
- O pubspec.lock guarda a versão e a impressão digital de cada pacote.
- No CI, use --enforce-lockfile para ninguém trocar nada por baixo.
- Atualize pouco e sempre, lendo o que mudou.

## semantics-e-leitores-de-tela-no-flutter
- O leitor de tela não vê pixels: ele lê uma árvore de descrições.
- Os widgets prontos já se descrevem; o que você desenhou, não.
- Todo botão que só tem ícone precisa de um nome.
- MergeSemantics junta um cartão em uma frase; ExcludeSemantics cala o enfeite.
- Feche os olhos e use a sua tela com o leitor ligado: nada substitui isso.

## tamanho-de-fonte-e-contraste-no-flutter
- A pessoa escolhe o tamanho da letra no sistema, e o Text obedece sozinho.
- Quem quebra é o layout com altura fixa: troque por altura mínima.
- Travar a escala em 1 tira o aplicativo de quem precisa dela.
- Texto comum pede contraste de 4,5 para 1; texto grande, 3 para 1.
- Cor nunca informa sozinha: junte ícone ou palavra.

## traducao-com-arquivos-arb-no-flutter
- Um arquivo ARB por idioma guarda os textos; o Flutter gera a classe.
- Cada texto vira uma função com tipos: errar o nome não compila.
- Nunca monte frase somando pedaços: a ordem muda entre as línguas.
- O plural é decidido pela regra do idioma, e não por um if.
- Sem escolher a ordem, o idioma de reserva é o primeiro do alfabeto.

## datas-moedas-e-direcao-do-texto-no-flutter
- Guarde o valor puro; formate só na hora de mostrar.
- O formato vem do idioma; a moeda vem do preço. São coisas separadas.
- Momento se guarda em UTC; dia do calendário se guarda sem hora.
- Use start e end no lugar de left e right, e a tela se espelha sozinha.
- Espelhe a seta de voltar; não espelhe o relógio nem o botão de tocar.

## flutter-na-web
- O Flutter não gera uma página com parágrafos: ele desenha tudo em um quadro só.
- Serve para aplicativo dentro do navegador, e não para site de texto.
- A primeira abertura baixa mais de 2 MB antes de mostrar a primeira tela.
- Nada de dart:io nem de isolates: o navegador tem as regras dele.
- Recarregar a página apaga a memória. O que importa vai para o endereço ou para o armazenamento.

## flutter-no-computador
- O Flutter gera programa de verdade: .exe no Windows, .app no Mac e binário no Linux.
- Cada sistema só se compila nele mesmo. Para os três, três máquinas.
- A pasta do sistema traz um programinha que abre a janela e chama o Flutter.
- No Mac, o programa nasce trancado: para usar a internet é preciso declarar.
- Confira se cada pacote que você usa aceita o computador.

## dart-no-servidor
- O Dart roda fora do Flutter, em qualquer servidor.
- O maior ganho é dividir as regras: a mesma validação no aplicativo e no servidor.
- O Shelf é a base: uma função recebe o pedido e devolve a resposta.
- dart compile exe gera um arquivo só, que roda sem o Dart instalado.
- Validar no aplicativo é cortesia. Quem decide é o servidor.

## webassembly-e-o-flutter-na-web
- WebAssembly é um formato que o navegador executa quase sem tradução.
- flutter build web --wasm gera os dois: Wasm e JavaScript.
- Quem escolhe é o navegador, na hora de abrir.
- No Flutter 3.50, Safari e Firefox só usam Wasm se você autorizar.
- Pacotes que usam dart:html ou package:js impedem a compilação.

## enderecos-e-seo-na-web-no-flutter
- De fábrica, os endereços do Flutter na web levam um #.
- usePathUrlStrategy tira o #, e passa a exigir uma regra no servidor.
- Sem a regra, a tela abre pelo botão e dá 404 ao recarregar.
- O que a pessoa filtrou também cabe no endereço.
- Para ser achado no Google, o texto precisa existir em HTML.

## janelas-menus-e-atalhos-no-computador-no-flutter
- Escreva cada comando uma vez: menu, tecla e botão chamam o mesmo.
- O menu do Flutter mostra o atalho, mas não o liga sozinho.
- No Mac a tecla é Command e o menu fica no alto da tela.
- onExitRequested deixa perguntar antes de perder o que não foi salvo.
- Várias janelas ainda são recurso experimental no Flutter 3.50.

## teclado-mouse-e-telas-grandes-no-flutter
- O mouse aponta fino e passa por cima antes de clicar; o dedo, não.
- Arrastar com o mouse não rola listas nem vira páginas, e isso é de propósito.
- Ctrl marca um a um, Shift marca o intervalo, setas andam: as pessoas esperam os três.
- Tudo o que se faz com o mouse precisa de um caminho pelo teclado.
- Tela larga pede limite de largura e lista ao lado do detalhe.

## codigo-por-plataforma-no-flutter
- Pergunte só para o que muda de verdade; para tamanho de tela, use a largura.
- defaultTargetPlatform funciona em todo lugar; Platform quebra na web.
- Quando o código nem compila no outro lado, use import condicional.
- Esconda a diferença atrás de uma interface, e pergunte uma vez só.
- Em teste, dá para fingir qualquer sistema.

## ferramentas-de-terminal-com-dart
- O time já sabe Dart: o script do projeto pode ser em Dart também.
- package:args lê as opções e escreve a ajuda sozinho.
- Código de saída zero é sucesso; qualquer outro para o CI.
- Resultado vai para stdout; aviso e erro vão para stderr.
- Ponha a regra em funções comuns, e deixe o main fino.

## jogos-com-flame-no-flutter
- Um jogo repete duas coisas sem parar: atualizar e desenhar.
- Multiplique o movimento por dt, o tempo que passou, ou o jogo corre nos celulares rápidos.
- Tudo é componente dentro de uma árvore, parecida com a de widgets.
- Menus e placar podem ser widgets comuns, por cima do jogo.
- Sem tela nenhuma, dá para testar as regras avançando o relógio à mão.

## o-que-testar-em-cada-camada-no-flutter
- Teste a regra sem tela, a rede sem servidor e a tela sem rede.
- Muitos testes pequenos e poucos do aplicativo inteiro.
- Teste o que a pessoa percebe, e não como o código foi escrito.
- Não teste o Flutter nem os pacotes: isso é trabalho deles.
- Cada defeito que escapou vira um teste antes do conserto.

## testes-de-unidade-e-de-widget-no-flutter
- Prepare, aja, confira: três partes, nessa ordem, em todo teste.
- Um teste de widget monta a tela na memória, sem aparelho.
- Nada se redesenha sozinho: pump desenha um quadro quando você manda.
- pumpAndSettle espera as animações acabarem, e falha se elas não acabam.
- Procure pelo que a pessoa vê: texto, dica, papel. A Key é o último recurso.

## testes-de-integracao-no-flutter
- Roda o aplicativo inteiro em um celular, emulador ou computador.
- Escreve-se quase igual a um teste de widget, em outra pasta.
- Só ele percebe permissão faltando, pacote nativo quebrado e abertura que falha.
- Mantenha poucos: os caminhos sem os quais o aplicativo não presta.
- Janelas do sistema, como a de permissão, pedem o pacote patrol.

## golden-tests-no-flutter
- Um golden é a foto aprovada de um widget, guardada no Git.
- O teste desenha de novo e compara ponto por ponto.
- A foto só vale no mesmo sistema e na mesma versão do Flutter.
- De fábrica, as letras saem como quadrados, e isso ajuda.
- Atualizar a foto é uma decisão: olhe a imagem antes.

## fakes-ou-mocks-no-flutter
- Fake é uma versão simples que funciona; mock é um objeto que anota as chamadas.
- Comece pelo fake: ele sobrevive às mudanças do código.
- Use mock para conferir que algo foi, ou não foi, chamado.
- Um dublê que mente sobre o contrato deixa o teste verde e o aplicativo quebrado.
- Não ponha dublê no que é seu e é rápido: use o de verdade.

## testar-navegacao-e-tempo-no-flutter
- Teste a navegação pela tela que aparece, e não pela função chamada.
- Abra o roteador já no endereço que interessa.
- DateTime.now dentro da regra torna o teste impossível: use um relógio que se troca.
- Em teste, o relógio só anda quando você manda.
- Timer que sobra no fim é defeito seu, e o Flutter acusa.

## testes-em-varios-aparelhos-no-flutter
- A maioria dos defeitos de tela aparece sem aparelho nenhum, mudando o tamanho no teste.
- Combine largura, tamanho de letra e idioma: é a soma que estoura.
- Três ou quatro aparelhos bem escolhidos valem mais que vinte parecidos.
- O Firebase Test Lab será desligado em 30 de setembro de 2027.
- Emulador serve para o fluxo; desempenho e câmera pedem aparelho.

## cobertura-e-testes-no-ci-no-flutter
- Cobertura diz por onde os testes passaram, e não o que eles conferiram.
- Arquivo que nenhum teste importa nem aparece na conta.
- Use a cobertura para achar buracos, e não como nota.
- No CI, fixe a versão do Flutter e use --enforce-lockfile.
- Formatar, analisar e testar: nessa ordem, do mais rápido ao mais lento.

## icone-splash-e-identidade-no-flutter
- Ícone, nome e abertura vivem nas pastas nativas, e não no Dart.
- No Android, o ícone tem camadas, e cada fabricante recorta de um jeito.
- Do Android 12 em diante, a abertura é do sistema: uma cor e um desenho no centro.
- A cor da abertura deve ser a mesma do fundo da primeira tela.
- Escolha o identificador com calma: depois de publicado, ele não muda.

## versoes-e-numeros-de-build-no-flutter
- Em 1.4.0+57, a pessoa lê 1.4.0 e a loja compara o 57.
- O número de build sobe a cada envio, mesmo se o envio foi rejeitado.
- Um sufixo como -beta.2 vira um número estranho no iPhone.
- Compare versões como números: em texto, 1.10 vem antes de 1.9.
- Tenha desde o começo um jeito de avisar que a versão é velha demais.

## flavors-e-ambientes-no-flutter
- Ambiente é para onde o aplicativo aponta; flavor é como ele se veste.
- Com identificadores diferentes, os três ficam instalados lado a lado.
- Guarde a configuração em um arquivo por ambiente, sem segredo nenhum.
- Se faltar configuração, o aplicativo deve parar ao abrir, e não adivinhar.
- Dê nome e cor diferentes a cada um: engano aqui apaga dado de verdade.

## assinatura-para-android-e-ios-no-flutter
- O sistema só aceita atualizar se a assinatura for a mesma.
- No Android há duas chaves: a sua, de envio, e a do Google, de distribuição.
- Perdeu a de envio? Pede-se outra. A de distribuição, sem o Google, não tem volta.
- O projeto novo assina a versão final com a chave de depuração: troque.
- No iOS, certificado, identificador e perfil precisam combinar.

## google-play-e-app-store-no-flutter
- O Flutter gera os arquivos; tudo o que vem depois é igual a um aplicativo nativo.
- Conta pessoal nova no Google Play: 12 testadores por 14 dias antes de publicar.
- Todo aplicativo precisa de política de privacidade, com endereço próprio.
- Se há tela de entrada, dê ao revisor uma conta que funcione.
- Formulário de privacidade errado rejeita tanto quanto defeito.

## teste-interno-e-testflight-no-flutter
- Teste interno: até 100 pessoas, em minutos, sem esperar revisão completa.
- No TestFlight, são até 100 internos e até 10 mil externos.
- Uma versão no TestFlight vence em 90 dias.
- Diga aos testadores o que experimentar: "testem aí" não traz resposta.
- O relato já deve sair com versão, aparelho e tela preenchidos.

## liberacao-gradual-e-volta-atras-no-flutter
- Num site você desfaz em um minuto; no celular de alguém, não.
- Comece com 5% e só suba depois de olhar as falhas da versão nova.
- Parar a liberação não conserta quem já recebeu.
- Voltar atrás é publicar o código antigo com número de build maior.
- O desligamento mais rápido é uma chave no servidor, posta antes.

## ci-cd-para-flutter
- CI confere cada mudança; CD leva a versão pronta até a loja.
- O roteiro de publicação mora no repositório, e não na cabeça de alguém.
- Android compila no Linux; iOS e macOS só em um Mac.
- Guarde os símbolos de cada versão, ou as falhas virão ilegíveis.
- A máquina envia para o teste interno; a produção é decisão de gente.

## atualizar-a-versao-do-flutter
- Sai uma versão estável a cada três meses, mais ou menos.
- Atualize em um ramo separado, sem misturar com funcionalidade nova.
- Leia o guia de mudanças antes de culpar o seu código.
- O comando dart fix faz boa parte do trabalho, e sobra um pouco para a mão.
- O time e o CI precisam estar na mesma versão, sempre.

## relatorio-de-falhas-em-producao-no-flutter
- Um erro em Dart não fecha o aplicativo: a tela fica quebrada, em silêncio.
- São duas portas para ligar: a do Flutter e a da plataforma.
- Os últimos passos valem mais que a mensagem do erro.
- Limpe o texto antes de enviar: e-mail e busca não saem do aparelho.
- Provoque um erro de propósito e veja se ele chega, já traduzido.

## publicar-na-web-e-no-computador-no-flutter
- Na web, o inimigo é o cache: dê nome novo a cada arquivo novo.
- Envie os arquivos pesados primeiro e o index.html por último.
- Deixe a versão anterior no ar por um ou dois dias.
- No computador, sem assinatura o sistema assusta quem baixa.
- Fora das lojas, avisar que há versão nova é trabalho seu.

## cheat-sheet-de-dart
- `final` por padrão, `const` quando o valor já é conhecido, `var` quando muda.
- O `?` no tipo diz onde pode faltar. O `??` diz o que usar no lugar.
- Record para juntar dois valores, sealed para "é um destes".
- `await` espera uma vez. `await for` espera várias.
- Dinheiro em centavos, com `int`, nunca com `double`.

## cheat-sheet-de-flutter
- O pai manda o limite, o filho escolhe o tamanho, o pai decide a posição.
- `const` onde der. Listas longas, sempre com `builder`.
- O que tem controlador tem `dispose`.
- Depois de um `await`, confira o `mounted` antes de usar o `context`.
- Desempenho se mede em profile, em um aparelho.

## garimpo-com-flutter
- São 60 mil livros usados, e cada um existe uma vez só.
- A busca responde a cada letra, no próprio aparelho, sem internet.
- Quando duas pessoas querem o mesmo livro, uma leva e a outra entra na fila.
- O mesmo código roda no celular, no navegador e no computador, e as regras rodam também no servidor.

## garimpo-com-flutter-arquitetura
- As regras não conhecem Flutter, rede nem disco, e por isso servem ao aparelho e ao servidor.
- Uma porta diz o que a aplicação precisa, com a promessa escrita ao lado.
- Dois vigias reprovam a importação errada: o analisador e um programa de 38 linhas.
- Um arquivo só, a montagem, escolhe as peças de verdade.

## garimpo-com-flutter-regras
- Toda operação devolve uma fila nova, já acertada, com no máximo uma pessoa com o livro.
- O número do pedido nasce no aparelho: repetir o mesmo número não muda nada.
- Desistir de um pedido desconhecido deixa uma marca, para o caso de o “quero” chegar depois.
- Mil histórias sorteadas procuram a sequência que ninguém imaginou.

## garimpo-com-flutter-busca
- O índice é montado uma vez, no servidor, e o aparelho só consulta.
- Abrir o acervo lê um cabeçalho de 72 bytes, e não 60 mil livros.
- Cada palavra digitada vira uma fileira de luzes. Juntar palavras é ver onde todas estão acesas.
- O erro de digitação só é perdoado quando nenhuma palavra começa daquele jeito.

## garimpo-com-flutter-disputa
- O pedido é gravado no aparelho antes de sair. Fechar o aplicativo não o perde.
- O número do pedido nasce no aparelho. Mandar dez vezes é igual a mandar uma.
- No servidor, a tranca vem antes da leitura, e o banco ainda recusa um segundo dono.
- A cada falha, a espera dobra, com uma parte sorteada.

## garimpo-com-flutter-seguranca
- Não há senha para vazar: um código de seis números, por e-mail, vira uma ficha de acesso.
- Dez erros por dia, e pedir outro código não zera a conta.
- O banco guarda resumos. Quem o roubar não leva fichas que funcionem.
- Todo jeito de a rede falhar vira um de três avisos.

## garimpo-com-flutter-tela
- Com 60 mil livros, a lista monta 12 linhas por letra digitada.
- Altura fixa por linha é o que permite pular para o fim sem montar o caminho.
- A seta do teclado troca o fundo de duas linhas, sem refazer nenhum texto.
- A mesma tela serve ao celular e ao computador, com letra em 200% e sem corte.

## garimpo-com-flutter-web
- Entre celular, web e computador, só muda onde os arquivos são guardados.
- A importação condicional escolhe a peça certa na compilação.
- No navegador, um service worker pequeno faz o aplicativo abrir sem internet.
- Letras, motor e código vêm do nosso endereço: a página não pede nada a outros.

## garimpo-com-flutter-desempenho-e-entrega
- O caos mata o servidor com SIGKILL, perde mensagens e entrega cópias atrasadas.
- Um teste só merece confiança depois de pegar um defeito plantado.
- O maior ganho veio de não fazer: não abrir o arquivo, não montar a linha, não avisar a rede.
- Com gzip, o nosso arquivo ficou maior que o JSON. Está aqui também.
