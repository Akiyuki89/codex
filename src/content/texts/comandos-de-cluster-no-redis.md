> [!definicao]
>
> Folha **completa** dos comandos que envolvem **mais de um servidor**: cópia, vigia e divisão. A maioria só se usa na montagem ou no conserto. Três você vai usar sempre: `INFO replication`, `SENTINEL MASTERS` e `CLUSTER NODES`.

> [!analogia] O rádio entre os balcões
>
> Com um balcão só, esta folha não serve. Com vários, é o **rádio**: "você copia o meu quadro", "quem está mandando agora?", "a gaveta 12 mudou para o balcão 3". Quem fala no rádio sem pensar **confunde a casa inteira**.

## Réplica

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `REPLICAOF` | Virar cópia de outro; `NO ONE` volta a ser principal | `REPLICAOF NO ONE` |
| `ROLE` | Ver o papel e com quem está ligado | `ROLE` |
| `INFO replication` | Ver tudo sobre a cópia, com o atraso | `INFO replication` |
| `FAILOVER` | Trocar de papel com a réplica, em ordem; `ABORT` desiste | `FAILOVER TO 10.0.0.2 6379 TIMEOUT 5000` |
| `WAIT` | Esperar que réplicas recebam as suas escritas | `WAIT 1 100` |
| `WAITAOF` | Esperar que cheguem ao disco | `WAITAOF 0 1 100` |
| `SLAVEOF` | O nome antigo do `REPLICAOF` | `SLAVEOF NO ONE` |

`REPLICAOF 10.0.0.1 6379` **apaga** os dados de quem recebe a ordem e copia os do outro. Confira em qual servidor você está.

## Sentinel

Conecte-se na porta dele: `redis-cli -p 26379`. Aqui, o conjunto vigiado se chama `pizzaria`.

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `SENTINEL GET-MASTER-ADDR-BY-NAME` | Onde está o principal agora | `SENTINEL GET-MASTER-ADDR-BY-NAME pizzaria` |
| `SENTINEL MASTERS` | Ver tudo o que ele vigia | `SENTINEL MASTERS` |
| `SENTINEL MASTER` | Ver um conjunto | `SENTINEL MASTER pizzaria` |
| `SENTINEL REPLICAS` | Ver as réplicas | `SENTINEL REPLICAS pizzaria` |
| `SENTINEL SENTINELS` | Ver os outros vigias | `SENTINEL SENTINELS pizzaria` |
| `SENTINEL CKQUORUM` | Conferir se há vigias bastantes para uma troca | `SENTINEL CKQUORUM pizzaria` |
| `SENTINEL SET` | Mudar uma opção do conjunto | `SENTINEL SET pizzaria down-after-milliseconds 5000` |
| `SENTINEL CONFIG` | Ver ou mudar opções do próprio Sentinel | `SENTINEL CONFIG GET *` |
| `SENTINEL MONITOR` | Começar a vigiar; o 2 é quantos precisam concordar | `SENTINEL MONITOR outra 127.0.0.1 6380 2` |
| `SENTINEL REMOVE` | Parar de vigiar | `SENTINEL REMOVE outra` |
| `SENTINEL RESET` | Esquecer o que sabe e descobrir de novo | `SENTINEL RESET pizzaria` |
| `SENTINEL FAILOVER` | Forçar a troca, sem consultar os outros | `SENTINEL FAILOVER pizzaria` |
| `SENTINEL MYID` | Ver o número deste vigia | `SENTINEL MYID` |
| `SENTINEL INFO-CACHE` | Ver a última resposta de `INFO` de cada servidor | `SENTINEL INFO-CACHE pizzaria` |
| `SENTINEL FLUSHCONFIG` | Regravar o arquivo de configuração | `SENTINEL FLUSHCONFIG` |
| `SENTINEL PENDING-SCRIPTS` | Ver os avisos externos na fila | `SENTINEL PENDING-SCRIPTS` |
| `SENTINEL DEBUG` | Ver ou mudar tempos internos | `SENTINEL DEBUG` |
| `SENTINEL SLAVES` | O nome antigo do `REPLICAS` | `SENTINEL SLAVES pizzaria` |
| `SENTINEL IS-MASTER-DOWN-BY-ADDR` | Pergunta que um Sentinel faz a outro | `SENTINEL IS-MASTER-DOWN-BY-ADDR 127.0.0.1 6380 0 *` |
| `SENTINEL SIMULATE-FAILURE` | Fazer o vigia cair de propósito, em teste | `SENTINEL SIMULATE-FAILURE HELP` |

## Cluster: olhar

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `CLUSTER INFO` | Está tudo bem? Procure `cluster_state:ok` | `CLUSTER INFO` |
| `CLUSTER NODES` | Quem são os nós, papéis e gavetas | `CLUSTER NODES` |
| `CLUSTER SHARDS` | O mesmo, organizado por parte | `CLUSTER SHARDS` |
| `CLUSTER SLOTS` | O antigo `SHARDS`, usado por bibliotecas | `CLUSTER SLOTS` |
| `CLUSTER KEYSLOT` | Em que gaveta cai uma chave | `CLUSTER KEYSLOT mesa:4` |
| `CLUSTER COUNTKEYSINSLOT` | Quantas chaves há na gaveta, neste nó | `CLUSTER COUNTKEYSINSLOT 683` |
| `CLUSTER GETKEYSINSLOT` | Os nomes delas | `CLUSTER GETKEYSINSLOT 683 10` |
| `CLUSTER SLOT-STATS` | As gavetas que mais pesam (8.2) | `CLUSTER SLOT-STATS ORDERBY key-count LIMIT 5` |
| `CLUSTER MYID` | O número deste nó | `CLUSTER MYID` |
| `CLUSTER MYSHARDID` | O número da parte dele | `CLUSTER MYSHARDID` |
| `CLUSTER REPLICAS` | As réplicas de um principal | `CLUSTER REPLICAS 07c37dfe…` |
| `CLUSTER LINKS` | As ligações entre os nós | `CLUSTER LINKS` |
| `CLUSTER COUNT-FAILURE-REPORTS` | Quantos nós acham que outro caiu | `CLUSTER COUNT-FAILURE-REPORTS 07c37dfe…` |

Onde há `07c37dfe…`, ponha o número inteiro do nó, com 40 letras, que aparece no `CLUSTER NODES`.

## Cluster: ler de uma réplica

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `READONLY` | Aceitar leituras nesta conexão com a réplica | `READONLY` |
| `READWRITE` | Voltar ao normal | `READWRITE` |
| `ASKING` | Pedir uma gaveta que está de mudança; a biblioteca manda sozinha | `ASKING` |

## Cluster: montar e mudar

O `redis-cli --cluster` faz quase tudo isto em ordem e com conferência. Os comandos soltos servem para entender e para consertos:

| Comando | Para que serve | Exemplo |
| --- | --- | --- |
| `CLUSTER MEET` | Apresentar um nó novo | `CLUSTER MEET 127.0.0.1 7001` |
| `CLUSTER MIGRATION` | Trazer gavetas de outro nó, de uma vez (8.4); rode em quem **recebe** | `CLUSTER MIGRATION IMPORT 0 100` |
| `CLUSTER REPLICATE` | Virar réplica de um principal | `CLUSTER REPLICATE 07c37dfe…` |
| `CLUSTER FAILOVER` | Pedir o lugar do principal; rode na **réplica** | `CLUSTER FAILOVER` |
| `CLUSTER FORGET` | Esquecer um nó; repita em todos, em um minuto | `CLUSTER FORGET 07c37dfe…` |
| `CLUSTER RESET` | Tirar este nó do cluster; `HARD` troca o número dele | `CLUSTER RESET` |
| `CLUSTER ADDSLOTS` | Dar gavetas sem dono a este nó | `CLUSTER ADDSLOTS 1 2 3` |
| `CLUSTER ADDSLOTSRANGE` | O mesmo, por faixa | `CLUSTER ADDSLOTSRANGE 10 20` |
| `CLUSTER DELSLOTS` | Deixar gavetas sem dono | `CLUSTER DELSLOTS 1 2 3` |
| `CLUSTER DELSLOTSRANGE` | O mesmo, por faixa | `CLUSTER DELSLOTSRANGE 10 20` |
| `CLUSTER FLUSHSLOTS` | Deixar todas as deste nó sem dono; exige banco vazio | `CLUSTER FLUSHSLOTS` |
| `CLUSTER SETSLOT` | Marcar uma gaveta como de mudança, ou com novo dono | `CLUSTER SETSLOT 683 STABLE` |
| `CLUSTER SAVECONFIG` | Gravar o `nodes.conf` agora | `CLUSTER SAVECONFIG` |
| `CLUSTER BUMPEPOCH` | Avançar o contador que decide quem tem razão | `CLUSTER BUMPEPOCH` |
| `CLUSTER SET-CONFIG-EPOCH` | Definir esse contador em um nó novo | `CLUSTER SET-CONFIG-EPOCH 1` |
| `CLUSTER SLAVES` | O nome antigo do `REPLICAS` | `CLUSTER SLAVES 07c37dfe…` |

## De uso interno

São a conversa entre os servidores. Não se digitam:

| Comando | O que é |
| --- | --- |
| `PSYNC`, `SYNC`, `REPLCONF` | A réplica pedindo os dados ao principal |
| `CLUSTER SYNCSLOTS` | O transporte por trás do `CLUSTER MIGRATION` |
| `RESTORE-ASKING` | Usado pelo `MIGRATE` para entregar chaves no cluster |
| `TRIMSLOTS` | Apaga as chaves de gavetas que já foram embora (8.4) |

## Pelo redis-cli

| Ordem | Para que serve |
| --- | --- |
| `redis-cli --cluster create …` | Criar, com `--cluster-replicas 1` |
| `redis-cli --cluster check host:porta` | Conferir se todas as gavetas têm dono |
| `redis-cli --cluster info host:porta` | Chaves e gavetas por principal |
| `redis-cli --cluster reshard host:porta` | Mudar gavetas de lugar |
| `redis-cli --cluster rebalance host:porta` | Dividir por igual |
| `redis-cli --cluster add-node novo existente` | Acrescentar um nó |
| `redis-cli --cluster del-node host:porta id` | Tirar um nó já sem gavetas |
| `redis-cli --cluster fix host:porta` | Consertar gavetas sem dono ou pela metade |
| `redis-cli --cluster call host:porta COMANDO` | Mandar o mesmo comando a todos |
| `redis-cli --cluster import host:porta` | Trazer chaves de um Redis comum |
| `redis-cli --cluster backup host:porta pasta` | Copiar o RDB de cada principal |
| `redis-cli --cluster set-timeout host:porta ms` | Mudar o `cluster-node-timeout` em todos |

> [!atencao] O comando certo na porta errada
>
> `CLUSTER FAILOVER` roda na réplica; `CLUSTER MIGRATION IMPORT`, em quem vai receber; `SENTINEL`, na porta do Sentinel; `REPLICAOF`, em quem vai virar cópia. Antes de qualquer um, rode `ROLE` e confira onde está.
