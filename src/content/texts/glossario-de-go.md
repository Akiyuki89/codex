> [!definicao]
>
> Leu uma palavra estranha numa revisão de código ou numa vaga? Procure aqui. Uma frase para se situar, e o link para entender de verdade.

## O projeto

| Palavra | Quer dizer |
| --- | --- |
| **Pacote** (*package*) | Uma pasta de arquivos Go que trabalham juntos. [Pacotes](/conceitos/pacotes-no-go) |
| **Módulo** (*module*) | O projeto inteiro, com nome e versão, descrito no `go.mod`. [Módulos](/conceitos/modulos-e-go-mod) |
| **Exportado** | Nome com letra maiúscula: outros pacotes enxergam |
| **`internal`** | Pasta que só o próprio projeto pode importar. [Estrutura](/conceitos/estrutura-de-projeto-go) |
| **Toolchain** | O conjunto do Go: compilador, formatador, testes, numa certa versão |
| **Workspace** | Vários módulos trabalhados juntos. [Workspaces](/conceitos/workspaces-no-go) |
| **Vendor** | Pasta com uma cópia das dependências dentro do projeto |
| **Build tag** | Linha que diz em que situação o arquivo entra na compilação. [Build tags](/conceitos/build-tags-no-go) |

## Valores e tipos

| Palavra | Quer dizer |
| --- | --- |
| **Valor zero** (*zero value*) | O que a variável tem antes de você pôr algo: `0`, `""`, `false`, `nil` |
| **`nil`** | “Nada aqui”, para ponteiros, slices, maps, channels, funções e interfaces |
| **Slice** | Uma janela para uma fileira de itens. [Slices](/conceitos/arrays-e-slices-no-go) |
| **Capacidade** (*cap*) | Quantos itens cabem antes de o slice precisar mudar de lugar. [len e cap](/conceitos/len-cap-e-append) |
| **Rune** | O número de um caractere Unicode. [Textos](/conceitos/strings-bytes-e-runes) |
| **Struct** | Uma ficha com campos. [Structs](/conceitos/structs-no-go) |
| **Tag** | O texto entre crases depois de um campo, lido por pacotes como o `json`. [Tags](/conceitos/tags-de-struct) |
| **Ponteiro** | O endereço de um valor. [Ponteiros](/conceitos/ponteiros-no-go) |
| **Sombra** (*shadowing*) | Uma variável nova que esconde outra de mesmo nome. [Escopo](/conceitos/escopo-e-sombra-no-go) |
| **`iota`** | O contador das constantes. [Constantes](/conceitos/constantes-e-iota) |

## Métodos e interfaces

| Palavra | Quer dizer |
| --- | --- |
| **Receptor** (*receiver*) | O valor a que o método pertence, escrito antes do nome. [Métodos](/conceitos/metodos-no-go) |
| **Interface** | Uma lista de métodos. Quem os tem, serve. [Interfaces](/conceitos/interfaces-no-go) |
| **`any`** | A interface sem exigência: aceita qualquer valor |
| **Embutir** (*embedding*) | Pôr um tipo dentro do outro e ganhar os métodos dele. [Embedding](/conceitos/embedding-no-go) |
| **Type assertion** | Perguntar “aqui dentro há um X?”. [Type switch](/conceitos/type-assertion-e-type-switch) |
| **Conjunto de métodos** (*method set*) | Os métodos que um tipo tem na hora de cumprir uma interface |

## Erros

| Palavra | Quer dizer |
| --- | --- |
| **Embrulhar** (*wrap*) | Acrescentar contexto sem perder o erro original, com `%w`. [Embrulhar](/conceitos/embrulhar-erros-no-go) |
| **Erro sentinela** | Um valor de erro fixo, que se compara: `io.EOF`. [errors.Is](/conceitos/errors-is-as-e-astype) |
| **Panic** | A parada de emergência. [Panic](/conceitos/panic-e-recover) |
| **`defer`** | “Faça isto ao sair da função”. [Defer](/conceitos/defer-no-go) |

## Generics

| Palavra | Quer dizer |
| --- | --- |
| **Parâmetro de tipo** | O tipo que quem chama escolhe: o `T` em `Primeiro[T any]`. [Generics](/conceitos/funcoes-genericas-no-go) |
| **Restrição** (*constraint*) | O que se exige desse tipo. [Restrições](/conceitos/restricoes-de-tipo-no-go) |
| **Inferência** | O compilador descobre o `T` sozinho. [Inferência](/conceitos/inferencia-de-tipos-no-go) |
| **Iterador** | Uma função que entrega um item por vez ao `for range`. [Iteradores](/conceitos/iteradores-no-go) |

## Concorrência

| Palavra | Quer dizer |
| --- | --- |
| **Goroutine** | Uma tarefa que anda ao lado das outras, muito barata. [Goroutines](/conceitos/goroutines) |
| **Channel** | O tubo por onde goroutines trocam valores. [Channels](/conceitos/channels-no-go) |
| **Buffer** | Quantos valores cabem no tubo sem ninguém do outro lado. [Buffer](/conceitos/channels-com-buffer-e-fechamento) |
| **Context** | O aviso de “pare”, com prazo, passado de função em função. [Context](/conceitos/context-no-go) |
| **Mutex** | A chave do banheiro: um por vez. [Mutex](/conceitos/mutex-e-rwmutex) |
| **Corrida de dados** (*data race*) | Dois mexem no mesmo valor ao mesmo tempo, sem combinar. [Data race](/conceitos/data-race-no-go) |
| **Deadlock** | Todos esperando por todos, para sempre. [Deadlock](/conceitos/deadlock-no-go) |
| **Vazamento** (*leak*) | Goroutine que nunca termina. [Vazamento](/conceitos/vazamento-de-goroutines) |
| **Worker pool** | Um número fixo de ajudantes numa fila. [Worker pool](/conceitos/worker-pool-no-go) |
| **Fan-out e fan-in** | Repartir o trabalho, e juntar os resultados. [Fan-out](/conceitos/fan-out-e-fan-in-no-go) |

## Web e dados

| Palavra | Quer dizer |
| --- | --- |
| **Handler** | Quem responde a um pedido HTTP. [Handlers](/conceitos/handlers-no-go) |
| **Mux** | A recepção, que escolhe o handler pela rota. [Rotas](/conceitos/rotas-no-go) |
| **Middleware** | Uma camada em volta do handler: registro, login. [Middlewares](/conceitos/middlewares-no-go) |
| **Marshal e unmarshal** | Transformar um valor em JSON, e o contrário. [JSON](/conceitos/json-no-go) |
| **Driver** | A peça que ensina o `database/sql` a falar com um banco. [database/sql](/conceitos/database-sql-no-go) |
| **Pool** | O conjunto de conexões prontas, reaproveitadas |

## Desempenho e ferramentas

| Palavra | Quer dizer |
| --- | --- |
| **Pilha e heap** | A mesa de trabalho e o depósito da memória. [Escape analysis](/conceitos/escape-analysis-no-go) |
| **Alocação** | Um pedido de espaço no depósito. O coletor terá de recolher depois |
| **Coletor de lixo** (*GC*) | Quem recolhe a memória que ninguém mais usa. [GC](/conceitos/coletor-de-lixo-do-go) |
| **`GOMAXPROCS`** | Quantas goroutines rodam ao mesmo tempo. [Scheduler](/conceitos/scheduler-do-go) |
| **Inlining** | Copiar o corpo da função para onde ela é chamada. [Inlining](/conceitos/inlining-no-go) |
| **Perfil** (*profile*) | O registro de onde o programa gasta tempo ou memória. [pprof](/conceitos/pprof-no-go) |
| **PGO** | Compilar de novo usando esse registro. [PGO](/conceitos/pgo-no-go) |
| **Fuzzing** | Testar com entradas inventadas pela máquina. [Fuzzing](/conceitos/fuzzing-no-go) |
| **Golden file** | O arquivo com a resposta certa, para comparar. [Golden files](/conceitos/golden-files-no-go) |
| **cgo** | A ponte para código em C. [cgo](/conceitos/cgo-e-unsafe) |

## Frases que você vai ouvir

| Frase | O que a pessoa quer dizer |
| --- | --- |
| “Isso não é **idiomático**” | Funciona, mas quem escreve Go faria de outro jeito |
| “Aceite interfaces, devolva structs” | Peça só os métodos que usa, e entregue o tipo completo. [Desenho](/conceitos/desenho-de-interfaces-no-go) |
| “Uma pequena cópia é melhor que uma pequena dependência” | Copie dez linhas em vez de trazer uma biblioteca por elas |
| “Dividam memória se comunicando” | Passe o valor por um channel, em vez de dois mexerem nele |
| “Deixe o valor zero ser útil” | Faça o tipo funcionar sem precisar de um construtor |
| “Isso **escapa**” | A variável foi parar no depósito, e custa mais |

> [!atencao] Em inglês na busca, em português na conversa
>
> Para achar uma resposta na internet, procure pelo nome em inglês, com a palavra *golang* do lado: “golang shadowing”. O nome da linguagem sozinho é uma palavra comum demais.
