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

## leilao-com-redis
- O projeto julga lances disputados, estica o prazo no fim, cobra quem ganhou e mostra tudo ao vivo.
- Cinco perigos guiam o desenho: disputa, relógio, robô, cobrança perdida e cache que vence para todos juntos.
- O Redis aqui é o dono da verdade do leilão, e não um cache na frente de outro banco.
- Na medição, a decisão dentro do Redis atendeu mais de 3 vezes os lances por segundo da trava otimista.

## leilao-com-redis-arquitetura
- A regra fica num arquivo Lua que só faz contas: recebe o lote e a hora, devolve o veredito.
- Outro arquivo Lua lê e grava as chaves, e chama a regra no meio do caminho.
- As portas em TypeScript descrevem o que o leilão precisa, sem citar comando do Redis.
- Uma regra que cresce demais dentro do Redis trava todos os clientes, então ela precisa ser curta.

## leilao-com-redis-lances
- O Redis executa uma função por vez, então dois lances nunca são julgados ao mesmo tempo.
- Uma função fica guardada no Redis com nome, e o programa só manda o nome e os dados.
- Toda chave que a função usa é declarada na chamada, na lista de chaves.
- Um script roda com as permissões de quem chamou, inclusive para ler a hora.

## leilao-com-redis-cronometro
- A hora vem do relógio do Redis, porque o de cada servidor marca um tempo diferente.
- Um lance no fim garante mais trinta segundos, e quem lidera não pode cobrir a si mesmo.
- A agenda é um sorted set em que a nota é o horário de fechar.
- Vários relógios podem bater ao mesmo tempo, pois a função confere de novo antes de fechar.

## leilao-com-redis-vendas
- No grupo de consumidores, cada venda vai para um caixa e fica pendente até ele confirmar.
- Se o caixa cair, outro pega a venda depois de trinta segundos parada.
- A cobrança pode ser pedida duas vezes, então a mesma chave precisa cobrar uma vez só.
- Depois de cinco tentativas, a venda vai para uma fila separada, para uma pessoa olhar.

## leilao-com-redis-vitrine
- Quando um cache comum vence, todos os pedidos daquele instante vão juntos ao serviço lento.
- Aqui, a cópia vencida continua servindo enquanto um único pedido busca a nova.
- A trava tem senha e prazo, para ninguém apagar a trava de outro.
- Cada servidor assina o canal uma vez e repassa os avisos às próprias telas.

## leilao-com-redis-desempenho
- A versão mais rápida de todas estava errada: trezentas pessoas lideravam juntas.
- A função atendeu mais de três vezes os lances da trava otimista, usando uma conexão em vez de cem.
- Gravar em disco a cada escrita custou perto de metade da velocidade neste teste.
- O cache protegido foi ao catálogo cinco vezes, e o comum, mil e duzentas.

## leilao-com-redis-testes-e-entrega
- Os testes usam um Redis de verdade, num banco numerado só deles.
- Cada perigo do início tem um teste que o provoca de propósito.
- O site usa um usuário que não consegue apagar o banco nem ler outras chaves.
- Com a memória cheia, este Redis recusa escrita nova em vez de apagar lance antigo.
