> [!definicao]
>
> Folha **completa** de quem **cuida** do servidor: conexão, configuração, medição, disco, clientes e permissões. Réplica e cluster têm [folha própria](/conceitos/comandos-de-cluster-no-redis).

> [!analogia] A prancheta do Beto
>
> São as coisas que só o **dono** faz: ver quem está no balcão, ler o **medidor de luz**, mudar uma **regra da casa**, tirar **foto do quadro**, dar e tomar **crachás**. Um cliente nunca deveria chegar perto dessa prancheta.

## Conectar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `PING` | Ver se responde | `PING` |
| `ECHO` | Devolver o texto enviado | `ECHO oi` |
| `HELLO` | Ver o servidor e escolher o protocolo, 2 ou 3 | `HELLO 2` |
| `AUTH` | Entrar com usuário e senha | `AUTH duda senha-dela` |
| `SELECT` | Trocar de banco numerado | `SELECT 0` |
| `RESET` | Deixar a conexão como nova, sem fechar | `RESET` |
| `QUIT` | Fechar; descontinuado, feche a conexão | `QUIT` |

## Ver a situação

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `INFO` | Tudo sobre o servidor, por seção | `INFO stats` |
| `DBSIZE` | Contar as chaves deste banco | `DBSIZE` |
| `TIME` | Hora do servidor: segundos e microssegundos | `TIME` |
| `MONITOR` | Ver todos os comandos passando; pesa | `MONITOR` |
| `LOLWUT` | Um desenho e a versão; brincadeira dos autores | `LOLWUT VERSION 5` |

Seções do `INFO`: `server`, `clients`, `memory`, `persistence`, `stats`, `replication`, `cpu`, `commandstats`, `latencystats`, `cluster`, `keyspace`, `modules`, `errorstats`. Sem nome, vêm as principais; `everything` traz todas.

## Configuração

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `CONFIG GET` | Ver opções; aceita padrão | `CONFIG GET maxmemory*` |
| `CONFIG SET` | Mudar na hora, uma ou várias | `CONFIG SET maxmemory 200mb maxmemory-policy allkeys-lru` |
| `CONFIG REWRITE` | Gravar o que mudou no `redis.conf` | `CONFIG REWRITE` |
| `CONFIG RESETSTAT` | Zerar os contadores do `INFO` | `CONFIG RESETSTAT` |

## O que está lento

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SLOWLOG GET` | Ver os comandos que demoraram | `SLOWLOG GET 10` |
| `SLOWLOG LEN` | Contar | `SLOWLOG LEN` |
| `SLOWLOG RESET` | Limpar | `SLOWLOG RESET` |
| `LATENCY DOCTOR` | Diagnóstico em texto, com conselhos | `LATENCY DOCTOR` |
| `LATENCY LATEST` | Último e maior atraso de cada tipo | `LATENCY LATEST` |
| `LATENCY HISTORY` | Atrasos de um tipo, com a hora | `LATENCY HISTORY command` |
| `LATENCY GRAPH` | O mesmo, em desenho | `LATENCY GRAPH command` |
| `LATENCY HISTOGRAM` | Distribuição do tempo por comando | `LATENCY HISTOGRAM set` |
| `LATENCY RESET` | Limpar | `LATENCY RESET` |

Os de `LATENCY`, menos o `HISTOGRAM`, só têm dados depois de `CONFIG SET latency-monitor-threshold 100`.

## Memória e chaves quentes

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `MEMORY USAGE` | Quanto uma chave ocupa | `MEMORY USAGE mesa:4` |
| `MEMORY STATS` | Para onde foi a memória | `MEMORY STATS` |
| `MEMORY DOCTOR` | Conselho em texto | `MEMORY DOCTOR` |
| `MEMORY PURGE` | Pedir que sobras voltem ao sistema | `MEMORY PURGE` |
| `MEMORY MALLOC-STATS` | Números internos do alocador | `MEMORY MALLOC-STATS` |
| `HOTKEYS START` | Começar a contar as chaves mais pesadas (8.6) | `HOTKEYS START METRICS 2 CPU NET COUNT 10 DURATION 30` |
| `HOTKEYS GET` | Ver o resultado | `HOTKEYS GET` |
| `HOTKEYS STOP` | Parar de contar | `HOTKEYS STOP` |
| `HOTKEYS RESET` | Liberar a memória da contagem | `HOTKEYS RESET` |

## Disco

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `BGSAVE` | Tirar a foto (RDB) sem parar de atender | `BGSAVE SCHEDULE` |
| `SAVE` | Tirar a foto **parando** tudo; evite | `SAVE` |
| `LASTSAVE` | Quando foi a última foto boa | `LASTSAVE` |
| `BGREWRITEAOF` | Enxugar o diário (AOF) | `BGREWRITEAOF` |
| `BACKUP START` | Começar uma cópia consistente do AOF (8.10) | `BACKUP START` |
| `BACKUP STATUS` | Ver em que pé está | `BACKUP STATUS` |
| `BACKUP SEAL` | Fechar a cópia, pronta para levar | `BACKUP SEAL` |
| `BACKUP LIST` | Ver os arquivos dela | `BACKUP LIST` |
| `BACKUP CLEANUP` | Apagar uma cópia fechada, depois de levá-la | `BACKUP CLEANUP` |
| `BACKUP ABORT` | Desistir de uma ainda aberta | `BACKUP ABORT` |

## Apagar e desligar

Não pedem confirmação:

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `FLUSHDB` | Apagar tudo do banco atual | `FLUSHDB ASYNC` |
| `FLUSHALL` | Apagar tudo de **todos** os bancos | `FLUSHALL ASYNC` |
| `SWAPDB` | Trocar dois bancos de lugar, na hora | `SWAPDB 0 1` |
| `SHUTDOWN` | Gravar e desligar; `NOSAVE` desliga sem gravar | `SHUTDOWN` |

## Conexões abertas

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `CLIENT LIST` | Ver todas | `CLIENT LIST TYPE normal` |
| `CLIENT INFO` | Ver a minha | `CLIENT INFO` |
| `CLIENT ID` | O número da minha | `CLIENT ID` |
| `CLIENT SETNAME` | Dar nome à minha | `CLIENT SETNAME caixa-1` |
| `CLIENT GETNAME` | Ver o nome | `CLIENT GETNAME` |
| `CLIENT SETINFO` | Dizer a biblioteca e a versão; elas fazem sozinhas | `CLIENT SETINFO LIB-NAME caixa` |
| `CLIENT KILL` | Encerrar conexões | `CLIENT KILL USER duda` |
| `CLIENT PAUSE` | Segurar todos por um tempo; `WRITE` segura só as escritas | `CLIENT PAUSE 1000 WRITE` |
| `CLIENT UNPAUSE` | Soltar antes da hora | `CLIENT UNPAUSE` |
| `CLIENT UNBLOCK` | Acordar quem espera em um `BLPOP` | `CLIENT UNBLOCK 42` |
| `CLIENT NO-EVICT` | Proteger a minha de ser cortada por falta de memória | `CLIENT NO-EVICT on` |
| `CLIENT NO-TOUCH` | Ler sem contar como uso da chave | `CLIENT NO-TOUCH on` |
| `CLIENT REPLY` | Desligar as respostas; raro | `CLIENT REPLY SKIP` |

Cache no próprio programa, com aviso quando a chave muda:

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `CLIENT TRACKING` | Pedir os avisos | `CLIENT TRACKING on BCAST PREFIX mesa:` |
| `CLIENT CACHING` | Escolher chave a chave, nos modos `OPTIN` e `OPTOUT` | `CLIENT CACHING YES` |
| `CLIENT TRACKINGINFO` | Ver como está | `CLIENT TRACKINGINFO` |
| `CLIENT GETREDIR` | Ver para que conexão os avisos vão | `CLIENT GETREDIR` |

## Permissões (ACL)

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `ACL WHOAMI` | Quem sou eu | `ACL WHOAMI` |
| `ACL SETUSER` | Criar ou mudar um usuário | `ACL SETUSER lia on >segredo ~mesa:* +@read -@dangerous` |
| `ACL GETUSER` | Ver as regras de um | `ACL GETUSER lia` |
| `ACL LIST` | Ver todos, com as regras | `ACL LIST` |
| `ACL USERS` | Só os nomes | `ACL USERS` |
| `ACL DRYRUN` | Testar se um usuário poderia rodar algo | `ACL DRYRUN lia GET mesa:4` |
| `ACL CAT` | Ver as categorias, ou os comandos de uma | `ACL CAT dangerous` |
| `ACL GENPASS` | Gerar uma senha forte | `ACL GENPASS` |
| `ACL LOG` | Ver quem foi barrado | `ACL LOG 10` |
| `ACL DELUSER` | Apagar um usuário e derrubar as conexões dele | `ACL DELUSER lia` |
| `ACL SAVE` | Gravar os usuários no arquivo `aclfile` | `ACL SAVE` |
| `ACL LOAD` | Reler esse arquivo | `ACL LOAD` |

| Na regra | O que faz |
| --- | --- |
| `on` e `off` | Ligar ou desligar o usuário |
| `>senha` e `<senha` | Pôr ou tirar uma senha |
| `~mesa:*` | Pode ler e gravar nessas chaves |
| `%R~mesa:*` e `%W~mesa:*` | Só ler, ou só gravar |
| `&cozinha` | Pode usar esse canal de Pub/Sub |
| `+get` e `-keys` | Liberar ou proibir um comando |
| `+@read` e `-@dangerous` | Liberar ou proibir uma categoria |
| `reset` | Voltar ao usuário sem nada |

## Sobre os próprios comandos

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `COMMAND COUNT` | Quantos existem neste servidor | `COMMAND COUNT` |
| `COMMAND LIST` | Os nomes, com filtro | `COMMAND LIST FILTERBY ACLCAT geo` |
| `COMMAND DOCS` | Resumo e argumentos | `COMMAND DOCS set` |
| `COMMAND INFO` | Ficha técnica | `COMMAND INFO set` |
| `COMMAND GETKEYS` | Que chaves um comando tocaria | `COMMAND GETKEYS MSET a 1 b 2` |
| `COMMAND GETKEYSANDFLAGS` | O mesmo, dizendo se lê ou grava | `COMMAND GETKEYSANDFLAGS SET a 1` |
| `COMMAND` | A ficha técnica de **todos**; resposta enorme | `COMMAND` |

## Módulos

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `MODULE LIST` | Ver os carregados | `MODULE LIST` |
| `MODULE LOAD` | Carregar; vem proibido de fábrica | `MODULE LOAD /opt/redis/modulo.so` |
| `MODULE LOADEX` | Carregar já com opções | `MODULE LOADEX /opt/redis/modulo.so CONFIG opcao valor` |
| `MODULE UNLOAD` | Descarregar | `MODULE UNLOAD modulo` |

## Ajuda embutida e uso interno

| Comando | O que é |
| --- | --- |
| `ACL HELP`, `BACKUP HELP`, `CLIENT HELP`, `CLUSTER HELP`, `COMMAND HELP`, `CONFIG HELP`, `FUNCTION HELP`, `HOTKEYS HELP`, `LATENCY HELP`, `MEMORY HELP`, `MODULE HELP`, `OBJECT HELP`, `PUBSUB HELP`, `SCRIPT HELP`, `SENTINEL HELP`, `SLOWLOG HELP`, `XGROUP HELP`, `XINFO HELP` | A lista de subcomandos, explicada pelo próprio Redis |
| `DEBUG` | Ferramentas de quem desenvolve o Redis; algumas **derrubam** o servidor. Vem proibido |

> [!atencao] CONFIG SET que some
>
> A mudança com `CONFIG SET` vale na hora e **desaparece** ao reiniciar. Se deu certo, grave com `CONFIG REWRITE` ou, em contêiner, no arquivo montado. Senão, o problema volta no próximo reinício, meses depois, sem ninguém lembrar.
