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
