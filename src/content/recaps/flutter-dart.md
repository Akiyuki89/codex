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
