> [!definicao]
>
> Um **módulo** é uma peça que se encaixa no Redis e acrescenta **tipos e comandos novos**. Foi assim que nasceram o JSON, a busca e as séries temporais. Desde o **Redis 8**, essas peças **já vêm** na distribuição oficial.

> [!analogia] Os equipamentos da cozinha
>
> A pizzaria abriu com forno e balcão. Depois Beto comprou uma **máquina de sorvete** e a ligou na tomada: o cardápio ganhou **itens novos**. Com o tempo, todo mundo queria sorvete, e as lojas passaram a vir **com a máquina instalada**. Cuidado só com o que se liga na tomada: um aparelho ruim **derruba a luz da casa toda**.

```animacao
maquina-de-sorvete-redis
```

## O que já está ligado

```bash
redis-cli INFO modules | grep ^module
```

```text saída
module:name=timeseries,ver=81001,usedby=[],using=[]
module:name=search,ver=81001,usedby=[],using=[ReJSON]
module:name=vectorset,ver=1,usedby=[],using=[]
module:name=bf,ver=81001,usedby=[],using=[]
module:name=ReJSON,ver=81000,usedby=[search],using=[]
```

| Módulo | Comandos | Serve para |
| --- | --- | --- |
| `ReJSON` | `JSON.*` | Documentos com partes editáveis |
| `search` | `FT.*` | Índices, texto, filtros, vetores |
| `timeseries` | `TS.*` | Medidas ao longo do tempo |
| `bf` | `BF.*`, `CF.*`, `CMS.*`, `TOPK.*`, `TDIGEST.*` | Respostas aproximadas com pouca memória |
| `vectorset` | `V*`, como `VADD` e `VSIM` | Conjuntos de vetores |

Repare: a busca diz que **usa** o `ReJSON`. É por isso que ela consegue indexar documentos JSON.

## A história em quatro linhas

| Época | Situação |
| --- | --- |
| Redis 4 (2017) | Nascem os módulos |
| Até a 7 | JSON, busca e afins eram baixados à parte, ou no pacote **Redis Stack** |
| Redis 8 (2025) | Entram no Redis comum. O Redis Stack perde a razão de existir |
| Valkey | Tem módulos próprios para JSON, Bloom e busca, com outra licença |

Um tutorial que manda instalar `redis/redis-stack` é de antes da versão 8.

## São mesmo peças separadas

Na imagem oficial, os módulos são arquivos soltos, e o programa de partida os carrega. Subindo o servidor **sem** essa ajuda, o JSON não existe:

```bash
ls /usr/local/lib/redis/modules/
redis-server --port 6380 --daemonize yes
redis-cli -p 6380 JSON.SET pedido:88 '$' '{"sabor":"atum"}'
redis-cli JSON.SET pedido:88 '$' '{"sabor":"atum"}'
```

```text saída
redisbloom.so
redisearch.so
redistimeseries.so
rejson.so
ERR unknown command 'JSON.SET', with args beginning with: 'pedido:88' '$' '{"sabor":"atum"}' 
OK
```

Isso explica um susto comum: a pessoa troca o comando de partida do contêiner por um roteiro próprio, e os comandos `JSON.*` somem. Se o primeiro argumento for o `redis-server`, ou um arquivo `.conf`, a imagem ainda carrega as peças.

## Carregar um módulo

No `redis.conf`, com o caminho completo. Alguns aceitam opções na mesma linha:

```ini
loadmodule /opt/redis/modulo.so
```

Pela conexão, `MODULE LOAD` faria o mesmo com o servidor ligado. Ele vem **proibido**:

```text conversa
> MODULE LOAD /opt/redis/modulo.so
(error) ERR MODULE command not allowed. If the enable-module-command option is set to "local", you can run it from a local connection, otherwise you need to set this option in the configuration file, and then restart the server.
> CONFIG GET enable-module-command
1) "enable-module-command"
2) "no"
```

Deixe assim. Quem pudesse carregar um módulo poderia rodar **qualquer programa** na máquina. Essa opção só muda no arquivo de configuração, com reinício.

| Comando | Para quê |
| --- | --- |
| `MODULE LIST` | Ver os carregados, com versão e caminho |
| `MODULE LOAD` e `MODULE LOADEX` | Carregar com o servidor ligado |
| `MODULE UNLOAD` | Retirar; recusa se o módulo criou um tipo de dado |
| `COMMAND LIST FILTERBY MODULE search` | Ver os comandos que ele trouxe |

## Antes de usar um de terceiros

```ramos
O que eu preciso cabe em quê?
Um comando que já existe -> use o comando
Uma regra curta sobre poucas chaves -> script ou função em Lua
Um tipo de dado novo, ou conta pesada -> talvez um módulo
```

- **Ele roda dentro do servidor.** Um defeito do módulo derruba o Redis inteiro.
- **O arquivo de dados passa a depender dele.** Sem o módulo, o Redis se recusa a carregar um arquivo com chaves daquele tipo.
- **Serviços gerenciados** em geral não deixam instalar o seu.
- **Licença.** Cada módulo tem a própria. Leia.

Escrever um módulo se faz em C ou em Rust, sobre a API oficial. Está fora do alcance deste artigo.

> [!atencao] Trocar de servidor e perder os comandos
>
> Antes de migrar, liste o que você usa além dos tipos de base. `INFO commandstats` mostra se apareceu algum `json.` ou `FT.`. Esses dados não vão para um servidor que não tenha o módulo.
