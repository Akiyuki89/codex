## estruturas-do-redis
- Além de textos, há hashes, listas, conjuntos e conjuntos ordenados, cada um com os seus comandos.
- A operação acontece no servidor. Ler, alterar e gravar em passos separados abre espaço para conflito.
- Leia coleções enormes por partes.

## chaves-e-expiracao-no-redis
- O Redis guarda valores na memória, sob chaves que podem ter prazo de validade.
- Não use `KEYS` em produção: ele trava o servidor. Use `SCAN`.
- Os dados precisam caber na memória. Defina `maxmemory` e o que descartar.

## cache-com-ttl-e-estrategias
- O TTL faz a resposta guardada vencer sozinha.
- Cache-aside: a aplicação olha o Redis e, se não achar, busca no banco e grava. É a mais comum em APIs.
- Write-through grava no banco e no cache juntos. Read-through deixa a busca por conta da camada de cache.

## sessoes-de-usuario-no-redis
- O login cria uma chave com prazo, e cada requisição confere se ela ainda existe.
- Todas as instâncias enxergam a mesma sessão, e apagar a chave encerra o acesso.
- Express, Django e Laravel já têm integração pronta.

## filas-com-listas-e-streams
- Listas fazem filas simples: um lado empilha, e o outro retira.
- Streams acrescentam histórico, grupos de consumidores e confirmação.
- Para mensageria séria no Redis, prefira Streams.

## ranking-com-sorted-sets
- Cada membro tem uma pontuação, e o Redis mantém tudo em ordem.
- Dá para pedir o top 10 ou a posição de um jogador, sem recalcular nada.

## integracoes-do-redis
- O cliente é a biblioteca que fala o protocolo do Redis, o RESP, na sua linguagem.
- Os mais usados são `redis` e `ioredis` (Node.js), `redis-py` (Python), Lettuce e Redisson (Java).

## redis-com-nodejs
- Há dois clientes: `redis` (node-redis), o oficial, e `ioredis`.
- Para projetos novos, o próprio `ioredis` recomenda o `node-redis`.

## redis-com-python
- O `redis-py` é a biblioteca padrão, com métodos quase iguais aos comandos do Redis.

## redis-com-java
- Lettuce é assíncrono, reativo e thread-safe.
- Redisson oferece `Map`, `List` e `Lock` do Java com os dados guardados no Redis.

## redis-com-nestjs
- Um módulo configura a conexão uma vez, e os services recebem o cliente com `@InjectRedis()`.

## redis-com-docker
- O Compose sobe a aplicação e o Redis juntos, com um comando.
- Sem volume, os dados somem quando o contêiner é recriado.
- Nos testes, um Redis limpo por suíte evita que um interfira no outro.

## cache-de-queries-com-redis
- Antes de ir ao banco, veja se o resultado já está no Redis. Achou é hit; não achou é miss.
- O TypeORM já traz cache de queries. No Prisma, você escreve o passo à mão.

## filas-com-bull-e-redis
- O producer põe o job na fila, e o worker o executa em outro processo. A requisição não espera.
- O Bull está em manutenção. Para projetos novos, use o BullMQ.

## cache-do-django-com-redis
- O Django usa o Redis como backend de cache, com a mesma API de sempre.
- Desde a versão 4.0, há um backend nativo. O `django-redis` acrescenta recursos.
