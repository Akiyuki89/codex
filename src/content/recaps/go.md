## o-que-e-go
- Go é uma linguagem compilada, criada no Google e aberta ao público em 2009.
- Tem só 25 palavras reservadas, e um jeito único de formatar o código.
- O programa vira um arquivo só, que roda sem instalar nada na máquina de destino.
- Brilha em servidores, ferramentas de terminal e infraestrutura.

## instalar-o-go
- O instalador oficial está em go.dev/dl, para Windows, macOS e Linux.
- O comando go version mostra se a instalação deu certo.
- O gopls é o ajudante que completa código e aponta erros dentro do editor.
- Se o terminal não acha o comando go, falta a pasta dele no PATH.

## primeiro-programa-em-go
- Todo arquivo começa dizendo a qual pacote pertence.
- O pacote main, com a função main, vira um programa executável.
- O import traz ferramentas prontas, e import sem uso é erro.
- A chave que abre um bloco fica na mesma linha do comando.

## go-run-build-e-fmt
- go run compila e executa na hora, sem deixar arquivo na pasta.
- go build gera o executável, pronto para copiar.
- go fmt arruma o formato, sempre do mesmo jeito para todo mundo.
- go install põe o programa na pasta de ferramentas da sua conta.

## erros-do-compilador-go
- A mensagem segue sempre a ordem arquivo, linha, coluna e motivo.
- Comece pelo primeiro erro: os outros podem ser consequência dele.
- Variável sem uso e import sem uso são erros, e não avisos.
- undefined costuma ser nome errado, letra maiúscula trocada ou import faltando.

## pacotes-no-go
- Um pacote é uma pasta com arquivos Go que trabalham juntos.
- Nome que começa com maiúscula pode ser usado de fora do pacote.
- Nome que começa com minúscula só existe dentro do pacote.
- O caminho do import é o nome do módulo mais o caminho da pasta.

## modulos-e-go-mod
- Módulo é o projeto inteiro: uma pasta com o arquivo go.mod na raiz.
- go mod init cria o arquivo e dá o nome ao projeto.
- O nome costuma ser o endereço do repositório, mas pode ser qualquer um.
- A linha go diz a versão mínima do Go que o projeto exige.

## dependencias-no-go
- go get acrescenta ou atualiza uma dependência.
- go mod tidy acerta a lista: põe o que falta e tira o que sobra.
- O go.sum guarda a impressão digital de cada peça, para ninguém trocar o conteúdo.
- go doc mostra a documentação no terminal, e pkg.go.dev mostra no navegador.

## variaveis-no-go
- Com dois-pontos e igual, você cria a variável e o Go descobre o tipo.
- Com var, você cria a variável sem dar valor, ou escolhe o tipo.
- Variável sem valor nunca tem lixo: ela nasce com o valor zero do tipo.
- Repetir a declaração dentro de um bloco cria outra variável com o mesmo nome.

## tipos-basicos-do-go
- Os do dia a dia são int, float64, string e bool.
- O Go não mistura tipos: a conversão é sempre escrita por você.
- Dividir dois inteiros joga fora a parte quebrada.
- Entre texto e número, use o pacote strconv.

## constantes-e-iota
- const cria um valor que ninguém consegue trocar depois.
- iota é um contador que sobe a cada linha do bloco de constantes.
- type cria um tipo seu, e o Go não o mistura com os outros.
- Comece a lista em 1 quando o zero deve significar não informado.

## fmt-no-go
- Println escreve valores separados por espaço e pula a linha.
- Printf usa um molde com buracos chamados verbos.
- Sprintf devolve o texto pronto em vez de mostrar na tela.
- Na dúvida, use o verbo v, e o v com mais para ver os nomes dos campos.

## if-e-switch-no-go
- A condição não leva parênteses, e as chaves são obrigatórias.
- O if pode criar uma variável que só existe dentro dele.
- O switch para sozinho no primeiro caso que combina.
- Um switch sem valor substitui uma fila de else if.

## for-e-range-no-go
- Go tem um laço só, o for, que faz o papel de todos os outros.
- range percorre números, listas, maps, textos e channels.
- O valor que o range entrega é uma cópia do item.
- break sai do laço, e continue pula para a próxima volta.

## defer-no-go
- defer marca uma chamada para rodar quando a função terminar.
- Ela roda em qualquer saída: return, erro ou panic.
- Vários defers rodam do último para o primeiro.
- Os argumentos são calculados na hora do defer, e não na hora da saída.

## funcoes-no-go
- O tipo vem depois do nome, tanto nos parâmetros quanto no retorno.
- Uma função pode devolver vários valores, e o último costuma ser o erro.
- Reticências no último parâmetro aceitam qualquer quantidade de valores.
- Os argumentos são sempre copiados para dentro da função.

## closures-no-go
- Função anônima é escrita no lugar em que será usada.
- Closure é a função que lembra das variáveis de onde foi criada.
- Ela guarda a própria variável, e não uma cópia do valor.
- É a base de middlewares, opções e goroutines.

## jogo-de-adivinhacao-em-go
- O jogo sorteia um número e dá pistas até você acertar.
- bufio.Scanner lê uma linha por vez do teclado.
- strconv.Atoi transforma o texto digitado em número.
- Separar a regra numa função deixa o jogo fácil de testar.

## arrays-e-slices-no-go
- Array tem tamanho fixo, que faz parte do tipo.
- Slice é a lista do dia a dia, e cresce com append.
- A primeira posição é a zero, e a última é len menos um.
- O corte com dois-pontos inclui o começo e não inclui o fim.

## len-cap-e-append
- Um slice guarda três coisas: onde começa, quantos itens tem e quantos cabem.
- len é quantos itens há, e cap é quantos cabem antes de mudar de lugar.
- Quando não cabe mais, append cria um array maior e copia tudo.
- Se você sabe o tamanho final, reserve com make.

## slices-compartilhados
- Cortar um slice não copia nada: os dois olham para os mesmos itens.
- Atribuir um slice a outra variável também não copia os itens.
- append num pedaço pode escrever por cima do vizinho.
- Para ter uma cópia de verdade, use slices.Clone.

## maps-no-go
- Map guarda pares de chave e valor, e acha pela chave.
- Ler uma chave que não existe devolve o valor zero, sem erro.
- O segundo retorno, chamado ok, diz se a chave estava lá.
- A ordem do range é sorteada: ordene as chaves se precisar.

## strings-bytes-e-runes
- Uma string é uma sequência de bytes que ninguém altera.
- Letras com acento ocupam mais de um byte.
- Rune é o número que representa um caractere.
- range num texto entrega runes, e colchetes entregam bytes.

## pacote-strings-no-go
- O pacote strings traz as operações comuns com texto.
- Nenhuma delas altera o original: todas devolvem um texto novo.
- Cut é o melhor jeito de separar em antes e depois.
- Para montar texto num laço, use strings.Builder.

## pacotes-slices-e-maps
- Procure em slices antes de escrever um laço para lista.
- Sort ordena no lugar, e SortFunc recebe o seu critério.
- cmp.Or junta critérios de desempate numa linha.
- Pilha e fila se fazem com um slice comum.

## structs-no-go
- Struct é uma ficha com campos de tipos diferentes.
- Escreva os nomes dos campos ao criar, para não depender da ordem.
- Atribuir uma struct a outra variável copia a ficha inteira.
- Structs iguais podem ser comparadas com dois sinais de igual.

## ponteiros-no-go
- Ponteiro guarda o endereço de um valor, e não o valor.
- O sinal e-comercial pega o endereço, e o asterisco vai até ele.
- Use para alterar algo de quem chamou ou para evitar cópias grandes.
- Um ponteiro nil não aponta para nada, e usá-lo derruba o programa.

## new-e-make
- make serve só para slice, map e channel, e devolve o valor pronto.
- new cria um valor e devolve o endereço dele.
- Desde o Go 1.26, new aceita um valor inicial.
- Para struct, o costume é usar e-comercial com as chaves.

## tags-de-struct
- A tag é um texto entre crases depois do tipo do campo.
- O compilador ignora: quem lê é outro pacote, como o de JSON.
- O formato é nome, dois-pontos e valor entre aspas duplas.
- Campo com inicial minúscula fica invisível para esses pacotes.

## metodos-no-go
- Método é uma função com um receptor antes do nome.
- Receptor por valor trabalha numa cópia.
- Receptor por ponteiro mexe no original.
- Se um método do tipo precisa de ponteiro, use ponteiro em todos.

## embedding-no-go
- Embutir é pôr um tipo dentro de uma struct sem dar nome ao campo.
- Os campos e métodos da peça embutida ficam à mão, na struct de fora.
- Não é herança: a peça de dentro não conhece a de fora.
- Prefira um campo com nome quando só quer usar a peça por dentro.

## interfaces-no-go
- Interface é uma lista de métodos que um tipo precisa ter.
- O tipo não declara nada: se tem os métodos, já serve.
- Quem recebe uma interface aceita qualquer tipo que sirva.
- O compilador confere o encaixe na hora em que você usa.

## type-assertion-e-type-switch
- any é uma interface sem métodos: aceita qualquer valor.
- Type assertion recupera o tipo concreto que está na caixa.
- Sempre peça o segundo retorno, para não derrubar o programa.
- Type switch testa vários tipos de uma vez.

## io-reader-e-io-writer
- Reader é qualquer coisa de onde se lê bytes.
- Writer é qualquer coisa onde se escreve bytes.
- io.Copy liga um no outro, sem carregar tudo na memória.
- O fim da leitura chega como o erro io.EOF, que não é uma falha.

## interface-com-nil
- Uma interface guarda duas coisas: o tipo e o valor.
- Ela só é nil quando as duas estão vazias.
- Um ponteiro nil dentro de uma interface faz a interface não ser nil.
- Devolva a palavra nil, e nunca uma variável de ponteiro que pode estar nil.

## desenho-de-interfaces-no-go
- Quanto menor a interface, mais tipos servem nela.
- Declare a interface no pacote que usa, e não no que implementa.
- Receba interfaces e devolva tipos concretos.
- Não crie interface antes de ter dois usos de verdade.

## o-tipo-error
- Funções que podem falhar devolvem um error no último retorno.
- nil quer dizer que deu tudo certo.
- Confira o erro antes de usar o outro resultado.
- error é uma interface com um método só, chamado Error.

## embrulhar-erros-no-go
- Ao devolver um erro, conte o que você estava tentando fazer.
- O verbo w guarda o erro original dentro do novo.
- Com v no lugar de w, sobra só o texto.
- Trate o erro uma vez só: ou registra, ou devolve.

## erros-proprios-no-go
- Erro sentinela é uma variável com nome, para um caso conhecido.
- Tipo de erro é uma struct, para quando há dados a carregar.
- Os nomes começam com Err, e os tipos terminam com Error ou Erro.
- Exporte só os erros a que alguém vai reagir.

## errors-is-as-e-astype
- errors.Is pergunta se um erro conhecido está em alguma camada.
- errors.AsType procura um tipo de erro e devolve ele pronto para usar.
- errors.Join junta vários erros num só.
- Comparar com dois iguais só enxerga a camada de fora.

## panic-e-recover
- panic interrompe a função e vai desfazendo a pilha até derrubar o programa.
- Ele é para defeitos do código, e não para problemas esperados.
- recover só funciona dentro de uma função chamada por defer.
- Um panic numa goroutine sem recover derruba o programa inteiro.

## funcoes-genericas-no-go
- Generics deixam um tipo ser parâmetro da função.
- O parâmetro de tipo vai entre colchetes, depois do nome.
- Na chamada, o Go costuma descobrir o tipo sozinho.
- Use quando a lógica é idêntica e só o tipo muda.

## restricoes-de-tipo-no-go
- A restrição diz quais tipos servem e, com isso, o que você pode fazer com eles.
- any aceita tudo, e por isso não deixa nem comparar.
- comparable libera o igual, e cmp.Ordered libera menor e maior.
- O til aceita também os tipos criados a partir daquele.

## tipos-e-metodos-genericos-no-go
- Um tipo genérico leva o parâmetro entre colchetes, depois do nome.
- Ao usar, você diz o tipo do conteúdo.
- Desde o Go 1.27, um método pode ter parâmetros de tipo só dele.
- Interfaces continuam sem métodos genéricos.

## iteradores-no-go
- Um iterador é uma função que chama yield para cada item.
- O corpo do for vira a função yield, sem você ver.
- Se yield devolve false, o laço parou, e o iterador deve sair.
- iter.Seq entrega um valor por volta, e iter.Seq2 entrega dois.

## goroutines
- A palavra go antes de uma chamada manda um ajudante fazer aquilo.
- Goroutines são leves: um programa pode ter milhares.
- Quando a main termina, todas param, mesmo no meio do serviço.
- Concorrência é organizar várias tarefas. Paralelismo é executar várias no mesmo instante.

## channels-no-go
- Channel leva valores de uma goroutine para outra, com segurança.
- A seta mostra para onde o valor vai.
- Sem buffer, quem envia espera alguém receber.
- Prefira passar o dado pela esteira a deixar os dois mexerem nele.

## channels-com-buffer-e-fechamento
- Com buffer, quem envia só espera quando as vagas acabam.
- Fechar o channel avisa que não haverá mais valores.
- O range num channel percorre até ele fechar.
- Só quem envia fecha, e fecha uma vez.

## select-no-go
- select espera vários channels e segue pelo primeiro que ficar pronto.
- Com dois prontos, a escolha é sorteada.
- Com default, ele não espera.
- É assim que se põe prazo e cancelamento numa espera.

## waitgroup-no-go
- WaitGroup espera um grupo de goroutines terminar.
- O método Go, do Go 1.25, dispara e conta de uma vez.
- A forma antiga usa Add antes de disparar e Done dentro.
- Ele só espera: não junta resultados nem erros.

## mutex-e-rwmutex
- Mutex deixa uma goroutine por vez mexer num dado.
- Trave, mexa e destrave o mais cedo possível, com defer.
- RWMutex deixa muitos lerem juntos, mas só um escrever.
- Guarde a trava na mesma struct do dado que ela protege.

## atomic-once-e-pool
- Atomic soma e troca um valor num passo só, sem trava.
- OnceValue roda uma função uma única vez e guarda o resultado.
- Pool reaproveita objetos temporários para aliviar o coletor de lixo.
- sync.Map serve para casos raros: comece com map e Mutex.

## data-race-no-go
- Há corrida quando duas goroutines usam o mesmo dado, uma delas escreve, e nada as coordena.
- O resultado muda de uma execução para outra, sem aviso.
- A opção -race mostra as duas linhas que se atropelaram.
- Ele só acusa o que de fato aconteceu naquela execução.

## deadlock-no-go
- Deadlock é uma espera em círculo, que nunca termina.
- O Go acusa quando todas as goroutines estão paradas.
- Se só algumas travam, ele não percebe, e o programa segue mancando.
- Pegar as travas sempre na mesma ordem evita o caso mais comum.

## context-no-go
- O context leva um aviso de parada e um prazo de função em função.
- Ele é sempre o primeiro parâmetro, com o nome ctx.
- Cancelar o de cima cancela todos os que nasceram dele.
- Quem trabalha precisa escutar: o aviso não interrompe ninguém à força.

## errgroup-no-go
- errgroup espera todos e devolve o primeiro erro.
- Com WithContext, uma falha cancela as outras tarefas.
- SetLimit define quantas rodam ao mesmo tempo.
- Fica no módulo golang.org/x/sync, da equipe do Go.

## worker-pool-no-go
- Um worker pool tem um número fixo de goroutines lendo da mesma fila.
- Ele protege o que está do outro lado: banco, API, disco.
- Fechar a fila faz os ajudantes irem embora sozinhos.
- Para casos curtos, um channel com vagas já limita.

## pipeline-no-go
- Pipeline liga etapas por channels: a saída de uma é a entrada da outra.
- As etapas trabalham ao mesmo tempo, em itens diferentes.
- Cada etapa fecha a própria saída quando a entrada acaba.
- Todas escutam o context, para poder parar no meio.

## vazamento-de-goroutines
- Uma goroutine parada para sempre nunca é recolhida, nem o que ela segura.
- Quase sempre ela espera num channel que ninguém mais usa.
- O Go 1.27 traz um perfil que lista as goroutines vazadas.
- Toda goroutine precisa de um fim combinado antes de nascer.

## io-e-bufio
- bufio.Scanner lê linha por linha sem carregar o arquivo inteiro.
- Depois do laço, confira o Err do Scanner.
- bufio.Writer junta escritas pequenas numa grande.
- Sem Flush, o que ficou no carrinho não chega ao destino.

## arquivos-no-go
- ReadFile e WriteFile resolvem arquivos pequenos em uma linha.
- Para os grandes, use Open ou Create e feche com defer.
- filepath.Join monta o caminho certo em cada sistema.
- os.Root impede que um nome malicioso saia da pasta.

## json-no-go
- Marshal transforma um valor Go em JSON, e Unmarshal faz o contrário.
- Só campos com inicial maiúscula participam.
- Campo que falta no JSON fica com o valor zero, sem erro.
- Para arquivo ou rede, use Encoder e Decoder.

## json-v2-no-go
- O pacote v2 faz parte da biblioteca padrão desde o Go 1.27.
- Lista vazia sai como lista vazia, e não como null.
- Chave repetida no JSON vira erro, e nomes diferenciam maiúsculas.
- O pacote antigo continua funcionando, e ninguém é obrigado a trocar.

## time-no-go
- time.Time é um ponto no tempo, e time.Duration é uma distância.
- O formato é escrito com uma data de exemplo, sempre a mesma.
- Guarde em UTC e converta para o fuso só ao mostrar.
- Ticker repete uma ação a cada intervalo.

## uuid-e-aleatorio-no-go
- O pacote uuid entrou na biblioteca padrão no Go 1.27.
- UUID v7 começa pela hora, e por isso fica em ordem no banco.
- math/rand/v2 serve para sorteio, jogo e teste.
- Senha, token e chave pedem crypto/rand, sempre.

## flag-no-go
- O pacote flag lê opções como menos porta e o valor.
- Cada flag tem nome, valor padrão e uma frase de ajuda.
- Chame flag.Parse antes de usar os valores.
- O que sobra depois das flags sai em flag.Args.

## slog-no-go
- slog registra uma mensagem fixa e os dados em campos separados.
- TextHandler é bom de ler, e JSONHandler é bom de procurar.
- Níveis separam detalhe, rotina, aviso e erro.
- Use With para pôr o mesmo campo em várias linhas.

## embed-no-go
- A diretiva go:embed copia arquivos para dentro do executável ao compilar.
- Um arquivo cabe numa string ou numa lista de bytes.
- Vários arquivos ficam num embed.FS, que é uma pasta só de leitura.
- Mudou o arquivo? Precisa compilar de novo.

## handlers-no-go
- Um handler recebe o pedido e escreve a resposta.
- Cada pedido roda na sua própria goroutine.
- Escreva cabeçalhos primeiro, depois o status e por fim o corpo.
- Depois de responder um erro, saia com return.

## rotas-no-go
- O ServeMux entende método, caminho e parâmetros entre chaves.
- PathValue devolve o que veio no lugar da chave.
- A rota mais específica vence, e a ordem de cadastro não importa.
- Método errado num caminho que existe recebe 405 sozinho.

## middlewares-no-go
- Middleware recebe um handler e devolve outro, com algo a mais.
- Ele pode agir antes, depois ou impedir a passagem.
- A ordem importa: o primeiro a ser chamado é o de fora.
- Dado do pedido segue adiante pelo context.

## timeouts-e-encerramento-gracioso
- O servidor padrão não tem prazo nenhum: configure o seu.
- ReadHeaderTimeout é o mínimo que todo servidor precisa.
- Shutdown para de aceitar gente nova e espera quem está dentro.
- O sinal de parada chega por signal.NotifyContext.

## api-rest-em-go
- REST usa o método HTTP como verbo e o endereço como substantivo.
- Duas funções pequenas cuidam de escrever e de ler JSON.
- Cada situação tem o seu status, e o corpo do erro tem formato fixo.
- Um limite de tamanho no corpo evita que alguém encha a memória.

## validacao-de-entrada-no-go
- Todo dado que vem de fora é suspeito até ser conferido.
- Ler o JSON garante o formato, e validar garante o sentido.
- Devolva todos os problemas juntos, com o nome do campo.
- Um método na struct resolve a maioria dos casos sem biblioteca.

## seguranca-de-api-em-go
- Senha se guarda com uma função lenta e com sal, nunca em texto.
- Token se gera com crypto/rand e se compara em tempo constante.
- O http.CrossOriginProtection barra pedidos vindos de outro site.
- Um limite por cliente segura quem tenta mil senhas por minuto.

## cliente-http-no-go
- O cliente padrão não tem prazo: crie o seu, com Timeout.
- Crie um cliente só e reaproveite em todo o programa.
- Feche sempre o corpo da resposta.
- Status 404 ou 500 não é erro para o Go: confira você mesmo.

## html-template-no-go
- O template é um HTML com lacunas entre chaves duplas.
- O ponto é o dado que está em mãos naquele momento.
- O html/template neutraliza texto perigoso sozinho.
- Prepare os templates uma vez, na partida do programa.

## frameworks-web-no-go
- Comece com net/http: desde o Go 1.22, ele tem rotas com parâmetros.
- Chi acrescenta grupos e middlewares sem mudar a forma dos handlers.
- Gin e Echo trazem um pacote completo, com um contexto próprio.
- Fiber usa outro motor HTTP e não conversa direto com o ecossistema do net/http.

## grpc-em-go
- O contrato fica num arquivo proto, e o código sai dele.
- O servidor implementa uma interface gerada.
- O cliente chama um método comum, com context e erro.
- Os erros têm códigos próprios, do pacote status.

## database-sql-no-go
- database/sql é a parte comum, e o driver é o tradutor de cada banco.
- sql.DB é um conjunto de conexões, e não uma conexão.
- sql.Open não conecta: use PingContext para conferir.
- Defina o máximo de conexões abertas em todo serviço.

## consultas-no-go
- QueryRow lê uma linha, Query lê várias, e Exec não devolve linhas.
- Valor vai sempre como parâmetro, e nunca colado no texto.
- Depois do laço, confira rows.Err.
- Passe o context: se o cliente sai, a consulta para.

## transacoes-no-go
- Uma transação agrupa comandos: ou todos valem, ou nenhum.
- defer tx.Rollback logo depois do Begin cobre todas as saídas.
- Dentro dela, use tx, e nunca db.
- Seja rápido: enquanto ela dura, uma conexão fica ocupada.

## migracoes-no-go
- Cada mudança no banco é um arquivo numerado, que não se altera depois.
- Uma tabela guarda quais já rodaram.
- Com embed, os arquivos viajam dentro do executável.
- Mude em passos que funcionem com o código velho e com o novo.

## sql-sqlc-ou-orm-no-go
- SQL direto dá controle total, com mais linhas escritas à mão.
- sqlc lê o seu SQL e gera as funções Go, conferidas ao compilar.
- ORM escreve o SQL por você e esconde o que acontece.
- Dá para misturar: gerado para o comum, direto para o difícil.

## testes-em-go
- O teste fica ao lado do código, num arquivo terminado em _test.go.
- A função começa com Test e recebe um ponteiro para testing.T.
- Errorf marca a falha e continua, e Fatalf para aquele teste.
- go test guarda resultados e só repete o que mudou.

## testes-em-tabela-no-go
- Os casos ficam numa lista de structs, e o laço roda todos.
- t.Run dá nome a cada caso e o isola dos outros.
- Caso novo é uma linha nova na tabela.
- t.Parallel roda casos ao mesmo tempo, quando são independentes.

## cobertura-e-ajudantes-de-teste
- A cobertura mostra quais linhas os testes executaram.
- Linha executada não é linha conferida.
- t.Helper faz a falha apontar para quem chamou.
- TempDir, Cleanup e Setenv desfazem tudo no fim do teste.

## dubles-de-teste-no-go
- Dublê é uma versão simples de uma peça cara, usada só no teste.
- Uma interface pequena permite a troca.
- Uma struct com um map já serve de banco falso.
- Dublê não prova que a peça verdadeira funciona.

## httptest-no-go
- NewRecorder grava a resposta de um handler, sem rede.
- NewServer sobe um servidor de verdade, em porta livre.
- Teste passando pelas rotas, e não chamando o handler direto.
- Confira o status, o corpo e o cabeçalho que o cliente usa.

## synctest-no-go
- Dentro da bolha, o relógio só anda quando todos estão esperando.
- Um teste de cinco minutos termina em milissegundos.
- synctest.Wait espera todas as goroutines da bolha ficarem paradas.
- Goroutine presa no fim da bolha faz o teste falhar.

## fuzzing-no-go
- No fuzzing, a ferramenta cria as entradas, e você escreve a regra que nunca pode falhar.
- Ele parte de exemplos seus e vai modificando.
- A entrada que quebrou fica guardada num arquivo e vira teste comum.
- É ótimo para quem lê, converte ou corta texto vindo de fora.

## go-vet-e-go-fix
- go vet acha enganos prováveis que o compilador deixa passar.
- go test já roda uma parte do vet sozinho.
- go fix troca construções antigas pelas atuais, sem mudar o resultado.
- Ele respeita a versão do Go escrita no go.mod.

## linters-e-govulncheck
- staticcheck vai mais fundo que o vet, com poucos alarmes falsos.
- golangci-lint reúne dezenas de verificadores num comando.
- govulncheck avisa só das falhas que o seu código alcança.
- Comece com poucas regras e aumente aos poucos.

## depurar-no-go
- O Delve é o depurador do Go, usado também por trás dos editores.
- Ponto de parada congela o programa numa linha.
- Com ele, dá para ver variáveis, a pilha e as goroutines.
- Um teste que reproduz o defeito é o melhor lugar para depurar.

## benchmarks-no-go
- Benchmark repete a função até ter uma medida estável.
- b.Loop cuida da contagem e do relógio.
- O resultado traz tempo, bytes e alocações por operação.
- Compare sempre várias rodadas, com benchstat.

## pprof-no-go
- O perfil é uma amostra: a cada instante, anota qual função está rodando.
- Há perfis de CPU, de memória, de goroutines, de trava e de bloqueio.
- Num servidor, um import e uma porta interna bastam.
- flat é o tempo da própria função; cum inclui quem ela chama.

## trace-no-go
- O pprof soma; o trace mostra a ordem no tempo.
- Ele revela esperas, goroutines em fila e pouco paralelismo.
- Tarefas e regiões dão nome às partes do seu código.
- O FlightRecorder guarda só os últimos segundos e salva quando algo dá errado.

## escape-analysis-no-go
- Na pilha, o espaço é devolvido sozinho quando a função acaba.
- No heap, quem limpa é o coletor de lixo.
- O compilador decide, olhando se o valor pode ser usado depois da função.
- Você não precisa escolher, e o programa está certo nos dois casos.

## coletor-de-lixo-do-go
- O coletor acha a memória que ninguém mais alcança e a devolve.
- Ele trabalha junto com o programa, com pausas muito curtas.
- GOGC decide de quanto em quanto ele passa.
- GOMEMLIMIT avisa qual é o teto do contêiner.

## scheduler-do-go
- O Go distribui muitas goroutines em poucas threads.
- GOMAXPROCS é quantas podem rodar ao mesmo tempo.
- Desde o 1.25, ele respeita o limite de CPU do contêiner.
- Goroutine que espera rede não ocupa o processador.

## otimizacoes-no-go
- Sem medida, otimizar é chute.
- Os maiores ganhos vêm de fazer menos trabalho, e não de truques.
- Pedir memória uma vez só resolve muitos casos.
- Com um perfil real, o compilador otimiza o que é mais usado.

## estrutura-de-projeto-go
- Projeto pequeno: um main.go e mais dois ou três arquivos na raiz.
- cmd guarda os executáveis, um por pasta.
- internal é fechado para quem está de fora, e o compilador faz valer.
- Divida por assunto do negócio, e não por tipo de arquivo.

## injecao-de-dependencia-no-go
- Injetar é receber por parâmetro, no construtor.
- Quem usa declara uma interface pequena com o que precisa.
- O main monta tudo, num lugar só.
- O teste entrega uma versão de mentira.

## configuracao-no-go
- O que muda de um lugar para outro fica fora do código.
- Leia tudo uma vez, na partida, para uma struct.
- Confira cedo e mostre todos os problemas de uma vez.
- Senha nunca vai para o Git nem para o registro.

## opcoes-funcionais-no-go
- O Go não tem parâmetro opcional nem valor padrão.
- Uma struct de configuração resolve a maioria dos casos.
- Opção funcional é uma função que muda um campo.
- Acrescentar uma opção nova não quebra quem já usa.

## versionamento-de-modulos-go
- Os três números dizem: quebrou, acrescentou, corrigiu.
- Publicar é criar uma tag no Git.
- A partir da v2, o número entra no caminho do import.
- O go.sum garante que ninguém trocou o conteúdo.

## workspaces-no-go
- O go.work junta módulos que estão no seu computador.
- A mudança num deles vale na hora para o outro.
- Dispensa mexer no go.mod com replace.
- Costuma ficar fora do Git.

## cross-compile-no-go
- GOOS escolhe o sistema, e GOARCH, o processador.
- Não precisa ter a outra máquina nem instalar nada a mais.
- Com CGO_ENABLED=0, o executável não depende de biblioteca do sistema.
- A versão pode ser gravada na hora de compilar.

## build-tags-no-go
- Uma linha no topo diz quando o arquivo entra.
- O final do nome, como _windows.go, faz o mesmo sem escrever nada.
- Servem para sistema, processador e etiquetas suas.
- Separar os testes demorados é o uso mais comum.

## docker-minimo-para-go
- Duas etapas: uma compila, a outra só leva o executável.
- O resultado tem uns 15 MB, em vez de mais de 1 GB.
- Imagem sem sistema tem menos o que atacar e o que atualizar.
- Copie o go.mod antes do código, para aproveitar o cache.

## health-checks-em-go
- Vivo quer dizer: o processo responde. Se não, reinicie.
- Pronto quer dizer: pode receber pedidos. Se não, desvie.
- Banco fora do ar é motivo para não estar pronto, e nunca para reiniciar.
- Ao encerrar, avise primeiro que não está mais pronto.

## opentelemetry-em-go
- Um trace é a viagem de um pedido; cada trecho é um span.
- O context leva o número da viagem de função em função.
- otelhttp cria os spans de HTTP e passa o número adiante.
- Métricas são contas: quantos, quanto tempo.

## reflexao-no-go
- Com reflect, o código trabalha com tipos que ele não conhece.
- É assim que o pacote de JSON descobre os seus campos.
- O preço é mais lentidão e erros que só aparecem rodando.
- Antes dela, tente interface e generics.

## go-generate-e-go-tool
- go generate roda os comandos que você anotou no código.
- go get -tool registra uma ferramenta no go.mod.
- go tool a executa, sempre na versão registrada.
- O código gerado vai para o Git, e ninguém o edita à mão.

## cgo-e-unsafe
- cgo chama funções escritas em C.
- Com ele, a compilação fica mais lenta e menos portátil.
- unsafe lê a memória sem a proteção dos tipos.
- unsafe.Sizeof é inofensivo e ajuda a entender structs.

## webassembly-com-go
- WebAssembly é um formato que navegadores e servidores sabem executar.
- No navegador, o pacote syscall/js conversa com a página.
- Fora dele, o alvo é wasip1.
- O arquivo tem alguns MB: pese isso antes de levar para uma página.

## projeto-cli-em-go
- main só chama run, e run devolve um erro.
- Os subcomandos ficam num switch.
- O arquivo é trocado de uma vez, para nunca ficar pela metade.
- Como run recebe a saída por parâmetro, o teste lê o que foi impresso.

## projeto-api-rest-em-go
- O banco fica numa peça, o HTTP em outra, e o main junta as duas.
- Os erros do banco viram status HTTP num lugar só.
- O teste usa o banco de verdade, na memória, sem rede.
- O servidor tem prazos, registro e encerramento com calma.

## projeto-processador-de-tarefas-em-go
- Um número fixo de ajudantes, para não derrubar quem atende.
- Falha passageira ganha nova tentativa, com espera cada vez maior.
- Falha definitiva não é repetida.
- Ao cancelar, ninguém começa tarefa nova, e o relatório sai mesmo assim.

## projeto-grpc-observavel-em-go
- O interceptor é o middleware do gRPC.
- Uma opção no servidor e outra no cliente ligam o rastreio.
- O gRPC tem um serviço de saúde pronto.
- Com bufconn, o teste usa o gRPC inteiro sem abrir porta.

## cheat-sheet-de-go
- Cada bloco é curto e roda como está.
- Use a busca da página para achar a construção.
- Os links levam à explicação com calma.

## cheat-sheet-do-comando-go
- Os comandos estão agrupados pelo que você quer fazer.
- `./...` quer dizer “este pacote e todos abaixo”.
- go help mostra a ajuda de qualquer um.

## comentarios-e-documentacao-no-go
- O comentário colado acima de um nome é a documentação dele, sem ferramenta extra.
- A primeira frase começa com o próprio nome e diz o que ele faz.
- O comando go doc mostra o manual no terminal, da biblioteca padrão e do seu código.
- Um nome entre colchetes no comentário vira link para aquele nome.

## escopo-e-sombra-no-go
- Um nome vale das chaves em que nasceu para dentro.
- Criar o mesmo nome num bloco interno faz sombra no de fora, e o Go permite.
- O caso que mais machuca é o err que nasce de novo dentro de um if.
- Cada volta do for tem a sua própria variável desde o Go 1.22.

## conversoes-e-strconv-no-go
- Entre números, a conversão é explícita e nunca falha: ela corta o que não cabe.
- De texto para número pode falhar, e por isso volta um erro junto.
- Itoa e Atoi cuidam do int; as funções Parse e Format cuidam do resto.
- string(n) não escreve o número: devolve a letra que tem aquele código.

## operadores-no-go
- Divisão entre inteiros descarta o resto; o operador % devolve só ele.
- && e || param assim que a resposta está decidida.
- Os operadores de bit tratam o número como uma fileira de interruptores.
- Não há operador ternário nem potência: use if e math.Pow.

## ordenacao-no-go
- slices.Sort resolve números e textos; slices.SortFunc aceita o seu critério.
- A função de comparar devolve negativo, zero ou positivo.
- SortStableFunc mantém a ordem de chegada dos empatados.
- Textos com acento pedem um comparador do idioma, do módulo x/text.

## heap-e-listas-no-go
- O heap entrega sempre o item mais urgente, sem ordenar a lista inteira.
- Você ensina o heap com cinco métodos: Len, Less, Swap, Push e Pop.
- Chame heap.Push e heap.Pop, nunca os métodos direto.
- A lista encadeada serve para mover itens no meio; para o resto, slice.

## metodos-como-valores-no-go
- Sem os parênteses, ana.Saudar é uma função que já sabe quem é a Ana.
- Com o nome do tipo na frente, Pessoa.Saudar pede a pessoa como primeiro argumento.
- O receptor por valor é copiado no momento em que você guarda o método.
- Um tipo função também pode ter métodos, e assim cumprir uma interface.

## stringer-no-go
- Quem tem o método String() string escolhe como aparece no Println.
- O fmt procura esse método sozinho, pela interface fmt.Stringer.
- Para o JSON e as chaves de map, o método é MarshalText.
- Imprimir a si mesmo dentro do String dá uma volta sem fim.

## tipos-fechados-no-go
- Quando cada opção tem dados diferentes, uma struct para cada uma evita campos vazios.
- Um método com letra minúscula na interface impede que outros pacotes a cumpram.
- O type switch trata cada opção e já entrega os dados certos.
- O compilador não avisa se faltou um caso: ponha um default que grita.

## menos-if-err-no-go
- A repetição costuma indicar que falta uma função no meio do caminho.
- Um tipo pode guardar o primeiro erro e ignorar os passos seguintes.
- Passos iguais cabem numa lista percorrida por um for.
- Nenhuma dessas formas esconde o erro: todas o devolvem no fim.

## erros-em-goroutines-no-go
- O retorno de uma função chamada com go é jogado fora, com erro e tudo.
- Quem quer a notícia cria um caminho: channel, posição num slice ou errgroup.
- Um panic numa goroutine derruba o programa inteiro.
- O recover só vale na mesma goroutine em que o panic aconteceu.

## erros-em-apis-no-go
- O miolo do programa devolve erros seus, sem saber o que é HTTP.
- Um único ponto traduz cada erro para um status.
- O erro inesperado vira 500 com uma frase neutra, e o detalhe vai para o registro.
- O formato problem+json dá aos clientes um corpo de erro padronizado.

## inferencia-de-tipos-no-go
- O Go deduz os tipos olhando os argumentos que você passou.
- Se o tipo só aparece no retorno, não há pista: escreva entre colchetes.
- Tipos genéricos, como Caixa[T], sempre pedem os colchetes; uma função que cria a caixa os dispensa.
- O par S ~[]E, E any aceita uma lista com nome próprio e devolve o mesmo tipo.

## estruturas-genericas-no-go
- Um conjunto é um map cujas chaves são os itens e cujos valores não ocupam nada.
- Um cache LRU junta um map, para achar, e uma lista, para saber quem é o mais antigo.
- A restrição comparable é exigida porque os itens viram chave de map.
- Diga na documentação se a estrutura pode ser usada por várias goroutines.

## restricoes-avancadas-no-go
- Uma restrição pode ter parâmetro e falar do próprio tipo que está sendo restringido.
- Desde o Go 1.26, um tipo genérico pode citar a si mesmo nos próprios colchetes.
- Quando o método é por ponteiro, use dois parâmetros: o tipo e o ponteiro dele.
- Se a assinatura ficou difícil de ler, uma interface comum talvez resolva.

## filtrar-mapear-e-reduzir-no-go
- Filtrar escolhe, mapear transforma e reduzir junta tudo num valor só.
- A biblioteca padrão não traz essas três; cada uma cabe em poucas linhas.
- Com iteradores, os itens passam um a um, sem listas no meio do caminho.
- Um for com if costuma ser mais claro quando há uma ou duas etapas.

## iter-pull-no-go
- No range, o iterador empurra os itens; com iter.Pull, você puxa.
- Ele devolve duas funções: next, que dá o próximo, e stop, que encerra.
- Sirva-se dele para andar em dois iteradores ao mesmo tempo.
- Escreva defer stop() logo depois, ou a limpeza do iterador pode não acontecer.

## sync-cond-no-go
- O Cond junta uma trava e uma lista de quem está dormindo.
- Wait solta a trava enquanto dorme e a pega de volta ao acordar.
- Confira a condição num for, porque acordar não garante que ela valha.
- Para avisar uma única vez, fechar um channel costuma ser melhor.

## valores-no-context-go
- O context carrega dados que acompanham o pedido, como o número dele e quem o fez.
- A chave é um tipo só seu, com letra minúscula, para ninguém colidir.
- Duas funções, uma que põe e outra que lê, escondem a chave do resto do código.
- O que a função precisa para trabalhar é parâmetro, e não valor escondido.

## semaforo-no-go
- Semáforo é um contador de vagas: entra quem encontra lugar, e os outros esperam.
- Com vagas iguais, um channel com buffer basta.
- O semaphore.Weighted aceita pesos: tarefa pesada ocupa mais vagas.
- Adquirir recebe um context, e por isso a espera pode ter prazo.

## rate-limiting-no-go
- O limitador guarda fichas num balde, que recebe novas num ritmo constante.
- O ritmo é a média permitida; o tamanho do balde é a folga para rajadas.
- Allow recusa na hora, Wait espera a vez, Reserve diz quanto falta.
- Quem recebe pedidos usa Allow; quem faz pedidos a outros usa Wait.

## fan-out-e-fan-in-no-go
- Fan-out é repartir uma fila entre vários ajudantes; fan-in é juntar as saídas numa só.
- Para juntar channels, uma goroutine por entrada e um WaitGroup que fecha a saída.
- Para manter a ordem, cada resposta vai para a posição da sua pergunta.
- Para ficar com a primeira, dispare todas e cancele o resto.

## singleflight-no-go
- Pedidos com a mesma chave, ao mesmo tempo, dividem uma única execução.
- Não é cache: assim que a resposta chega, o próximo pedido busca de novo.
- Fica bem na frente de um cache, no momento em que um item vence.
- O erro também é dividido entre todos os que esperavam.

## csv-no-go
- O pacote encoding/csv entende aspas e vírgulas dentro do campo; o strings.Split não.
- Read devolve uma linha por vez, e io.EOF no fim.
- Todo campo chega como texto: converter e conferir é com você.
- Ao gravar, chame Flush e depois Error.

## regexp-no-go
- Uma expressão regular descreve a forma do texto que você procura.
- Compile uma vez, numa variável do pacote, e use quantas vezes quiser.
- Parênteses separam os pedaços que você quer extrair.
- O tempo cresce em linha reta com o texto: não há padrão que trave o servidor.

## text-template-no-go
- O modelo é um texto comum, com ações entre chaves duplas.
- O ponto é o dado do momento, e muda dentro de um range.
- Os traços junto das chaves comem os espaços e as linhas em branco.
- Para HTML, use html/template: o de texto não protege contra código malicioso.

## os-exec-no-go
- Cada argumento vai separado: não há shell no meio, e por isso não há injeção.
- Output traz a saída; o ExitError traz o código e o que o programa reclamou.
- CommandContext encerra o programa quando o prazo acaba.
- Nada de barra vertical, asterisco ou til: quem entende isso é o shell.

## sinais-no-go
- Um sinal é um aviso curto que o sistema manda a um programa.
- Sem tratamento, Ctrl+C e SIGTERM encerram na hora, sem rodar os defers.
- signal.NotifyContext transforma o sinal no cancelamento de um context.
- SIGKILL não se ouve: por isso o encerramento precisa ser rápido.

## tcp-e-udp-no-go
- TCP é uma conversa: chega tudo, em ordem, ou você fica sabendo que caiu.
- UDP é um bilhete: chega rápido, ou não chega, e ninguém avisa.
- No servidor, um Accept em laço e uma goroutine por conexão.
- TCP entrega bytes, não mensagens: você decide onde uma termina.

## criptografia-no-go
- O hash mostra se algo mudou; ele não esconde nada nem prova quem mandou.
- O HMAC prova que veio de alguém com a mesma chave.
- O AES-GCM esconde o conteúdo e percebe se mexeram nele.
- A assinatura prova o autor a quem só tem a chave pública.

## paginacao-no-go
- Toda lista precisa de um limite, mesmo que hoje ela seja curta.
- Por número de página, itens novos fazem a lista andar, e alguém se repete.
- Por cursor, o cliente diz qual foi o último que viu, e a lista continua dali.
- Peça um item a mais do que vai mostrar: se ele vier, há próxima página.

## upload-de-arquivos-no-go
- Ponha um limite no corpo antes de ler qualquer coisa.
- Leia em fluxo com MultipartReader, da rede direto para o destino.
- Descubra o tipo pelos primeiros bytes, e não pelo que o cliente declarou.
- O nome do arquivo é do cliente: guarde-o como texto e invente outro para o disco.

## openapi-no-go
- OpenAPI é um arquivo que descreve cada rota, o que entra e o que sai.
- Com o contrato primeiro, a ferramenta gera a interface que o seu servidor cumpre.
- Mudou o contrato, o código que ficou para trás não compila.
- Com o código primeiro, o arquivo é gerado a partir dos seus tipos.

## cookies-e-sessoes-no-go
- O cookie leva só um número sorteado; os dados ficam no servidor.
- HttpOnly, Secure e SameSite são os três atributos que não podem faltar.
- Sair é apagar a sessão no servidor, e não só o cookie.
- Ao entrar, sorteie um número novo; nunca aproveite o que já veio.

## jwt-no-go
- O JWT leva os dados do usuário e uma assinatura que prova que ninguém mexeu.
- Os dados não são secretos: qualquer pessoa com o token consegue ler.
- Ao conferir, diga qual algoritmo, qual emissor e qual destino você aceita.
- Um token emitido vale até vencer; por isso, prazos curtos.

## cors-no-go
- CORS é uma regra do navegador; o curl e outros servidores não ligam para ela.
- A permissão vai em cabeçalhos da resposta, um deles com a origem liberada.
- Antes de certos pedidos, o navegador manda um OPTIONS para perguntar.
- Compare a origem com uma lista exata, e nunca devolva qualquer uma.

## sse-no-go
- No SSE, a página abre um pedido comum, e o servidor vai mandando avisos por ele.
- É de mão única: do servidor para a página.
- Depois de cada aviso, chame Flush, ou ele fica preso no rascunho.
- O navegador reconecta sozinho e diz qual foi o último aviso que viu.

## websocket-no-go
- O WebSocket começa como um pedido HTTP e vira uma conversa de duas mãos.
- Cada conexão tem um laço que lê; escrever pode ser feito por várias goroutines.
- A origem é conferida ao aceitar, porque o navegador não barra WebSocket com CORS.
- Escreva sempre com prazo, para um cliente lento não segurar o servidor.

## tipos-proprios-no-banco-go
- NULL não cabe num string nem num int: receba com sql.Null ou com ponteiro.
- O método Value diz como o seu tipo é gravado; o método Scan, como é lido.
- Um tipo com os dois se usa nas consultas como se fosse um int.
- Uma coluna JSON é um caso desses: Value monta, Scan desmonta.

## insercao-em-lote-no-go
- O que demora num laço de inserts é a ida e volta, uma por linha.
- Uma transação com um comando preparado já corta boa parte do custo.
- Várias linhas no mesmo INSERT diminuem as viagens, até o limite de parâmetros.
- Lotes de tamanho fixo deixam o progresso visível e o erro pequeno.

## pgx-no-go
- O pgxpool cuida das conexões, com um teto que você define.
- CollectRows transforma as linhas em structs, sem o laço de Scan.
- CopyFrom carrega milhares de linhas numa viagem.
- O erro do banco traz um código, como 23505 para valor repetido.

## redis-no-go
- O Redis guarda pares de chave e valor na memória, à disposição de todas as cópias.
- Chave que não existe volta como redis.Nil, que é ausência, e não defeito.
- Toda entrada de cache tem prazo de validade.
- Se o Redis cair, o serviço deve seguir mais devagar, e não parar.

## mocks-gerados-no-go
- A ferramenta lê a sua interface e escreve um tipo que a cumpre.
- No teste, você preenche só as funções que o caso usa.
- O dublê anota as chamadas, com os argumentos de cada uma.
- Para interfaces de um ou dois métodos, escrever à mão continua melhor.

## golden-files-no-go
- A resposta certa fica num arquivo, na pasta testdata.
- O teste gera a saída e compara com o arquivo guardado.
- Uma opção do teste, como -update, regrava os arquivos quando a mudança é de propósito.
- O que varia, como data e id, precisa ser fixado antes de comparar.

## testes-com-banco-no-go
- SQL só se testa com o banco que vai rodá-lo.
- Cada teste trabalha numa transação que termina em Rollback, e nada fica.
- Quando o código abre a própria transação, dê a cada teste um banco copiado de um modelo.
- O Testcontainers sobe o banco num contêiner; uma variável de ambiente também serve.

## testes-de-integracao-no-go
- O teste de integração confere o encaixe entre peças que já passaram sozinhas.
- Compile o executável uma vez e fale com ele como um usuário falaria.
- Espere o programa ficar pronto perguntando, e nunca dormindo um tempo fixo.
- Separe os lentos com testing.Short ou com uma etiqueta de compilação.

## alinhamento-de-structs-no-go
- Cada tipo só pode começar em certos endereços, e sobram buracos entre os campos.
- Pôr os campos maiores primeiro costuma eliminar os buracos.
- O ganho só importa quando há milhões daquela struct na memória.
- A ferramenta fieldalignment aponta as structs que podem encolher.

## inlining-no-go
- O compilador copia funções pequenas para dentro de quem chama.
- Isso poupa a chamada e abre caminho para outras melhorias.
- Cada acesso a um slice é conferido, a não ser quando ele prova que cabe.
- A opção -gcflags=-m mostra as decisões, linha por linha.

## pgo-no-go
- Um perfil de CPU colhido em produção conta quais funções são mais usadas.
- Guardado como default.pgo na pasta do main, ele entra no go build sozinho.
- Funções quentes ganham um orçamento bem maior para serem embutidas.
- O perfil envelhece devagar; renove a cada tantas versões.

## arquitetura-hexagonal-em-go
- O núcleo guarda as regras e não importa banco, HTTP nem framework.
- As portas são interfaces pequenas, escritas dentro do núcleo.
- Os adaptadores ficam em volta e cumprem ou chamam essas portas.
- A direção dos imports é a prova: todos apontam para o centro.

## repositorios-em-go
- O repositório guarda e busca coisas do negócio, e esconde o SQL.
- Os métodos têm nome de pergunta do negócio, e não de tabela.
- Quando duas gravações precisam andar juntas, uma função abre a transação.
- Um repositório genérico para tudo costuma atrapalhar mais do que ajuda.

## eventos-internos-em-go
- Um evento conta algo que já aconteceu, com nome no passado.
- Quem publica não sabe quem escuta, e assim os módulos não se importam.
- Comece entregando na hora e em ordem; é mais fácil de entender e testar.
- O que não pode se perder vai para uma tabela, na mesma transação.

## mensageria-com-nats-em-go
- Um servidor de mensagens fica no meio: quem envia não espera quem recebe.
- No NATS comum, o recado só chega a quem está ouvindo naquele momento.
- Com o JetStream, o recado fica guardado até alguém confirmar que tratou.
- A mesma mensagem pode voltar, e por isso o tratamento precisa aguentar repetição.

## ci-para-projetos-go
- A máquina repete, a cada mudança, o que você deveria rodar antes de enviar.
- O que é rápido vem primeiro, para a má notícia chegar cedo.
- Teste com -race e -shuffle=on, que pegam o que o uso normal esconde.
- Escreva os comandos num script, para rodar igual no seu computador.

## goreleaser-no-go
- Lançar uma versão é compilar para vários alvos, compactar, somar e publicar.
- O GoReleaser faz isso a partir de um arquivo de configuração.
- Ensaie no seu computador com --snapshot, que não publica nada.
- A versão vem da etiqueta do Git, e entra no executável ao compilar.

## assinatura-e-sbom-no-go
- Todo executável Go já carrega a lista dos módulos usados nele.
- Com -trimpath e a mesma versão do Go, o mesmo código gera os mesmos bytes.
- O SBOM é essa lista num formato que outras ferramentas leem.
- A atestação prova em qual servidor e de qual commit o arquivo saiu.

## prometheus-em-go
- O serviço expõe os números em /metrics, e o Prometheus passa para buscar.
- Contador só sobe, medidor sobe e desce, histograma mostra a distribuição.
- Use a rota cadastrada como etiqueta, e nunca o endereço com o id.
- Quatro medidas bastam para começar: pedidos, erros, demora e ocupação.

## ast-no-go
- AST é a árvore que representa a estrutura de um programa.
- go/parser lê o arquivo, e ast.Inspect passeia por cada peça.
- go/types acrescenta o significado: de que tipo e de que pacote é cada nome.
- O go/analysis transforma a sua regra numa ferramenta que roda com o go vet.

## assembly-no-go
- Assembly é o nome legível das instruções do processador.
- go tool objdump mostra as instruções ao lado da linha de Go.
- Ler ajuda a achar conferências que o compilador não conseguiu tirar.
- Para somar vários números de uma vez, há o pacote simd, ainda experimental.

## plugins-no-go
- Comece registrando as extensões ao compilar, como fazem os drivers de banco.
- O pacote plugin carrega código em funcionamento, com muitas exigências.
- Um processo separado aceita qualquer linguagem e não derruba o seu.
- WebAssembly roda código de terceiros dentro de uma cerca.

## weak-e-unique-no-go
- unique.Make devolve um cartão pequeno que representa um valor.
- Dois cartões iguais significam valores iguais, e comparar é instantâneo.
- Um ponteiro fraco lembra onde algo está, sem segurá-lo na memória.
- runtime.AddCleanup roda uma função depois que o objeto se foi.

## projeto-monitor-de-sites-em-go
- Uma goroutine por site, cada uma com o seu relógio.
- Só avisa quando a situação muda, e depois de duas falhas seguidas.
- Toda visita tem prazo, para um site travado não prender o vigia.
- O tempo é testado com synctest, sem esperar de verdade.

## projeto-chat-em-go
- Cada pessoa tem uma fila só dela e uma goroutine que a esvazia.
- Quem fala com todos nunca espera: fila cheia encerra aquela conexão.
- Quem entra recebe as últimas mensagens.
- Ao desligar, o servidor se despede de cada um.

## glossario-de-go
- As palavras estão agrupadas por assunto, do básico ao avançado.
- Cada uma tem uma frase e o link para a explicação completa.
- O nome em inglês é o que aparece na documentação.

## coletor-de-logs-em-go
- O coletor recebe lotes de linhas, grava em disco, conta por minuto e responde a buscas.
- A resposta 200 é uma promessa: as linhas já estão no disco.
- Cinco perigos guiam o desenho: enxurrada, disco lento, queda, contagem sem fim e busca pesada.
- O programa usa só a biblioteca padrão do Go e vira um arquivo de 7 MB.

## coletor-de-logs-em-go-arquitetura
- O pacote registro não conhece disco, rede nem goroutine.
- Em Go, a interface fica no pacote que precisa dela, e não no que a implementa.
- A camada HTTP só traduz: pedido vira chamada, e erro vira status.
- O main é o único que conhece todos os pacotes.

## coletor-de-logs-em-go-fila
- Um channel com 256 lugares funciona como um conjunto de vagas.
- O corpo do pedido só é lido depois que há vaga, e por isso a memória tem teto.
- Uma goroutine grava todos os lotes que esperavam com uma única ida ao disco.
- Sem vaga em 200 milésimos de segundo, o cliente ouve 429 e tenta depois.

## coletor-de-logs-em-go-janelas
- O anel tem 60 casas, uma por minuto, e a casa velha é reaproveitada.
- Cada lote é somado sozinho e entra na conta geral com uma trava só.
- Acima de 5.000 séries, os nomes novos caem em "outros", para a memória não crescer sem fim.
- Uma linha com data no futuro é recusada, porque ocuparia o lugar do minuto atual.

## coletor-de-logs-em-go-disco
- Cada lote vai para o disco com tamanho e conferência, e por isso meio lote é reconhecido.
- Write entrega ao sistema operacional, e só o Sync espera o disco.
- Depois de um Sync que falhou, o diário para: tentar de novo pode mentir.
- Segmentos permitem apagar o que é velho sem reescrever nada.

## coletor-de-logs-em-go-consulta
- A busca descarta segmentos e lotes inteiros só pelo horário.
- Cada núcleo lê um segmento, do mais novo para o mais velho.
- Olhar os bytes antes de interpretar o JSON custou doze vezes menos por linha.
- Quem fecha a página cancela a busca pelo context.

## coletor-de-logs-em-go-desempenho
- As duas versões só respondem depois do Sync, então a comparação é justa.
- Com lotes pequenos, gravar em grupo rendeu cerca de trinta vezes ou mais.
- Com lotes grandes, o ganho foi de quatro a seis vezes.
- A memória do projeto é maior que a da versão ingênua, e isso é parte do preço.

## coletor-de-logs-em-go-testes-e-entrega
- O teste principal mata o processo com clientes no meio do envio e confere as linhas confirmadas.
- Outro teste corta um lote no meio e exige que só ele suma.
- O detector de corrida roda junto e aponta acesso sem trava.
- A entrega é um binário estático e um arquivo do systemd com limites.
