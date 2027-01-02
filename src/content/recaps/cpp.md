## o-que-e-cpp-e-onde-ele-e-usado
- C++ é uma linguagem de programação compilada: o texto vira um programa pronto antes de rodar.
- Você decide onde cada dado mora e quando ele vai embora.
- Ela aparece em jogos, navegadores, bancos de dados, robôs e aparelhos.
- O preço do controle é responsabilidade: o computador faz o que você escreveu, até o erro.

## por-que-os-jogos-usam-cpp
- Um jogo redesenha a tela dezenas de vezes por segundo.
- A 60 quadros por segundo, tudo precisa caber em 16,7 milésimos de segundo.
- C++ deixa escolher onde os dados ficam e evita pausas surpresa.
- Muitos jogos usam C++ no motor e outra linguagem nas regras.
- Dá para fazer jogos ótimos sem C++; ele pesa mais em jogos grandes.

## a-historia-e-as-versoes-do-cpp-98-ao-cpp-26
- O C++ nasceu em 1979, com Bjarne Stroustrup, como um C com classes.
- As regras são um documento internacional, renovado mais ou menos a cada três anos.
- C++11 foi a virada: o que veio antes é chamado de C++ antigo.
- Nesta trilha o padrão é C++23, pedido com -std=c++23.
- Cada compilador aprende as novidades no seu ritmo.

## o-caminho-do-primeiro-programa-ao-desenvolvedor-de-jogos
- A trilha tem três andares: linguagem, jogo e engine.
- O primeiro jogo com janela chega no módulo 5, antes da teoria pesada.
- Cada andar termina com algo que você consegue mostrar.
- Ninguém domina todas as áreas: depois da base, escolha uma.

## instalar-um-compilador-gcc-clang-e-msvc-em-cpp
- GCC, Clang e MSVC são três compiladores que seguem as mesmas regras do C++.
- No Linux, um comando resolve. No Windows há dois caminhos. No macOS vem com as ferramentas da Apple.
- O teste é pedir a versão: se o terminal responder, está instalado.
- Para esta trilha, prefira uma versão que aceite C++23.

## escolher-o-editor-vs-code-visual-studio-em-cpp
- Editor é onde você escreve; compilador é quem traduz. São programas diferentes.
- VS Code é leve e roda em qualquer sistema, mas pede extensões.
- Visual Studio traz tudo junto e só existe no Windows.
- CLion funciona nos três sistemas e é grátis para uso não comercial.
- Aprender a compilar pelo terminal serve para qualquer um deles.

## o-primeiro-programa-em-cpp
- Todo programa começa na função chamada main.
- O #include traz ferramentas prontas para o seu arquivo.
- Cada ordem termina com ponto e vírgula.
- Mudou o texto, compile de novo: o programa antigo não se atualiza sozinho.
- O número devolvido por main diz ao sistema se deu tudo certo; zero é sucesso.

## como-ler-um-erro-do-compilador-em-cpp
- A mensagem começa com arquivo, linha e coluna.
- Conserte o primeiro erro e compile de novo: muitos dos outros somem.
- O ponto apontado é onde o compilador percebeu, nem sempre onde você errou.
- Erro de compilador fala de linha; erro de linker fala de undefined reference.

## avisos-ligados-wall-wextra-e-werror-em-cpp
- Aviso não impede o programa de nascer; erro impede.
- Sem opção nenhuma, o GCC fica calado diante de enganos sérios.
- Use sempre -Wall -Wextra.
- -Werror transforma aviso em erro, bom para o projeto da equipe.

## comentarios-e-estilo-de-codigo-em-cpp
- O compilador ignora os comentários: eles são para gente.
- Comente o porquê; o que o código faz, ele mesmo mostra.
- Um nome bom dispensa um comentário.
- Uma ferramenta, o clang-format, arruma espaços e quebras de linha por você.

## variaveis-e-tipos-fundamentais-em-cpp
- Variável é um lugar na memória com nome.
- O tipo diz o que cabe ali e nunca muda depois.
- Para começar, use int, double, bool e char.
- Dê um valor na hora de criar: sem isso, o conteúdo é lixo.
- O operador sizeof conta quantos bytes um tipo ocupa.

## inteiros-tamanhos-e-estouro-em-cpp
- Um int de 4 bytes vai até 2.147.483.647.
- Passar do teto de um int é comportamento indefinido: o programa pode fazer qualquer coisa.
- Tipos unsigned não têm negativo e dão a volta: 0 menos 1 vira um número enorme.
- Quando o tamanho importa, use std::int32_t, std::uint8_t e parentes.
- Na dúvida, int para contar e long long para números muito grandes.

## numeros-com-virgula-float-e-double-em-cpp
- float ocupa 4 bytes e acerta uns 7 algarismos; double ocupa 8 e acerta uns 15.
- 0.1 não tem forma exata na memória, então a soma carrega um erro minúsculo.
- Não compare com ==: veja se a diferença é pequena.
- Jogos usam float para posições; contas gerais usam double.
- Dinheiro se guarda em centavos, com inteiro.

## char-bool-e-a-tabela-de-caracteres-em-cpp
- char guarda um símbolo, entre aspas simples.
- Por dentro ele é um número, seguindo a tabela ASCII.
- O caractere '7' e o número 7 são coisas diferentes.
- bool só tem dois valores: true e false.
- Letras com acento não cabem em um char.

## inicializar-com-chaves-parenteses-e-igual-em-cpp
- Inicializar é dar o valor no momento em que a variável nasce.
- int x = 5, int x(5) e int x{5} guardam o mesmo 5.
- As chaves recusam valores que perderiam um pedaço.
- Chaves vazias põem zero, ou o equivalente a zero.
- Em listas, {3, 0} e (3, 0) dão resultados diferentes.

## const-e-constexpr-em-cpp
- const: recebe um valor uma vez e não muda mais.
- constexpr: além de não mudar, é calculado durante a compilação.
- Marque como const tudo o que não precisa mudar.
- Dê nome aos números que têm significado no jogo.

## auto-e-inferencia-de-tipos-em-cpp
- auto manda o compilador descobrir o tipo pelo valor.
- O tipo continua fixo: auto não é variável que aceita tudo.
- auto faz uma cópia; auto& usa o original.
- Use quando o tipo é óbvio ou muito comprido.

## escopo-e-tempo-de-vida-em-cpp
- Escopo é a região do código onde um nome é conhecido.
- Cada par de chaves abre um escopo novo.
- Na chave que fecha, tudo o que nasceu ali dentro é destruído, do último para o primeiro.
- Um nome repetido do lado de dentro esconde o de fora.
- Evite variáveis globais: qualquer função pode mudá-las.

## operadores-e-conversoes-em-cpp
- Dividir dois inteiros joga fora o que vem depois da vírgula.
- O % dá o resto da divisão e serve para tudo o que se repete.
- Quando um int encontra um double, o int vira double.
- static_cast mostra que a conversão foi de propósito.
- Misturar int com unsigned em uma conta dá resultados absurdos.

## operadores-logicos-e-de-comparacao-em-cpp
- Comparação devolve um bool: verdadeiro ou falso.
- Um sinal de igual guarda; dois comparam.
- && exige que tudo seja verdade; || aceita que uma coisa seja.
- O segundo lado nem é avaliado quando o primeiro já decidiu.
- Não existe 1 < x < 10: escreva duas comparações.

## operadores-de-bits-e-flags-em-cpp
- Cada bit de um inteiro pode guardar um sim ou não.
- | liga, & confere, & com ~ desliga, ^ inverte.
- 1 << n monta um número com só o bit n ligado.
- Jogos usam isso em camadas de colisão e estados.
- Use tipos unsigned para mexer com bits.

## entrada-e-saida-com-iostream-e-print-em-cpp
- std::println escreve e pula a linha; std::print só escreve.
- std::cout com << faz o mesmo e aparece em quase todo código existente.
- std::cin >> lê até o primeiro espaço; std::getline lê a linha inteira.
- Depois de cin >>, sobra um Enter que atrapalha o getline.

## validar-o-que-a-pessoa-digitou-em-cpp
- Nunca confie no que foi digitado: confira antes de usar.
- Quando cin não entende, ele entra em falha e recusa as próximas leituras.
- Ler a linha inteira como texto e depois converter é o caminho mais seguro.
- Confira também se o número está na faixa esperada.
- Trate o fim da entrada, para não ficar em laço eterno.

## if-else-e-o-operador-ternario-em-cpp
- if roda um bloco quando a condição é verdadeira.
- else cobre todos os outros casos.
- Em uma corrente de else if, só o primeiro que servir roda.
- O ternário escolhe entre dois valores em uma linha.
- Use chaves sempre, mesmo com uma ordem só.

## switch-e-enum-class-em-cpp
- enum class cria um tipo que só aceita os nomes da lista.
- switch pula direto para o caso que combina.
- Sem break, a execução escorre para o caso de baixo.
- Sem default, o compilador avisa quando você esquece um nome da lista.

## while-do-while-e-for-em-cpp
- while pergunta antes de cada volta; pode não rodar nenhuma vez.
- do while faz uma volta e só então pergunta.
- for junta começo, condição e passo na mesma linha.
- for com dois-pontos visita cada item de uma lista, sem contador.
- Todo laço precisa de algo que o faça parar.

## break-continue-e-lacos-dentro-de-lacos-em-cpp
- break encerra o laço na hora.
- continue pula para a próxima volta.
- Os dois valem só para o laço mais próximo.
- Um laço dentro de outro percorre linhas e colunas.
- Para sair dos dois de uma vez, ponha-os em uma função e use return.

## funcoes-parametros-e-retorno-em-cpp
- Função é um pedaço de código com nome, entradas e uma saída.
- Parâmetros são as variáveis que recebem o que foi passado.
- return entrega o resultado e encerra a função.
- void quer dizer que nada é devolvido.
- A função precisa ser conhecida antes de ser usada.

## parametros-por-valor-e-por-referencia-em-cpp
- Por valor: a função recebe uma cópia e pode rabiscar nela.
- Por referência (&): a função mexe no original.
- Por referência constante (const &): a função só lê o original, sem copiar.
- Números pequenos por valor; textos, listas e structs grandes por const &.

## sobrecarga-e-valores-padrao-em-cpp
- Duas funções podem ter o mesmo nome se os parâmetros forem diferentes.
- O compilador escolhe pela quantidade e pelo tipo do que você passou.
- Mudar só o retorno não conta.
- Valores padrão ficam sempre nos últimos parâmetros.
- Quando há empate, ele recusa e diz que a chamada é ambígua.

## recursao-e-a-pilha-de-chamadas-em-cpp
- Recursão é uma função que chama a si mesma com um problema menor.
- O caso base é a parada; sem ele, a pilha estoura.
- Cada chamada ocupa um pedaço da pilha até terminar.
- É natural em pastas, árvores e mapas; para contar, use um laço.

## variaveis-static-e-funcoes-inline-em-cpp
- static dentro de uma função: a variável nasce uma vez e guarda o valor entre chamadas.
- static fora de função: o nome só existe naquele arquivo.
- inline permite repetir a mesma definição em vários arquivos.
- inline não obriga o compilador a acelerar nada.

## arrays-no-estilo-c-e-por-que-evitar-em-cpp
- Um array guarda vários valores do mesmo tipo, um ao lado do outro.
- A contagem começa do zero: em cinco casas, a última é a de número 4.
- O array do C não confere limites, não sabe o próprio tamanho depois de passado e não se copia com igual.
- std::array tem o mesmo custo e nenhuma dessas armadilhas.
- Se a quantidade muda, use std::vector.

## primeiro-contato-com-string-em-cpp
- std::string guarda um texto de qualquer tamanho.
- + junta, == compara, size() conta e [i] pega uma letra.
- find procura e devolve a posição, ou npos se não achou.
- Letras com acento ocupam dois bytes, e size() conta bytes.
- Texto com aspas colado a outro com aspas não soma com +.

## primeiro-contato-com-vector-em-cpp
- std::vector guarda uma lista de itens do mesmo tipo e cresce sozinho.
- push_back põe no fim; pop_back tira do fim.
- v[i] não promete conferir limites; v.at(i) sempre confere.
- Percorra com for e dois-pontos, usando const auto& para só ler.
- Não acrescente nem remova itens no meio de um for que percorre a lista.

## struct-juntar-dados-que-andam-juntos-em-cpp
- struct cria um tipo novo com vários campos.
- Use o ponto para chegar a um campo: robo.vida.
- Dê valor inicial a cada campo, na própria struct.
- Copiar uma struct copia todos os campos.
- Uma linha com operator== default permite comparar duas.

## desestruturar-com-structured-bindings-em-cpp
- auto [a, b] = pacote cria dois nomes, na ordem dos campos.
- auto copia; auto& dá acesso ao original.
- É preciso dar nome a todos os campos.
- Um sublinhado serve para o que você não vai usar.
- Brilha em funções que devolvem dois valores e ao percorrer dicionários.

## arquivos-h-e-cpp
- O .h anuncia o que existe; o .cpp diz como funciona.
- Quem quer usar inclui o .h, com aspas.
- Cada .cpp é compilado sozinho, e o linker junta tudo no fim.
- Ponha #pragma once na primeira linha de todo .h.
- Nunca inclua um .cpp dentro de outro.

## a-regra-de-uma-definicao-odr-e-o-linker-em-cpp
- Declarar é dizer que existe; definir é fazer.
- Declarações podem se repetir; a definição é uma só no programa inteiro.
- undefined reference: ninguém definiu. multiple definition: definiram duas vezes.
- inline abre uma exceção, desde que os textos sejam iguais.
- Duas versões diferentes com o mesmo nome podem passar sem aviso.

## namespaces-em-cpp
- Namespace agrupa nomes sob um sobrenome.
- std:: é o sobrenome da biblioteca padrão.
- using std::string traz um nome; using namespace std traz todos.
- Nunca escreva using namespace em um arquivo .h.
- O namespace sem nome esconde coisas dentro de um só .cpp.

## o-pre-processador-include-define-e-guardas-em-cpp
- Linhas com # são ordens para o pré-processador, e não para o compilador.
- #include cola o conteúdo de outro arquivo.
- #define troca um texto por outro, sem entender o significado.
- #if escolhe quais trechos o compilador vai ver.
- Prefira constexpr e funções a macros.

## modulos-do-cpp-20
- Um módulo é compilado uma vez e consultado depois, sem colar texto.
- export marca o que os outros podem ver; o resto fica escondido.
- import std traz a biblioteca padrão inteira, no C++23.
- Cada compilador ainda liga os módulos de um jeito.
- Aprenda a ler; para projetos novos de jogo, .h e .cpp seguem sendo o caminho seguro.

## comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp
- Comportamento indefinido é um erro para o qual a linguagem não diz o que acontece.
- O programa pode funcionar, cair ou dar um resultado errado, e mudar de ideia amanhã.
- O compilador supõe que isso nunca ocorre e otimiza com base nessa suposição.
- Avisos e sanitizers encontram boa parte dos casos.

## os-dez-erros-de-quem-esta-comecando-em-cpp
- Metade destes erros aparece nos avisos do compilador.
- Os outros não dão aviso: o programa roda e mente.
- Um vigia ligado durante os testes encontra os de memória.
- Ao ajudar alguém, comece perguntando quais opções foram usadas para compilar.

## pratica-adivinhe-o-numero-em-cpp
- Comece com o número fixo: fica possível testar.
- Só sorteie quando o resto já funciona.
- A entrada passa por uma função que nunca devolve lixo.
- Uma semente repete o mesmo sorteio, ótimo para testar e para achar erros.
- Cortando a faixa ao meio, sete palpites bastam para 100 números.

## pratica-batalha-por-turnos-no-terminal-em-cpp
- Uma struct guarda o estado de cada lutador.
- As ações são um enum class; um switch aplica cada uma.
- Regras em funções pequenas, tela em outras.
- O mesmo código serve para os dois lutadores.
- Uma semente fixa repete a batalha inteira, golpe a golpe.

## pratica-jogo-da-forca-em-cpp
- O estado do jogo são três dados: a palavra, as letras tentadas e os erros.
- O que aparece na tela se calcula a partir do estado, e não se guarda.
- Letra repetida não conta como erro.
- Palavras sem acento evitam o problema dos dois bytes.

## stack-e-heap-em-cpp
- Stack: variáveis comuns. Rápida, pequena e limpa sozinha.
- Heap: espaço pedido durante a execução. Grande, mais lento e precisa de um dono.
- std::vector e std::string vivem na stack, mas guardam o conteúdo no heap.
- Comece sempre pela stack; vá ao heap quando o tamanho ou a duração exigirem.

## enderecos-de-memoria-em-cpp
- A memória é uma fila enorme de bytes numerados.
- &x responde em que número x mora.
- Um ponteiro é uma variável que guarda um endereço.
- Com um asterisco na frente, o ponteiro vai até o endereço e mexe no que está lá.
- Os dois sinais mudam de sentido conforme o lugar em que aparecem.

## nullptr-e-ponteiro-pendurado-em-cpp
- nullptr quer dizer que o ponteiro não aponta para nada, de propósito.
- Seguir um nullptr costuma derrubar o programa na hora.
- Ponteiro pendurado aponta para algo que já não existe, e parece normal.
- Testar contra nullptr não detecta um ponteiro pendurado.
- O remédio é dar um dono claro a cada objeto e não guardar endereços por mais tempo que ele.

## aritmetica-de-ponteiros-em-cpp
- p + 1 é o endereço do próximo item, e não do próximo byte.
- Os colchetes são um atalho para somar e abrir: v[3] pula três casas e lê.
- Subtrair dois ponteiros do mesmo array dá quantos itens há entre eles.
- O fim de um intervalo é uma casa depois do último item, e nunca se lê.
- No dia a dia, use for com dois-pontos ou std::span.

## ponteiros-const-e-ponteiro-para-funcao-em-cpp
- Com const no tipo apontado, não dá para mudar o valor por meio do ponteiro.
- Com const no próprio ponteiro, ele não pode apontar para outro lugar.
- Leia da direita para a esquerda.
- Um ponteiro para função guarda qual função chamar.
- Para casos novos, lambdas e std::function costumam ser mais claros.

## new-e-delete-e-por-que-quase-nao-usar-em-cpp
- new pede memória no heap e devolve um ponteiro; delete devolve a memória.
- Cada new precisa de um delete, uma vez só, em todos os caminhos.
- new[] combina com delete[], nunca com delete.
- Um return ou uma exceção no meio pula o delete, e a memória vaza.
- Em código novo, make_unique e vector fazem isso por você.

## unique-ptr-em-cpp
- unique_ptr é o único dono do objeto e o destrói ao morrer.
- Crie com std::make_unique.
- Copiar é proibido; std::move passa a posse adiante.
- Para emprestar, passe uma referência ao objeto, e não o unique_ptr.
- Não custa mais do que um ponteiro comum.

## shared-ptr-e-weak-ptr-em-cpp
- shared_ptr permite vários donos; o último a sair destrói o objeto.
- Um contador guarda quantos donos há.
- weak_ptr observa sem contar, e sabe dizer se o objeto ainda existe.
- Dois shared_ptr que apontam um para o outro nunca são liberados.
- Use só quando há mesmo mais de um dono.

## quem-e-o-dono-posse-e-emprestimo-em-cpp
- Dono é quem decide quando o objeto deixa de existir.
- Emprestado é quem usa e devolve, sem decidir nada.
- O tipo do parâmetro deve dizer qual dos dois é.
- Quem pega emprestado não pode durar mais que o dono.
- string_view e span são empréstimos: não guarde.

## copia-e-movimentacao-em-cpp
- Copiar duplica o conteúdo: dois objetos independentes.
- Mover transfere o conteúdo: o antigo fica vazio, mas ainda válido.
- Mover uma lista enorme custa o mesmo que mover uma pequena.
- Números e structs só de números não ganham nada com mover.

## lvalue-rvalue-e-move-em-cpp
- lvalue é algo com nome e lugar, que continua existindo depois da linha.
- rvalue é passageiro: o resultado de uma conta ou de uma função.
- && em um parâmetro só aceita passageiros.
- std::move não move nada: só marca a variável como passageira.
- Não use std::move em um return de variável local.

## regra-dos-zero-tres-e-cinco-em-cpp
- Há cinco momentos especiais: destruir, copiar, copiar por cima, mover e mover por cima.
- Regra do zero: use tipos que se cuidam sozinhos e não escreva nenhum.
- Regra dos cinco: escreveu um, decida os cinco.
- Copiar por engano um ponteiro dono causa dupla liberação.
- = delete proíbe; = default pede a versão pronta.

## elisao-de-copia-e-retorno-de-objetos-em-cpp
- Elisão é o compilador construir o objeto direto no lugar final.
- Para temporários, isso é garantido desde o C++17.
- Para variáveis com nome, é permitido, e os compiladores fazem quase sempre.
- Quando não dá, ele move. Só copia em último caso.
- Devolva por valor e sem std::move.

## alinhamento-e-padding-em-cpp
- Cada tipo só pode começar em endereços múltiplos de um certo número.
- Para isso, o compilador deixa buracos entre os campos: o padding.
- Campos do maior para o menor desperdiçam menos.
- Milhares de objetos menores cabem melhor no cache.
- alignas pede um alinhamento maior, útil em SIMD e threads.

## alocadores-arena-pool-e-stack-em-cpp
- Alocador é quem decide de onde sai cada pedaço de memória.
- Arena: entrega em sequência e libera tudo de uma vez.
- Pool: peças todas do mesmo tamanho, que voltam para a fila.
- Stack: devolve na ordem contrária à da entrega.
- Meça antes: a maioria dos programas não precisa disso.

## placement-new-e-o-ciclo-de-vida-do-objeto-em-cpp
- new faz duas coisas: pega memória e constrói o objeto.
- placement new só constrói, em um lugar que você já tem.
- Nesse caso o destrutor é chamado por você, e não há delete.
- Desde o C++20, std::construct_at e std::destroy_at dizem isso com clareza.
- É assim que std::vector guarda espaço sem criar os itens.

## pmr-alocadores-da-biblioteca-padrao-em-cpp
- std::pmr::vector é um vector que pergunta a um fornecedor de onde tirar memória.
- monotonic_buffer_resource é a arena pronta.
- unsynchronized_pool_resource é o conjunto de pools pronto.
- O fornecedor precisa durar mais do que as listas que o usam.
- Textos dentro de listas usam o mesmo fornecedor, se também forem pmr.

## fragmentacao-de-memoria-em-jogos
- Fragmentação é memória livre picada em buracos pequenos demais.
- Aparece depois de horas de jogo, e não no teste de cinco minutos.
- Objetos de tamanhos e durações diferentes misturados são a causa.
- Agrupar por duração e por tamanho quase acaba com o problema.

## erros-classicos-vazamento-uso-apos-liberar-em-cpp
- Vazamento: ninguém devolveu. A memória só cresce.
- Uso após liberar: o endereço já é de outro.
- Dupla liberação: devolveu duas vezes.
- Estouro: leu ou escreveu fora do espaço.
- Com vector, string e unique_ptr, quase todos desaparecem.

## addresssanitizer-e-valgrind-em-cpp
- AddressSanitizer entra na compilação, com -fsanitize=address.
- Valgrind vigia o programa pronto, sem recompilar, e é muito mais lento.
- No relatório, leia o nome do erro e a primeira linha do seu arquivo.
- Some undefined para pegar estouro de número e índice fora da faixa.
- Eles só veem o que de fato rodou.

## pratica-inventario-sem-vazamento-em-cpp
- Cada item tem um dono: o chão, a mochila ou o baú.
- Mudar de lugar é mover a posse, com std::move.
- Olhar é um empréstimo: ponteiro comum, que pode ser nulo.
- Um contador de itens vivos prova que nada sobrou.
- Nenhum new, nenhum delete e nenhum destrutor escrito para limpar.

## classes-e-structs-em-cpp
- Uma classe junta dados e as funções que mexem neles.
- Função dentro de classe se chama método e é chamada com ponto.
- public é o que se usa de fora; private é assunto interno.
- class começa fechada, struct começa aberta; o resto é igual.
- Use struct para dados soltos e class quando houver uma regra a proteger.

## construtores-e-destrutores-em-cpp
- O construtor tem o nome da classe e roda quando o objeto nasce.
- O destrutor tem o nome com ~ na frente e roda quando o objeto morre.
- Objetos morrem na ordem inversa em que nasceram.
- Marque com explicit o construtor de um parâmetro só.
- Se os valores iniciais dos campos resolvem, não escreva nenhum dos dois.

## lista-de-inicializacao-e-ordem-dos-membros-em-cpp
- A lista depois dos dois pontos cria cada campo já com o valor certo.
- Dentro do corpo, o campo já existe: ali se troca o valor.
- Campos const, referências e tipos sem construtor padrão só aceitam a lista.
- A ordem real é a da declaração na classe, e não a da lista.
- O aviso -Wall pega a ordem trocada.

## encapsulamento-e-const-em-metodos-em-cpp
- Encapsular é deixar a regra em um lugar só, dentro da classe.
- const depois dos parênteses promete que o método não muda o objeto.
- Um objeto const só aceita métodos const.
- Marque todo método que só lê, desde o primeiro dia.
- Ofereça ações, como curar, no lugar de um setter para cada campo.

## o-ponteiro-this-e-metodos-encadeados-em-cpp
- this é um ponteiro para o objeto que recebeu a chamada.
- Dentro do método, vida_ é um jeito curto de dizer this->vida_.
- Devolver o próprio objeto por referência permite emendar chamadas.
- Esquecer o & no retorno muda uma cópia, e não o original.
- Desde o C++23 o objeto pode aparecer como primeiro parâmetro.

## membros-estaticos-em-cpp
- Um campo static existe uma vez só, para todos os objetos.
- Um método static não tem this: ele fala da classe.
- Escreva inline static para declarar e dar valor na mesma linha.
- Constantes da classe ficam bem como static constexpr.
- Campo static que muda é uma variável global com sobrenome.

## friend-quando-abrir-a-porta-em-cpp
- friend dá a uma função ou classe de fora acesso à parte private.
- Quem abre a porta é a classe: ninguém se declara amigo sozinho.
- O uso mais comum é em operadores, como somar e comparar.
- A amizade não é herdada, não é mútua e não passa adiante.
- Se a classe precisa de muitos amigos, o desenho dela merece revisão.

## heranca-em-cpp
- A classe derivada recebe tudo da base e acrescenta o que é dela.
- Escreva class Filha : public Base.
- A base é construída antes e destruída depois.
- protected abre a porta para as filhas e para mais ninguém.
- Copiar uma filha para dentro de uma variável do tipo base corta pedaços dela.

## funcoes-virtuais-e-polimorfismo-em-cpp
- virtual faz a chamada seguir o objeto de verdade, e não o tipo da variável.
- Polimorfismo é dar a mesma ordem a objetos diferentes.
- Só funciona por referência ou ponteiro.
- Uma lista misturada guarda unique_ptr da classe base.
- Toda base com função virtual precisa de destrutor virtual.

## a-vtable-como-a-chamada-virtual-acontece-em-cpp
- Cada classe com função virtual tem uma tabela de endereços de funções.
- Cada objeto carrega um ponteiro escondido para a tabela da sua classe.
- A chamada virtual lê o ponteiro, lê a tabela e salta.
- O objeto cresce o tamanho de um ponteiro: 8 bytes em 64 bits.
- O padrão do C++ não obriga a vtable, mas os compiladores usam isso.

## override-final-e-destrutor-virtual-em-cpp
- override faz o compilador conferir se a função existe mesmo na base.
- Sem ele, um parâmetro diferente cria outra função, calada.
- final proíbe herdar da classe ou trocar a função de novo.
- Classe base com virtual precisa de destrutor virtual.
- Na filha, escreva override e não repita virtual.

## classes-abstratas-e-interfaces-em-cpp
- "= 0" no fim de uma função virtual quer dizer: não há resposta aqui.
- Classe com uma função dessas é abstrata e não vira objeto.
- Em C++, interface é uma classe só com funções puras e destrutor virtual.
- Quem recebe a interface funciona com qualquer implementação dela.
- Faça interfaces pequenas: uma tarefa por vez.

## heranca-multipla-e-o-problema-do-diamante-em-cpp
- Uma classe de C++ pode herdar de várias ao mesmo tempo.
- Com interfaces sem campos, isso funciona bem e é comum.
- O diamante aparece quando duas bases têm a mesma base: ela vem em dobro.
- Herança virtual junta as duas em uma só, com regras extras.
- Se você chegou ao diamante, quase sempre a composição resolve melhor.

## composicao-no-lugar-da-heranca-em-cpp
- Compor é ter outras classes como campos.
- Cada peça cuida de um assunto e serve a vários objetos.
- Peças podem ser trocadas enquanto o jogo roda; a classe base, não.
- Com herança, cada combinação vira uma classe; com peças, vira uma linha.
- Herde quando precisar tratar tipos diferentes por uma interface comum.

## static-cast-dynamic-cast-e-os-outros-casts-em-cpp
- static_cast faz conversões que o compilador entende, como double para int.
- dynamic_cast pergunta ao objeto se ele é mesmo da classe filha.
- const_cast tira a promessa de não mexer; quase nunca é a saída.
- reinterpret_cast finge que os bytes são outra coisa: só para quem fala com hardware.
- std::bit_cast copia os bytes para outro tipo com segurança.

## sobrecarga-de-operadores-em-cpp
- Um operador é uma função com nome especial, como operator+.
- Escreva primeiro o += e faça o + usar ele.
- Só dê a um sinal o sentido que qualquer pessoa esperaria.
- Não dá para inventar sinais nem mudar a ordem das contas.
- operator[] com dois índices existe desde o C++23.

## comparar-com-o-operador-nave-espacial-em-cpp
- a <=> b responde de uma vez: menor, igual ou maior.
- Com = default, o compilador compara campo por campo, na ordem da declaração.
- Essa linha dá de presente <, <=, >, >=, == e !=.
- Se escrever o <=> à mão, escreva também o ==.
- Com números com vírgula, existe uma quarta resposta: não dá para comparar.

## objetos-funcao-e-operator-em-cpp
- Quem tem operator() pode ser chamado com parênteses.
- O objeto guarda ajustes e memória entre uma chamada e outra.
- Algoritmos recebem esses objetos para saber o que fazer com cada item.
- Uma lambda é um objeto-função que o compilador escreve por você.
- A biblioteca já traz std::less, std::greater e outros.

## templates-de-funcao-e-de-classe-em-cpp
- Um template é um molde: o tipo entra depois.
- O compilador gera uma versão para cada tipo usado.
- Nada é decidido enquanto o programa roda, então não há custo extra.
- Um template também aceita números, como o tamanho de uma lista.
- O corpo do template fica no arquivo .h.

## especializacao-de-templates-em-cpp
- Especializar é dar uma versão própria do molde para um tipo.
- template <> com o tipo escrito é a especialização completa.
- A parcial vale para uma família, como todos os ponteiros.
- O compilador escolhe a versão mais específica que serve.
- Para funções, prefira sobrecarga ou if constexpr.

## templates-variadicos-e-fold-expressions-em-cpp
- Os três pontos guardam um pacote de argumentos de qualquer tamanho.
- Uma fold expression junta o pacote inteiro com um operador.
- Com a vírgula como operador, repete-se uma ação para cada item.
- sizeof... conta quantos itens vieram.
- É assim que std::println e make_unique aceitam qualquer coisa.

## concepts-em-cpp
- Um concept é uma exigência com nome, conferida ao compilar.
- Use no lugar de typename: template <Numero T>.
- requires lista o que o tipo precisa saber fazer.
- O erro passa a dizer qual exigência faltou.
- A biblioteca traz muitos prontos, como std::integral.

## if-constexpr-e-decisoes-na-compilacao-em-cpp
- if constexpr escolhe o caminho durante a compilação.
- Dentro de um template, o lado não escolhido nem precisa compilar.
- A condição tem de ser conhecida ao compilar.
- Substitui muitas especializações por uma função legível.
- Para valores que mudam com o jogo rodando, use o if comum.

## constexpr-consteval-e-constinit-em-cpp
- Uma função constexpr pode rodar no compilador ou no programa.
- Uma função consteval só roda no compilador.
- constinit garante que a variável nasça pronta, mas deixa mudar depois.
- Tabelas inteiras podem ser calculadas ao compilar.
- static_assert testa essas funções sem rodar o programa.

## type-traits-em-cpp
- Um type trait pergunta algo sobre um tipo e recebe sim ou não.
- Nomes terminados em _v dão um valor; terminados em _t dão um tipo.
- Com eles se escolhe o caminho mais rápido para cada tipo.
- is_trivially_copyable_v diz se os bytes podem ser copiados direto.
- Para exigir algo de um template, prefira um concept.

## perfect-forwarding-e-forward-em-cpp
- Uma função que repassa argumentos pode copiar sem querer.
- T&& em um template aceita tanto empréstimo quanto presente.
- std::forward<T> repassa do mesmo jeito que chegou.
- std::move sempre entrega; std::forward só entrega se foi dado.
- É a técnica de make_unique e de emplace_back.

## lambdas-em-cpp
- Uma lambda tem colchetes para a captura, parênteses para os parâmetros e chaves para o corpo.
- Os colchetes dizem o que ela leva do lugar onde nasceu.
- Sem &, ela leva uma cópia; com &, leva o endereço do original.
- Se a lambda vai viver mais que as variáveis, não capture por referência.
- Muitos algoritmos da biblioteca padrão esperam uma lambda.

## function-e-callbacks-em-cpp
- Callback é uma função que você entrega para alguém chamar depois.
- std::function<void(int)> guarda qualquer coisa que receba um int.
- Cabem nela lambdas, funções comuns e objetos-função.
- Vazia, ela lança uma exceção quando chamada: confira antes.
- Para chamar na hora, um template ou auto é mais leve.

## optional-variant-e-expected-em-cpp
- optional<T>: há um T ou não há nada.
- variant<A, B>: há exatamente um destes tipos.
- expected<T, E>: há o resultado T ou o motivo da falha E.
- As três evitam valores mágicos, como -1 para "não achei".
- Confira antes de abrir, ou use value_or.

## visit-e-o-lugar-do-polimorfismo-em-cpp
- std::visit abre o variant e chama a função do tipo que está dentro.
- O ajudante overloaded junta uma lambda para cada tipo.
- Se faltar um tipo, o programa não compila.
- variant é bom quando a lista de tipos é fechada.
- virtual é bom quando outras pessoas criam tipos novos.

## tuple-e-pair-em-cpp
- pair junta dois valores: first e second.
- tuple junta quantos você quiser, sem nomes.
- Abra com structured bindings: auto [a, b] = ...;
- std::tie compara vários campos em ordem, em uma linha.
- Se os valores têm nome, uma struct é melhor.

## excecoes-e-noexcept-em-cpp
- throw interrompe a função e sobe até alguém com catch.
- No caminho, cada objeto local é destruído em ordem.
- Capture por referência constante: catch (const std::exception& e).
- noexcept promete que a função nunca lança; se lançar, o programa termina.
- Muitos jogos desligam exceções e devolvem o erro como valor.

## garantias-de-seguranca-em-excecoes-em-cpp
- Garantia básica: nada vaza e o objeto continua válido.
- Garantia forte: ou tudo aconteceu, ou nada mudou.
- Sem falhas: a operação nunca lança.
- Receita da forte: prepare ao lado e troque no fim.
- Com RAII, a básica vem quase de graça.

## asserts-e-static-assert-em-cpp
- assert confere algo que só seria falso por erro de programação.
- Se falhar, o programa para ali, com arquivo e linha.
- Com -DNDEBUG os asserts somem do programa.
- static_assert confere ao compilar e não custa nada depois.
- Dado que vem de fora nunca se confere com assert.

## o-que-mudou-do-cpp-11-ao-cpp-26
- C++11: memória com dono, auto, lambdas, movimentação e threads.
- C++14 e C++17: acabamento, optional, variant, string_view e arquivos.
- C++20: concepts, ranges, corrotinas, módulos e a nave espacial.
- C++23: print, expected, flat_map e mdspan.
- C++26: reflexão, contratos e menos comportamento indefinido, com publicação pendente.

## pratica-familia-de-inimigos-em-cpp
- A base guarda o que é igual e obriga cada filha a dizer como age.
- O mundo entra por parâmetro: nenhum inimigo usa variável global.
- Uma lista de unique_ptr mistura os tipos.
- Acrescentar um inimigo é escrever uma classe e uma linha.
- O arquivo é dividido em .h e .cpp, como em um projeto de verdade.

## pratica-vetor-de-tres-dimensoes-com-operadores-em-cpp
- Três números e os operadores que qualquer pessoa espera.
- Tudo constexpr: as contas se testam ao compilar.
- Funções com nome para o que não tem sinal óbvio, como dot e cross.
- O tipo continua sendo só 12 bytes, pronto para a placa de vídeo.
- Comparar números com vírgula pede uma folga.

## string-e-string-view-em-cpp
- std::string é dona das letras; std::string_view só aponta para elas.
- Para ler um texto, receba std::string_view: serve para tudo e não copia.
- Para guardar o texto, use std::string.
- find devolve a posição ou npos quando não acha.
- Nunca guarde uma view de um texto temporário.

## format-e-a-formatacao-de-texto-em-cpp
- std::format devolve um texto; std::println mostra direto.
- Depois dos dois-pontos vêm alinhamento, largura, casas e tipo.
- {:.2f} dá duas casas e {:>8} alinha à direita em oito espaços.
- O compilador confere se as lacunas combinam com os valores.
- Um formatter ensina o seu tipo a aparecer na tela.

## converter-entre-texto-e-numero-em-cpp
- "12" é um texto com dois símbolos; 12 é um número.
- std::from_chars converte rápido e diz se deu errado, sem exceção.
- std::stoi é curta, mas aceita lixo no fim e lança exceção.
- Para virar texto, use std::format ou std::to_string.
- Confira sempre se o texto inteiro foi lido.

## acentos-e-utf-8-em-cpp
- Uma std::string guarda bytes, e não letras.
- Em UTF-8, letras com acento ocupam dois bytes; emojis, quatro.
- size() conta bytes: use uma função sua para contar letras.
- Cortar no meio de uma letra estraga o texto.
- No Windows, o terminal precisa ser avisado de que o texto é UTF-8.

## vector-em-cpp
- Os itens ficam lado a lado na memória, e por isso percorrer é tão rápido.
- Entrar e sair pelo fim é barato; no meio, todo mundo se desloca.
- v[i] não confere o limite; v.at(i) confere e lança exceção.
- emplace_back constrói o item já no lugar.
- Na dúvida entre contêineres, comece por ele.

## capacidade-reserve-e-invalidacao-de-iteradores-em-cpp
- size é quantos itens há; capacity é quantos cabem sem mudar de lugar.
- Quando enche, o vector pede espaço maior e leva tudo para lá.
- reserve separa o espaço antes e evita as mudanças.
- Depois de uma mudança, ponteiros, referências e iteradores antigos não valem.
- Guarde o índice, e não o endereço, se a lista pode crescer.

## array-e-span-em-cpp
- std::array tem tamanho fixo, conhecido ao compilar, e não usa o heap.
- std::span aponta para itens vizinhos que pertencem a outro.
- Uma função que recebe span aceita vector, array e pedaço de qualquer um.
- span<const T> promete só olhar.
- Como toda janela, o span não pode viver mais que os dados.

## deque-e-list-em-cpp
- deque entra e sai rápido pelas duas pontas e ainda aceita índice.
- list liga cada item ao vizinho: encaixar no meio é barato.
- Na list não existe v[i]; é preciso andar até o item.
- Percorrer uma list é bem mais lento do que um vector.
- Use list quando os endereços não podem mudar; meça antes.

## mdspan-grades-e-matrizes-em-cpp
- A memória é uma fileira só: a grade é um jeito de contar.
- A posição é linha vezes o número de colunas, mais a coluna.
- mdspan faz essa conta e permite escrever g[l, c].
- Ele não guarda os dados, só mostra.
- No GCC chega na versão 16; antes disso, uma classe pequena resolve.

## map-e-set-em-cpp
- map guarda pares de chave e valor, sem chave repetida.
- set guarda só chaves: responde "já tem?".
- Os dois ficam sempre em ordem de chave.
- m["x"] cria a chave se ela não existir; para só olhar, use find.
- Referências continuam valendo quando outros itens entram ou saem.

## unordered-map-e-unordered-set-em-cpp
- Uma conta transforma a chave em um número de caixa.
- Achar, pôr e tirar custam quase o mesmo com dez itens ou um milhão.
- A ordem ao percorrer não significa nada e pode mudar.
- reserve evita reorganizar tudo enquanto enche.
- Para poucos itens, um vector percorrido costuma empatar ou ganhar.

## chave-propria-hash-e-comparacao-em-cpp
- Para map, a chave precisa de <; o <=> com default resolve.
- Para unordered_map, precisa de == e de um std::hash.
- Chaves iguais têm de dar o mesmo hash, sempre.
- Um hash ruim funciona e deixa tudo lento.
- Com comparador transparente, procura-se por string_view sem criar string.

## flat-map-e-flat-set-em-cpp
- flat_map tem as operações do map sobre dois vectors ordenados.
- Ler e percorrer é rápido: tudo fica encostado na memória.
- Inserir no meio empurra os outros, como em um vector.
- Monte de uma vez e consulte muitas vezes.
- Qualquer inserção pode invalidar iteradores e referências.

## pilha-fila-e-fila-de-prioridade-em-cpp
- stack: sai primeiro o último que entrou.
- queue: sai primeiro o primeiro que entrou.
- priority_queue: sai primeiro o maior, qualquer que seja a chegada.
- pop tira e não devolve; olhe antes com top ou front.
- Para sair o menor primeiro, use std::greater.

## fila-circular-feita-a-mao-em-cpp
- Os lugares são fixos; o começo e o fim é que andam.
- O resto da divisão faz o índice voltar ao zero.
- Guardar a quantidade separa o cheio do vazio.
- Cheia, ela pode recusar ou apagar o mais antigo: decida antes.
- É usada em som, rede, repetição de jogadas e gráficos de tempo.

## iteradores-em-cpp
- Um iterador marca uma posição dentro de um contêiner.
- O asterisco mostra o item; ++it vai ao próximo.
- end() fica depois do último: nunca leia o que está lá.
- O for com dois-pontos usa begin e end por você.
- Cada contêiner dá um tipo de iterador, com mais ou menos poderes.

## algoritmos-da-biblioteca-padrao-em-cpp
- Um algoritmo é um laço com nome, no cabeçalho algorithm.
- As versões de std::ranges recebem a lista inteira.
- Uma lambda diz o que fazer com cada item.
- A projeção escolhe um campo: max_element(fase, {}, &Inimigo::vida).
- O nome conta a intenção melhor do que um for.

## ordenar-e-buscar-com-algoritmos-em-cpp
- std::ranges::sort ordena; a projeção escolhe o campo.
- Para o maior primeiro, use std::ranges::greater.
- stable_sort mantém a ordem de chegada nos empates.
- Com a lista em ordem, lower_bound acha em poucos passos.
- Para os dez melhores, partial_sort evita ordenar o resto.

## remover-elementos-erase-if-e-a-troca-com-o-ultimo-em-cpp
- std::erase_if tira todos os que cumprem uma regra, em uma passada.
- erase de um item empurra todos os que vêm depois.
- Se a ordem não importa, ponha o último no lugar do que saiu.
- Apagar dentro de um for comum pula itens ou quebra.
- Não guarde índices de itens que podem ser trocados de lugar.

## ranges-e-views-em-cpp
- Range é tudo o que se percorre com for.
- Uma view é um filtro por cima dos dados: não copia nem guarda.
- A barra | liga uma view na outra, da esquerda para a direita.
- Nada é calculado até alguém pedir o próximo item.
- ranges::to transforma o resultado em um contêiner de verdade.

## chrono-em-cpp
- Uma duração carrega a unidade: 500ms e 2s se somam direito.
- Para medir, use steady_clock, que nunca anda para trás.
- Para data e hora, use system_clock.
- De milésimos para segundos inteiros é preciso pedir com duration_cast.
- Datas têm tipo próprio, e subtrair duas dá dias.

## ler-e-gravar-arquivos-com-fstream-em-cpp
- ofstream grava, ifstream lê; os dois fecham sozinhos.
- Confira se abriu antes de usar: if (!arquivo).
- getline lê uma linha; >> lê até o próximo espaço.
- Abrir com ofstream apaga o que havia; use app para acrescentar.
- Depois de gravar, confira de novo: o disco pode estar cheio.

## filesystem-em-cpp
- path é um endereço, e não o arquivo: ele pode não existir.
- Junte pedaços com a barra: pasta / "fase1.txt".
- directory_iterator lista uma pasta, em ordem qualquer.
- Erros viram exceção, ou um error_code se você pedir.
- rename dentro do mesmo disco troca um arquivo de uma vez.

## numeros-aleatorios-com-random-em-cpp
- São três peças: a semente, o motor e a distribuição.
- A mesma semente gera sempre a mesma sequência.
- Crie o motor uma vez e guarde: não crie um por sorteio.
- A distribuição diz a faixa e a chance de cada valor.
- Evite rand: poucos valores e faixas tortas.

## bitset-e-conjuntos-de-flags-em-cpp
- bitset<N> guarda N respostas de sim ou não.
- set liga, reset desliga, flip troca, test pergunta.
- count diz quantos estão ligados.
- Use um enum para dar nome às posições.
- Comparar dois conjuntos inteiros custa quase nada.

## como-escolher-o-conteiner-em-cpp
- A escolha depende do que você mais faz: percorrer, achar ou mexer nas pontas.
- vector é o padrão: percorrer itens encostados é muito rápido.
- Achar por nome: unordered_map; em ordem: map; quase só ler: flat_map.
- Tamanho conhecido ao compilar: array.
- Com poucos itens, qualquer um serve: escolha o mais legível.

## pratica-placar-de-recordes-em-arquivo-em-cpp
- O placar lê o arquivo, acrescenta um recorde e guarda os cinco melhores.
- Linha estragada é ignorada com aviso, e o resto continua valendo.
- Grava em um arquivo temporário e troca no fim.
- O operador de comparação guarda a regra do desempate.
- As regras ficam em uma classe; a main só conversa com a pessoa.

## pratica-mapa-do-jogo-lido-de-um-arquivo
- A fase é um desenho com letras: # parede, F Faísca, B bateria, S saída.
- O mapa é conferido ao carregar, com mensagem que aponta a linha.
- As regras não leem teclado: recebem uma direção por vez.
- Assim a partida inteira vira um teste que se repete.
- No próximo módulo, as letras viram imagens, e as regras continuam iguais.

## o-que-e-a-raylib-e-por-que-comecar-por-ela
- A raylib é uma biblioteca: funções prontas que o seu programa chama.
- Ela abre a janela, lê teclado, mouse e controle, desenha e toca som.
- Não tem editor nem regras de jogo: quem manda é o seu código.
- É gratuita, de código aberto, e pode ser usada em jogo vendido.
- É um bom começo porque deixa ver cada parte do jogo funcionando.

## instalar-a-raylib-com-cmake
- O CMake lê uma receita, o CMakeLists.txt, e prepara a montagem do programa.
- FetchContent baixa a raylib na versão exata que você pediu.
- São dois comandos: um prepara, outro monta.
- No Linux, instale antes os pacotes de som e de janela.
- A primeira montagem demora; as seguintes só refazem o que mudou.

## abrir-uma-janela-e-desenhar
- InitWindow abre, CloseWindow fecha, e o laço fica entre as duas.
- Todo desenho mora entre BeginDrawing e EndDrawing.
- ClearBackground vem primeiro, para apagar o quadro anterior.
- O que é desenhado depois fica por cima.
- Uma cor são quatro números de 0 a 255: vermelho, verde, azul e opacidade.

## o-laco-do-jogo-na-pratica
- Todo jogo repete três passos: ler a entrada, atualizar o mundo, desenhar.
- A entrada vira uma struct; a regra recebe essa struct e não conhece o teclado.
- O desenho lê o estado e não muda nada.
- Assim a regra pode ser testada sem janela, com entradas gravadas.
- SetTargetFPS combina o ritmo: 60 quadros por segundo.

## o-sistema-de-coordenadas-da-tela
- O ponto (0, 0) é o canto de cima, à esquerda.
- O x cresce para a direita e o y cresce para baixo.
- Retângulo e texto são medidos pelo canto; círculo, pelo centro.
- Para centralizar: metade da tela menos metade do objeto.
- Guarde posições com vírgula e arredonde só na hora de desenhar.

## ler-teclado-mouse-e-controle
- Pressed é verdadeiro em um quadro só; Down, enquanto a tecla estiver apertada.
- Andar usa Down; pular, atirar e confirmar usam Pressed.
- O mouse dá uma posição em pontos da janela e os botões.
- O direcional do controle dá um número de -1 a 1 e precisa de zona morta.
- Transforme teclas em intenções: o jogo pergunta "pular?", não "espaço?".

## mover-com-delta-time
- Delta time é quanto tempo passou desde o quadro anterior, em segundos.
- Posição nova é posição mais velocidade vezes delta time.
- Assim a velocidade é dada em pontos por segundo, igual em toda máquina.
- Na diagonal, divida o passo para não andar mais depressa.
- Limite o delta time: uma travada não pode virar um salto.

## bater-em-retangulos-e-circulos
- Dois retângulos se tocam quando se sobrepõem no x e também no y.
- Dois círculos se tocam quando a distância entre os centros é menor que a soma dos raios.
- A forma da batida não precisa ser igual ao desenho: costuma ser menor.
- Para parar na parede, mova em x, resolva, mova em y, resolva.
- Detectar é uma coisa; decidir o que acontece é outra.

## gravidade-e-pulo-em-jogos
- Gravidade soma um pouco de velocidade para baixo a cada quadro.
- Pular é trocar a velocidade por um valor para cima, uma vez só.
- Só pula quem está no chão.
- Escolha a altura e o tempo do pulo; os números da física saem de uma conta.
- Limite a velocidade da queda.

## carregar-imagens-e-desenhar-sprites
- Sprite é uma figura desenhada na tela em uma posição.
- Image mora na memória comum; Texture2D mora na placa de vídeo.
- Carregue uma vez, antes do laço, e devolva no final.
- DrawTexturePro recorta, estica, vira e gira.
- Pixel art pede filtro POINT e tamanho em múltiplos inteiros.

## animar-um-sprite-com-folha-de-quadros
- A folha de quadros é uma imagem com as poses lado a lado.
- Mostrar uma pose é recortar o pedaço certo.
- O índice do quadro sai do tempo, não da contagem de voltas do laço.
- Cada animação tem linha, quantidade de quadros, ritmo e se repete.
- Ao trocar de animação, recomece do primeiro quadro.

## mapas-de-ladrilhos-tilemaps
- A fase é uma grade: cada casa guarda um número ou uma letra.
- Poucos desenhos pequenos, repetidos, formam um mapa enorme.
- Posição dividida pelo tamanho do ladrilho dá a casa.
- Para a colisão, olhe só as casas que o herói toca.
- O mapa fica em um arquivo de texto, fora do código.

## camera-2d-que-segue-o-heroi
- Posição no mundo é uma coisa; posição na tela é outra.
- Camera2D tem alvo, deslocamento, giro e zoom.
- O que está entre BeginMode2D e EndMode2D usa coordenadas do mundo.
- O placar é desenhado depois, em coordenadas da tela.
- Prenda a câmera nas bordas da fase e suavize o movimento.

## sons-e-musica-em-jogos
- Sound é para efeitos curtos: carrega inteiro na memória.
- Music é para trilha longa: lê do disco aos poucos.
- A música precisa de UpdateMusicStream em todo quadro.
- Variar o tom de leve evita o som de metralhadora.
- Efeitos e música têm volumes separados nas opções.

## texto-placar-e-menu
- DrawText escreve com a letra que vem na raylib, inclusive com acento.
- TextFormat ou std::format põem números no meio do texto.
- Meça com MeasureText antes de centralizar ou alinhar à direita.
- O menu é uma lista e um número dizendo qual está escolhido.
- Para outras letras, use LoadFontEx, com os caracteres de que você precisa.

## telas-do-jogo-titulo-partida-e-fim
- O jogo está em uma tela por vez: título, partida, pausa ou fim.
- Um enum class guarda qual é a tela atual.
- Cada tela tem a sua regra e o seu desenho.
- Ao entrar na partida, comece com um estado novo em folha.
- Na pausa, a partida continua desenhada, mas não é atualizada.

## projeto-pong
- Duas raquetes, uma bola e um placar até 5: o jogo cabe em três arquivos.
- O lugar da raquete em que a bola bate decide o ângulo da volta.
- O computador persegue a bola, mais devagar que você, para poder perder.
- A regra não conhece a janela, e por isso joga sozinha no teste.

## projeto-snake-a-cobrinha
- O mundo é uma grade e o tempo anda em passos, não em pontos por segundo.
- O corpo é uma fila: entra uma casa na frente, sai uma atrás.
- Crescer é não tirar a casa de trás.
- As teclas vão para uma fila curta, para nenhuma curva se perder.
- A bateria é sorteada só entre as casas livres.

## projeto-breakout-o-quebra-tijolos
- A parede é uma grade de números: quantas batidas cada tijolo aguenta.
- A bola anda um eixo por vez; quem bateu diz qual velocidade inverter.
- A bola fica presa na raquete até a pessoa soltar.
- Uma fase é uma lista de textos; acrescentar fase não mexe na regra.

## projeto-flappy-um-botao-so
- O herói não anda para a frente: os canos é que vêm até ele.
- Um botão troca a velocidade vertical; a gravidade faz o resto.
- Os canos ficam em uma fila: nascem à direita e somem à esquerda.
- Com a mesma semente e os mesmos apertos, a partida sai idêntica.

## projeto-asteroids-girar-e-atirar
- Seno e cosseno transformam um ângulo em direção.
- Acelerar muda a velocidade; sem motor, a nave continua deslizando.
- Quem sai por um lado da tela entra pelo outro.
- Pedra atingida vira duas menores, até a menor sumir.
- Marque quem morreu e apague todos juntos no fim do quadro.

## projeto-tetris
- O tabuleiro é uma grade; a peça que cai fica fora dela até pousar.
- Toda jogada é uma tentativa: se não cabe, não acontece.
- Girar é trocar cada quadradinho (x, y) por (-y, x).
- Linha cheia sai, e uma vazia entra no topo.
- As sete peças vêm de uma sacola embaralhada.

## vetores-2d-e-3d
- Um vetor junta dois ou três números que andam juntos: x, y e z.
- O mesmo par pode ser um lugar, um caminho ou uma velocidade.
- Um caminho não tem endereço: vale a partir de qualquer ponto.
- Em 3D entra o z, e cada engine escolhe qual eixo aponta para cima.

## somar-subtrair-e-multiplicar-vetores
- Somar junta dois movimentos em um só.
- Subtrair dá o caminho: destino menos origem.
- Multiplicar por um número estica, encolhe ou inverte.
- Posição nova é posição mais velocidade vezes tempo: as três contas juntas.
- Cada conta é feita eixo por eixo, sem misturar x com y.

## normalizar-e-medir-distancia
- O tamanho vem de Pitágoras: raiz de x² + y².
- Normalizar é dividir pelo tamanho: sobra só a direção, com tamanho 1.
- Direção vezes rapidez dá uma velocidade sempre igual.
- Para comparar distâncias, use os quadrados e poupe a raiz.
- Vetor zero não tem direção: confira antes de dividir.

## produto-escalar-e-produto-vetorial
- O produto escalar junta dois vetores em um número.
- Com direções de tamanho 1, ele vai de 1 (mesmo rumo) a -1 (contrário).
- Zero quer dizer ângulo reto.
- O vetorial, em 3D, dá uma direção que fica em pé sobre as duas.
- Em 2D, o sinal do vetorial diz se o alvo está de um lado ou do outro.

## projetar-e-refletir-vetores
- Projetar é achar a parte de um vetor que segue uma direção.
- Tirando a parte que vai contra a parede, o herói desliza nela.
- Tirando essa parte duas vezes, a bola quica.
- A parede é representada pela normal: a direção em pé sobre ela.

## angulos-radianos-seno-e-cosseno-em-jogos
- Em C++, std::sin e std::cos recebem radianos, não graus.
- Meia volta são 180 graus, ou pi radianos (3,14).
- O par (cosseno, seno) é uma direção de tamanho 1.
- Com raio e centro, o mesmo par desenha um círculo.
- Seno do tempo dá um vai e vem suave.

## atan2-virar-para-o-alvo
- atan2(y, x) faz o caminho de volta: recebe a direção e devolve o ângulo.
- A ordem é y primeiro, x depois.
- O resultado vai de -pi a pi.
- Para girar aos poucos, calcule a diferença e traga para -pi a pi.
- Se você só precisa da direção, use o vetor e dispense o ângulo.

## angulos-de-euler-e-gimbal-lock
- Um giro em 3D pode ser descrito por três ângulos: yaw, pitch e roll.
- A ordem em que são aplicados muda o resultado.
- Com o bico apontando reto para cima, dois ângulos viram o mesmo giro.
- Esse travamento se chama gimbal lock.
- Limitar o pitch ou guardar quatérnions resolve.

## quaternions-em-jogos
- Todo giro em 3D é uma volta em torno de um eixo só.
- O quatérnion guarda esse eixo e metade do ângulo, em quatro números.
- Multiplicar dois quatérnions junta dois giros; a ordem importa.
- Ele não trava e permite girar suavemente de uma pose a outra.
- Você não lê nem escreve os quatro números: usa as funções.

## matrizes-e-transformacoes-em-jogos
- Uma matriz é uma tabela que transforma pontos.
- As colunas dizem para onde foram as setas de x e de y.
- A coluna extra guarda o deslocamento.
- Multiplicar matrizes junta várias transformações em uma só.
- Em 3D a tabela é 4 por 4; em 2D, 3 por 3.

## translacao-rotacao-e-escala
- Translação move, rotação gira, escala estica.
- A ordem usual é esticar, depois girar, depois mover.
- Girar acontece em torno do ponto zero do desenho, o pivô.
- Filho preso ao pai: aplique o filho e depois o pai.
- Para desfazer, faça o contrário na ordem contrária.

## espacos-de-coordenadas-local-mundo-camera-e-tela
- O mesmo ponto tem números diferentes conforme quem mede.
- O caminho é local, mundo, câmera, recorte e tela.
- Cada passagem é uma matriz: modelo, visão e projeção.
- Dividir pela distância é o que faz o longe parecer pequeno.
- Só compare dois pontos medidos no mesmo espaço.

## da-tela-para-o-mundo-o-clique-que-acerta-o-objeto
- No 2D, desfaz-se a câmera e o clique vira um ponto do mundo.
- No 3D, um pixel não é um ponto: é um raio que sai da câmera.
- O objeto clicado é o mais próximo entre os que o raio atinge.
- Para andar até o clique, cruze o raio com o chão.

## interpolacao-lerp-slerp-e-easing
- Lerp responde quanto é no meio do caminho: a + (b - a) × t.
- O t vai de 0, no começo, a 1, no fim.
- Easing entorta o t para a partida ou a chegada ficar suave.
- Slerp é o lerp dos giros: anda pela curva, com ritmo igual.
- Serve para posição, cor, volume, tamanho e câmera.

## lerp-que-nao-depende-dos-quadros-por-segundo
- Aproximar 5% por quadro fica mais rápido em máquina mais rápida.
- Multiplicar a fração por delta time melhora, mas ainda erra.
- O certo é elevar: a sobra encolhe na mesma proporção por segundo.
- Na prática: alvo + (atual - alvo) × exp(-rapidez × dt).
- Pense em meia-vida: em quanto tempo a distância cai pela metade.

## curvas-de-bezier-e-splines
- Uma Bézier é feita de lerps dentro de lerps.
- Os pontos do meio puxam a curva, e ela não passa por eles.
- Catmull-Rom passa por todos os pontos: ótima para patrulha.
- Passos iguais de t não são distâncias iguais.
- Para velocidade constante, use uma tabela de distâncias.

## intersecoes-raio-plano-esfera-e-caixa
- Um raio tem origem, direção e uma distância t.
- Achar a interseção é achar o t do primeiro toque.
- Com plano, é uma divisão; com esfera, Pitágoras.
- Com caixa, cruze os intervalos de cada eixo.
- t negativo quer dizer que o toque foi atrás da origem.

## ponto-dentro-de-triangulo-e-coordenadas-baricentricas
- Todo ponto do triângulo é uma mistura dos três cantos.
- Os três pesos somam 1.
- Se algum peso é negativo, o ponto está fora.
- Os mesmos pesos misturam cor, altura e textura.
- A placa de vídeo faz essa conta para cada pixel.

## ponto-flutuante-e-precisao
- Um float guarda cerca de sete algarismos, onde quer que esteja a vírgula.
- Quanto maior o número, mais afastados ficam os valores possíveis.
- Longe da origem, o movimento pequeno some e o modelo treme.
- Somar muitas vezes acumula o erro: prefira multiplicar.
- NaN contamina toda conta em que entra.

## comparar-numeros-com-tolerancia
- Dois caminhos para a mesma conta podem dar floats vizinhos.
- Compare com uma folga: a diferença é menor que a tolerância?
- A folga absoluta serve para tamanhos conhecidos; a relativa, para qualquer tamanho.
- A folga vem do jogo: meio pixel, um milímetro.
- Muitas vezes, maior ou igual resolve sem folga nenhuma.

## ponto-fixo-e-contas-repetiveis
- Ponto fixo guarda um número com vírgula dentro de um inteiro.
- O inteiro conta pedacinhos: no formato 16.16, cada um vale 1/65536.
- Somar é somar inteiros; multiplicar exige descontar a escala.
- Contas com inteiros dão o mesmo bit em qualquer máquina.
- O preço é um alcance menor e mais cuidado com estouro.

## glm-a-biblioteca-de-matematica-pronta
- GLM traz vec3, mat4, quat e as contas deste módulo.
- É só cabeçalho: incluir já é instalar.
- Os nomes imitam os da linguagem dos shaders, a GLSL.
- Ângulos são em radianos: use glm::radians.
- Um vec3 sem valor inicial nasce com lixo.

## medir-antes-de-otimizar-em-cpp
- Quase todo o tempo de um programa se gasta em uma parte pequena dele.
- O palpite sobre qual é essa parte costuma estar errado; a medida responde.
- Acelerar uma parte que ocupa 5% do tempo ganha no máximo 5%.
- Meça várias vezes, com o otimizador ligado, e use a mediana.
- Anote o antes, mude uma coisa só, meça de novo.

## profilers-perf-tracy-e-vtune-em-cpp
- Um profiler mostra quanto tempo cada função ocupou.
- O de amostragem espia o programa muitas vezes por segundo, sem mudar o código.
- O de marcação registra a entrada e a saída das partes que você escolheu.
- perf é do Linux, Tracy foi feito para jogos, VTune é da Intel.
- Compile com -O2 e -g: rápido como no fim, e ainda com os nomes das funções.

## benchmarks-com-google-benchmark-em-cpp
- Um benchmark compara duas formas de fazer o mesmo trabalho.
- O Google Benchmark decide sozinho quantas vezes repetir.
- DoNotOptimize impede que o compilador apague a conta medida.
- Teste com vários tamanhos: a vencedora pode mudar.
- Ganhar no benchmark não garante ganhar dentro do jogo.

## um-marcador-de-tempo-feito-a-mao-em-cpp
- Um objeto anota a hora ao nascer e a diferença ao morrer.
- O fim do bloco para o relógio sozinho, mesmo com um return no meio.
- Somar por nome dá o resumo do quadro.
- Gravando em JSON, um visualizador pronto desenha a linha do tempo.
- Cada marca custa um pouco: marque partes, não cada inimigo.

## cache-da-cpu-e-localidade-em-cpp
- Buscar na memória principal custa o tempo de centenas de contas.
- O cache guarda perto do processador o que foi usado há pouco.
- A memória chega em pedaços de 64 bytes, as linhas de cache.
- Andar em ordem por dados vizinhos é o jeito mais barato de ler.
- Mudar a ordem de dois laços pode acelerar o programa várias vezes.

## data-oriented-design-em-cpp
- Primeiro se pergunta quais dados existem, quantos são e quem lê cada um.
- Onde há um inimigo, há mil: escreva funções que tratam todos.
- Dados quentes, lidos todo quadro, ficam longe dos frios.
- Separar por situação elimina o if de dentro do laço.
- Nem tudo precisa disso: o menu e o inventário podem continuar como estão.

## aos-e-soa-em-cpp
- AoS: um vetor de structs, com os campos de cada item juntos.
- SoA: uma struct de vetores, com cada campo em fila própria.
- SoA vence quando o laço lê poucos campos de muitos itens.
- AoS vence quando se usa o item inteiro, um de cada vez.
- SoA também prepara os dados para o processador tratar vários por instrução.

## falso-compartilhamento-em-cpp
- Os núcleos trocam memória em blocos de 64 bytes, não em variáveis.
- Duas variáveis vizinhas, escritas por duas threads, brigam pelo mesmo bloco.
- O resultado sai certo, só que várias vezes mais devagar.
- alignas(64) põe cada variável no próprio bloco.
- Melhor ainda: cada thread soma em uma variável local e escreve uma vez no fim.

## evitar-alocacoes-no-quadro-em-cpp
- Cada pedido ao heap tem preço, e às vezes um preço bem alto.
- Trocar o operator new global permite contar os pedidos.
- clear esvazia o vetor e mantém o espaço: reaproveite o mesmo.
- Textos montados por quadro são a fonte mais comum.
- A meta é zero pedidos por quadro depois que o jogo esquentou.

## predicao-de-desvio-em-cpp
- O processador começa a próxima tarefa antes de terminar a atual.
- Em um if, ele aposta no caminho com base no que aconteceu antes.
- Aposta certa sai de graça; aposta errada joga fora o que já foi feito.
- Dados em ordem ou agrupados por tipo tornam o if previsível.
- Trocar o if por uma conta elimina a aposta.

## simd-em-cpp
- SIMD aplica a mesma operação a vários números em uma instrução.
- O compilador faz isso sozinho em laços de contas sobre vetores.
- Dados em SoA e laços sem if ajudam o compilador.
- Intrinsics permitem escrever à mão, para uma família de processadores.
- O C++26 traz std::simd, que vale para qualquer processador.

## inlining-e-otimizacoes-do-compilador-em-cpp
- Inlining copia o corpo da função para o lugar da chamada.
- Ele elimina a chamada e abre caminho para outras otimizações.
- Contas com valores conhecidos são feitas durante a compilação.
- Trabalho cujo resultado ninguém usa desaparece.
- A palavra inline não obriga nada: hoje ela trata de outra coisa.

## ler-o-assembly-no-compiler-explorer-em-cpp
- Assembly é o programa escrito instrução por instrução.
- O Compiler Explorer mostra o C++ de um lado e o assembly do outro.
- Dez instruções cobrem a maior parte do que se vê.
- Procure por call, por laços e por instruções terminadas em ps.
- Menos linhas não quer dizer mais rápido: meça.

## hash-divisao-e-raiz-contas-que-custam-caro-em-cpp
- Somar e multiplicar custam quase nada; dividir custa várias vezes mais.
- Dividir por um número fixo é barato: o compilador troca por multiplicação.
- Para comparar distâncias, compare os quadrados e dispense a raiz.
- Procurar por texto lê o texto inteiro; por número, uma conta curta.
- Mude isso só em laço quente, e meça antes e depois.

## orcamento-de-tempo-por-quadro-em-cpp
- A 60 quadros por segundo, tudo cabe em 16,7 ms; a 120, em 8,3 ms.
- Divida esse tempo entre os sistemas antes de o jogo crescer.
- Deixe uma folga: o computador do jogador faz outras coisas.
- Tarefa que não precisa ser de todo quadro pode ser dividida em fatias.
- Fale em milissegundos, e não em quadros por segundo.

## travadinhas-a-media-engana-em-cpp
- O olho percebe o quadro atrasado, não a média.
- Guarde o tempo de cada quadro e olhe os piores.
- O percentil 99 diz quanto demora o quadro que só 1% supera.
- As causas comuns são carregar arquivo, pedir memória e compilar shader.
- Quadros em ritmo irregular incomodam mesmo quando todos cabem no prazo.

## gargalo-de-cpu-ou-de-gpu-em-cpp
- A CPU prepara o quadro e a GPU desenha, ao mesmo tempo.
- O quadro leva o tempo do mais lento dos dois, e não a soma.
- Baixe a resolução: se acelerou, o gargalo era a GPU.
- Espera longa no fim do quadro é sinal de GPU ocupada.
- Otimizar o lado que já espera não muda nada.

## niveis-o0-o2-e-o3-em-cpp
- Sem opção, o GCC não otimiza nada: é o -O0.
- -O2 é a escolha padrão para entregar o programa.
- -O3 tenta mais, sobretudo em laços, e nem sempre ganha.
- -Og e -O0 servem para depurar com conforto.
- -ffast-math muda as regras das contas: só com muito cuidado.

## lto-e-pgo-em-cpp
- Sem LTO, o compilador otimiza cada .cpp sem ver os outros.
- Com -flto, a otimização final acontece na hora de ligar tudo.
- PGO compila, joga com o programa vigiado e compila de novo.
- O segundo programa favorece os caminhos que você mais usou.
- Os dois custam tempo de compilação: ligue na versão final.

## pratica-dez-mil-inimigos-no-mesmo-quadro-em-cpp
- Comece pela versão direta e meça: ela é a régua das outras.
- Um resultado de controle prova que a versão rápida faz a mesma coisa.
- A grade troca milhões de comparações por milhares.
- Dados contíguos e na ordem da grade rendem o segundo ganho.
- Pare quando couber no orçamento com folga.

## threads-com-jthread-em-cpp
- Uma thread é uma linha de execução: um leitor seguindo o código.
- std::jthread começa a trabalhar assim que é criada.
- Ao morrer, a jthread espera o trabalho acabar; a thread antiga derruba o programa.
- Cada uma pode mexer nas mesmas variáveis, e é aí que mora o perigo.
- Mais threads do que núcleos não aceleram contas.

## parar-uma-thread-com-stop-token-em-cpp
- Não existe jeito seguro de matar uma thread de fora.
- O caminho é pedir, e a thread confere o pedido em pontos seguros.
- A jthread entrega um stop_token à função que o aceitar.
- O destrutor da jthread pede a parada sozinho, e depois espera.
- Esperas longas precisam acordar quando o pedido chega.

## mutex-lock-guard-e-scoped-lock-em-cpp
- O mutex deixa uma thread entrar por vez; as outras esperam.
- Nunca chame lock e unlock à mão: use scoped_lock.
- A chave é devolvida no fim do bloco, até quando há exceção.
- Guarde o mutex junto do dado que ele protege, na mesma classe.
- Segure a chave o mínimo de tempo possível.

## condicao-de-corrida-e-deadlock-em-cpp
- Somar 1 são três passos: ler, somar, escrever.
- Duas threads nos mesmos passos perdem somas, sem aviso nenhum.
- Em C++, uma corrida de dados é comportamento indefinido.
- Deadlock é quando cada uma espera a chave que está com a outra.
- Pegue todas as chaves de uma vez, ou sempre na mesma ordem.

## variaveis-de-condicao-em-cpp
- Uma thread que espera não precisa ficar perguntando: ela dorme.
- Quem muda o dado avisa com notify_one ou notify_all.
- wait devolve a chave enquanto dorme e a pega de volta ao acordar.
- Passe sempre a condição ao wait: a thread pode acordar sem motivo.
- Com ela se faz a fila em que uns põem e outros tiram.

## semaforos-latch-e-barrier-em-cpp
- Semáforo: um número de vagas; quem entra ocupa, quem sai libera.
- Latch: uma contagem regressiva que só funciona uma vez.
- Barrier: um ponto de encontro que se repete a cada fase.
- Os três dormem enquanto esperam, sem gastar processador.
- Eles substituem muita variável de condição escrita à mão.

## atomic-em-cpp
- Uma operação atômica não pode ser vista pela metade.
- Serve para um valor pequeno: contador, bandeira, índice, ponteiro.
- fetch_add soma e conta qual era o valor anterior.
- compare_exchange troca só se ninguém mexeu no meio do caminho.
- Dois atômicos juntos não são atômicos: aí é caso de mutex.

## ordem-de-memoria-em-cpp
- O processador pode terminar as tarefas fora da ordem escrita.
- Dentro de uma thread não se nota; entre threads, sim.
- release publica tudo o que veio antes; acquire recebe tudo isso.
- relaxed garante só o número, e serve para contadores.
- Sem dizer nada, você usa seq_cst, a mais segura. Fique nela.

## filas-sem-trava-lock-free-em-cpp
- Sem trava: nenhuma thread parada impede as outras de andar.
- Com um produtor e um consumidor, a fila cabe em poucas linhas.
- Cada lado escreve só no próprio índice e lê o do outro.
- É a fila da thread de som, que não pode esperar por ninguém.
- Com muitos produtores a dificuldade explode: use uma biblioteca.

## futures-promises-e-async-em-cpp
- Um future é um vale por um valor que ainda não existe.
- get espera o valor chegar e só pode ser chamado uma vez.
- std::async roda uma função em outra thread e devolve o vale.
- Se a função lançar uma exceção, ela aparece no get.
- wait_for com zero pergunta se está pronto, sem esperar.

## pool-de-threads-em-cpp
- Criar uma thread custa caro para tarefas curtas.
- O pool cria algumas no começo e elas vivem até o fim.
- As tarefas entram em uma fila; quem está livre pega a próxima.
- Um future leva o resultado de volta a quem pediu.
- Uma tarefa do pool não deve ficar esperando outra do mesmo pool.

## job-system-para-jogos
- Um job é um pedaço pequeno de trabalho que roda até o fim sem esperar.
- O quadro inteiro vira jobs, e todos os núcleos os consomem.
- A thread principal também trabalha enquanto espera.
- Pedaço grande demais deixa gente parada; pequeno demais gasta na entrega.
- Roubar tarefas do vizinho equilibra a carga sozinho.

## dependencias-entre-tarefas-em-cpp
- Uma dependência diz que a tarefa B só começa depois da A.
- O conjunto forma um grafo sem voltas.
- Cada tarefa guarda quantas faltam antes dela; ao zerar, entra na fila.
- O caminho mais longo do grafo é o menor tempo possível.
- Quem lê e quem escreve o mesmo dado define as setas.

## algoritmos-paralelos-da-biblioteca-padrao-em-cpp
- Um primeiro parâmetro extra pede que o algoritmo use vários núcleos.
- par divide entre threads; par_unseq ainda junta vários itens por instrução.
- No GCC, eles dependem da biblioteca oneTBB instalada.
- A função passada não pode escrever no mesmo lugar sem proteção.
- Para somar em paralelo, use reduce, e não accumulate.

## corrotinas-em-cpp
- Uma corrotina pode pausar e ser retomada, com as variáveis intactas.
- Qualquer função com co_await, co_yield ou co_return é uma corrotina.
- Pausar não cria thread: tudo pode rodar em uma só.
- O C++ dá o mecanismo; o tipo que a controla é você ou uma biblioteca que escreve.
- Servem para roteiros que esperam: uma cena, uma missão, um tutorial.

## generator-e-sequencias-preguicosas-em-cpp
- Um generator é uma função que entrega vários valores, um a um.
- co_yield entrega e pausa; o próximo só é calculado se for pedido.
- A sequência pode ser infinita, porque nada fica guardado.
- Ele combina com for e com as views de ranges.
- Só dá para percorrer uma vez, do começo para o fim.

## a-thread-do-jogo-e-a-thread-de-desenho
- Calcular e desenhar em sequência soma os dois tempos.
- Em duas threads, o quadro custa o tempo da mais lenta.
- O preço é mostrar na tela o quadro anterior: um quadro de atraso.
- A lógica entrega uma cópia do que desenhar; nunca o mundo vivo.
- Só a thread dona da janela conversa com a placa de vídeo.

## carregar-em-segundo-plano-sem-travar-em-cpp
- Ler arquivo no laço do jogo congela a tela.
- Uma thread lê e prepara; a principal só recolhe o que ficou pronto.
- A barra de progresso é um número atômico.
- Mandar a textura para a placa continua sendo serviço da principal.
- Recolha pouco por quadro e permita cancelar.

## threadsanitizer-em-cpp
- Compile com -fsanitize=thread e rode o programa normalmente.
- Ele acusa a corrida mesmo quando o resultado saiu certo.
- O relatório mostra as duas linhas que se cruzaram.
- O programa fica várias vezes mais lento: use em testes.
- Ele só vê o que foi executado.

## pratica-particulas-em-todos-os-nucleos-em-cpp
- Cada pedaço escreve só nas próprias partículas.
- O sorteio vem do número da partícula, e não de um dado dividido.
- Cada pedaço guarda as suas mortas; juntam-se as listas no fim.
- Um número de controle prova que 1 e 4 threads dão o mesmo resultado.
- Contas pesadas escalam bem; contas leves esbarram na memória.

## organizar-um-projeto-grande-em-cpp
- Separe por assunto do jogo, e não por tipo de arquivo.
- Cada parte vira uma biblioteca pequena, com a sua lista de dependências.
- O que os outros podem usar fica em include; o resto fica em src.
- As setas entre as partes andam em um sentido só.
- O main fica magro: cria as peças e liga umas às outras.

## interfaces-e-dependencias-em-cpp
- Uma dependência é quando uma parte não compila sem a outra.
- Quanto menos setas, mais livre cada parte fica para mudar.
- Uma interface inverte a seta: quem precisa define o que precisa.
- Declaração antecipada evita incluir um arquivo só por um nome.
- Duas partes que dependem uma da outra são, na prática, uma só.

## pimpl-e-tempo-de-compilacao-em-cpp
- O .h de uma classe mostra até os membros privados, e isso custa caro.
- No Pimpl, o .h guarda só um ponteiro para uma struct escondida.
- Mudar os membros deixa de recompilar quem usa a classe.
- O destrutor precisa ser escrito no .cpp, onde a struct está completa.
- Cada objeto paga uma alocação e uma volta a mais: não use em objetos pequenos.

## bibliotecas-estaticas-e-dinamicas-em-cpp
- Estática: o código é copiado para dentro do executável.
- Dinâmica: fica em um arquivo à parte, procurado ao abrir o programa.
- No Windows são .lib e .dll; no Linux, .a e .so; no macOS, .a e .dylib.
- A dinâmica permite trocar a peça e carregar plugins com o jogo aberto.
- Na dúvida, comece pela estática: há menos para dar errado.

## estabilidade-de-abi-em-cpp
- API é o combinado do código; ABI, o do programa já compilado.
- Acrescentar um campo no meio de uma struct quebra a ABI.
- A quebra não dá erro: o programa lê o lugar errado.
- Pimpl, funções extern C e structs com versão ajudam a mantê-la.
- Se você compila tudo junto, nada disso importa.

## solid-em-cpp
- S: uma classe deve ter um único motivo para mudar.
- O: crescer acrescentando peças, e não abrindo as que funcionam.
- L: a filha precisa cumprir tudo o que a base prometeu.
- I: melhor várias interfaces pequenas que uma enorme.
- D: as regras definem o que precisam; os detalhes se encaixam.

## injecao-de-dependencia-em-cpp
- A classe recebe o que usa, em vez de criar ou procurar sozinha.
- O construtor vira uma lista honesta do que ela precisa.
- No teste, entrega-se um relógio que você controla.
- Referência quando o outro é o dono; unique_ptr quando a classe fica com ele.
- A montagem acontece em um lugar só, perto do main.

## tratamento-de-erros-em-um-projeto-em-cpp
- Defeito do programador é caso de assert; problema do mundo é caso de retorno.
- std::expected devolve o valor ou o motivo da falha.
- O erro sobe com contexto até alguém que possa decidir.
- Exceção serve para o que impede o programa de seguir.
- Combine as regras no começo do projeto e escreva-as.

## arquitetura-limpa-em-um-jogo
- O centro guarda as regras: quem anda, quem ganha, quem perde.
- Em volta ficam tela, teclado, som e arquivos, que podem ser trocados.
- O centro recebe uma Entrada e devolve um estado; não chama ninguém de fora.
- O mesmo jogo roda no terminal, na raylib ou em um teste.
- Em jogo pequeno, comece com essa separação e mais nenhuma.

## observer-e-sistema-de-eventos-em-cpp
- O assunto guarda uma lista de funções e chama todas quando algo acontece.
- Placar, som e conquistas reagem sem que as regras os conheçam.
- Em C++, o perigo é avisar alguém que já morreu.
- Uma assinatura que se cancela no destrutor resolve isso.
- Uma fila adia os avisos para um momento seguro do quadro.

## state-e-command-em-cpp
- State: o mesmo botão faz coisas diferentes conforme a situação.
- Com std::variant, cada estado leva só os dados que fazem sentido nele.
- Command: uma ordem vira um valor, que dá para guardar.
- Guardando as ordens, ganham-se desfazer, refazer e replay.
- Comando bom é pequeno: o que fazer, e não como o mundo ficou.

## factory-e-registro-de-tipos-em-cpp
- O C++ não sabe criar uma classe a partir do nome em texto.
- Um mapa de nome para função resolve isso.
- Registrar é pôr no mapa; criar é procurar e chamar.
- Registre à mão, em um lugar: é mais claro que a mágica automática.
- Se só mudam os números, não crie classes: use dados.

## strategy-e-comportamentos-trocaveis-em-cpp
- Strategy separa o que se faz de como se faz.
- Em C++, uma função guardada em std::function costuma resolver.
- Classe com virtual vale quando a estratégia tem estado e vários métodos.
- Template vale quando a escolha é fixa e a velocidade importa.
- A troca pode acontecer no meio da partida.

## object-pool-reaproveitar-balas-e-particulas-em-cpp
- O pool cria todos os objetos uma vez, no carregamento.
- Nascer é ocupar um lugar livre; morrer é devolvê-lo.
- Com os vivos juntos no começo, o laço passa só por eles.
- Quem guarda uma bala precisa saber se ela ainda é a mesma: use geração.
- Decida antes o que acontece quando o pool enche.

## flyweight-mil-arvores-um-modelo-em-cpp
- Separe o que é igual em todos do que é de cada um.
- A parte comum existe uma vez e não muda.
- Cada objeto guarda um endereço ou número e os próprios dados.
- Um catálogo garante que o mesmo arquivo não seja carregado duas vezes.
- A mesma separação permite desenhar milhares em uma ordem só.

## dirty-flag-recalcular-so-o-que-mudou-em-cpp
- Guarde o resultado de uma conta cara e uma marca de sujo.
- Mudou um dado: marque. Não recalcule ainda.
- Pediram o resultado: se está sujo, calcule, limpe e devolva.
- Dez mudanças seguidas custam uma conta só.
- Esquecer de marcar deixa o valor velho na tela.

## double-buffer-ler-um-escrever-no-outro-em-cpp
- Todos leem a cópia atual e escrevem na próxima.
- No fim do passo, as duas trocam de papel.
- O resultado deixa de depender da ordem do laço.
- Trocar custa quase nada: std::swap não copia os itens.
- É o que a placa de vídeo faz para a tela não piscar.

## service-locator-e-singleton-cuidado-em-cpp
- Singleton garante um objeto só e o deixa ao alcance de todos.
- A parte perigosa é o alcance, e não o fato de ser um só.
- Dependência escondida atrapalha teste, ordem de encerramento e threads.
- Service Locator permite trocar o serviço, e continua escondendo quem o usa.
- Passe por parâmetro; deixe o acesso global para log e medição.

## spatial-partition-quem-esta-perto-de-mim-em-cpp
- Comparar todos com todos cresce com o quadrado da quantidade.
- Uma grade divide o mundo em casas e guarda quem está em cada uma.
- Com casas do tamanho do alcance, olham-se nove casas.
- Uma lista só, ordenada por casa, evita espalhar a memória em um vetor por casa.
- Refazer a grade a cada quadro é mais barato do que parece.

## type-object-tipos-criados-por-dados-em-cpp
- Em vez de uma classe por tipo de inimigo, uma classe Tipo com dados.
- Cada inimigo aponta para o seu Tipo e guarda só o que muda nele.
- Os tipos vêm de um arquivo, que qualquer pessoa da equipe edita.
- Um tipo pode partir de outro e mudar só um número.
- Comportamento novo ainda pede código; o dado escolhe qual.

## crtp-e-polimorfismo-estatico-em-cpp
- No CRTP, a classe herda de um template que recebe ela mesma.
- A base chama métodos da filha sem chamada virtual.
- Serve para acrescentar funções prontas a muitas classes.
- No C++23, o parâmetro this explícito faz o mesmo com menos código.
- Cada filha tem uma base diferente: não cabem na mesma lista.

## type-erasure-em-cpp
- Os tipos guardados não precisam de uma classe base.
- A caixa esconde o tipo e guarda só o que se pode fazer com ele.
- Por dentro há uma função virtual; por fora, um valor comum.
- std::function é o exemplo mais conhecido.
- Dá para pôr na lista tipos de bibliotecas que você não pode mudar.

## interfaces-fluentes-e-builder-em-cpp
- Um construtor com muitos números soltos convida à troca de lugar.
- Struct com valores padrão e inicializadores com nome resolve quase tudo.
- Builder vale quando há regras a conferir ou passos a seguir.
- Cada método devolve o próprio objeto, e as chamadas se encadeiam.
- A conferência acontece no fim, em um lugar só.

## pratica-refatorar-um-jogo-que-cresceu-sem-plano
- Refatorar é mudar a forma sem mudar o que o programa faz.
- Antes de tudo, grave o que ele faz hoje: esse é o teste.
- Passos pequenos, e o teste roda depois de cada um.
- Não conserte defeitos no meio: anote e trate depois.
- A prova de que valeu é o quanto custa a próxima novidade.

## o-que-e-uma-game-engine
- A engine reúne o que se repete em todo jogo: laço, desenho, som, física e arquivos.
- Na biblioteca, o seu código chama. Na engine, é ela que chama o seu código.
- A parte que muda de um jogo para outro fica com você: regras, fases e personagens.
- Muitas têm um editor; ele ajuda, mas a engine existe sem ele.

## as-camadas-de-uma-engine
- As camadas vão do aparelho, embaixo, até o jogo, em cima.
- A regra é uma só: cada camada usa as de baixo e não sabe que existem as de cima.
- Quando a de baixo precisa avisar algo, usa evento ou função recebida de fora.
- Um programa pequeno pode conferir essa regra a cada montagem.

## inicializacao-e-encerramento-dos-subsistemas
- Quem é usado liga primeiro e desliga por último.
- Os membros de uma classe já fazem isso: nascem na ordem escrita e morrem na inversa.
- Se algo falha no meio, só o que chegou a ligar é desligado.
- Evite subsistema em variável global: a ordem entre arquivos não é garantida.

## o-game-loop
- O laço repete as mesmas fases: tempo, entrada, simulação, desenho e espera.
- Um programa comum espera a pessoa agir; o jogo anda mesmo sem ninguém tocar em nada.
- Sem um limite, ele gasta o processador inteiro para desenhar quadros que a tela não mostra.
- A hora do próximo quadro é somada à anterior, para o atraso não se acumular.

## passo-de-tempo-fixo-e-variavel
- Com passo variável, o resultado da física muda com a velocidade do aparelho.
- Com passo fixo, todo degrau vale o mesmo tempo, e o pulo tem sempre a mesma altura.
- Um acumulador guarda o tempo que sobrou e solta um passo quando junta o bastante.
- Limite o tempo de um quadro, senão um atraso gera mais atraso.

## interpolar-entre-dois-passos
- Com passo fixo, a tela pode mostrar a mesma posição duas vezes e depois dar um salto.
- Guarde a posição do passo anterior e a do atual.
- O que sobrou no acumulador diz em que ponto entre as duas desenhar.
- O preço é mostrar o mundo até um passo atrasado.
- A posição interpolada serve ao desenho; a regra do jogo nunca a usa.

## pausa-camera-lenta-e-tempo-do-jogo
- O jogo tem um relógio próprio, separado do relógio do computador.
- Pausar é não entregar tempo ao mundo; o laço, a tela e o menu continuam.
- Câmera lenta é multiplicar o tempo que entra por um número menor que 1.
- Com passo fixo, mude a quantidade de tempo que entra, e nunca o tamanho do passo.

## janela-entrada-e-plataforma
- A camada de plataforma esconde o Windows, o Linux, o console e a biblioteca usada.
- Para cima, ela entrega eventos e estado com nomes da própria engine.
- Evento é o que aconteceu; estado é como está agora.
- Uma plataforma de mentira, com eventos gravados, permite testar o jogo sem janela.

## acoes-no-lugar-de-teclas
- O código do jogo fala de ações, como pular e andar, e nunca de teclas.
- Uma tabela liga cada ação a um ou mais botões de qualquer aparelho.
- A tabela vira um arquivo de texto, e o jogador a muda no menu.
- Ao trocar uma tecla, avise se ela já pertence a outra ação.

## cena-e-grafo-de-cena
- A cena é tudo que existe na fase carregada agora.
- O grafo de cena é a árvore que diz quem está dentro de quem.
- Apagar, esconder ou mover um pai vale para todos os filhos.
- Peça a troca de cena durante o quadro e faça a troca no fim dele.

## hierarquia-de-transformacoes-em-jogos
- Local é em relação ao pai; global é em relação ao mundo.
- Global do filho é global do pai vezes local do filho, nessa ordem.
- Guardando os pais antes dos filhos na lista, uma passada resolve tudo.
- Trocar de pai sem sair do lugar pede refazer o local com a inversa do novo pai.

## entidades-e-componentes-em-jogos
- A entidade é um objeto quase vazio; o que ela sabe fazer vem dos componentes.
- Cada componente cuida de um assunto: posição, vida, movimento, desenho.
- Um inimigo novo nasce de outra combinação de peças, sem classe nova.
- Um componente pede outro à entidade e precisa lidar com a falta dele.

## entity-component-system-ecs
- Entidade é um número; não guarda nada.
- Componente é uma struct só com dados, sem métodos que fazem o jogo andar.
- Sistema é uma função que percorre todas as entidades com certos componentes.
- Os dados de um mesmo tipo ficam lado a lado na memória, e percorrê-los é rápido.
- Um comportamento novo é um sistema novo, sem mexer no que já existe.

## ecs-na-pratica-com-entt
- EnTT é uma biblioteca de ECS em C++, só de cabeçalhos, com um objeto central: o registry.
- emplace dá um componente, get lê, remove tira e destroy apaga a entidade.
- Uma view percorre quem tem todos os componentes pedidos, e pode excluir outros.
- Um número antigo é reconhecido: valid responde se aquela entidade ainda existe.

## arquetipos-e-conjuntos-esparsos
- Conjunto esparso: uma lista compacta por tipo de componente, e um índice que diz onde está cada entidade.
- Arquétipo: uma tabela por combinação de componentes, com as entidades iguais juntas.
- O esparso põe e tira componentes com pouco trabalho.
- O arquétipo percorre várias peças juntas sem conferir nada, mas muda a entidade de tabela quando ela ganha uma peça.

## ordem-dos-sistemas-em-jogos
- Cada sistema lê o que o anterior deixou pronto; trocar a ordem muda o jogo.
- O sintoma mais comum de ordem errada é algo que anda um quadro atrasado.
- Declarando o que cada um lê e escreve, a ordem pode ser calculada.
- Sistemas que não disputam dados podem rodar ao mesmo tempo.
- Criar e apagar entidades fica anotado e acontece em um ponto combinado.

## gerenciador-de-recursos-em-jogos
- Recurso é todo arquivo pesado que vários objetos usam: imagem, som, modelo, fonte.
- O gerenciador guarda o que já foi carregado, pelo nome, e empresta o mesmo a todos.
- Quando o último usuário some, a memória é devolvida.
- Se o arquivo falta, entregue um substituto bem visível em vez de derrubar o jogo.

## sistema-de-eventos-da-engine
- Na engine, o evento é um dado deixado em uma lista, e não uma função chamada na hora.
- Cada tipo de evento tem o seu canal, com uma struct própria.
- Cada leitor lembra até onde leu, e um não atrapalha o outro.
- O evento dura dois quadros, para quem roda antes também conseguir ler.

## configuracao-e-variaveis-de-console
- Uma variável de console tem nome, valor, limites e uma explicação.
- O mesmo registro é alimentado pelo arquivo de configuração e pelo que se digita.
- Limites e mensagens de erro evitam que um valor absurdo derrube o jogo.
- Trapaças ficam marcadas e desligadas na versão do jogador.

## pratica-um-game-loop-completo
- O laço mede o tempo, lê a entrada, dá os passos, interpola e desenha.
- A regra do jogo fica em um arquivo que não conhece janela nem relógio.
- O pulo é guardado até um passo o usar, para nenhum aperto se perder.
- Um teste sem janela prova que o resultado é igual em qualquer velocidade de tela.

## pratica-um-ecs-pequeno-em-cem-linhas
- Cada tipo de componente ganha uma lista compacta, criada no primeiro uso.
- A entidade tem vaga e versão, e um número antigo é recusado.
- cada percorre a menor lista e confere as outras.
- Percorrer de trás para a frente permite apagar a entidade visitada.

## como-a-gpu-desenha-um-quadro
- A CPU decide o que desenhar e escreve uma lista de comandos.
- A GPU executa a lista, fazendo a mesma conta para muitos pontos ao mesmo tempo.
- A conta que dá a cor de cada ponto é um programa pequeno, o shader.
- As duas trabalham em quadros diferentes: enquanto uma prepara o próximo, a outra pinta o atual.

## o-pipeline-grafico-em-jogos
- O pipeline é uma sequência fixa de etapas; algumas você programa, outras só configura.
- Primeiro os vértices são levados para o lugar, depois os triângulos viram pontos da tela.
- O fragment shader dá a cor de cada ponto, e os testes finais decidem se ela vale.
- Cada etapa recebe o que a anterior deixou, e quase nada volta atrás.

## triangulos-vertices-e-indices
- Três pontos estão sempre no mesmo plano, e por isso o triângulo nunca entorta.
- Um vértice guarda mais do que a posição: normal, coordenada da imagem, cor.
- Os índices dizem quais vértices formam cada triângulo, e um vértice serve a vários.
- A ordem dos três pontos diz qual lado é a frente; o verso costuma ser ignorado.

## rasterizacao-do-triangulo-ao-pixel
- O ponto da tela pertence ao triângulo se o centro dele está do lado de dentro das três bordas.
- As mesmas três contas viram pesos para misturar cor, imagem e profundidade.
- Em bordas divididas, uma regra de desempate evita pintar o ponto duas vezes.
- Com perspectiva, divide-se por w antes de misturar e desfaz-se depois.

## buffer-de-profundidade-em-jogos
- Cada ponto da tela guarda, além da cor, a distância do que foi pintado ali.
- Um fragmento novo só vale se estiver mais perto que o guardado.
- Com isso, objetos opacos podem ser desenhados em qualquer ordem.
- A precisão não é igual em toda parte: perto sobra, longe falta.
- Um plano próximo pequeno demais faz superfícies distantes piscarem.

## opengl-vulkan-directx-12-e-metal
- API gráfica é o conjunto de chamadas com que o programa fala com a placa de vídeo.
- OpenGL faz muita coisa por você; as outras três entregam o controle e o trabalho.
- Vulkan é aberta e roda em vários sistemas; DirectX 12 é da Microsoft; Metal é da Apple.
- Para aprender as ideias, OpenGL continua um bom começo.
- Quase todo jogo fala com a API por meio de uma engine ou de uma camada no meio.

## um-triangulo-em-opengl
- OpenGL não abre janela; quem faz isso é uma biblioteca como SDL ou GLFW.
- O contexto guarda tudo que a OpenGL sabe, e toda chamada vale para ele.
- Os shaders são textos compilados pelo driver enquanto o programa roda.
- A tela vai de -1 a 1 nos dois eixos, com o y para cima.
- Confira sempre o resultado da compilação do shader: sem isso, o erro é uma tela vazia.

## buffers-vao-e-layout-dos-vertices
- Buffer é um pedaço da memória da placa, cheio de bytes sem significado.
- O layout diz onde começa cada dado e quantos bytes separam um vértice do outro.
- O VAO guarda o layout, para não repetir a explicação a cada desenho.
- Use offsetof e sizeof no lugar de números escritos à mão.

## vulkan-por-que-tanto-codigo
- Um triângulo em Vulkan pede várias centenas de linhas, e a maior parte é preparação.
- Os comandos são gravados em uma lista e enviados de uma vez.
- Cercas e semáforos dizem quem espera quem; barreiras avisam que uma imagem mudou de uso.
- Ligue as camadas de validação desde o primeiro dia: sem elas, um erro não avisa.
- Bibliotecas pequenas cobrem a parte repetida sem esconder a API.

## webgpu-e-as-camadas-que-escondem-a-api
- Uma camada gráfica oferece uma língua única e fala com a API de cada sistema.
- A WebGPU nasceu para o navegador e também funciona em programas comuns, em C++.
- Ela é mais enxuta que a Vulkan: memória e barreiras ficam por conta dela.
- O preço é não ter acesso imediato ao recurso mais novo de cada placa.

## vertex-e-fragment-shaders
- O vertex shader roda uma vez por vértice e entrega uma posição na tela.
- O fragment shader roda uma vez por ponto coberto e entrega uma cor.
- O que sai de um entra no outro, misturado entre os cantos do triângulo.
- Nenhum dos dois enxerga o vizinho nem lembra do quadro passado.

## glsl-e-hlsl-em-jogos
- GLSL é a linguagem da OpenGL e a mais comum na Vulkan; HLSL é a do DirectX e da Unreal.
- As duas parecem C com tipos de vetor e matriz prontos.
- Mudam os nomes: vec4 e float4, mix e lerp, fract e frac.
- O que mais dá defeito é a ordem das matrizes e o sentido do y.
- Um shader pode ser escrito em uma e convertido para outra por ferramentas.

## uniforms-e-dados-para-o-shader
- Uniform é um valor que não muda durante um desenho: câmera, tempo, cor da luz.
- Dado que muda de vértice para vértice vai no buffer de vértices.
- Muitos uniforms juntos viram um bloco, enviado de uma vez para vários shaders.
- No bloco, um vec3 ocupa o espaço de um vec4: a struct do C++ precisa concordar.

## compute-shaders-em-jogos
- Um compute shader não recebe vértice nem entrega cor: lê e escreve memória.
- Ele roda em grupos; você diz quantos grupos e quantas contas há em cada um.
- Serve para partículas, recorte de objetos, desfoque e simulações.
- Duas contas não podem escrever no mesmo lugar sem uma operação atômica.
- Trazer o resultado para a CPU é caro; o ideal é usá-lo na própria placa.

## texturas-filtros-e-mipmaps
- Coordenadas UV dizem que pedaço da imagem cola em cada canto do triângulo.
- Filtro é a regra para quando o ponto da tela não cai exatamente em um ponto da imagem.
- De perto, escolhe-se entre quadradinhos nítidos e uma passagem suave.
- De longe, sem mipmaps, a imagem pisca e fica granulada.
- Mipmaps são cópias menores da imagem e custam um terço a mais de memória.

## camera-e-projecao-em-jogos
- A câmera é uma matriz que move o mundo para o lado contrário.
- A projeção em perspectiva divide pelo que está longe, e o longe encolhe.
- O campo de visão é um ângulo: aumentar mostra mais mundo e diminui tudo.
- A projeção ortográfica ignora a distância e serve para 2D, mapas e sombras.

## iluminacao-phong-e-pbr
- A luz difusa depende do ângulo entre a superfície e a lâmpada; a especular, também de quem olha.
- Phong soma ambiente, difusa e brilho, com números escolhidos a olho.
- PBR descreve o material: cor, rugosidade e se é metal.
- No PBR, um brilho mais espalhado fica mais fraco, e nada devolve mais luz do que recebeu.
- De lado, quase tudo reflete mais: é o efeito Fresnel.

## normal-maps-relevo-sem-geometria
- A luz só precisa saber para que lado a superfície aponta em cada ponto.
- O normal map guarda essa direção em uma imagem: vermelho é x, verde é y, azul é z.
- A malha continua lisa; de lado, a silhueta entrega o truque.
- A direção gravada é relativa à superfície e precisa ser virada para o mundo.
- Não trate essa imagem como cor: nada de gama nem de compressão comum.

## sombras-em-jogos
- O que a luz enxerga está iluminado; o que ela não enxerga está na sombra.
- A cena é desenhada primeiro a partir da luz, guardando só as distâncias.
- Um ponto mais distante da luz do que o guardado está atrás de alguma coisa.
- Uma folga pequena evita listras; grande demais, descola a sombra do objeto.
- Para mundos grandes, usam-se vários mapas: um detalhado perto, outros grosseiros longe.

## oclusao-de-ambiente-e-luz-global
- Luz global é toda a que chega depois de ricochetear no chão, na parede, no teto.
- Oclusão de ambiente escurece os cantos, onde chega pouca luz de volta.
- O que não se mexe pode ter essa luz calculada antes e gravada em imagens.
- Para o que se mexe, usam-se amostras espalhadas pela fase ou contas em tempo real.

## cor-gama-e-hdr
- Os números de uma imagem comum não crescem como a luz: 128 é só um quinto dela.
- Contas de luz precisam ser feitas em valores lineares, e a conversão acontece na entrada e na saída.
- Mapas que não são cor, como normal e rugosidade, não levam conversão.
- HDR é guardar luz acima de 1; o tone mapping encaixa esse resultado na tela.

## renderizacao-forward-e-deferred
- No forward, cada objeto já sai pintado com todas as luzes que o alcançam.
- No deferred, a primeira passada anota cor, normal e profundidade; a segunda ilumina.
- O deferred só calcula luz para o que ficou visível, e isso compensa com muitas luzes.
- Ele gasta memória, não lida bem com transparência e dificulta o MSAA.
- O forward+ divide a tela em blocos e dá a cada um só as luzes que o tocam.

## transparencia-e-mistura-em-jogos
- A opacidade diz quanto da cor nova entra e quanto da antiga permanece.
- Transparentes são desenhados depois dos opacos, do mais distante para o mais próximo.
- Eles testam a profundidade e não gravam nela.
- Somar luz, como em fogo e faísca, não depende da ordem.
- Folha e grade são recorte: ou o ponto existe, ou não existe.

## ceu-neblina-e-agua
- O céu é pintado depois dos opacos e só onde nada apareceu.
- A neblina mistura a cor do objeto com a do céu, conforme a distância.
- Ela dá noção de profundidade e esconde onde o mundo termina.
- A água é um plano com normais que se mexem, reflexo e Fresnel.

## pos-processamento-bloom-tone-mapping-e-anti-aliasing
- A cena é desenhada em uma textura, e não direto na janela.
- Cada efeito lê uma imagem inteira e escreve outra.
- Bloom separa o que é muito claro, borra e soma de volta.
- Um desfoque em duas passadas custa muito menos do que em uma.
- A ordem importa: brilho antes do tone mapping, interface por último.

## desenhar-texto-e-interface
- A placa não conhece letras; ela desenha retângulos com um pedaço de imagem cada.
- Todas as letras ficam em uma imagem só, o atlas, e o texto inteiro vai em um pedido.
- Cada letra tem largura, deslocamento e avanço próprios.
- Guardar a distância até a borda deixa a letra nítida em qualquer tamanho.
- A interface é desenhada por último, com projeção ortográfica e sem profundidade.

## draw-calls-lotes-e-instancing
- Draw call é um pedido de desenho da CPU para a placa.
- O custo está no pedido e nas trocas de shader e textura, e não nos triângulos.
- Ordenar por shader e textura diminui as trocas.
- Instancing desenha mil cópias da mesma malha em um pedido só.
- Lote junta malhas pequenas e diferentes que usam o mesmo material.

## culling-e-nivel-de-detalhe-lod
- O triângulo mais barato é o que não é enviado.
- Culling de câmera descarta o que está fora do campo de visão, com uma conta por objeto.
- Culling de oclusão descarta o que está atrás de outra coisa.
- LOD troca o modelo por versões mais leves conforme o tamanho na tela.
- Uma folga na troca evita que o modelo fique piscando entre duas versões.

## upscaling-dlss-fsr-e-xess
- O jogo pinta em uma resolução menor e uma técnica monta a imagem do tamanho da tela.
- Metade da largura e metade da altura são um quarto dos pontos.
- As versões atuais juntam amostras de vários quadros, e não só esticam.
- Para isso o jogo entrega o movimento de cada ponto.
- Gerar quadros aumenta a fluidez, e não a resposta ao controle.

## ray-tracing-a-ideia
- Cada ponto da tela solta um raio, e o primeiro objeto atingido dá a cor.
- Sombra, reflexo e vidro são o mesmo gesto: soltar mais um raio.
- Rasterizar pergunta onde o triângulo cai; o raio pergunta o que há nesta direção.
- Uma árvore de caixas evita testar o raio contra a cena inteira.
- Os jogos misturam os dois e limpam o ruído de poucos raios.

## depurar-com-renderdoc-em-jogos
- Na placa não há breakpoint nem print; o erro comum é uma tela preta.
- A mensagem de depuração da OpenGL conta o erro na hora em que ele acontece.
- O RenderDoc guarda um quadro inteiro e deixa percorrer pedido por pedido.
- Ele mostra a malha, as texturas, o estado e a história de um ponto da tela.
- Dar nomes aos trechos do quadro torna a captura legível.

## posicao-velocidade-e-aceleracao
- Posição diz onde está, velocidade diz quanto a posição muda por segundo.
- Aceleração diz quanto a velocidade muda por segundo.
- A cada quadro: primeiro muda a velocidade, depois a posição.
- A distância para parar cresce com o quadrado da velocidade.
- Neste módulo a unidade é o metro e o y cresce para cima.

## forcas-massa-e-impulso
- Força dividida pela massa dá a aceleração.
- As forças do quadro são somadas, usadas uma vez e zeradas.
- Impulso é um tranco: muda a velocidade na hora, sem esperar o tempo passar.
- Guardar 1 ÷ massa evita divisão e permite objetos que ninguém move.
- A gravidade acelera todos por igual, pesados ou leves.

## integracao-euler-e-verlet
- Integrar é avançar o mundo um pedacinho de tempo por vez.
- Euler explícito move com a velocidade velha e inventa energia.
- Euler semi-implícito atualiza a velocidade antes de mover, e fica estável.
- Verlet guarda a posição anterior no lugar da velocidade.
- Nenhum deles aguenta mola dura demais com passo grande.

## corpos-rigidos-em-jogos
- Corpo rígido é um objeto que se move e gira, mas não deforma.
- Com a posição do centro e o ângulo, sabe-se onde está cada canto.
- O corpo guarda o movimento; a forma guarda o contorno.
- Há três tipos: estático, cinemático e dinâmico.
- A posição do corpo é a do centro de massa, e não a do canto do desenho.

## rotacao-torque-e-inercia
- Torque é o quanto uma força faz girar, e cresce com a distância ao centro.
- Empurrar apontando para o centro não gira nada.
- Inércia é a massa do giro: depende de quão longe do centro está o peso.
- Um impulso fora do centro empurra e gira ao mesmo tempo.
- A velocidade de um ponto soma o movimento do corpo com o do giro.

## formas-de-colisao-em-jogos
- A física não vê o desenho, vê uma forma mais grosseira escondida nele.
- Círculo é a mais barata; cápsula é a favorita dos personagens.
- Forma convexa não tem reentrância, e as contas dependem disso.
- Objeto côncavo vira um grupo de peças convexas no mesmo corpo.
- Malha detalhada só para cenário parado.

## broad-phase-e-narrow-phase
- Testar todos contra todos cresce com o quadrado do número de objetos.
- A broad phase devolve pares que talvez se toquem, com contas baratas.
- A narrow phase confere de verdade só esses pares.
- A primeira pode errar para mais, nunca para menos.
- Ordenar pelo começo no eixo x já descarta a maioria.

## grade-uniforme-quadtree-e-bvh
- A grade corta o mapa em quadrados iguais: ótima para objetos de tamanho parecido.
- A quadtree divide em quatro só onde há gente demais.
- A BVH agrupa os objetos em caixas dentro de caixas.
- Se a caixa de fora não toca, tudo o que há dentro é descartado de uma vez.
- Box2D, Jolt e PhysX usam árvores de caixas.

## aabb-obb-e-o-teorema-do-eixo-separador
- AABB é a caixa reta; OBB é a caixa que gira junto com o objeto.
- Duas formas convexas estão separadas se cabe uma reta entre elas.
- As direções a testar são as perpendiculares aos lados das duas formas.
- Um vão em qualquer direção encerra o teste.
- Se não há vão, a menor sobreposição diz para onde empurrar e quanto.

## gjk-e-epa-em-jogos
- O GJK só pede uma coisa de cada forma: o ponto mais longe em uma direção.
- Subtraindo todos os pontos de uma forma dos da outra, nasce uma terceira forma.
- As duas se tocam exatamente quando essa terceira contém o ponto zero.
- O GJK tenta cercar o zero com um triângulo; em 3D, com um tetraedro.
- O EPA continua dali para medir o quanto uma entrou na outra.

## pontos-de-contato-e-manifold
- Manifold é o conjunto de pontos em que dois objetos se tocam.
- Uma quina no chão tem um ponto; uma caixa deitada tem dois.
- Com um ponto só, a caixa deitada tomba de um lado para o outro.
- O recorte do lado de um objeto pelo do outro acha esses pontos.
- Guardar o esforço de cada ponto entre quadros deixa a pilha firme.

## objetos-rapidos-colisao-continua
- Entre um quadro e outro, um objeto rápido pula o que está no meio.
- O nome desse defeito é tunneling: a bala faz um túnel na parede.
- O risco aparece quando o passo é maior que a parede mais o objeto.
- Subpassos resolvem casos leves; a varredura resolve todos.
- A varredura calcula o instante exato da batida dentro do quadro.

## resposta-a-colisao-atrito-e-restituicao
- Só se responde a uma batida quando os objetos estão se aproximando.
- Restituição diz quanto da velocidade volta: 0 não quica, 1 quica para sempre.
- O impulso é dividido conforme a massa de cada um.
- Atrito puxa contra o deslize e tem um teto, que cresce com o aperto.
- Separar as formas é um passo à parte da troca de velocidades.

## empilhar-sem-tremer-o-solver-iterativo
- Em uma pilha, cada contato depende dos outros.
- O solver resolve um por vez e repete a lista várias voltas.
- Mais voltas deixam a pilha mais firme e custam mais tempo.
- O esforço total de cada contato nunca pode ficar negativo.
- Começar com o resultado do quadro anterior vale por muitas voltas.

## dormir-e-acordar-corpos
- Corpo parado por meio segundo para de ser simulado.
- Objetos que se encostam dormem e acordam juntos, em ilhas.
- Dormir economiza tempo e acaba com o tremor das pilhas.
- Bater, dar impulso ou mudar a junta acorda o grupo.
- Apagar o chão por conta própria pode deixar caixas flutuando.

## juntas-e-restricoes-em-jogos
- Uma junta é uma regra sobre dois corpos que precisa valer em todo quadro.
- Dobradiça deixa girar, trilho deixa correr, corda limita a distância.
- Corrigir a posição direto é mais estável que puxar com mola dura.
- Uma corda é uma fila de pontos com a distância presa.
- Junta pode ter limite, motor e carga que a faz quebrar.

## raycast-e-consultas-em-jogos
- Raycast pergunta: andando nesta direção, qual é a primeira coisa que encontro?
- A resposta traz quem, onde, a distância e a normal.
- Overlap pergunta quem está dentro de uma área agora.
- Shape cast varre uma forma inteira, e não um fio.
- Em uma grade, o raio visita só as casas que cruza.

## camadas-de-colisao-e-gatilhos
- Cada forma diz o que ela é e em que ela bate, com bits.
- Os dois lados precisam concordar para haver colisão.
- Gatilho detecta a passagem e não empurra ninguém.
- Gatilho tem três momentos: entrou, está dentro, saiu.
- Guarde os avisos e trate-os depois do passo de física.

## controlador-de-personagem-com-colisao
- Personagem não obedece à física: ele finge que obedece.
- Andar contra a parede na diagonal vira escorregar ao longo dela.
- Escorregar é tirar do movimento só a parte que entra na parede.
- Degrau pequeno se resolve tentando o mesmo passo um pouco mais alto.
- Repita a correção algumas vezes, por causa dos cantos.

## plataformas-moveis-e-rampas
- Quem pisa na plataforma soma o movimento dela ao seu.
- Mova a plataforma antes do herói, sempre.
- Na descida, grude o herói no chão para ele não quicar.
- Andar na rampa segue a direção do piso, e não a horizontal.
- Plataforma de passar por baixo só vale para quem está descendo.

## veiculos-rodas-e-suspensao
- Cada roda é um raio para baixo que mede a distância até o chão.
- A mola empurra conforme o aperto; o amortecedor freia o balanço.
- O pneu segura de lado e solta quando o esforço passa do limite.
- O carro vira em torno de um ponto definido pelo ângulo das rodas.
- Centro de massa baixo evita capotar.

## tecido-fluidos-e-particulas
- Tecido é uma grade de pontos presos aos vizinhos.
- Água em jogo quase sempre é truque: grade, altura ou só desenho.
- Partículas soltas não conversam entre si e são baratas.
- Fluido de verdade exige que cada partícula conheça as vizinhas.
- Escolha pelo que a pessoa vai notar, e não pelo realismo.

## destruicao-de-objetos-em-jogos
- O truque mais comum é trocar o objeto inteiro por pedaços prontos.
- Os pedaços herdam a velocidade e recebem um empurrão para fora.
- A decisão de quebrar vem do impulso da batida, e não da velocidade.
- Em paredes, procure os blocos que perderam ligação com o chão.
- Destroço tem prazo: dorme, afunda e some.

## bibliotecas-box2d-jolt-e-physx
- Box2D é para 2D; Jolt e PhysX são para 3D.
- As três têm código aberto e podem ir em jogo vendido.
- Todas dividem o trabalho igual: mundo, corpo, forma, junta e consulta.
- Se você usa uma engine, a física já vem escolhida.
- Ponha uma camada fina sua entre o jogo e a biblioteca.

## box2d-na-pratica-em-jogos
- Tudo é criado do mesmo jeito: pegue a definição padrão, ajuste e crie.
- O que se guarda são números de identificação, e não ponteiros.
- Um passo fixo de 1/60 com 4 subpassos é o recomendado.
- Batidas e sensores chegam em listas, depois do passo.
- A Box2D não desenha: você lê posição e ângulo e desenha.

## pratica-motor-de-fisica-2d-pequeno
- O motor tem três arquivos: o corpo, a batida e o mundo.
- Um passo soma a gravidade, acha os contatos, resolve e move.
- Subpassos e várias voltas mantêm a pilha de pé.
- Cada peça pode ser testada sozinha, sem tela.
- O que falta para virar uma biblioteca está listado no fim.

## entrada-do-jogador-e-mapeamento-de-acoes
- Um botão tem três momentos: apertou, está segurado e soltou.
- O aperto precisa ser guardado até um passo do jogo usá-lo.
- A alavanca nunca volta exatamente ao zero: use zona morta.
- O mesmo botão muda de sentido conforme o contexto: jogo, menu, diálogo.
- Direções opostas ao mesmo tempo precisam de uma regra.

## movimento-de-personagem-em-jogos
- Acelerar, frear e virar merecem três números separados.
- Pense em tempo: em quantos segundos chega à velocidade máxima?
- No ar, o controle costuma ser menor, e não zero.
- Andar na diagonal não pode ser mais rápido.
- Em 3D, "para a frente" é a frente da câmera.

## pulo-que-responde-bem-coyote-time-e-buffer
- Coyote time: ainda vale pular por alguns quadros depois de sair da beirada.
- Buffer: o aperto feito pouco antes do chão é guardado e usado ao tocar.
- Soltar o botão cedo corta a subida, para pulos baixos.
- Gravidade maior na descida deixa o pulo firme.
- Os dois relógios são zerados quando o pulo sai.

## correr-deslizar-e-escalar
- Correr gasta um recurso que volta depois de uma pausa.
- Deslizar troca altura por velocidade, e só se levanta onde couber.
- Escalar começa com duas perguntas: há parede no peito? e na cabeça?
- Cada movimento novo é um estado, com entrada e saída claras.
- Saídas proibidas importam tanto quanto as entradas.

## camera-em-primeira-e-terceira-pessoa
- As duas câmeras guardam dois ângulos: giro e inclinação.
- Na primeira pessoa, a câmera fica nos olhos.
- Na terceira, ela recua do herói na direção contrária ao olhar.
- Limite a inclinação a menos de 90 graus.
- Não multiplique o movimento do mouse pelo dt.

## camera-que-nao-atravessa-parede
- Varra uma esfera da cabeça do herói até o lugar desejado da câmera.
- Bateu em algo: a câmera fica antes da batida.
- Aproxime na hora e afaste aos poucos.
- Uma linha fina não serve: a imagem precisa de folga dos lados.
- Muito perto do herói, deixe-o transparente.

## maquina-de-estados-do-personagem
- O personagem está em um estado por vez, nunca em dois.
- Cada estado diz o que acontece ao entrar, a cada passo e ao sair.
- As trocas permitidas cabem em uma tabela que qualquer pessoa lê.
- Dano e morte interrompem quase tudo: trate-os antes dos outros.
- Arma e pernas podem ter máquinas separadas.

## sistema-de-vida-e-dano
- O golpe é um pacote de dados: quanto, de que tipo e de quem.
- Ele atravessa etapas em ordem fixa: crítico, resistência, armadura, escudo.
- Depois de levar dano, um instante de invencibilidade evita a morte em um quadro.
- A vida muda em um lugar só do código.
- Quem mostra, toca som e conta pontos ouve um aviso.

## armas-hitscan-e-projetil
- Hitscan é um raio: dispara e acerta no mesmo quadro.
- Projétil é um objeto que viaja, e dá para desviar dele.
- Cadência se conta em tempo, e não em quadros.
- Espalhamento sorteia um desvio dentro de um cone.
- Para acertar quem se move, o projétil mira onde o alvo vai estar.

## combate-corpo-a-corpo-hitbox-e-hurtbox
- Hitbox é a área do golpe; hurtbox é a área que pode ser atingida.
- Um golpe tem três partes: preparar, acertar e recuperar.
- A hitbox só existe nos quadros do meio.
- Cada golpe lembra quem já acertou, para não acertar de novo.
- Preparação longa avisa o adversário; recuperação longa pune o erro.

## habilidades-e-tempo-de-recarga
- Uma habilidade tem custo, recarga, tempo de preparo e efeito.
- Diga sempre por que não pode usar: falta energia, recarregando, longe.
- O custo é cobrado quando o efeito sai, e não no aperto.
- Cargas permitem usar duas vezes seguidas e depois esperar.
- Guarde o instante em que fica pronta, no lugar de contar para baixo.

## efeitos-de-estado-veneno-gelo-e-fogo
- Um efeito tem duração, um ritmo e o que ele muda.
- Nunca altere o valor base: recalcule a partir dos efeitos ativos.
- Some os acréscimos e depois multiplique pelas porcentagens.
- Decida o que acontece ao aplicar o mesmo efeito duas vezes.
- Os tipos de efeito podem morar em um arquivo de dados.

## inventario-e-itens-em-jogos
- Separe o modelo do item, que nunca muda, do exemplar que está na mochila.
- Itens iguais se empilham até um limite; os únicos ocupam uma casa cada.
- Adicionar devolve o que não coube, e ninguém perde nada.
- Mover entre duas mochilas precisa dar certo inteiro ou não acontecer.
- No arquivo salvo vai o identificador do modelo, e não os dados dele.

## fabricacao-e-receitas-em-jogos
- Uma receita é uma lista de ingredientes, um resultado e um lugar.
- Confira tudo antes de gastar qualquer ingrediente.
- Mostre o que falta, em vez de só apagar o botão.
- Receita dentro de receita vira uma árvore; calcule o total na base.
- Um teste deve procurar ciclos e itens impossíveis.

## experiencia-nivel-e-arvore-de-talentos
- Guarde a experiência total; o nível é calculado a partir dela.
- Pense a curva em minutos por nível, e não em pontos.
- Um ganho grande pode subir vários níveis de uma vez.
- Talentos formam um grafo: cada um exige outros antes.
- Deixe a pessoa desfazer as escolhas, ou ela vai ter medo de escolher.

## missoes-e-dialogos-em-jogos
- Uma missão é uma lista de objetivos com contadores.
- O objetivo escuta eventos do jogo; o inimigo não conhece missão nenhuma.
- Um diálogo é um grafo: falas, respostas e para onde cada uma leva.
- Marcas do mundo ligam as duas coisas e guardam as escolhas.
- Textos e regras ficam em dados, para quem escreve não depender de quem programa.

## economia-loja-e-saque
- Dinheiro entra por fontes e sai por ralos; as duas vazões precisam combinar.
- Se entra mais do que sai, os preços perdem o sentido.
- Tabela de saque usa pesos, e não porcentagens.
- Azar longo existe: garanta o prêmio depois de algumas tentativas.
- Vender nunca pode render mais do que comprar ou fabricar.

## pontos-de-controle-e-fases
- Um ponto de controle tira uma foto do que precisa voltar.
- Separe três grupos: o que volta, o que fica e o que é refeito.
- Recomeçar precisa ser quase instantâneo.
- Nunca salve no meio de uma queda ou de um golpe.
- A fase é carregada em segundo plano, e trocada entre dois quadros.

## interface-do-jogo-hud
- HUD é o que fica por cima do jogo: vida, munição, mapa, objetivo.
- Prenda cada peça a um canto da tela, e não a um ponto fixo.
- Escale tudo por um número só, tirado da altura da janela.
- Uma segunda barra atrasada mostra quanto a pancada tirou.
- Se a informação pode estar no mundo, tire-a da tela.

## resposta-ao-jogador-game-feel
- Game feel é a sensação de ter controle sobre o que está na tela.
- Primeiro o controle responde já; depois vêm os enfeites.
- Uma ação importante merece resposta em vários sentidos ao mesmo tempo.
- Esticar e amassar o desenho dá peso sem mudar a física.
- Resposta proporcional: coisa pequena, sinal pequeno.

## tremor-de-camera-hit-stop-e-particulas
- Guarde um número de trauma, que sobe com a pancada e cai com o tempo.
- O tremor é o trauma ao quadrado: pouco quase não treme, muito treme forte.
- Use ruído suave, e não sorteio puro, para a câmera não chacoalhar.
- Hit stop congela a luta por poucos quadros, só para os envolvidos.
- Partículas mostram a direção e o material do golpe.

## tutorial-que-ensina-jogando
- Ensine uma coisa por vez, perto do momento em que ela é usada.
- Primeiro um lugar seguro, depois um risco, depois uma combinação.
- A dica só aparece para quem está precisando dela.
- Considere aprendido o que a pessoa fez, e não o que ela leu.
- Tudo o que foi ensinado deve poder ser consultado depois.

## acessibilidade-em-jogos
- Pergunte de cada barreira: ela faz parte da graça ou está só atrapalhando?
- Nenhuma informação importante pode depender só de cor ou só de som.
- Deixe remapear botões e trocar segurar por alternar.
- Texto grande, com contraste medido, e legenda desde o começo.
- As opções ficam na primeira tela, e não trancam conquistas.

## balanceamento-guiado-por-dados
- Os números do jogo ficam em um arquivo que se edita sem compilar.
- Compare pelo tempo para derrotar, e não pelo dano de cada golpe.
- Simule milhares de lutas para achar o que foge da curva.
- Mude um número por vez e anote por quê.
- Equilibrado não quer dizer igual: cada escolha deve ser boa em alguma coisa.

## prototipo-rapido-e-teste-com-jogadores
- Um protótipo existe para responder a uma pergunta, e depois vai para o lixo.
- Use quadrados e círculos: arte bonita esconde problema de jogo.
- Cinco pessoas encontram a maior parte dos tropeços.
- Observe calado; quem explica o jogo estraga o teste.
- Anote o que a pessoa fez, e só depois o que ela disse.

## documento-de-design-do-papel-ao-codigo
- O documento serve para decidir e para lembrar por que se decidiu.
- Uma página com a ideia, três pilares e o laço principal já orienta.
- Frase boa vira número: "pulo alto" não serve, "sobe dois blocos" serve.
- O que o documento promete pode ser conferido por um teste.
- Ele muda com o jogo; documento parado vira mentira.

## maquinas-de-estados-finitos
- O inimigo está sempre em um estado: patrulhar, perseguir, procurar ou voltar.
- Cada troca tem origem, destino e uma condição que se lê em voz alta.
- Guardar as trocas em uma tabela deixa o comportamento visível de uma vez.
- Use um limite para entrar e outro para sair, ou o inimigo fica piscando.
- Passou de uns dez estados, é hora de outra ferramenta.

## maquinas-de-estados-hierarquicas
- Estados parecidos ficam dentro de um estado maior, o superestado.
- Uma troca escrita no superestado vale para todos os de dentro.
- A pergunta começa no estado de dentro e sobe até alguém responder.
- O histórico permite voltar exatamente ao que se fazia antes.

## arvores-de-comportamento-em-jogos
- A árvore é lida do topo, da esquerda para a direita, a cada decisão.
- O seletor tenta os filhos até um dar certo: são os planos A, B e C.
- A sequência exige que todos deem certo, um depois do outro.
- Cada nó responde sucesso, falha ou "ainda fazendo".
- Mudar a prioridade é mudar a ordem dos galhos.

## blackboard-a-memoria-compartilhada
- O blackboard guarda o que a IA sabe, em pares de nome e valor.
- Os sentidos escrevem, as decisões leem: um lado não conhece o outro.
- Cada anotação leva a hora, para envelhecer e ser descartada.
- O quadro do grupo permite que um inimigo avise os outros.
- Chaves com tipo evitam erro de digitação e valor trocado.

## utility-ai-em-jogos
- Cada ação possível recebe uma nota de 0 a 1 pela situação do momento.
- Uma curva transforma um número do jogo, como a distância, em vontade.
- As vontades de uma mesma ação se multiplicam: um zero elimina a ação.
- Um bônus para a ação atual evita que o inimigo fique indeciso.
- Sortear entre as melhores deixa o comportamento menos previsível.

## goap-planejamento-por-objetivos
- Cada ação diz o que precisa, o que muda e quanto custa.
- O objetivo é uma descrição do mundo desejado.
- Um buscador acha a sequência mais barata até o objetivo.
- Mudou o mundo, o plano é refeito, sem código novo.
- Planejar custa: refaça o plano quando algo mudar, não a cada quadro.

## grafos-e-dijkstra-no-mapa-do-jogo
- Um grafo é um conjunto de pontos e das ligações entre eles.
- Em um mapa de ladrilhos, cada casa é um ponto ligado às quatro vizinhas.
- Cada passo tem um custo: piso liso custa pouco, tapete custa mais.
- Dijkstra visita as casas da mais barata para a mais cara.
- O caminho sai de trás para a frente, seguindo "de onde eu vim".

## busca-de-caminho-em-jogos
- O A estrela soma o que já gastou com uma estimativa do que falta.
- A estimativa se chama heurística e vem da distância em linha reta.
- Se ela nunca exagera, o caminho encontrado é o mais barato.
- Exagerar de propósito deixa a busca mais rápida e o caminho pior.
- Guarde o caminho e refaça a busca só quando algo mudar.

## campos-de-fluxo-para-multidoes
- A busca é feita uma vez, partindo do destino, e cobre o mapa todo.
- Cada casa ganha uma seta para a vizinha mais próxima do destino.
- O inimigo olha a seta da casa em que está e anda.
- Cem ou dez mil inimigos usam o mesmo campo, sem conta extra de caminho.
- Compensa com um destino e muitos seguidores; não com um destino para cada um.

## navmesh-em-jogos
- NavMesh é o chão por onde se pode andar, dividido em polígonos convexos.
- Dentro de um polígono convexo, qualquer linha reta é caminho livre.
- A busca acontece entre polígonos, que são poucos, e não entre milhares de casas.
- O algoritmo do funil estica o caminho, dobrando só nas quinas.
- A malha já desconta a largura do personagem.

## steering-behaviors-em-jogos
- Primeiro calcula-se a velocidade desejada, depois o empurrão para chegar nela.
- O empurrão tem limite, e é o limite que cria a curva.
- Chegar é buscar com freio: a rapidez cai perto do alvo.
- Interceptar mira onde o alvo vai estar.
- Vários comportamentos se somam em um empurrão só.

## desviar-de-outros-agentes
- O caminho desvia de paredes; o desvio local cuida de quem se mexe.
- Separar depois de encostar resolve a sobreposição, e parece um tranco.
- Prever o ponto de menor distância permite desviar cedo e pouco.
- Se os dois cedem metade, o desvio fica natural.
- Um desempate fixo evita a dança de porta.

## percepcao-visao-audicao-e-memoria
- O inimigo decide pelo que percebe, e não pelo que o jogo sabe.
- Ver exige três respostas: está no alcance, dentro do cone e sem parede no meio.
- Ouvir depende do volume do barulho e da distância.
- Uma barra de alerta que enche aos poucos dá tempo de reagir.
- A memória guarda o último lugar e vai perdendo a certeza.

## mapas-de-influencia-em-jogos
- Cada casa do mapa guarda um número: quanta influência chega ali.
- Cada unidade espalha a sua, mais forte perto e mais fraca longe.
- Aliados somam, inimigos subtraem: o sinal diz de quem é o lugar.
- O valor perto de zero marca a fronteira, onde a briga acontece.
- Somar mapas diferentes responde a perguntas como "onde é seguro e perto?".

## comportamento-de-grupo-em-jogos
- Inimigos iguais que pensam sozinhos viram um bolo em cima do herói.
- Um coordenador entrega papéis: atacar, cercar, dar cobertura.
- Fichas limitam quantos atacam ao mesmo tempo.
- Lugares em volta do herói evitam que dois ocupem o mesmo ponto.
- Falar em voz alta faz a pessoa perceber a tática.

## bandos-o-algoritmo-boids
- Cada membro olha só os vizinhos próximos, e não há chefe.
- Separação: não encoste em ninguém.
- Alinhamento: vá para o lado que os vizinhos vão.
- Coesão: não se afaste do grupo.
- Os pesos das três regras mudam o temperamento do bando.

## diretor-de-jogo-e-ritmo
- O diretor não controla inimigos: controla quando e onde eles aparecem.
- Ele mede a tensão da pessoa por sinais como dano e inimigos por perto.
- O ciclo tem subida, pico, e descanso obrigatório.
- Sem descanso, o perigo constante deixa de assustar.
- Registre as decisões dele, para entender o que aconteceu na partida.

## minimax-e-poda-alfa-beta
- Minimax imagina todas as jogadas, as respostas e as respostas das respostas.
- Na minha vez, pego a maior nota; na sua, conto com a menor.
- A poda alfa-beta pula ramos que não podem mudar a escolha.
- Examinar primeiro as jogadas boas faz a poda cortar muito mais.
- Em jogo grande, pare em certa profundidade e dê uma nota à posição.

## busca-monte-carlo-em-arvore
- A busca joga partidas sorteadas até o fim e anota quem venceu.
- Jogadas que ganham mais recebem mais partidas.
- Uma fórmula equilibra insistir no que funciona e testar o pouco visto.
- Não precisa de nota para a posição: o resultado da partida é a nota.
- Dá para parar a qualquer momento e usar a melhor até ali.

## dificuldade-adaptativa-em-jogos
- O jogo estima a habilidade da pessoa pelos resultados dela.
- Cada resultado move a dificuldade um pouco, para cima ou para baixo.
- A meta é uma taxa de sucesso, como sete vitórias em dez.
- Mude coisas que não se notam, e nunca no meio de uma luta.
- Ofereça também a escolha manual, às claras.

## aprendizado-de-maquina-em-jogos
- Aprender por reforço é tentar, receber um prêmio e ajustar a próxima tentativa.
- Q-learning guarda uma nota para cada ação em cada lugar.
- Com muitas situações, a tabela dá lugar a uma rede neural.
- O treino acontece antes, fora do jogo; no jogo roda só o resultado.
- Ajustar na mão um inimigo treinado é difícil, e por isso ele é raro.

## depurar-a-ia-com-desenho-na-tela
- Olhando de fora, um defeito da IA parece qualquer coisa.
- Desenhe o que o inimigo percebe, decide e pretende fazer.
- Uma tecla liga e desliga, e o jogo final sai sem nada disso.
- Um diário curto guarda as últimas decisões e os motivos.
- Gravar a partida permite voltar ao instante exato do erro.

## pratica-guarda-que-patrulha-ve-e-persegue
- O guarda junta quatro peças: sentidos, memória, decisão e caminho.
- Ele persegue o último lugar visto, e não a posição real.
- O alerta enche aos poucos e dá tempo de se esconder.
- A regra não conhece a janela, e por isso um teste joga por você.
- O desenho só lê o guarda e mostra o cone e o estado.

## animacao-por-quadros-e-por-esqueleto
- Por quadros, cada pose é um desenho completo.
- Por esqueleto, o desenho é um só, e o que muda são os ângulos das juntas.
- O esqueleto cria poses intermediárias que ninguém desenhou.
- Quadros dão liberdade total de traço; esqueleto poupa memória e permite misturar.
- Quase todo personagem 3D usa esqueleto.

## ossos-poses-e-hierarquia
- Um osso é uma junta com posição, giro e um pai.
- O giro é guardado em relação ao pai: é a pose local.
- Somando os giros do quadril até a mão, sai a pose global.
- Os ossos ficam em uma lista em que o pai vem sempre antes do filho.
- A pose de ligação é a posição em que o modelo foi montado.

## skinning-em-jogos
- A malha do personagem é uma só, e cada ponto é puxado por um ou mais ossos.
- Os pesos de um ponto somam sempre 1.
- No meio do braço, um osso manda sozinho; na dobra, dois dividem.
- A conta tira o ponto da pose de ligação e o leva para a pose atual.
- Ela é feita na placa de vídeo, para todos os pontos ao mesmo tempo.

## curvas-e-quadros-chave
- Um quadro-chave é um par: em que tempo, e qual valor.
- Entre duas marcas, uma conta preenche o que falta.
- Em degrau ele salta, em reta ele anda por igual, em curva ele acelera e freia.
- Achar as duas marcas vizinhas é uma busca em lista ordenada.
- Jogar fora marcas que não fazem falta encolhe o arquivo.

## mistura-de-animacoes-blending
- Misturar é fazer a média, osso por osso, com um peso.
- Peso 0 mostra a primeira animação; peso 1, a segunda.
- A rapidez do personagem pode escolher o peso entre andar e correr.
- Andar e correr precisam estar com o mesmo pé na frente ao misturar.
- Ângulos se misturam pelo lado mais curto.

## maquina-de-estados-de-animacao
- Cada estado toca um clipe, e cada seta tem condição e duração.
- Durante a passagem, os dois clipes tocam, com pesos que trocam de lugar.
- A máquina lê o estado do jogo e nunca decide a regra.
- Uma passagem interrompida parte da pose que está na tela.
- Um estado que vale de qualquer lugar evita dezenas de setas.

## camadas-e-mascaras-de-animacao
- Uma camada é uma animação tocada por cima de outra.
- A máscara diz, osso por osso, quanto a camada vale.
- Camada que substitui troca a pose; camada aditiva soma uma diferença.
- A fronteira da máscara precisa ser suave, na coluna.
- Com camadas, o número de clipes soma em vez de multiplicar.

## eventos-dentro-da-animacao
- Um evento é uma marca no clipe: neste tempo, avise isto.
- O teste não é "o tempo é igual", e sim "passou por ele neste quadro".
- Ao dar a volta, o intervalo tem duas partes: o fim e o começo.
- Regra de jogo importante não deve depender de um clipe que pode ser cortado.
- Use faixas, com início e fim, para janelas como a do golpe.

## root-motion-em-jogos
- No modo comum, o clipe anda no lugar, e o código move o personagem.
- Com root motion, o deslocamento gravado no clipe move o personagem.
- Root motion acaba com o pé patinando, e dá menos controle a quem joga.
- Usa-se em golpes, escaladas e cenas; a corrida costuma ficar com o código.
- A colisão continua tendo a última palavra.

## cinematica-inversa-ik-em-jogos
- Na cinemática direta, os ângulos dizem onde a mão está.
- Na inversa, a posição da mão diz quais são os ângulos.
- Com dois ossos, a lei dos cossenos resolve de uma vez.
- Com muitos, o FABRIK vai e volta pela corrente até chegar perto.
- Serve para pé no degrau, mão na arma e olhar para o alvo.

## motion-matching-em-jogos
- Não há setas entre clipes: há um banco grande de poses gravadas.
- Várias vezes por segundo, o jogo procura a pose que melhor combina com o agora.
- A comparação usa a pose atual e o caminho que a pessoa pediu.
- A qualidade depende do que foi gravado, e a memória cresce junto.
- Cada número comparado precisa de um peso e da mesma escala.

## animacao-facial-e-sincronia-labial
- Uma forma misturada guarda quanto cada ponto anda até uma expressão.
- O rosto final é o neutro mais as diferenças, cada uma com seu peso.
- Visema é a forma da boca de um som: "m" fecha, "a" abre.
- Abrir a boca pelo volume já engana de longe.
- Piscar e mover os olhos faz mais pela vida que a boca perfeita.

## animacao-procedural-em-jogos
- Animação procedural nasce de uma regra, e não de uma gravação.
- Uma mola com amortecimento dá atraso e balanço a quase tudo.
- Dois números ajustam o efeito: a pressa e o quanto balança.
- Pernas que escolhem onde pisar andam em qualquer terreno.
- Ela completa a animação gravada, raramente a substitui.

## sistema-de-particulas-em-jogos
- Uma partícula tem posição, velocidade, idade e vida.
- O emissor é uma ficha: quantas, para onde, com que pressa, de que cor.
- Cor e tamanho mudam com a idade, e é isso que parece fogo ou fumaça.
- Um limite de partículas protege o tempo do quadro.
- Mistura aditiva serve para luz; a comum serve para fumaça.

## rastros-decalques-e-flashes
- O rastro guarda as últimas posições e as liga com uma fita que afina.
- O decalque é uma marca colada na superfície: pegada, arranhão, furo.
- Decalques têm limite: o mais antigo sai quando chega um novo.
- O flash dura poucos quadros e confirma o acerto.
- Flashes fortes e repetidos podem fazer mal; ofereça como diminuir.

## como-o-som-digital-funciona
- Som é ar empurrado e puxado, muitas vezes por segundo.
- No computador, são amostras: a posição do alto-falante a cada instante.
- A taxa diz quantas amostras por segundo; jogos usam 44.100 ou 48.000.
- Os bits dizem com que precisão cada amostra é guardada.
- Uma taxa só representa sons até a metade dela.

## audio-fontes-canais-e-mixagem
- Misturar sons é somar as amostras, instante por instante.
- Se a soma passa do limite, o som estoura: é o clipping.
- Barramentos agrupam sons, com um volume para cada grupo.
- Há um limite de vozes, e a prioridade diz quem fica.
- Abaixar a música durante a fala deixa a fala ser entendida.

## som-em-3d-em-jogos
- O ouvinte costuma ser a câmera, e cada fonte tem um lugar no mundo.
- Longe é mais baixo: a atenuação segue uma curva que você escolhe.
- O lado sai da comparação entre a direção do som e a direita do ouvinte.
- Passar depressa muda o tom: é o efeito Doppler.
- Parede no meio abafa os agudos.

## musica-que-reage-ao-jogo
- Na vertical, as camadas tocam juntas, e o jogo mexe nos volumes.
- Na horizontal, o jogo troca de trecho no fim do compasso.
- O compasso sai do número de batidas por minuto.
- O relógio da música é o das amostras tocadas, e não o dos quadros.
- Um número de tensão alimenta tudo.

## audio-sem-falhas-a-thread-de-som
- A placa pede um bloco de amostras a cada poucos milésimos de segundo.
- Se o bloco atrasa, ouve-se um estalo.
- Na função de áudio não se pede memória, não se trava e não se lê arquivo.
- Jogo e áudio conversam por uma fila sem trava.
- Bloco maior protege de atrasos e aumenta a demora até o som sair.

## fmod-e-wwise-em-jogos
- São programas de som que ficam entre o jogo e a placa.
- O jogo dispara eventos com nome e envia números, sem citar arquivos.
- A pessoa do som escolhe variações, volumes e efeitos em um editor próprio.
- Os sons viajam em bancos, carregados por fase.
- As licenças dependem do orçamento do projeto: leia a página oficial.

## cutscenes-e-linha-do-tempo
- Uma cutscene é um conjunto de trilhas lidas pelo mesmo relógio.
- Cada trilha cuida de uma coisa: câmera, personagem, som, legenda.
- Há trilhas de curva, com valor em todo instante, e de acionamento.
- Pular a cena precisa deixar o mundo como se ela tivesse acontecido.
- Quem já viu quer pular; quem não leu quer pausar.

## legendas-e-idiomas-em-jogos
- Nenhum texto que a pessoa lê deve estar no meio do código.
- Cada frase tem uma chave; cada idioma, uma tabela.
- Traduza frases inteiras, com lacunas que podem mudar de ordem.
- Legenda boa tem duas linhas curtas, nome de quem fala e fundo.
- Deixe espaço: a tradução costuma ser mais longa que o original.

## tcp-e-udp-em-jogos
- TCP entrega tudo, em ordem, e faz os dados novos esperarem pelos perdidos.
- UDP manda pacotes soltos: podem sumir, repetir ou trocar de ordem.
- Posição de personagem envelhece depressa, então combina com UDP.
- Compra, conversa e login precisam chegar, então combinam com TCP ou HTTPS.
- Jogos de turnos funcionam bem só com TCP.

## sockets-em-cpp
- Um socket é a ponta de conexão que o programa pede ao sistema.
- Endereço IP diz a máquina; porta diz o programa dentro dela.
- bind reserva a porta, sendto envia, recvfrom recebe.
- No jogo, a leitura não pode esperar: use o modo que volta na hora.
- O C++ não tem rede na biblioteca padrão; usa-se a do sistema.

## mensagens-pacotes-e-serializacao-de-rede
- Serializar é escrever os campos em bytes, em uma ordem combinada.
- Não mande a struct da memória: ela tem buracos e muda com o compilador.
- O primeiro byte diz o tipo da mensagem.
- Na leitura, confira o tamanho antes de cada campo.
- Valor fora do esperado faz o pacote inteiro ser descartado.

## confiabilidade-sobre-udp-em-jogos
- Cada pacote leva um número de sequência.
- A resposta diz o último que chegou e quais dos 32 anteriores também chegaram.
- O que importa é repetido até ser confirmado.
- O receptor aplica cada evento uma vez só e em ordem.
- Posições não são repetidas: a próxima já é mais nova.

## cliente-servidor-e-ponto-a-ponto
- No cliente-servidor, todos falam com uma máquina no meio.
- No ponto a ponto, cada jogador fala direto com cada um dos outros.
- As conexões ponto a ponto crescem com o quadrado dos jogadores.
- O servidor pode ser dedicado ou ser a máquina de um dos jogadores.
- A escolha decide custo, atraso, trapaça e o que ocorre se alguém sai.

## servidor-com-autoridade-em-jogos
- O cliente envia intenções: andar para a direita, pegar, atirar.
- O servidor aplica as regras e é dono do resultado.
- O estado que vale é o do servidor; o da tela é uma cópia.
- Toda entrada recebida é conferida e limitada antes de ser usada.
- A mesma regra do jogo roda nos dois lados.

## taxa-de-atualizacao-e-snapshots
- O tick é um passo fixo da simulação no servidor.
- O snapshot é uma foto do mundo em um tick, enviada aos jogadores.
- Calcular 60 vezes por segundo e enviar 20 é uma divisão comum.
- Cada foto leva o número do tick em que foi tirada.
- Taxa maior dá notícia mais nova e gasta mais rede e processador.

## replicacao-de-estado-em-jogos
- Cada objeto de rede tem um número igual em todas as máquinas.
- São três notícias: nasceu, mudou, sumiu.
- A diferença é calculada contra a última foto que o jogador confirmou.
- Se um pacote se perde, a próxima diferença já inclui o que faltou.
- Só o que o jogador precisa ver é replicado.

## latencia-jitter-e-perda-de-pacotes
- Latência é o tempo da viagem; ping é o da ida e volta.
- Jitter é quanto esse tempo varia de um pacote para outro.
- Perda é a parte dos pacotes que nunca chega.
- A distância impõe um mínimo que nenhuma internet melhor remove.
- Um pequeno atraso proposital troca irregularidade por suavidade.

## relogio-compartilhado-em-jogos
- Dois computadores nunca marcam exatamente a mesma hora.
- O cliente pergunta, mede a ida e volta e soma metade dela.
- A melhor medida é a da viagem mais curta.
- Corrija aos poucos: o tempo do jogo não pode andar para trás.
- Para enviar comandos, o cliente roda um pouco adiantado.

## predicao-no-cliente-e-reconciliacao
- O cliente aplica o próprio comando na hora, sem esperar.
- Cada comando tem um número e fica guardado até ser confirmado.
- O servidor responde com a posição e o número do último comando usado.
- O cliente parte dessa posição e refaz os comandos ainda sem resposta.
- Só o personagem do próprio jogador é predito dessa forma.

## interpolacao-de-entidades-em-jogos
- As fotos do servidor chegam menos vezes do que a tela desenha.
- O cliente mostra os outros um pouco no passado, entre duas fotos prontas.
- Uma espera de dois intervalos aguenta a perda de uma foto.
- Extrapolar é chutar o futuro: use por pouco tempo.
- Teletransporte e ressurgimento não devem ser interpolados.

## compensacao-de-lag-em-jogos
- O jogador mira em alvos que estão no passado.
- O servidor guarda as posições de um pedaço recente da partida.
- No tiro, ele confere contra a posição que o atirador viu.
- O quanto se volta tem limite, para não prejudicar os outros.
- O efeito colateral é ser atingido logo depois de se esconder.

## rollback-netcode-em-jogos
- Cada máquina simula a partida inteira e troca só os botões.
- Enquanto o botão do outro não chega, usa-se um palpite.
- O melhor palpite é repetir o último botão conhecido.
- Errou? Volta ao estado salvo e refaz os quadros até o presente.
- Exige regra repetível, estado pequeno e simulação muito rápida.

## lockstep-deterministico-em-jogos
- Cada máquina simula tudo; pela rede viajam só as ordens dos jogadores.
- O turno só avança quando as ordens de todos chegaram.
- O gasto de rede não depende do número de unidades.
- As ordens são marcadas para turnos adiante, para disfarçar a espera.
- Um resumo do estado, comparado a cada turno, denuncia a diferença cedo.

## compactar-e-priorizar-dados
- Um float ocupa 32 bits; uma posição de jogo costuma caber em 14 a 18.
- Quantizar é arredondar para degraus de tamanho escolhido.
- Juntar os bits sem folga reduz cada objeto a um terço.
- Com limite por pacote, vai primeiro quem tem mais prioridade.
- Quem ficou de fora acumula prioridade e vai no seguinte.

## area-de-interesse-em-jogos
- Mandar tudo para todos cresce com o quadrado dos jogadores.
- Cada um recebe só os objetos da sua vizinhança.
- Uma grade encontra os vizinhos sem medir a distância de todos.
- Entrar perto e sair mais longe evita objetos piscando na borda.
- O que não é enviado também não pode ser espiado.

## matchmaking-e-salas-em-jogos
- Matchmaking é formar partidas com quem está na fila.
- Há três desejos em conflito: nível parecido, ping baixo e espera curta.
- A tolerância começa pequena e cresce com o tempo de espera.
- Um número de nível sobe ou desce conforme o resultado e a surpresa.
- Salas com código servem para jogar com amigos.

## nat-relay-e-conexao-entre-casas
- O roteador esconde os aparelhos da casa atrás de um endereço só.
- Quem está dentro consegue sair; quem está fora não consegue entrar.
- Um servidor de apresentação conta a cada lado o endereço do outro.
- Se os dois mandarem ao mesmo tempo, muitas vezes a passagem se abre.
- Quando não abre, um relay repassa os pacotes.

## servidores-dedicados-na-nuvem
- O servidor dedicado é o jogo sem janela, sem som e sem desenho.
- Uma partida por processo: se uma cai, as outras seguem.
- Ele recebe as opções de fora e conta o que faz em linhas de log.
- Ao receber o pedido de parar, termina a partida e sai em ordem.
- Partidas por máquina se descobrem medindo, com folga.

## migracao-de-anfitriao-e-reconexao
- Silêncio por alguns segundos é o sinal de que alguém caiu.
- Se cai o anfitrião, os outros escolhem um novo pela mesma regra.
- O novo anfitrião continua da foto mais recente que alguém tiver.
- Quem caiu tem a vaga guardada por um tempo.
- Para voltar, apresenta um bilhete secreto recebido na entrada.

## protecao-contra-trapaca-no-servidor
- A máquina do jogador é dele: nada do que ela diz é garantido.
- O servidor confere formato, ritmo, regras e possibilidade física.
- Limites com folga acumulada aceitam os trancos da rede.
- Um caso isolado se corrige; só a repetição vira suspeita.
- Quem não recebe uma informação não pode usá-la.

## simular-rede-ruim-em-jogos
- Na sua máquina a rede é perfeita e esconde os defeitos.
- Uma camada no meio atrasa, perde, repete e troca a ordem.
- Com semente fixa, o mesmo azar acontece de novo.
- Teste com perfis prontos: casa boa, Wi-Fi longe, celular andando.
- Use também perdas em rajada, que são as mais comuns.

## bibliotecas-enet-gamenetworkingsockets-e-steam
- ENet: pequena, UDP com canais confiáveis ou não, sem criptografia.
- GameNetworkingSockets: da Valve, aberta, com criptografia e furo de NAT.
- A versão da Steam acrescenta os relays da Valve e as contas.
- Nenhuma delas conhece o seu jogo: predição e fotos são suas.
- Esconda a biblioteca atrás de uma interface sua.

## pratica-dois-jogadores-na-mesma-sala
- São três programas em execução: o servidor e dois clientes.
- O cliente manda só a direção; o servidor move, pontua e responde.
- A regra fica em um arquivo sem rede, e pode ser testada sozinha.
- Predição, interpolação e diferenças são os próximos passos.

## carregar-o-mundo-em-pedacos-streaming
- O mundo é cortado em quadrados iguais, chamados pedaços ou chunks.
- Carrega-se perto do jogador e descarta-se longe dele.
- A distância de descartar é maior que a de carregar.
- Poucos pedaços por quadro, os mais próximos primeiro.
- O que o jogador mudou é gravado antes de descartar.

## nivel-de-detalhe-em-terreno
- O terreno de perto pede triângulos pequenos; o de longe, não.
- Uma árvore de quadrados divide mais onde a câmera está.
- Todo quadrado usa a mesma malha, só que esticada.
- Entre níveis diferentes surgem rachaduras, que precisam de costura.
- Trocar de nível aos poucos evita o pulo na paisagem.

## origem-flutuante-e-mundos-enormes
- O float tem perto de sete algarismos; quanto maior o número, menos sobra para a fração.
- A 100 km do zero, o menor passo já é de quase 8 milímetros.
- O sintoma é tremedeira: modelos, câmera e física aos saltinhos.
- Guarde a casa em inteiro e a posição dentro dela em float.
- Para desenhar, subtraia a câmera antes de mandar à placa.

## vegetacao-com-instancing-em-jogos
- O modelo vai uma vez para a placa; cada cópia custa poucos bytes.
- Giro, tamanho e cor variados escondem que é tudo igual.
- A posição nasce de uma conta: não é preciso gravar cada planta.
- Longe, desenham-se menos plantas, e depois um cartaz.
- O vento é feito no shader, mexendo só o topo.

## ciclo-de-dia-noite-e-clima
- Um único número, a hora do jogo, comanda tudo.
- As cores ficam em uma tabela de horas, e o jogo mistura as vizinhas.
- A noite deve ser azulada e legível, e não preta.
- O clima é uma máquina de estados com passagem lenta.
- A regra lê o clima; o desenho lê a mistura.

## simular-o-que-esta-longe
- Nem todo habitante precisa de sessenta contas por segundo.
- Perto, tudo; no meio, menos vezes; longe, só números.
- Espalhe as atualizações para não caírem no mesmo quadro.
- Quem volta é posto em dia com uma conta pelo tempo passado.
- O resultado resumido deve combinar com o completo.

## sementes-e-resultados-repetiveis
- A mesma semente gera sempre o mesmo mundo.
- Um sorteador em fila depende da ordem em que é usado.
- Uma conta feita com a posição não depende de ordem nenhuma.
- Cada sistema tem a própria semente, derivada da principal.
- Mudar o gerador muda os mundos antigos: guarde a versão.

## ruido-de-perlin-e-simplex
- O sorteio puro dá chuvisco; o ruído dá colinas.
- O Perlin põe uma inclinação sorteada em cada canto de uma grade.
- O valor de um ponto mistura as inclinações dos cantos em volta.
- Nos cantos da grade o resultado é sempre zero.
- O Simplex usa triângulos: menos cantos e menos marcas da grade.

## somar-oitavas-fbm-em-jogos
- Um ruído sozinho é liso demais para parecer natural.
- Some camadas: cada uma com o dobro do detalhe e metade da força.
- Lacunaridade é quanto o detalhe cresce; persistência, quanto a força cai.
- Divida pela soma das forças para manter a mesma faixa de valores.
- Dobrar o sinal cria cristas; entortar o lugar cria rios e mármore.

## mapas-de-altura-em-jogos
- Um mapa de altura guarda um número para cada ponto de uma grade.
- Entre os pontos, a altura sai de uma mistura dos quatro vizinhos.
- A normal vem da diferença de altura entre os lados.
- Use 16 bits: com 8, a encosta vira escada.
- Ele não representa cavernas nem paredes que se inclinam para fora.

## geracao-de-terreno-e-biomas
- Três mapas independentes: altura, temperatura e umidade.
- A temperatura cai com a altura e com a distância do equador.
- Uma tabela de duas entradas transforma calor e chuva em bioma.
- Curvas remodelam a altura: praia larga, planície, serra.
- Na divisa, misture os biomas em vez de cortar.

## erosao-em-jogos
- O ruído faz relevo; a erosão faz parecer que choveu ali por séculos.
- Cada gota desce, pega terra onde corre e larga onde perde força.
- A terra não some: o que sai do alto enche os vales.
- A erosão térmica derruba o que está inclinado demais.
- Rode antes, na geração, e não durante o jogo.

## rios-estradas-e-cidades
- Comece do mar e suba: assim todo lugar conhece um caminho até a água.
- Some a chuva pelo caminho: onde passa muita, há um rio.
- Cidades ganham nota por terreno plano, água perto e distância das outras.
- Estradas são busca de caminho em que subir custa caro.
- Estrada pronta é mais barata, e por isso os caminhos se juntam.

## distribuir-objetos-com-poisson
- O sorteio puro amontoa em um canto e deixa vazios em outro.
- A amostragem de Poisson garante uma distância mínima entre todos.
- O algoritmo de Bridson cresce a partir de pontos já aceitos.
- Uma grade auxiliar faz cada teste olhar só a vizinhança.
- Variar a distância permite floresta fechada no meio e rala na borda.

## geracao-de-masmorras-em-jogos
- Sorteie salas e recuse as que encostam em outra.
- Ligue todas com a menor soma de corredores: nenhuma fica isolada.
- Acrescente uns corredores a mais, para haver voltas.
- A entrada e a saída são as duas salas mais distantes no percurso.
- O mapa só fica interessante quando cada sala tem um papel.

## automatos-celulares-cavernas-em-jogos
- Cada casa do mapa olha os oito vizinhos e decide se é pedra ou chão.
- Comece com quase metade de pedra, sorteada.
- Com quatro ou cinco repetições surgem cavernas de contorno natural.
- Leia de um mapa e escreva em outro, para todos decidirem juntos.
- Descarte os bolsões isolados, ou ligue-os com túneis.

## labirintos-em-jogos
- Um labirinto perfeito tem exatamente um caminho entre dois pontos.
- Cavar e voltar cria corredores longos e poucos becos.
- Derrubar paredes sorteadas cria muitos becos curtos.
- Abrir alguns becos cria voltas e deixa o jogo menos cansativo.
- A mesma busca em largura mede a distância e mostra a solução.

## wave-function-collapse-em-jogos
- Cada casa começa podendo ser qualquer peça.
- Escolhe-se a casa com menos opções e sorteia-se uma peça.
- A escolha elimina opções dos vizinhos, que eliminam dos deles.
- Se uma casa fica sem opções, é contradição: recomece ou volte atrás.
- O método cuida do encaixe local, e não do sentido do mapa inteiro.

## gramaticas-e-l-systems
- Uma gramática é um texto inicial e regras que trocam pedaços dele.
- Em um L-system todas as letras são trocadas ao mesmo tempo.
- Depois cada letra vira uma ordem de desenho: ande, vire, guarde o lugar.
- Os colchetes guardam e devolvem a posição: é assim que nasce um galho.
- Sortear entre regras faz cada planta sair diferente da irmã.

## voxels-em-jogos
- Um voxel é um pixel com volume: a casa de uma grade em três dimensões.
- O mundo se divide em pedaços, e cada pedaço é um vetor de números.
- Dobrar o lado multiplica a memória por oito: compactar é obrigatório.
- Blocos iguais em sequência viram um par: qual e quantos.
- Para saber que bloco o jogador aponta, ande de divisa em divisa.

## malha-de-voxels-greedy-meshing-e-marching-cubes
- Desenhe só as faces encostadas no ar: o miolo ninguém vê.
- Greedy meshing junta faces vizinhas iguais em um retângulo maior.
- Marching cubes cria superfície lisa a partir de quantidades.
- Interpolar o ponto de corte é o que tira a cara de escada.
- Mudou um bloco, refaça a malha do pedaço, fora da linha principal.

## garantir-que-a-fase-tem-solucao
- Uma fase bonita e impossível é um defeito, e não um desafio.
- Uma busca percorre a fase com as regras do jogo e diz se há saída.
- O estado inclui o que o jogador carrega, e não só onde ele está.
- Falhou? Tente a próxima semente, com limite e uma fase reserva.
- Melhor ainda é construir de um jeito em que a solução sempre exista.

## nomes-itens-e-missoes-gerados
- Nomes saem de sílabas, ou de letras que costumam vir juntas.
- Um item é base, qualidade e complemento, com pesos de raridade.
- Em português, a qualidade precisa concordar com o nome.
- A missão escolhe só o que existe no mundo naquele momento.
- Variedade de verdade vem da consequência, e não da troca de palavras.

## o-que-e-serializacao
- Serializar é escrever um objeto como uma sequência de bytes, em uma ordem combinada.
- Desserializar é ler essa sequência e montar o objeto de novo.
- Serve para salvar a partida, mandar pela rede e guardar fases e peças do jogo.
- Copiar a memória do objeto direto para o arquivo quebra com texto, listas e ponteiros.
- Quem lê precisa conferir cada tamanho antes de confiar nele.

## json-e-formatos-binarios
- JSON é texto: dá para ler, editar à mão e comparar no Git.
- Binário guarda os números como bytes: ocupa menos e abre mais depressa.
- Em C++, a biblioteca nlohmann/json converte a sua struct com uma linha.
- O comum é editar em JSON e entregar o jogo com uma versão binária.
- Meça no seu caso: comprimir o JSON às vezes já resolve.

## flatbuffers-e-protocol-buffers
- Os dois partem de um esquema: um arquivo que descreve os campos.
- Uma ferramenta lê o esquema e gera o código em C++ e em outras linguagens.
- Protocol Buffers ocupa menos e monta objetos comuns ao abrir.
- FlatBuffers ocupa mais e permite ler direto do arquivo, sem montar nada.
- Nos dois, campo novo entra sem quebrar arquivo antigo, se você seguir as regras.

## versoes-do-arquivo-de-save
- Todo arquivo de save começa dizendo a versão em que foi escrito.
- Cada mudança de formato ganha uma função que converte da versão anterior para a seguinte.
- Um save muito antigo sobe a escada inteira, degrau por degrau.
- Save de versão futura é recusado com uma mensagem clara, sem ser alterado.
- Guarde um save de cada versão publicada e teste todos.

## salvar-sem-corromper-em-jogos
- Abrir o arquivo para gravar já apaga o conteúdo antigo: uma queda ali perde tudo.
- Escreva em um arquivo temporário, confira e só então troque o nome.
- Guarde o save anterior; ao abrir, tente o novo e depois o antigo.
- Para resistir à queda de luz, peça ao sistema que leve os bytes ao disco.
- O autosave copia os dados no quadro e grava em outra thread.

## save-na-nuvem-e-conflitos
- O save sobe ao sair do jogo e desce ao abrir em outro aparelho.
- Conflito é quando os dois lados mudaram desde a última vez em que se encontraram.
- A hora do relógio engana; compare com a última versão sincronizada.
- Em conflito de verdade, mostre os dois e deixe a pessoa escolher.
- Conquistas e recordes podem ser juntados sem perguntar.

## detectar-save-alterado-em-jogos
- Um checksum é um número calculado a partir de todos os bytes do arquivo.
- Se um byte muda, a conta refeita na leitura não bate com a guardada.
- CRC32 pega acidente; quem edita de propósito refaz a conta.
- Uma conta com chave secreta dificulta a edição, mas a chave está no jogo da pessoa.
- Em jogo de uma pessoa só, avise em vez de punir; em rede, quem confere é o servidor.

## reflexao-em-cpp
- Reflexão é o programa conseguir perguntar a um tipo quais campos ele tem.
- Até o C++23 a linguagem não responde: você escreve a lista de campos uma vez.
- Com essa lista, salvar, abrir, mostrar no editor e mudar pelo nome usam o mesmo código.
- O C++26 traz reflexão na linguagem; o GCC 16 já tem, atrás de uma opção.
- Engines como a Unreal resolvem com uma ferramenta que lê o código e gera essa lista.

## identificadores-handles-guid-e-hash-de-nome
- Handle é posição mais geração: vale enquanto o jogo está aberto.
- GUID é um número enorme sorteado uma vez: vale para sempre, em qualquer máquina.
- Hash de nome transforma um texto em número, e o compilador pode fazer a conta.
- Ponteiro não serve para salvar nem para saber se o objeto ainda existe.
- Dois nomes podem dar o mesmo hash: confira ao cadastrar.

## o-caminho-de-um-asset-ate-o-jogo
- Asset é todo arquivo que o jogo usa: imagem, modelo, som, fase, fonte.
- O arquivo do artista guarda tudo o que ele precisa para continuar mexendo.
- O arquivo do jogo guarda só o necessário, já no formato da máquina.
- Um conversor faz essa passagem, sempre do mesmo jeito, sem ninguém clicar.
- O original vai para o controle de versão; o convertido pode ser refeito.

## importar-modelos-com-gltf-e-fbx
- glTF é um formato aberto: um JSON que descreve e um bloco de bytes com os números.
- GLB é o mesmo glTF em um arquivo só.
- FBX é fechado, da Autodesk, e ainda é muito usado entre programas de arte.
- Em C++, a cgltf lê glTF e a ufbx lê FBX, cada uma em um arquivo de código.
- Confira sempre eixo para cima, lado da mão e unidade de medida.

## compressao-de-texturas-em-jogos
- PNG e JPEG encolhem o arquivo, mas viram pontos soltos na placa de vídeo.
- Os formatos de bloco continuam pequenos na memória de vídeo.
- Cada quadradinho de 4 por 4 guarda duas cores e uma escolha por ponto.
- Computador e console usam BC; celular usa ASTC ou ETC2.
- Cor, relevo e máscara pedem formatos diferentes.

## compressao-de-audio-e-de-malhas
- Som sem compressão ocupa perto de 11 MB por minuto em estéreo.
- Efeito curto fica sem compressão ou em ADPCM; música e voz vão para Vorbis ou Opus.
- Na malha, trocar float por inteiro de 16 bits corta o ponto pela metade.
- A perda existe: escolha até onde ela não se ouve nem se vê.

## empacotar-assets-em-jogos
- Abrir um arquivo custa caro; ler mais alguns bytes de um já aberto custa pouco.
- O pacote junta tudo e traz um índice: nome, onde começa, quanto mede.
- Comprima peça por peça, para poder abrir uma sem abrir as outras.
- LZ4 abre muito depressa; Zstandard aperta mais.
- Durante o desenvolvimento, deixe a pasta solta ganhar do pacote.

## dependencias-e-cache-de-assets
- Uma peça convertida depende do original, das opções e do próprio conversor.
- Também depende de outras peças: o material usa a textura, a fase usa o material.
- A chave do cache é um hash de tudo isso junto.
- Mesma chave, mesmo resultado: aproveita o que já está pronto.
- O cache pode ser dividido com a equipe inteira.

## recarregar-assets-com-o-jogo-aberto-hot-reload
- O jogo vigia os arquivos e recarrega o que mudou.
- Quem usa a peça guarda um handle; só o conteúdo é trocado.
- Espere o arquivo parar de mudar antes de ler.
- Se a versão nova não abre, continue com a antiga e avise.
- É recurso de desenvolvimento: fica fora da versão do jogador.

## carregamento-assincrono-em-jogos
- Pedir e receber são dois momentos; no meio, o jogo continua.
- Cada pedido tem estado: na fila, lendo, lido, pronto ou falhou.
- O mais perto do jogador passa na frente.
- A parte final, na placa de vídeo, tem um teto por quadro.
- Pedido que perdeu o sentido é cancelado antes de gastar o disco.

## pratica-save-com-versao-e-verificacao
- O arquivo começa com marca, versão, tamanho e CRC32; os dados vêm depois.
- A leitura confere nessa ordem e só então monta a partida.
- Cada falha tem um nome, e o jogo decide o que fazer com ela.
- O save da versão 1 continua abrindo na versão 2.
- O teste final estraga cada byte do arquivo e confere que nada passa.

## por-que-usar-uma-linguagem-de-script
- Um script é um arquivo de texto com regras, lido pelo jogo enquanto roda.
- Mudar o script não pede compilar: salve e veja.
- C++ cuida do que pesa; o script decide o que acontece.
- Quem não programa em C++ consegue ajustar uma fase.
- Comece por tabelas de números e só use script quando elas não derem conta.

## comparar-lua-python-angelscript-e-csharp
- Lua é pequena, feita para morar dentro de outros programas.
- Python é ótima para ferramentas e pesada dentro do jogo.
- AngelScript parece C++ e tem tipos, o que ajuda quem vem dele.
- C# é rápida e completa, e traz junto uma plataforma inteira.
- Para mods de desconhecidos, a escolha comum é a Lua.

## embutir-lua-com-sol2
- sol state é um mundo Lua completo, guardado em uma variável.
- Você escolhe quais bibliotecas da Lua entram nele.
- Colchetes leem e escrevem variáveis do script.
- Toda chamada ao script pode falhar: confira antes de usar a resposta.
- A sol2 é feita só de cabeçalhos; a Lua é uma biblioteca pequena para ligar.

## expor-classes-e-funcoes-ao-script
- Uma função do C++ vira função do script com uma linha.
- Uma classe aparece no script com os métodos e campos que você listar.
- Exponha ações com regra, e não campos crus.
- Nunca entregue ponteiro que o script possa guardar: entregue um handle.
- Argumento errado precisa virar mensagem, e não queda.

## corrotinas-no-gameplay-em-jogos
- Corrotina é uma função que pausa no meio e continua de onde parou.
- Com ela, uma sequência de acontecimentos se lê como um roteiro.
- O jogo chama cada cena uma vez por quadro e confere se a espera acabou.
- Várias cenas andam juntas sem threads.
- Quando o dono da cena some, cancele a corrotina dele.

## isolar-scripts-sandbox-em-jogos
- Um script de mod é código de um desconhecido rodando no computador do jogador.
- Comece do vazio e acrescente só as funções permitidas.
- Limite as instruções por chamada, para que um laço sem fim não trave o jogo.
- Limite a memória, com um alocador próprio.
- Aceite só texto: bytecode pronto pode derrubar o interpretador.

## recarregar-scripts-em-execucao
- Separe o comportamento, que é trocado, da memória, que fica.
- O script devolve uma tabela de funções; o jogo guarda a tabela.
- Carregue a versão nova ao lado, confira e só então troque.
- Variável local no alto do arquivo volta ao começo a cada troca.
- Se a versão nova falhar, a antiga continua valendo.

## o-custo-de-atravessar-a-fronteira
- Passar um valor de um lado ao outro exige conferir e converter.
- Ler campo de classe do C++ dentro do script é a travessia que mais engana.
- Uma travessia é barata; cem mil por quadro não são.
- Traga uma decisão pronta em vez de dez perguntas pequenas.
- Deixe o laço grande no C++ e a regra no script.

## sistema-de-plugins-em-jogos
- Plugin é uma biblioteca dinâmica que o jogo encontra em uma pasta e carrega.
- O contrato é em C: funções soltas, números, ponteiros e structs pequenas.
- O plugin diz para qual versão do contrato foi feito, e o jogo confere.
- Antes de descarregar, o jogo precisa esquecer tudo que veio do plugin.
- Plugin roda com todos os poderes do jogo: só aceite de quem você confia.

## api-publica-para-mods
- Uma API para mods tem três partes: registrar coisas, ouvir acontecimentos e pedir ações.
- Todo nome criado por um mod leva o nome do mod na frente.
- Um mod com erro é desligado sozinho, e o jogo continua.
- O que você publica vira promessa; comece com pouco.
- Faça o próprio jogo usar a API: é o melhor teste.

## carregar-mods-e-resolver-conflitos
- Cada mod traz uma ficha com nome, versão e de quem depende.
- A ordem sai das dependências: primeiro a base, depois quem usa.
- Quando dois mexem na mesma coisa, o último carregado ganha.
- Juntar campo por campo evita boa parte dos conflitos.
- Mostre ao jogador a ordem final e cada conflito, com nome.

## versoes-e-compatibilidade-de-mods
- A API dos mods tem versão própria, separada da versão do jogo.
- Três números: quebra, novidade e conserto.
- Função antiga continua funcionando por um tempo, com aviso.
- O jogo confere a faixa aceita pelo mod antes de ligá-lo.
- Save com item de um mod ausente guarda o item, sem apagá-lo.

## mods-na-steam-workshop-e-cuidados-legais
- A Workshop hospeda os arquivos, as páginas, as notas e as assinaturas.
- O jogador assina um mod, e a Steam baixa e atualiza sozinha.
- O jogo envia e lista itens pela interface ISteamUGC.
- Confira o mod antes de enviar e de novo antes de carregar.
- Diga por escrito o que é permitido, com ajuda de um advogado.

## scripting-visual-em-jogos
- Cada caixa é uma ação ou uma pergunta; os fios dizem a ordem e por onde passam os valores.
- Há dois tipos de fio: o da execução e o dos dados.
- Por baixo, o grafo é uma lista de caixas em um arquivo.
- É ótimo para sequências curtas e cansa em contas longas.
- Um grafo grande pede as mesmas divisões que um código grande.

## uma-maquina-virtual-pequena
- Bytecode é um programa escrito em números curtos, um por ordem.
- A máquina virtual é um laço que lê uma ordem e a executa.
- Os valores do meio da conta ficam em uma pilha.
- Ela só faz o que você definiu, e isso já é um cercado.
- Serve para magias e regras; para um script completo, use uma pronta.

## o-que-um-editor-de-engine-faz
- O editor cria e muda dados; o jogo só os lê.
- Os dois usam o mesmo código para abrir, desenhar e simular.
- As partes comuns: cena, hierarquia, inspetor, arquivos e console.
- O jogador não recebe o editor.
- Comece por um arquivo de texto e acrescente telas quando doer.

## interface-com-dear-imgui
- No modo imediato, você descreve a interface inteira a cada quadro.
- Um botão é um if: a função devolve verdadeiro quando ele é clicado.
- O valor mora na sua variável, e a régua só mexe nela.
- O rótulo identifica a peça; dois iguais na mesma janela se confundem.
- É feita para ferramentas, e não para o menu do jogador.

## hierarquia-de-cena-e-inspetor
- A hierarquia mostra os objetos em árvore, com pais e filhos.
- O inspetor mostra os campos do objeto escolhido.
- Os dois conversam por um valor só: quem está selecionado.
- Com reflexão, um inspetor serve para qualquer componente.
- Ao trocar o pai de alguém, impeça que ele vire filho de si mesmo.

## gizmos-mover-girar-e-escalar
- Gizmo é a alça desenhada sobre o objeto para mover, girar ou escalar.
- O mouse vira um raio que sai da câmera e entra na cena.
- Mover no eixo é achar o ponto do eixo mais perto desse raio.
- Guarde a diferença do momento em que pegou, para o objeto não pular.
- Encaixar na grade é arredondar o resultado, e não o mouse.

## selecionar-objetos-com-o-mouse
- O clique vira um raio, e vence o objeto tocado mais perto da câmera.
- Para uma caixa girada, gire o raio ao contrário e teste uma caixa reta.
- Confira primeiro a caixa; só depois, se precisar, os triângulos.
- Outra saída é desenhar cada objeto com uma cor-número e ler o ponto.
- Cliques repetidos no mesmo lugar devem passar para o de trás.

## desfazer-e-refazer-em-jogos
- Toda mudança entra em um histórico, com a ida e a volta.
- Desfazer anda para trás; refazer anda para a frente.
- Uma mudança nova depois de desfazer apaga o futuro.
- Mudanças seguidas do mesmo campo são fundidas em uma.
- O mesmo histórico diz se há algo não salvo.

## prefabs-em-jogos
- Prefab é um objeto guardado em arquivo para ser repetido.
- A cópia na fase aponta para o modelo e guarda só as diferenças.
- Mudar o modelo muda todas as cópias, menos no que elas trocaram.
- Um prefab pode partir de outro: é a variante.
- O editor precisa mostrar o que é do modelo e o que é da cópia.

## rodar-o-jogo-dentro-do-editor
- Ao apertar jogar, o editor faz uma cópia da cena e roda a cópia.
- Ao parar, a cópia vai embora e a original continua intacta.
- Pausar e andar um quadro ajudam a achar erros.
- Jogar a partir daqui poupa minutos por teste.
- Variável global sobrevive à parada e estraga o teste seguinte.

## editor-de-materiais-em-jogos
- Material é um shader mais os valores dos seus ajustes.
- O programa da placa de vídeo sabe listar os próprios uniforms.
- Com a lista, o painel se monta sozinho para qualquer shader.
- Faixas e nomes vão em um comentário ao lado do uniform.
- Shader com erro não derruba a tela: o anterior continua valendo.

## editor-de-mapas-tiled-e-ldtk
- Os dois são abertos, rodam no computador e gravam em JSON.
- No Tiled, cada casa guarda um número global de ladrilho.
- Os quatro bits mais altos desse número dizem se a peça foi virada.
- No LDtk, a grade de números diz o que a casa é, e não como ela aparece.
- Traduza o arquivo para o seu próprio mapa logo ao carregar.

## ferramentas-para-designers-de-fase
- Quem desenha a fase deve pensar na fase, e não no formato do arquivo.
- O autotile escolhe a peça da borda olhando os quatro vizinhos.
- A régua mostra até onde o herói alcança com os números de verdade.
- O conferidor acha fase sem saída e bateria impossível em segundos.
- Veja a pessoa trabalhar: a melhor ferramenta nasce do que ela repete.

## console-e-comandos-de-depuracao
- Um comando é uma função do jogo com nome, que se chama digitando.
- Os tipos dos argumentos são conferidos a partir da própria função.
- Ajuda, sugestão e histórico fazem o console ser usado.
- O mesmo registro serve a arquivos de teste e a botões.
- Na versão do jogador, comandos de trapaça não são compilados.

## automatizar-tarefas-repetidas-em-jogos
- Comece pela tarefa repetida que mais causa erro, e não pela mais chata.
- Um gerador lê os arquivos e escreve código que o compilador confere.
- Só regrave se o conteúdo mudou, para não recompilar à toa.
- Ligue o gerador ao CMake, e ninguém precisa se lembrar dele.
- Código gerado traz um aviso no topo e nunca é editado à mão.

## erros-e-avisos-que-ajudam-a-equipe
- Uma boa mensagem responde onde, o quê e como consertar.
- Junte todos os problemas do arquivo, em vez de parar no primeiro.
- "Você quis dizer" poupa a maior parte dos erros de digitação.
- Separe o que impede o jogo de abrir do que só merece atenção.
- Mil avisos iguais escondem o único que importava: agrupe.

## linha-de-comando-e-processamento-em-lote
- Sem janela, a ferramenta pode ser chamada por outros programas.
- O código de saída zero diz que deu certo; outro número, que falhou.
- Um arquivo ruim não pode parar os outros novecentos.
- O ensaio mostra o que seria feito, sem tocar em nada.
- Trabalhos iguais e separados se dividem bem entre os núcleos.

## diferencas-entre-windows-linux-e-macos
- Regras, física e IA são C++ comum e funcionam igual nos três.
- Mudam a janela, os gráficos, as pastas, as bibliotecas e a entrega.
- O Linux separa Heroi.png de heroi.png; o Windows, em geral, não.
- O compilador define uma macro por sistema, como _WIN32 e __linux__.
- Compile nos três desde o começo, e não no fim do projeto.

## camada-de-abstracao-de-plataforma
- O resto do jogo inclui um cabeçalho só, sem nenhum nome de sistema.
- Cada sistema tem o seu .cpp, e o CMake compila um deles.
- Isso substitui os blocos #ifdef espalhados pelo projeto.
- Antes de escrever, veja se a biblioteca padrão já resolve.
- Uma busca automática impede que o #ifdef volte a se espalhar.

## sdl-e-glfw-em-jogos
- As duas abrem janela e leem entrada com o mesmo código em vários sistemas.
- A GLFW fica nisso: janela, entrada e a ligação com OpenGL ou Vulkan.
- A SDL traz também som, controles, arquivos, desenho 2D e celulares.
- A raylib fica um degrau acima e pode usar qualquer uma das duas por baixo.
- Para jogo que vai a celular ou console, a SDL é a escolha comum.

## ordem-dos-bytes-e-tamanho-dos-tipos
- Um int ocupa quatro bytes, e cada aparelho escolhe por qual ponta começa.
- Computadores e celulares de hoje são quase todos little endian.
- O long tem 4 bytes no Windows e 8 no Linux e no macOS.
- Em arquivos e na rede, use tipos com tamanho no nome, como int32_t.
- Escreva byte por byte, em ordem combinada, e nunca a struct inteira.

## caminhos-pastas-do-usuario-e-idiomas
- Os arquivos do jogo são só para ler; a pasta pode ser protegida.
- Saves e opções vão para a pasta do usuário, que muda em cada sistema.
- Nunca conte com a pasta de onde o programa foi aberto.
- Trate todo caminho como UTF-8: há usuários chamados João e Ülkü.
- Números em arquivo sempre com ponto, seja qual for o idioma.

## compilacao-cruzada-em-jogos
- O host é a máquina que compila; o target é a que vai rodar.
- É o único caminho para celulares, consoles e navegador.
- No CMake, um arquivo de toolchain descreve o aparelho de destino.
- As bibliotecas também precisam existir na versão do destino.
- Compilar não prova nada: teste no aparelho de verdade.

## consoles-o-que-muda
- Para programar em um console é preciso cadastro aprovado e sigilo.
- O aparelho de desenvolvimento é diferente do vendido em loja.
- Antes de vender, o jogo passa por uma prova chamada certificação.
- O hardware é fixo: memória e tempo por quadro viram um orçamento.
- Deixe o código pronto para isso mesmo antes de ter o contrato.

## steam-deck-e-linux-com-proton
- O Steam Deck é um computador Linux de mão, com tela de 1280 por 800.
- O Proton recebe os pedidos feitos ao Windows e os atende no Linux.
- Dá para vender a versão Windows, uma versão Linux própria ou as duas.
- A Valve avalia o jogo: entrada, texto, desempenho e avisos.
- Texto pequeno é a falha mais previsível, e das mais baratas de corrigir.

## celulares-toque-bateria-e-memoria
- O dedo é grosso e tapa o que está embaixo: botões grandes e nas bordas.
- Cada dedo tem um número, e é por ele que se segue o toque.
- Desenhar menos quadros economiza bateria e evita o calor.
- O sistema pode pausar ou encerrar o jogo sem perguntar.
- Salve ao ser pausado: pode não haver outra chance.

## webassembly-com-emscripten-em-jogos
- O Emscripten compila C++ para WebAssembly, que o navegador entende.
- O laço infinito trava a página: entregue uma função por quadro.
- Os arquivos do jogo vão em um pacote baixado antes de abrir.
- O som só toca depois do primeiro clique.
- Ninguém instala nada: ótimo para demos e game jams.

## realidade-virtual-e-aumentada
- Cada olho recebe uma imagem, tirada de um ponto um pouco diferente.
- Quem manda na câmera é a cabeça da pessoa, nunca o jogo.
- Atraso e quadros perdidos dão enjoo.
- OpenXR é o padrão que fala com óculos de várias marcas.
- Na realidade aumentada, o jogo divide a cena com a sala.

## controles-e-formatos-de-tela
- Desenhe em um tamanho fixo, a resolução virtual, e amplie no fim.
- Quando a forma não combina, sobra: faixas pretas ou mais cenário.
- O mouse e o toque precisam da conta inversa.
- Prenda cada parte da interface a um canto, dentro da área segura.
- Mostre o botão do controle que a pessoa usou por último.

## opcoes-graficas-e-escala-de-qualidade
- Um mesmo jogo roda em máquinas com dez vezes mais ou menos força.
- Níveis prontos atendem quase todos; a lista detalhada é para os curiosos.
- Corte primeiro o que pesa muito e se nota pouco.
- A resolução dinâmica troca nitidez por fluidez quando a cena aperta.
- Qualidade gráfica nunca pode mudar as regras do jogo.

## testar-em-varios-aparelhos
- Ninguém testa todas as combinações: elas se multiplicam.
- Comece pelos extremos: o mais fraco, o mais comum e o mais novo.
- Cobrir todos os pares acha quase tudo com poucas rodadas.
- Repita sempre o mesmo roteiro, com tempo e memória anotados.
- Quem testa em casa dos outros encontra o que ninguém imaginou.

## cmake-do-zero-em-cpp
- O CMake lê uma receita e escreve as ordens para outra ferramenta compilar.
- A receita se chama CMakeLists.txt e fica na raiz do projeto.
- São dois passos: preparar com cmake -B e montar com cmake --build.
- Depois da primeira vez, só o que mudou é compilado de novo.
- Escolha Debug para procurar erros e Release para jogar.

## cmake-moderno-targets-e-propriedades
- Um target é uma peça: um executável ou uma biblioteca.
- As exigências ficam presas ao target, e não ao projeto inteiro.
- PRIVATE é assunto meu; INTERFACE, de quem me usa; PUBLIC, dos dois.
- target_link_libraries junta a peça e também herda as exigências dela.
- Evite os comandos antigos, que valem para a pasta toda.

## dependencias-com-fetchcontent-em-cpp
- Declare vem primeiro, com o endereço e a versão; MakeAvailable baixa e inclui.
- A biblioteca é compilada com o seu compilador e as suas opções.
- Fixe a versão por etiqueta, ou pelo código do commit para travar de vez.
- O preço é o tempo: ela é compilada em cada pasta build nova.
- Com muitas bibliotecas grandes, um gerenciador de pacotes rende mais.

## cmake-presets-em-cpp
- Um preset dá nome a um conjunto de opções de montagem.
- O arquivo CMakePresets.json vai para o repositório, e todos usam o mesmo.
- Um preset pode herdar de outro e mudar só uma parte.
- VS Code, Visual Studio e CLion mostram a lista em um menu.
- O que é só do seu computador vai em CMakeUserPresets.json.

## instalar-e-exportar-uma-biblioteca
- Instalar é copiar só o que interessa: cabeçalhos, biblioteca e um folheto.
- O folheto são arquivos .cmake, que ensinam outro projeto a usá-la.
- Quem usa escreve find_package e recebe um target pronto.
- Dentro do projeto e depois de instalada, as pastas são diferentes.
- O arquivo de versão recusa combinações que não servem.

## ninja-e-make-em-cpp
- Os dois comparam datas: se a fonte é mais nova que o resultado, refazem.
- O Make lê um Makefile, que dá para escrever à mão.
- O Ninja lê um arquivo feito por outro programa, como o CMake, e é mais rápido.
- O Ninja já usa todos os núcleos; no Make é preciso pedir com -j.
- Quando algo recompila sem motivo, o Ninja conta por quê.

## outros-sistemas-premake-meson-bazel-e-xmake
- Todos respondem à mesma pergunta: de que é feito este programa?
- O CMake é o mais aceito por bibliotecas e editores.
- Meson tem a receita mais limpa; Premake e xmake usam a linguagem Lua.
- Bazel é para empresas com milhares de pessoas no mesmo código.
- Em projeto de outro, use o que já está lá.

## dependencias-com-vcpkg-e-conan
- Um arquivo no projeto lista as bibliotecas; o resto é automático.
- O vcpkg é da Microsoft e compila tudo a partir do código.
- O Conan baixa o pacote já compilado, quando existe um igual ao seu caso.
- Os dois entregam ao CMake um arquivo de toolchain, e o find_package funciona.
- Trave as versões, para a montagem de hoje se repetir no ano que vem.

## clang-format-e-clang-tidy
- O clang-format muda espaços e quebras de linha, nunca o que o código faz.
- O clang-tidy lê o código e aponta erros prováveis e escrita antiga.
- Os dois leem um arquivo de regras na raiz do projeto.
- O clang-tidy precisa saber como cada arquivo é compilado.
- Comece com poucas regras, e deixe o servidor cobrar.

## ccache-e-builds-rapidas
- O ccache guarda o resultado de cada compilação, com a impressão digital da fonte.
- Se a mesma fonte aparecer de novo, ele entrega o resultado guardado.
- Brilha ao trocar de ramo, apagar a build e no servidor de testes.
- Liga-se no CMake com uma variável, sem mudar o projeto.
- Meça antes de mexer: o tempo pode estar no linker ou em um cabeçalho.

## cabecalhos-pre-compilados-em-cpp
- Cada .cpp relê os mesmos cabeçalhos da biblioteca padrão, do zero.
- O PCH lê uma vez, guarda pronto e entrega a todos.
- No CMake é uma linha: target_precompile_headers.
- Ponha só o que é pesado e quase nunca muda.
- Cada arquivo ainda deve incluir o que usa.

## unity-builds-e-include-enxuto
- Unity build cola vários .cpp em um só e lê os cabeçalhos uma vez.
- Acelera montar do zero; pode atrapalhar quando só um arquivo mudou.
- Nomes repetidos em arquivos diferentes passam a brigar.
- Include enxuto é pedir, em cada cabeçalho, só o indispensável.
- Um ponteiro ou uma referência não precisa do tipo inteiro: declare o nome.

## integracao-continua-para-cpp
- A cada envio de código, um servidor monta e testa do zero.
- Uma matriz repete o trabalho em Windows, Linux e macOS.
- O servidor deve rodar o mesmo comando que você roda em casa.
- Uma rodada com sanitizers acha erros que o teste comum não vê.
- Se fica vermelho, consertar é a próxima tarefa da equipe.

## git-lfs-e-arquivos-grandes
- O Git guarda todas as versões de tudo: cem trocas de uma textura são cem texturas.
- O LFS deixa no Git um arquivo pequeno, que aponta para o grande.
- Diga quais tipos vão para o LFS antes do primeiro envio.
- Arquivo binário não se junta: combine quem está mexendo, com uma trava.
- Guarde os originais do artista; o que é gerado fica de fora.

## perforce-e-equipes-de-jogos
- No Perforce, o servidor tem tudo, e você baixa só a parte que usa.
- Antes de mexer em um arquivo, você avisa o servidor.
- Arquivos de arte podem ter um dono por vez, de verdade.
- O conjunto de mudanças se chama changelist e tem um número.
- Aguenta terabytes, e precisa de um servidor bem cuidado.

## empacotar-e-distribuir-em-cpp
- O executável não vai sozinho: seguem junto as bibliotecas e os arquivos do jogo.
- Veja de que bibliotecas ele depende antes de entregar.
- As regras install dizem o que vai; o CPack fecha o pacote.
- Windows e macOS desconfiam de programa sem assinatura.
- Teste o pacote em um computador que nunca viu um compilador.

## simbolos-de-depuracao-e-versoes
- Símbolos ligam cada pedaço do executável a um nome e a uma linha.
- Eles podem ficar em um arquivo separado, que o jogador não recebe.
- Só servem para a montagem exata de onde saíram.
- Guarde os de toda versão publicada, para sempre.
- O jogo precisa saber dizer a própria versão.

## testes-com-googletest-e-catch2
- Um teste prepara uma situação, age e confere o resultado.
- O GoogleTest é o mais usado em empresas e traz mocks junto.
- O Catch2 lê melhor e dispensa muitas macros diferentes.
- Quando falha, os dois mostram o valor esperado e o encontrado.
- Um teste bom é rápido, repetível e fala de uma coisa só.

## testar-codigo-de-jogo
- Separe a regra, que é conta, do desenho, que precisa de tela.
- A regra recebe a entrada, o tempo e a sorte; não vai buscá-los.
- Um teste simula segundos de partida em um instante.
- Teste bordas e promessas, não números que o design muda toda semana.
- Todo defeito consertado vira um teste.

## mocks-em-cpp
- Um dublê entra no lugar de algo lento, caro ou que depende de fora.
- Stub só responde; fake funciona de um jeito reduzido; mock confere as chamadas.
- Para trocar a peça, o código precisa recebê-la de fora.
- No GoogleMock, EXPECT_CALL diz o que deve acontecer, antes de agir.
- Mock demais prende o teste ao modo como o código foi escrito.

## gravar-e-repetir-uma-partida
- Grave a semente e a entrada de cada quadro; o resto se recalcula.
- Uma hora de jogo cabe em poucos quilobytes.
- A cada tanto, guarde um resumo do estado para conferir.
- Se o resumo difere, o quadro onde começou a diferença aparece.
- Exige passo fixo, sorte controlada e nenhuma leitura do relógio.

## testes-de-imagem-e-de-desempenho
- Guarde uma foto aprovada e compare cada versão nova com ela.
- Aceite pequenas diferenças: placas de vídeo arredondam de jeitos distintos.
- A saída útil é uma terceira imagem, com o que mudou em destaque.
- No desempenho, compare o pior 1% dos quadros, além da média.
- Meça sempre na mesma máquina e deixe uma folga.

## fuzzing-em-cpp
- Um fuzzer inventa entradas sem parar e vigia se o programa cai.
- Partir de um arquivo bom e estragá-lo funciona melhor que sortear tudo.
- Ligue o AddressSanitizer: muitos erros não derrubam sozinhos.
- Os fuzzers de verdade aprendem quais entradas abrem caminhos novos.
- Todo arquivo que derrubou vira um teste para sempre.

## gdb-e-lldb-em-cpp
- Um depurador para o programa onde você quiser e mostra tudo por dentro.
- Compile com -g e -O0, para as linhas e as variáveis baterem com o código.
- Oito comandos resolvem quase tudo: break, run, next, step, print, bt, finish, continue.
- O GDB é o costume no Linux; o LLDB, no macOS. Os comandos se parecem.
- O VS Code e outros editores usam um dos dois por baixo.

## depurar-no-visual-studio
- F9 marca a parada, F5 roda, F10 anda uma linha e F11 entra na função.
- Autos, Locals, Watch e Call Stack respondem a quase toda pergunta.
- Arrastar a seta amarela refaz um trecho sem reiniciar.
- Um arquivo .natvis ensina a mostrar os seus tipos de um jeito legível.
- Valores como 0xCDCDCDCD são avisos: memória sem valor ou já devolvida.

## pontos-de-parada-que-ajudam-de-verdade
- Com uma condição, a parada ignora os mil casos certos.
- Um watchpoint para no instante em que uma variável muda.
- Um ponto pode só escrever na tela e seguir, sem parar o jogo.
- Dá para parar quando uma exceção é lançada, e não onde é tratada.
- No laço do jogo, uma parada comum dispara sessenta vezes por segundo.

## sanitizers-endereco-thread-e-comportamento-indefinido
- Um sanitizer é um vigia que o compilador coloca dentro do programa.
- address cuida da memória; undefined, das contas; thread, das corridas.
- address e undefined andam juntos; thread roda sozinho.
- O undefined pesa pouco: dá para jogar com ele ligado todo dia.
- Faça o programa parar no primeiro erro, para ninguém ignorar.

## analise-estatica-em-cpp
- A análise estática lê o código sem rodar e aponta caminhos perigosos.
- Ela vê o que os testes não alcançam, e às vezes se engana.
- Os avisos do compilador são a primeira análise, e a mais barata.
- cppcheck e clang-tidy são gratuitos e se completam.
- Em código antigo, cobre só o que é novo.

## cacar-um-erro-que-some-quando-se-olha
- Olhar muda o programa: o tempo, a memória, a otimização.
- Quase sempre há três suspeitos: variável sem valor, memória estragada, corrida entre threads.
- Primeiro faça o erro acontecer mais vezes; depois procure a causa.
- Prefira vigias e anotações a paradas.
- Cortar o problema ao meio, várias vezes, ganha de adivinhar.

## logs-em-uma-engine
- Um log diz o que houve, quando, em que assunto e com que gravidade.
- Níveis separam curiosidade de problema; categorias separam os assuntos.
- Escrever em disco a cada linha trava o jogo: junte e grave de vez em quando.
- Uma lista circular na memória guarda as últimas linhas para a hora da queda.
- Nunca escreva senha, e-mail ou endereço de jogador.

## relatorios-de-falha-crash-dumps
- Um dump guarda a pilha e parte da memória no momento da queda.
- Com os símbolos da mesma versão, ele abre no depurador na linha exata.
- No Linux chama-se core; no Windows, minidump.
- Quem grava deve ser outro processo: o que caiu não é confiável.
- Peça licença ao jogador e mande só o necessário.

## ler-uma-pilha-de-chamadas
- A linha de cima é onde o programa estava; a de baixo, onde começou.
- Pule as linhas de bibliotecas e pare na primeira que é sua.
- A queda acontece em um andar, e a causa costuma estar mais abaixo.
- Endereços pequenos ou repetidos contam o tipo do erro.
- Interrogações no lugar dos nomes: faltam os símbolos.

## telemetria-do-jogo
- Telemetria são eventos pequenos enviados pelo jogo: fase, tempo, resultado.
- Comece pela pergunta; depois escolha o que contar.
- Envie em pacotes, de vez em quando, e sem atrapalhar a partida.
- Recolha o mínimo, com licença e sem nome.
- O número diz onde há um problema; a razão, só as pessoas contam.

## desenho-de-depuracao-na-tela
- O que o jogo calcula é invisível; o desenho de depuração mostra.
- Qualquer parte do código pede um desenho com uma linha.
- Os pedidos vão para uma lista e são pintados no fim do quadro.
- Dê um tempo de vida: um raio de um quadro só ninguém vê.
- Cada assunto liga e desliga por uma tecla.

## instalar-e-criar-um-projeto-na-unreal
- A engine é baixada pelo Epic Games Launcher, com uma conta gratuita.
- No Windows, o compilador vem do Visual Studio, com as cargas de trabalho de C++ e de jogos.
- Ao criar o projeto, escolha C++ no lugar de Blueprint.
- Ctrl+Alt+F11 recompila com o editor aberto.
- Jogo vendido paga royalty depois de uma receita alta: leia a licença da sua versão.

## a-estrutura-de-um-projeto-unreal
- Quatro lugares guardam o seu trabalho: Source, Content, Config e o arquivo .uproject.
- Binaries, Intermediate, Saved e DerivedDataCache são gerados de novo.
- O Git guarda os primeiros e ignora os outros.
- Arquivos .uasset são binários: use Git LFS ou outro controle de versão para arquivos grandes.

## modulos-target-e-build-cs-na-unreal
- A engine é dividida em módulos, e o seu código também é um.
- O Build.cs lista os módulos que o seu usa.
- O Target.cs diz o que montar: o jogo, o editor ou um servidor.
- "Unresolved external symbol" costuma ser um módulo que faltou no Build.cs.
- Prefira a lista privada; a pública é para o que aparece nos seus cabeçalhos.

## o-cpp-da-unreal-e-diferente
- É C++20 de verdade, com macros e uma biblioteca própria por cima.
- A primeira letra do nome diz o tipo: A, U, F, E, I ou T.
- Objetos da engine nascem com funções dela, nunca com new.
- No lugar de string e vector, FString e TArray.
- A Unreal 6 muda o jeito de programar o jogo; a 5 continua com C++ e Blueprints.

## uobject-e-o-sistema-de-reflexao-na-unreal
- UObject é a classe-mãe de quase tudo que a engine administra.
- Uma ferramenta lê as macros do seu cabeçalho e escreve código extra.
- Com isso a engine lista, lê e muda variáveis pelo nome.
- Cada classe tem um objeto-modelo, o CDO, com os valores de fábrica.

## uclass-uproperty-e-ufunction-na-unreal
- UCLASS, USTRUCT e UENUM apresentam um tipo à engine.
- UPROPERTY etiqueta uma variável; UFUNCTION, uma função.
- Edit permite mudar no editor; Visible só mostra.
- DefaultsOnly vale para o modelo; InstanceOnly, para cada cópia na fase.
- Um ponteiro para objeto da engine leva UPROPERTY mesmo sem nada entre parênteses.

## coletor-de-lixo-e-ponteiros-da-unreal
- O coletor procura os objetos que ainda podem ser alcançados e recolhe o resto.
- Ele só enxerga ponteiros com UPROPERTY e os que moram em TArray, TMap e TSet etiquetados.
- TObjectPtr segura; TWeakObjectPtr só observa; TSoftObjectPtr guarda o endereço de um arquivo.
- Antes de usar um objeto que pode ter sido destruído, pergunte com IsValid.

## fstring-fname-e-ftext-na-unreal
- FName é uma etiqueta curta: comparar duas é comparar números.
- FString é o texto que se monta, corta e procura.
- FText é o que aparece na tela, e sabe ser traduzido.
- FName não diferencia maiúsculas de minúsculas.
- Textos no código levam a macro TEXT.

## tarray-tmap-e-tset-na-unreal
- TArray é a lista do dia a dia, prima do vector.
- TMap acha um valor pela chave; TSet só responde se está lá ou não.
- Índice fora da faixa para o programa: confira com IsValidIndex.
- Find devolve um ponteiro, que é nulo quando não achou.
- Se a ordem não importa, RemoveAtSwap tira do meio sem empurrar a fila.

## actors-components-e-pawns-na-unreal
- Actor é tudo o que pode estar em uma fase.
- O Actor quase não faz nada sozinho: quem faz são os componentes.
- A posição do Actor é a do componente raiz.
- Pawn é um Actor que alguém pode dirigir, jogador ou inteligência artificial.
- Character é um Pawn com corpo, cápsula e movimento prontos.

## o-ciclo-de-vida-de-um-actor-na-unreal
- O construtor monta peças e valores de fábrica, e roda até sem jogo.
- BeginPlay é a hora de procurar outros objetos e começar a agir.
- Tick roda a cada quadro, se você pedir.
- EndPlay é a hora de desfazer o que o BeginPlay fez.
- SpawnActorDeferred deixa ajustar valores antes do BeginPlay.

## gameplay-framework-gamemode-playercontroller-e-gamestate-na-unreal
- GameMode guarda as regras e só existe no servidor.
- GameState é o placar que todos veem; PlayerState, a ficha de cada jogador.
- PlayerController é a pessoa; o Pawn é o corpo que ela dirige agora.
- GameInstance atravessa a troca de fase.
- Mesmo em jogo de uma pessoa, separar assim evita refazer depois.

## cpp-e-blueprints-juntos
- Um Blueprint pode derivar de uma classe C++: é o arranjo mais comum.
- O C++ guarda a regra; o Blueprint escolhe modelo, som, cor e valores.
- O Blueprint chama o C++ por funções BlueprintCallable.
- O C++ chama o Blueprint por eventos, sem saber o que ele faz.
- Conta pesada ou laço longo fica no C++.

## delegates-e-eventos-na-unreal
- Delegate é uma variável que guarda funções para chamar depois.
- O comum guarda uma função; o multicast guarda várias.
- O dynamic pode ser usado pelo Blueprint, e a função precisa de UFUNCTION.
- Broadcast avisa todos; a ordem entre os inscritos não é garantida.
- Ligações por UObject não seguram o objeto vivo.

## timers-e-tick-na-unreal
- Tick roda a cada quadro; use para o que muda de modo contínuo.
- Multiplique por DeltaTime, ou a velocidade muda com o computador.
- Timer roda em hora marcada, uma vez ou repetindo.
- O timer de um objeto destruído é cancelado sozinho.
- Classe que não usa Tick deve desligá-lo no construtor.

## subsystems-na-unreal
- Subsystem é uma classe que a engine cria sozinha, uma por dono.
- O dono decide quanto ele vive: engine, editor, jogo, mundo ou jogador local.
- Initialize e Deinitialize fazem o papel de ligar e desligar.
- Funciona em Blueprint sem configuração extra.
- Ele não viaja pela rede: cada máquina tem o seu.

## carregar-assets-referencias-fortes-e-fracas-na-unreal
- Referência forte: carregar um carrega o outro, e o outro do outro.
- Referência fraca guarda o endereço do arquivo e não carrega nada.
- RequestAsyncLoad busca sem travar o jogo e avisa quando chegou.
- Size Map e Reference Viewer mostram o que cada arquivo arrasta.

## data-assets-e-data-tables-na-unreal
- Data Asset é um arquivo por coisa: cada arma, cada inimigo.
- Data Table é uma planilha: muitas linhas com as mesmas colunas.
- As duas tiram números do código e deixam o designer mexer.
- A tabela aceita CSV e JSON, e pode ser reimportada.
- Em ambas, aponte para modelos e imagens com referência fraca.

## enhanced-input-na-unreal
- Input Action é o que a pessoa quer fazer: andar, pular.
- Mapping Context liga teclas a ações, e pode ser trocado com o jogo andando.
- Modificadores mudam o valor; gatilhos decidem quando a ação dispara.
- No C++ você liga a ação a uma função com BindAction.
- Nada responde? Quase sempre faltou adicionar o contexto.

## movimento-com-o-character-na-unreal
- Character traz cápsula, malha e um componente de movimento prontos.
- AddMovementInput diz para onde; o componente faz o resto.
- Os ajustes são em centímetros por segundo.
- Ele não usa a simulação de corpo rígido: é movimento controlado.
- Já funciona em rede, com predição.

## colisao-canais-e-traces-na-unreal
- Cada componente tem um tipo e uma resposta para cada tipo.
- As respostas são bloquear, sobrepor e ignorar.
- Entre dois objetos, vale a resposta mais fraca das duas.
- Overlap só avisa se os dois lados ligarem a opção de gerar eventos.
- Trace é um raio que você lança para perguntar o que há no caminho.

## animation-blueprints-e-montagens-na-unreal
- O Animation Blueprint escolhe a pose a cada quadro, conforme variáveis.
- As variáveis vêm de uma classe C++ derivada de UAnimInstance.
- Montagem é a animação que o código manda tocar: golpe, aceno, recarga.
- Sem um nó Slot no gráfico, a montagem toca e ninguém vê.
- Anim Notify avisa o jogo no instante certo da animação.

## gameplay-ability-system-na-unreal
- O componente ASC guarda habilidades, atributos, efeitos e tags de um Actor.
- Atributo tem valor base e valor atual.
- Efeito muda atributo: na hora, por um tempo ou até ser retirado.
- Habilidade confere custo e espera, age e avisa que terminou.
- Compensa em jogos com muitas habilidades; para um pulo e um tiro, é peso.

## gameplay-tags-na-unreal
- Uma tag é um nome com níveis, como Inimigo.Aspirador.Turbo.
- Perguntar por Inimigo.Aspirador encontra também o Turbo.
- O contrário não vale: o geral não responde pelo específico.
- As tags são registradas antes do uso, o que evita erro de digitação.
- Um container guarda várias e responde se tem uma, alguma ou todas.

## behavior-trees-na-unreal
- A árvore decide; a lousa (Blackboard) guarda o que o inimigo sabe.
- Ela reage a mudanças na lousa, sem recalcular tudo a cada quadro.
- Decorator é condição; Service atualiza a lousa de tempos em tempos.
- Observer Aborts interrompe um ramo quando a condição muda.
- Sem a malha de navegação, o inimigo pensa e não sai do lugar.

## statetree-e-mass-na-unreal
- StateTree junta estados com transições e a escolha por ordem de uma árvore.
- Serve para inimigos, portas, missões: qualquer coisa com estados.
- Mass guarda multidões em dados agrupados, sem um Actor por pessoa.
- Os dois se encontram: uma StateTree pode decidir por entidades do Mass.
- Use Mass quando a conta chega a milhares; antes disso, Actors resolvem.

## umg-e-interface-na-unreal
- Um Widget Blueprint é uma tela montada arrastando peças.
- BindWidget liga uma peça da tela a uma variável do C++ pelo nome.
- Atualize quando o dado muda, por evento, e não a cada quadro.
- Menu precisa de foco, mouse visível e volta ao normal ao fechar.
- CommonUI ajuda quando há controle, camadas e vários aparelhos.

## salvar-com-savegame-na-unreal
- Você cria uma classe derivada de USaveGame com os campos do progresso.
- SaveGameToSlot grava na hora; a versão Async grava sem travar.
- Cada arquivo é um slot com nome, e fica em Saved/SaveGames no projeto.
- Guarde valores e nomes, nunca ponteiros para objetos da fase.
- Ponha um número de versão desde o primeiro dia.

## materiais-e-niagara-na-unreal
- Material diz como a superfície reage à luz e é montado em um gráfico.
- Instância é um material com outros valores, sem gerar outro shader.
- Para mudar durante o jogo, crie uma instância dinâmica.
- Niagara é o sistema de partículas: fumaça, faíscas, poeira.
- O C++ mexe nos dois por parâmetros com nome.

## nanite-e-lumen-na-unreal
- Nanite divide o modelo em grupos de triângulos e escolhe o detalhe de cada um.
- Lumen calcula a luz que rebate, sem preparo antes do jogo.
- Os dois pedem placa com DirectX 12 e Shader Model 6.
- Nanite não aceita material transparente nem renderização para VR.
- Desligar e medir é parte do uso: nem todo jogo precisa deles.

## world-partition-na-unreal
- O mapa é um só no editor e dividido em células ao jogar.
- Carregam-se as células perto de cada fonte, que costuma ser o jogador.
- Cada Actor vira um arquivo, e a equipe trabalha junto sem brigar pela fase.
- HLOD põe uma versão leve no lugar do que está longe.
- Um Actor pode ficar sempre carregado se Is Spatially Loaded for desligado.

## replicacao-na-unreal
- O servidor manda: a mudança feita no cliente não sai da máquina dele.
- São três passos: bReplicates, a etiqueta Replicated e uma linha de registro.
- ReplicatedUsing chama uma função no cliente quando o valor chega.
- Só o valor mais recente importa: mudanças intermediárias podem nunca ser vistas.
- Para um acontecimento de momento, use RPC.

## rpcs-e-predicao-de-movimento-na-unreal
- Server: o cliente pede e o servidor executa.
- Client: o servidor chama na máquina do dono; NetMulticast chama em todas.
- Só quem é dono do objeto consegue chamar um Server RPC.
- Reliable garante a entrega e custa mais; não use a cada quadro.
- O Character já anda na hora e aceita a correção do servidor depois.

## profiling-com-unreal-insights
- Comece por stat unit: ele diz se o atraso é do jogo, do desenho ou da placa.
- O Insights grava um arquivo .utrace e mostra cada função em uma linha do tempo.
- TRACE_CPUPROFILER_EVENT_SCOPE dá nome a um trecho seu.
- Meça com o jogo empacotado, em Development ou Test, e não no editor.
- Mude uma coisa por vez e grave de novo.

## testes-automaticos-na-unreal
- Regra pura se testa sem engine, em milésimos.
- Automation Test é o teste escrito em C++ com uma macro.
- Spec organiza os casos como frases.
- Functional Test roda uma fase de verdade e diz se passou.
- Pela linha de comando, a máquina da equipe testa a cada envio.

## erros-comuns-na-unreal
- Leia o primeiro erro da lista; os outros costumam ser consequência.
- Queda que muda de lugar: suspeite de ponteiro sem UPROPERTY.
- Mudou o .h? Feche o editor e compile.
- Os registros em Saved/Logs guardam o que a janela não mostrou.
- Rode com o depurador: ele para na linha exata.

## empacotar-o-jogo-na-unreal
- Empacotar é compilar, preparar os arquivos e juntar tudo em uma pasta.
- O preparo (cook) leva só o que as fases incluídas usam.
- Arquivo chamado pelo nome, em texto, não é encontrado e fica de fora.
- Shipping é a versão do público; Development é a de testar.
- Empacote toda semana, e não na véspera.

## godot-com-cpp-gdextension
- O Godot é uma engine gratuita, de código aberto, com licença MIT.
- O jogo costuma ser escrito em GDScript; o C++ entra onde pesa.
- GDExtension é o encaixe: uma biblioteca que o Godot carrega ao abrir.
- Sua classe aparece no editor como se fosse da casa.
- Uma extensão feita para uma versão costuma servir nas seguintes, não nas anteriores.

## unity-e-plugins-nativos
- Na Unity, o jogo se escreve em C#.
- O C++ entra como plugin nativo: uma biblioteca com funções de C.
- Só passam tipos de tamanho igual dos dois lados.
- Uma chamada com a lista toda custa muito menos que mil chamadas.
- Plugin carregado só é trocado reiniciando o editor.

## o3de-em-jogos
- O3DE é uma engine 3D de código aberto, sem royalty.
- Nasceu da Lumberyard, da Amazon, que vinha da CryEngine.
- Quase tudo é um Gem: um pacote que o projeto liga ou não.
- Componentes conversam por EBus, sem se conhecer.
- Comunidade menor: menos aulas prontas e menos vagas.

## cocos2d-x-e-axmol
- Cocos2d-x foi a escolha de muito jogo 2D de celular.
- Hoje os autores indicam o Cocos Creator a quem começa.
- Axmol é uma continuação da versão 4, feita pela comunidade.
- Tudo é um nó em uma árvore, e ações dão movimento.
- Objeto criado e não pendurado na árvore some no fim do quadro.

## sdl-em-jogos
- A SDL é a base de muito jogo comercial e de muitas engines.
- Você pode entregar o laço a ela: quatro funções, e nada de main.
- Assim o mesmo código serve em celular e navegador.
- Textura é imagem na placa; surface é imagem na memória.
- SDL cuida do sistema; o jogo continua por sua conta.

## sfml-em-jogos
- SFML é uma biblioteca 2D escrita em C++, com classes.
- Você cria um objeto, desenha e ele se limpa sozinho.
- A versão 3 mudou eventos e nomes: cuidado com aula antiga.
- Uma textura precisa viver tanto quanto o sprite que a usa.
- É 2D: para 3D, você escreve o OpenGL.

## raylib-por-dentro
- A raylib é pequena o bastante para ser lida.
- Cada módulo cuida de um assunto, e quase todos usam o rlgl.
- DrawRectangle não desenha na hora: anota.
- As anotações viram um pedido só enquanto a textura não muda.
- Ordenar o que usa a mesma imagem corta pedidos.

## bgfx-e-outras-camadas-graficas
- Cada sistema tem a sua API gráfica preferida.
- Uma camada gráfica esconde isso atrás de um código só.
- Ela não é engine: não traz cena, modelo nem física.
- bgfx guarda os pedidos, ordena por uma chave e só então envia.
- Para aprender, comece por uma API; a camada vem depois.

## entt-ecs-pronto-em-jogos
- A EnTT é um conjunto de peças; o registry é só a mais famosa.
- O dispatcher guarda recados e entrega na hora que você mandar.
- O scheduler encadeia tarefas que duram vários quadros.
- Um group deixa os dados lado a lado, para o laço mais quente.
- Use a peça que falta, sem levar o resto.

## como-escolher-uma-engine
- Comece pelo jogo: 2D ou 3D, e onde ele vai rodar.
- A equipe que existe pesa mais do que a lista de recursos.
- Dê nota com pesos, e escreva os pesos antes das notas.
- Uma semana de protótipo nas duas finalistas vale mais que um mês de vídeos.
- Leia o contrato antes, e guarde uma cópia.

## comparacao-das-engines
- Engine traz editor; biblioteca traz funções.
- Aberta e sem royalty: Godot, O3DE, raylib, SDL, SFML, Axmol.
- Unity cobra por pessoa; Unreal cobra parte da receita alta.
- Onde o C++ é a língua da casa: Unreal, O3DE, Axmol e as bibliotecas.
- Preço e regra mudam: a tabela tem data.

## trocar-de-engine-no-meio-do-projeto
- Trocar custa meses; só motivos grandes pagam.
- Regras, números e arte se salvam; cena, física e tela se refazem.
- Quanto mais regra solta da engine, menos se perde.
- Porte primeiro uma fatia inteira e meça.
- Guarde partidas gravadas: elas dizem se o jogo ficou igual.

## definir-o-escopo-da-engine
- Uma engine se mede pelo jogo que ela precisa rodar, e não pela lista de recursos.
- Entra na engine o que dois jogos seus já repetiram.
- O que fica de fora também se escreve, para ninguém discutir de novo.
- Cada versão termina com um jogo pequeno que roda do começo ao fim.

## estrutura-de-pastas-e-modulos
- Cada módulo é uma pasta e uma biblioteca do CMake.
- Cada pasta separa o que os outros podem ver do que é só dela.
- O jogo mora fora da engine e usa a engine como qualquer cliente.
- Dependência errada vira erro de compilação, e não aviso em reunião.

## nucleo-log-memoria-e-tempo
- O núcleo não desenha nem toca som: ele sustenta quem faz isso.
- O registro diz quem falou, em qual quadro e com que gravidade.
- A arena do quadro empresta memória temporária e a recolhe de uma vez.
- O relógio transforma tempo irregular em passos iguais.
- Os três viajam juntos, por referência, sem variável global.

## camada-de-plataforma-em-jogos
- A engine pede três coisas: ler comandos, mostrar um quadro, dizer as horas.
- Quem cumpre o pedido com SDL fica em um arquivo só.
- A versão sem janela cumpre o mesmo pedido com uma fita de comandos.
- Nada do sistema aparece no cabeçalho.

## gerenciador-de-recursos-com-handles
- O handle tem o lugar na estante e a geração do que está ali.
- O tipo faz parte do handle: um som não entra onde cabe uma imagem.
- Pedir o recurso nunca falha: na dúvida, vem o substituto.
- Recarregar troca o conteúdo, e todos os handles passam a ver o novo.
- Soltar só acontece na hora que a engine escolhe.

## ecs-proprio-em-jogos
- Um ECS de engine tem três peças: o registro, a agenda e a lista do que fazer depois.
- A agenda guarda os sistemas em fases, e a ordem fica escrita em um lugar só.
- Criar e apagar entidades espera o fim da fase, para não mexer na lista que está sendo lida.
- Cada sistema é uma função que recebe o mundo e o tempo.

## abstracao-do-renderizador-em-jogos
- O jogo não chama a placa de vídeo: ele escreve ordens em uma lista.
- A lista é dados, e por isso pode ser ordenada, cortada, contada e gravada.
- Quem executa a lista é o backend, e pode haver mais de um.
- Um backend que pinta na memória permite testar a imagem sem janela.

## render-graph-em-jogos
- Um passe é uma etapa do quadro: sombras, cena, brilho, interface.
- Cada passe declara quais imagens lê e qual escreve.
- Com isso, a engine acha a ordem e corta o que ninguém usa.
- Ela também sabe quando uma imagem deixa de ser necessária, e reaproveita a memória.

## materiais-e-shaders-na-engine
- O shader é o programa; o material é o programa com os botões ajustados.
- Muitos materiais dividem um shader, e a engine compila cada versão uma vez.
- Uma variante é o mesmo texto com partes ligadas ou desligadas.
- Desenhar agrupado por shader e material diminui as trocas na placa.
- Shader com erro vira magenta, e o jogo continua.

## integracao-com-fisica-e-audio
- A física tem a sua cópia das posições: alguém precisa combinar quem manda.
- Corpo dinâmico: a física manda e a cena copia. Corpo guiado: o contrário.
- A batida vira um evento da engine, com nomes da engine.
- O som ouve o evento. A física não sabe que existe som.
- A força da batida decide o volume, e batida fraca não toca.

## scripting-na-engine
- Script é mais um componente, e quem roda os scripts é mais um sistema.
- Cada entidade tem a sua memória; o código do script é um só.
- O script recebe poucas funções, com palavras do jogo.
- Um erro desliga aquele script, diz a linha e deixa o resto andar.

## editor-da-engine
- O editor é um cliente da engine, igual ao jogo.
- Os dois se encontram no arquivo da fase, e em mais nada.
- Toda mudança passa por um comando, e daí saem desfazer, script e testes.
- Jogar dentro do editor roda em uma cópia da cena.
- O jogo entregue não leva uma linha do editor.

## testes-de-uma-engine
- Peça sozinha: rápida, e diz exatamente o que quebrou.
- Partida inteira sem janela: pega o que só aparece quando as peças se juntam.
- Imagem de referência: pega o que nenhum número conta.
- A mesma entrada precisa dar o mesmo resultado, duas vezes.
- Cada defeito consertado deixa um teste para trás.

## documentar-e-versionar-a-engine
- O número de versão tem três partes: quebra, novidade e conserto.
- Função que vai sair primeiro ganha um aviso com a substituta.
- O registro de mudanças é escrito para quem usa, e não para quem fez.
- O melhor manual é um exemplo que compila junto com a engine.

## quando-usar-uma-engine-pronta
- Se o objetivo é lançar um jogo, a resposta quase sempre é uma engine pronta.
- A engine própria compensa quando o jogo depende de algo que as prontas não fazem.
- O custo maior não é escrever: é manter, atualizar e ensinar.
- Aprender é um bom motivo, desde que seja o motivo declarado.

## projeto-jogo-de-terminal
- O jogo inteiro é uma struct com uma função: jogar(tecla).
- A tela é uma cópia desenhada do estado, e nunca o contrário.
- Com a mesma semente e as mesmas teclas, a partida se repete.
- Jogada inválida não gasta o turno.

## projeto-plataforma-2d
- A fase é um desenho de letras: parede, bateria, aspirador, saída.
- Mover um eixo de cada vez resolve quase toda colisão com ladrilhos.
- O pulo aceita um atraso de um décimo de segundo, antes e depois.
- Pisar em cima e encostar de lado são a mesma batida, com respostas diferentes.
- Um robô joga a fase no teste e avisa se ela ficou impossível.

## projeto-roguelike-com-masmorra-gerada
- O mapa vem pronto do gerador; o projeto cuida do que acontece dentro dele.
- Um traço reto do herói até a casa diz se ela é vista.
- O que já foi visto fica no mapa, mesmo fora do alcance dos olhos.
- Uma única busca em largura serve ao inimigo que persegue e à tecla de explorar.

## projeto-tower-defense
- O inimigo guarda um número só: quanto já andou no caminho.
- A torre mira em quem está mais perto da saída.
- Torres, inimigos e ondas são tabelas: mudar o jogo é mudar números.
- Jogar sem tela mostra qual estratégia ganha sempre.

## projeto-renderizador-por-software
- Nenhuma placa de vídeo, nenhuma biblioteca: a imagem é uma lista de cores.
- O modelo vem de um arquivo OBJ, que é texto comum.
- Cada triângulo passa por três contas: lugar no mundo, lugar na câmera, lugar na tela.
- Uma segunda lista guarda a distância de cada ponto, e o mais perto ganha.
- O teste desenha a cena de trás para a frente e exige a mesma imagem.

## projeto-raycaster-ao-estilo-dos-anos-90
- O mundo é um mapa plano de letras. A altura é ilusão.
- Cada coluna da tela solta um raio e pergunta a distância até a parede.
- Parede perto vira risco alto; parede longe, risco baixo.
- Medir a distância em linha reta, e não pelo raio, evita a imagem curva.
- As baterias são figuras chatas, cortadas pela distância de cada coluna.

## projeto-motor-de-fisica-2d
- Parte do motor da prática, que já bate caixas giradas e empilha quatro.
- Uma peneira barata descarta pares distantes antes da conta cara.
- Guardar os empurrões do passo anterior deixa a pilha alta de pé.
- Bola com bola e bola com caixa entram com poucas linhas cada.
- Cada melhoria é medida com e sem ela.

## projeto-terreno-procedural
- Um número, a semente, decide o mundo inteiro. Nada precisa ser guardado.
- O mapa é dividido em pedaços quadrados, feitos só em volta do jogador.
- Pedaço perto tem todos os pontos; pedaço longe tem poucos.
- Uma saia para baixo na borda esconde a fresta entre vizinhos diferentes.
- O teste confere se as bordas casam e se voltar atrás dá o mesmo morro.

## projeto-jogo-multiplayer-com-servidor
- O cliente manda pedidos. Só o servidor move, pontua e sorteia.
- A mesma função de mover roda nos dois lados, e por isso a previsão acerta.
- O servidor aceita um pedido por passo: mandar mais não faz ninguém correr.
- Robôs sem janela jogam a partida inteira no teste.

## projeto-mini-game-engine
- A engine não sabe o que é bateria nem ovelha. Quem sabe é o jogo.
- A fase é um arquivo de texto: nome do molde e lugar.
- Dois jogos diferentes provam que a engine serve para mais de um.
- O mesmo programa roda com janela ou só na memória.

## projeto-jogo-em-unreal-com-cpp
- Escolha um jogo de uma sala só, com começo, meio e fim.
- As regras ficam em um arquivo de C++ comum, que compila sem a Unreal.
- As classes da Unreal só traduzem: encostou, avisa as regras.
- O Blueprint cuida de modelos, cores e números.
- O projeto termina quando roda fora do editor, em outro computador.

## montar-um-portfolio-de-jogos
- Poucos projetos terminados contam mais do que muitos começados.
- Mostre o que combina com a área em que você quer trabalhar.
- O vídeo vem primeiro: quase ninguém baixa o jogo.
- Diga o que foi você que fez, sobretudo em trabalho de equipe.
- Teste o repositório em uma pasta limpa antes de mandar o link.

## o-que-faz-um-desenvolvedor-de-jogos
- Fazer jogos é diferente de jogar.
- Programar é uma das muitas partes.
- A maior parte do tempo é consertar e ajustar.
- Dá para trabalhar em estúdio, sozinho ou fora dos jogos.

## as-areas-gameplay-engine-graficos-rede-ia-e-ferramentas
- Gameplay é a porta mais comum.
- Gráficos e engine pedem mais C++ e mais matemática.
- Ferramentas é a área esquecida que mais ajuda a equipe.
- Comece geral, e afunde depois.

## como-e-uma-equipe-de-jogo
- Primeiro prove que é divertido, e só depois faça muito.
- A fatia pronta mostra um pedaço com a qualidade final.
- Programador trabalha para destravar os outros.
- Combine formatos e nomes antes de produzir cem arquivos.

## entrevistas-para-programador-de-jogos
- Mostre um jogo antes de falar dele.
- Memória e vetores aparecem quase sempre.
- Pense em voz alta.
- Saiba explicar cada linha do seu portfólio.

## game-jams-aprender-com-prazo
- O prazo obriga a cortar.
- Uma ideia, uma ação, uma tela.
- Jogável na primeira noite.
- Durma.

## trabalhar-sem-se-esgotar
- Crunch é hora extra por semanas, e virou costume ruim.
- Cansado, você cria mais defeitos do que conserta.
- O remédio é cortar tarefa, e não dormir menos.
- Pergunte sobre isso na entrevista.

## terminar-um-jogo-cortar-o-escopo
- Jogo grande não acaba; acaba o dinheiro.
- Conte as horas que você tem, e não as que queria ter.
- Corte tipos de coisa, e não pedaços de cada uma.
- Os últimos dez por cento são outra metade.

## publicar-na-steam-em-jogos
- Há uma taxa por jogo, devolvida se ele vender.
- Existem prazos mínimos: comece dois meses antes.
- A página no ar cedo vale mais que o lançamento em si.
- Confira os números no site da Steamworks: eles mudam.

## publicar-no-itch-io-e-em-outras-lojas
- No itch.io, o jogo fica no ar em dez minutos.
- Jogo que abre no navegador tem muito mais gente testando.
- Lojas de celular pedem conta, testes e paciência.
- Consoles exigem contrato e aparelho próprio.

## pagina-da-loja-trailer-e-demo
- A imagem pequena decide o clique.
- O trailer começa no jogo, e não no logotipo.
- Diga o que se faz, em uma frase.
- Ponha a página no ar meses antes.

## preco-modelos-de-receita-e-loot-boxes
- Preço único ainda é o caminho mais claro para quem é pequeno.
- Grátis com compras exige muita gente e manutenção eterna.
- No Brasil, caixas-surpresa pagas são proibidas em jogos para menores.
- Nunca esconda o preço nem as chances.

## classificacao-indicativa-no-brasil
- O selo informa a família; não é censura.
- Nas lojas digitais, um questionário gera a classificação.
- Responda a verdade, pelo pior momento do jogo.
- Mudou o conteúdo, refaça.

## direitos-autorais-licencas-e-marcas
- "Achei na internet" não é licença.
- Anote a origem de cada arquivo no dia em que o usou.
- Combine por escrito de quem é o trabalho.
- Pesquise o nome antes de se apaixonar por ele.

## dados-dos-jogadores-e-lgpd
- O dado que você não guarda não vaza.
- Diga para que serve, em português claro.
- Criança tem regra própria desde março de 2026.
- O jogo deve funcionar mesmo se a pessoa disser não.

## depois-do-lancamento-correcoes-e-comunidade
- Lance em um dia em que você possa trabalhar no seguinte.
- Quedas e progresso perdido vêm antes de tudo.
- Uma correção por vez, testada.
- O jogador acerta no incômodo, e quase sempre erra na solução.

## cheat-sheet-de-cpp
- Página para consultar, e não para ler de uma vez.
- Todo o código daqui compila com C++23.
- Na dúvida entre duas formas, use a primeira.
- Inicie tudo: variável sem valor tem lixo dentro.

## cheat-sheet-da-biblioteca-padrao
- Na dúvida, std::vector.
- Procura por chave? unordered_map.
- Antes de escrever um for, veja se já há um algoritmo.
- Crescer muda tudo de lugar: cuidado com ponteiros.

## cheat-sheet-de-ponteiros-referencias-e-posse
- Pergunte primeiro: quem apaga isto?
- Valor comum antes de qualquer ponteiro.
- unique_ptr para um dono; ponteiro cru só para olhar.
- Não escreva new nem delete no código do dia a dia.

## cheat-sheet-de-cpp-moderno-versao-por-versao
- Sai uma versão a cada três anos.
- C++11 mudou tudo; C++20 foi a segunda grande.
- Código antigo continua compilando.
- Confira o que o seu compilador já tem.

## cheat-sheet-de-erros-do-compilador-e-do-linker
- Conserte o primeiro erro, e compile de novo.
- Compilador reclama da escrita; linker, da peça que falta.
- Undefined reference é coisa do linker.
- Caiu rodando? Ligue o sanitizer antes de pensar.

## cheat-sheet-de-compilador-cmake-e-gdb
- Durante o trabalho: -g -O0 -Wall -Wextra e sanitizers.
- Para medir e entregar: -O2 -DNDEBUG.
- No CMake, pense em alvos.
- No GDB: break, run, bt, print.

## cheat-sheet-de-matematica-para-jogos
- Escalar diz o quanto aponta para o mesmo lado.
- Vetorial diz de que lado está.
- Compare distâncias ao quadrado.
- Ângulos em radianos, sempre.

## cheat-sheet-de-padroes-e-arquitetura-de-jogos
- Comece sem padrão; ponha quando doer.
- O laço do jogo usa passo fixo para a física.
- Composição antes de herança.
- Dados mudam mais que código: ponha números em arquivos.

## cheat-sheet-de-graficos-e-shaders
- Vertex põe no lugar; fragment dá a cor.
- Evite if caro por pixel; step e mix resolvem muito.
- Conta de luz em espaço linear.
- Tela preta? Comece pintando tudo de rosa.

## cheat-sheet-de-unreal-com-cpp
- UPROPERTY em todo ponteiro para UObject guardado.
- Crie com CreateDefaultSubobject, SpawnActor ou NewObject.
- C++ faz a base; Blueprint, os ajustes.
- Mudou o .h? Feche o editor e compile.

## glossario-de-jogos
- Muita palavra inglesa com tradução curta.
- FPS é quadros por segundo, e também um gênero.
- Quadro é desenho; tick é passo da lógica.
- Não sabe? Pergunte no mesmo dia.

## compilacao-em-cpp
- O compilador traduz cada arquivo e confere os tipos. O ligador junta tudo em um programa.
- Dê sempre um valor inicial às variáveis: ler uma sem valor é comportamento indefinido.
- Ligue os avisos do compilador.

## referencias-e-ponteiros
- A referência é um apelido para uma variável que existe. O ponteiro guarda um endereço e pode ser nulo.
- Nunca devolva referência a uma variável local: ela some ao fim da função.
- Para tipos pequenos, como `int`, copiar é simples e barato.

## raii-em-cpp
- O objeto obtém o recurso ao nascer e o libera ao sair de cena.
- Comece por `unique_ptr`, com um só dono. Use `shared_ptr` só se houver vários donos de verdade.
- Dois `shared_ptr` que se apontam nunca são liberados. Use `weak_ptr` em um dos lados.

## particulas-em-cpp
- Um milhão de partículas cai, se empurra e contorna pilares, como água numa represa que se rompe.
- Cinco perigos guiam o desenho: pares demais, memória espalhada, conta de uma em uma, threads brigando e passo grande.
- O projeto usa só a biblioteca padrão do C++23 e grava cada quadro numa imagem BMP.
- No mesmo computador, um passo da versão ingênua leva 2,3 segundos, e o do projeto, 12 milésimos.

## particulas-em-cpp-arquitetura
- Componentes são dados, entidades são linhas e sistemas são funções que varrem as colunas.
- A simulação não desenha, não abre arquivo e não olha o relógio.
- O passo tem tamanho fixo, então o mesmo começo dá sempre o mesmo fim.
- Com um passo quatro vezes maior, a mesma cena explode.

## particulas-em-cpp-tabela
- A memória chega ao processador em pedaços de 64 bytes, nunca em um número só.
- Com colunas, um pedaço traz 16 valores de X. Com objetos, traz pouco mais de uma partícula.
- Apagar uma linha é copiar a última para o lugar dela.
- O compilador descobre a coluna de cada componente antes de o programa rodar.

## particulas-em-cpp-grade
- Comparar todas com todas cresce com o quadrado. Com a grade, cresce na mesma proporção das partículas.
- O quadradinho tem o tamanho do alcance, então bastam ele e os oito em volta.
- A arrumação conta quantas há em cada lugar e depois escreve cada uma direto na posição.
- Vizinhas no mundo viram vizinhas na memória, e isso vale mais do que a própria busca.

## particulas-em-cpp-equipe
- Criar threads a cada laço custa caro. A equipe nasce uma vez e fica de prontidão.
- Uma barreira dá a largada e outra espera a chegada.
- Cada thread pega o próximo pedaço livre, e quem acaba antes trabalha mais.
- Duas threads podem pintar o mesmo pixel sem corrida, usando acesso atômico.

## particulas-em-cpp-oito-por-vez
- SIMD é uma instrução que faz a mesma conta em vários números ao mesmo tempo.
- O compilador só junta as contas quando o laço tem tamanho conhecido e nenhum desvio.
- O if vira escolha de valor: as que estão longe somam zero.
- A primeira tentativa ficou mais lenta do que não usar SIMD, e a segunda, cerca de três vezes mais rápida.

## particulas-em-cpp-desempenho
- Um milhão de objetos espalhados: 10 ms para somar um número em cada. Em colunas: 0,14 ms.
- A versão ingênua leva 0,15 segundo por passo com a memória arrumada e 2,3 segundos com ela misturada.
- O SIMD deixa o passo quase três vezes mais rápido em uma thread.
- Oito threads rendem perto de quatro vezes, porque a memória é uma só para todas.

## particulas-em-cpp-testes-e-entrega
- Ninguém sabe de cabeça onde a partícula 812 deve estar. Mas sabemos o que nunca pode acontecer.
- Com 1 ou com 8 threads, o mundo final tem de ser igual até o último bit.
- Os vigias do compilador acham memória inválida e corrida entre threads.
- A entrega é um arquivo de 3 MB que não depende de nada instalado.
