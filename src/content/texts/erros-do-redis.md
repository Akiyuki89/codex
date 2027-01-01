> [!definicao]
>
> Todo erro do Redis começa por um **código** em maiúsculas: `WRONGTYPE`, `MOVED`, `OOM`. Os comuns usam `ERR`. Procure aqui pelo código ou por um pedaço da frase. Há três colunas: a mensagem, o que houve e o que fazer. Quase todas foram provocadas no Redis 8.10; `LOADING`, `TRYAGAIN`, `UNBLOCKED` e as conexões fechadas vêm da documentação.

> [!analogia] O não do balcão
>
> Ana nunca diz só "não". Diz "**não, porque** isso é uma lista, e não um bilhete", ou "**não agora**, estou arrumando o quadro". O primeiro se resolve **mudando o pedido**. O segundo, **voltando daqui a pouco**. Saber qual dos dois é já resolve metade.

```animacao
o-nao-do-balcao-redis
```

## Primeiro: repetir adianta?

```ramos
Que código veio?
LOADING, BUSY, TRYAGAIN, CLUSTERDOWN, MASTERDOWN -> passa sozinho: espere um pouco e repita, com limite
MOVED, ASK, READONLY -> pergunta ao servidor errado: a biblioteca deve ir ao certo
WRONGTYPE, ERR, NOSCRIPT, CROSSSLOT -> repetir dá o mesmo erro: mude o pedido
NOAUTH, WRONGPASS, NOPERM -> senha ou permissão: mude a configuração
OOM, MISCONF, NOREPLICAS -> o servidor precisa de cuidado: chame quem cuida dele
```

## Não conecta

| Mensagem | O que houve | O que fazer |
| --- | --- | --- |
| `Could not connect … Connection refused` | Nada escutando naquela porta | Veja se está ligado; confira `-h`, `-p` e o `bind` |
| `Name has no usable address` ou `Name or service not known` | O nome do servidor não existe | Confira o nome; em contêineres, use o nome do **serviço**, não `localhost` |
| A conexão fica parada e cai | Firewall ou rede no caminho | Teste a porta a partir da mesma máquina do programa |
| `DENIED Redis is running in protected mode` | Sem senha e chamado de fora | Crie senha ou usuário e ajuste o `bind`. **Não** desligue a proteção |
| `ERR max number of clients reached` | Passou de `maxclients` | Procure quem abre e não fecha; use um conjunto de conexões |
| `Connection reset by peer` ou `Server closed the connection` | O servidor fechou | Veja `timeout`, reinício, ou falta de TLS em um dos lados |

## Senha e permissão

| Mensagem | O que houve | O que fazer |
| --- | --- | --- |
| `NOAUTH Authentication required.` | Falta se identificar | Mande `AUTH`, ou ponha a senha na configuração do cliente |
| `WRONGPASS invalid username-password pair or user is disabled.` | Usuário, senha ou o usuário está desligado | `ACL GETUSER nome`; confira se está `on` |
| `ERR AUTH <password> called without any password configured` | O programa manda senha, e o servidor não tem | Crie a senha no servidor, ou está no servidor errado |
| `NOPERM User lia has no permissions to run the 'set' command` | A ACL proíbe o **comando** | Libere só ele, com `+set` |
| `NOPERM No permissions to access a key` | A ACL proíbe a **chave** | Confira o padrão `~` do usuário |
| `ERR DEBUG command not allowed` ou `MODULE command not allowed` | Vem proibido de fábrica | Deixe assim |

## O pedido está errado

| Mensagem | O que houve | O que fazer |
| --- | --- | --- |
| `ERR unknown command 'SETT'` | Não existe aqui | Erro de digitação, versão antiga, ou módulo que falta |
| `ERR wrong number of arguments for 'set' command` | Falta ou sobra algo | `redis-cli help set`; um espaço sem aspas divide o valor |
| `ERR syntax error` | Uma opção não foi entendida | Confira a ordem e se a versão já tem a opção |
| `WRONGTYPE Operation against a key holding the wrong kind of value` | A chave é de outro tipo | `TYPE chave`; em geral, dois pedaços do código usam o mesmo nome |
| `Existing key has wrong Redis type` | O mesmo, vindo do JSON | Apague ou use outro nome |
| `ERR value is not an integer or out of range` | Não é número inteiro | Veja o valor com `GET`; para decimal, `INCRBYFLOAT` |
| `ERR value is not a valid float` | Não é número | Use ponto, não vírgula, nos decimais |
| `ERR hash value is not an integer` | O campo tem texto | `HGET` no campo |
| `ERR increment or decrement would overflow` | Passou do maior número possível | Reveja a conta |
| `ERR invalid expire time in 'set' command` | Prazo zero ou negativo | O cálculo do prazo deu errado; confira a unidade |
| `ERR no such key` | A chave não existe | Ela pode ter **vencido** |
| `ERR index out of range` | Posição que a lista não tem | Confira com `LLEN` |
| `ERR DB index is out of range` | Banco que não existe | São 16 de fábrica, de 0 a 15 |
| `ERR invalid cursor` | `SCAN` com cursor que não é número | Mande o que veio na resposta anterior |
| `ERR invalid longitude,latitude pair` | Coordenada impossível | A ordem é **longitude** primeiro |
| `ERR string exceeds maximum allowed size` | Passou de 512 MB | Divida o valor |

## Memória e disco

| Mensagem | O que houve | O que fazer |
| --- | --- | --- |
| `OOM command not allowed when used memory > 'maxmemory'.` | Encheu, e a política não deixa expulsar | Cache: `allkeys-lru`. Dados: mais memória, prazos, limpeza |
| `MISCONF Redis is configured to save RDB snapshots, but it's currently unable to persist to disk` | A última foto falhou, e ele parou de aceitar escritas | Veja o registro do servidor: disco cheio ou sem permissão na pasta |
| `MISCONF Errors writing to the AOF file` | O diário não pôde ser escrito | Libere espaço no disco |
| `ERR Background save already in progress` | Já há uma foto sendo tirada | Espere |
| `Can't save in background: fork: Cannot allocate memory` (no registro) | Sem memória para a cópia do processo | `vm.overcommit_memory=1` e folga de memória |
| `LOADING Redis is loading the dataset in memory` | Acabou de ligar e está lendo o disco | Espere e repita |
| `Can't handle RDB format version` (no registro) | O arquivo é de uma versão mais nova | Use um servidor igual ou mais novo |

## Transações e scripts

| Mensagem | O que houve | O que fazer |
| --- | --- | --- |
| `EXECABORT Transaction discarded because of previous errors.` | Um comando da fila estava errado | Corrija-o; nada foi gravado |
| `ERR EXEC without MULTI` | Não havia bloco aberto | Duas tarefas dividindo a mesma conexão? |
| `ERR MULTI calls can not be nested` | Abriu dois blocos | Um de cada vez |
| `ERR WATCH inside MULTI is not allowed` | A ordem está trocada | `WATCH` vem antes |
| `NOSCRIPT No matching script.` | O servidor não conhece aquele SHA1 | Mande o texto com `EVAL` |
| `BUSY Redis is busy running a script.` | Um script passou de 5 segundos | `SCRIPT KILL` ou `FUNCTION KILL`; depois, conserte o laço |
| `UNKILLABLE Sorry the script already executed write commands` | Ele já gravou: não dá para parar | Esperar, ou `SHUTDOWN NOSAVE`, que perde dados |
| `NOTBUSY No scripts in execution right now.` | Nada a parar | Nada |
| `attempt to compare nil with number` | Faltou um argumento ou um `tonumber` | Confira `KEYS` e `ARGV` |
| `Attempt to modify a readonly table` | Variável sem `local` | Acrescente `local` |
| `ERR Function not found` | A função não foi carregada aqui | `FUNCTION LIST`; no cluster, carregue em todos os principais |

## Réplica, Sentinel e cluster

| Mensagem | O que houve | O que fazer |
| --- | --- | --- |
| `READONLY You can't write against a read only replica.` | Escreveu em uma réplica | Ache o principal; o cliente deve perguntar ao Sentinel |
| `MASTERDOWN Link with MASTER is down` | A réplica perdeu o principal e não quer dar dado velho | Espere, ou veja a rede |
| `NOREPLICAS Not enough good replicas to write.` | Menos réplicas que `min-replicas-to-write` | Levante as réplicas |
| `NOGOODSLAVE No suitable replica to promote` | O Sentinel não tem quem promover | Veja `SENTINEL REPLICAS` |
| `NOQUORUM 1 usable Sentinels` | Faltam vigias | Levante os Sentinels caídos |
| `MOVED 683 127.0.0.1:7001` | A gaveta é de outro nó | Cliente em modo cluster; no terminal, `redis-cli -c` |
| `ASK 683 127.0.0.1:7002` | A gaveta está de mudança | A biblioteca de cluster resolve sozinha |
| `TRYAGAIN` | Várias chaves, e a gaveta está no meio da mudança | Espere e repita |
| `CROSSSLOT Keys in request don't hash to the same slot` | Chaves de gavetas diferentes no mesmo comando | Junte com `{}` no nome: `{mesa:4}:itens` |
| `CLUSTERDOWN The cluster is down` | Há gavetas sem dono | `redis-cli --cluster check` |
| `ERR This instance has cluster support disabled` | É um Redis comum | Tire o modo cluster do cliente |

## Streams, busca e outros

| Mensagem | O que houve | O que fazer |
| --- | --- | --- |
| `NOGROUP No such key 's' or consumer group 'g'` | O stream ou o grupo não existe | `XGROUP CREATE … MKSTREAM` ao iniciar o programa |
| `BUSYGROUP Consumer Group name already exists` | O grupo já existe | Ao iniciar, ignore este erro |
| `ERR The ID specified in XADD is equal or smaller` | Número menor que o último | Use `*` |
| `ERR Can't execute 'get': only …SUBSCRIBE …` | Conexão que está só escutando | Abra outra conexão para os comandos |
| `UNBLOCKED client unblocked via CLIENT UNBLOCK` | Alguém acordou quem esperava | Repita a espera |
| `SEARCH_INDEX_NOT_FOUND Index not found` | O índice não foi criado neste servidor | `FT._LIST`, e crie na partida |
| `ERR new objects must be created at the root` | `JSON.SET` em uma parte de algo que não existe | Grave primeiro com `$` |
| `ERR Vector dimension mismatch` | Vetor com outro tamanho | Mudou o modelo que gera os vetores? Recrie o conjunto |
| `ERR TSDB: Error at upsert` | Já há medida naquele instante | `DUPLICATE_POLICY LAST`, se quiser trocar |
| `ERR item exists` | O filtro já foi criado | Nada, ou outro nome |
| `ERR DUMP payload version or checksum are wrong` | Pacote estragado, ou de versão mais nova | Gere no servidor mais antigo |

## Configuração

| Mensagem | O que houve | O que fazer |
| --- | --- | --- |
| `ERR Unknown option or number of arguments for CONFIG SET` | O nome não existe | `CONFIG GET *parte-do-nome*` |
| `CONFIG SET failed … argument(s) must be one of the following` | Valor que ele não conhece | A própria mensagem lista os aceitos |
| `CONFIG SET failed … can't set immutable config` | Só muda no arquivo | Edite e reinicie |

## Provocar para reconhecer

```text conversa
> LPUSH sabor queijo
(error) WRONGTYPE Operation against a key holding the wrong kind of value
> INCR sabor
(error) ERR value is not an integer or out of range
> SET a 1 EXX 5
(error) ERR syntax error
> XGROUP CREATE pedidos cozinha 0
(error) BUSYGROUP Consumer Group name already exists
> CONFIG SET maxmemory-policy banana
(error) ERR CONFIG SET failed (possibly related to argument 'maxmemory-policy') - argument(s) must be one of the following: volatile-lru, volatile-lfu, volatile-random, volatile-ttl, volatile-lrm, allkeys-lru, allkeys-lfu, allkeys-random, allkeys-lrm, noeviction
```

## No programa: olhe o código, não a frase

```js erros.js
import { createClient } from 'redis'
const r = await createClient({ url: 'redis://127.0.0.1:6390' }).connect()
await r.set('sabor', 'atum')

const PASSAGEIROS = ['LOADING', 'BUSY', 'TRYAGAIN', 'CLUSTERDOWN', 'MASTERDOWN']
const codigo = (erro) => erro.message.split(' ')[0]

try {
  await r.lPush('sabor', 'queijo')
} catch (erro) {
  console.log('código:', codigo(erro))
  console.log('vale repetir?', PASSAGEIROS.includes(codigo(erro)))
}
console.log('contagem no servidor:', (await r.info('errorstats')).match(/errorstat_WRONGTYPE.*/)[0])
r.destroy()
```

O resultado:

```text saída
código: WRONGTYPE
vale repetir? false
contagem no servidor: errorstat_WRONGTYPE:count=1
```

`INFO errorstats` conta os erros por código, desde que o servidor ligou. Uma conta que sobe sem parar é um defeito que ninguém viu.

> [!atencao] Apagar a chave para sumir com o WRONGTYPE
>
> Apagar resolve na hora e esconde a causa: dois trechos do sistema usam o **mesmo nome** para coisas diferentes. Ache os dois, e dê um prefixo a cada um.
