> [!definicao]
>
> Entrevistas sobre Redis giram em torno de **cinco assuntos**: por que é rápido, cache, gravação em disco, atomicidade e como crescer. Aqui estão as perguntas mais comuns, com uma resposta **curta** e o que costuma vir depois.

> [!analogia] A vaga no balcão
>
> Duas pessoas querem a vaga de atendente. Beto pergunta: "e se o quadro apagar?". A primeira **recita o manual**. A segunda diz: "já aconteceu comigo. Perdemos os pedidos do último minuto. Agora tiro **foto a cada minuto** e o que é dinheiro vai para o **caderno**". A segunda ficou com a vaga.

```animacao
vaga-no-balcao-redis
```

## O básico

| Pergunta | Resposta curta |
| --- | --- |
| Por que é rápido? | Os dados estão na memória, as estruturas são próprias para cada uso, e uma thread executa os comandos, sem disputa por travas |
| Uma thread só não é pouco? | O limite costuma ser a rede. Threads extras ajudam a ler e escrever na rede; os comandos seguem um por vez |
| Cite os tipos | String, hash, list, set, sorted set, stream, JSON, séries temporais, vetores, e os aproximados, como HyperLogLog e Bloom |
| Redis ou Memcached? | Memcached guarda só textos. O Redis tem tipos, disco, réplica e scripts |
| Substitui o PostgreSQL? | Em geral, não: é o parceiro rápido. O dado principal fica no banco em disco |
| O que é TTL? | O prazo da chave. Sem ele, o cache só cresce |

**Costuma vir depois:** "qual comando é perigoso?". `KEYS *`: percorre tudo e trava os demais. Use `SCAN`.

## Cache

**Como funciona o cache-aside?** O programa procura no Redis. Não achou: lê no banco, grava no Redis com prazo e devolve. Ao alterar o dado, apaga a chave.

**O que é debandada (*cache stampede*)?** Uma chave muito pedida vence, e mil pedidos vão juntos ao banco. Saídas: prazo com um pouco de sorteio, só um refaz enquanto os outros esperam ou recebem o valor antigo, e renovar antes de vencer.

**E quando a memória enche?** Depende do `maxmemory-policy`. De fábrica é `noeviction`: as escritas falham. Para cache puro, `allkeys-lru` ou `allkeys-lfu`.

**E pedidos por coisas que não existem?** Guarde também o "não existe", com prazo curto, ou use um filtro de Bloom.

## Disco

| | RDB | AOF |
| --- | --- | --- |
| O que é | Foto de tempos em tempos | Diário de cada escrita |
| Perde quanto? | O que veio depois da última foto | Até um segundo, com `everysec` |
| Volta | Rápida | Mais lenta |

**Qual usar?** Os dois, se o dado importa. Nenhum, se é só cache. **E a cópia de segurança?** O RDB, mandado para **fora** da máquina. Réplica não é cópia de segurança: ela copia o `FLUSHALL` também.

## Atomicidade

**`MULTI` e `EXEC` têm rollback?** Não. Um erro no meio não desfaz os outros. Veja [Transações](/conceitos/multi-e-exec-no-redis).

**Pipeline é o mesmo que transação?** Não. O [pipeline](/conceitos/pipelining-no-redis) economiza viagens; outro cliente pode entrar no meio.

**Como ler, decidir e gravar com segurança?** Script em Lua, ou [WATCH](/conceitos/watch-no-redis) com repetição.

**Como fazer uma trava?** Muita gente erra a segunda metade. Pegue com `SET trava SENHA NX PX 10000`, e solte **só se a senha ainda for a sua**:

```text conversa
> SET trava:deposito duda-71 NX PX 10000
OK
> SET trava:deposito caio-15 NX PX 10000
(nil)
> DELEX trava:deposito IFEQ caio-15
(integer) 0
> DELEX trava:deposito IFEQ duda-71
(integer) 1
```

Antes da 8.4, soltar exige um script. **E se o dono demorar mais que o prazo?** Dois acham que têm a trava. Por isso, o que realmente importa precisa de proteção também no banco: uma coluna única ou um número que só cresce.

## Filas e mensagens

**List, Pub/Sub ou Stream?**

| | Guarda a mensagem? | Confirma o recebimento? | Use para |
| --- | --- | --- | --- |
| List | Até alguém tirar | Não | Fila curta e direta |
| Pub/Sub | Não: quem está fora perde | Não | Aviso ao vivo |
| Stream | Sim | Sim, com grupos | Trabalho que não pode sumir |

## Crescer

**Sentinel ou cluster?** Sentinel vigia **um** conjunto de dados e troca o principal quando ele cai. Cluster **divide** os dados em 16.384 gavetas, entre vários principais, e também troca sozinho. Sem falta de memória nem de processador, Sentinel basta.

**Dá para perder dados na troca?** Sim. A réplica copia um pouco atrás. `WAIT` e `min-replicas-to-write` diminuem a janela, sem zerá-la.

**Por que a transação falhou no cluster?** As chaves moram em gavetas diferentes. Chaves `{}` no nome as juntam.

## Um problema aberto

**"Faça um limite de 100 pedidos por minuto."** Pense em voz alta, nesta ordem:

**Como conduzir**

```fluxo
Perguntar | Por usuário ou por IP? Pode passar um pouco na virada do minuto?
O mais curto | INCR na chave do minuto, com prazo
Mostrar o defeito | 100 no fim de um minuto e 100 no começo do outro
Melhorar | Janela deslizante com sorted set, ou balde de fichas em Lua
Pensar na queda | Redis fora do ar: libera ou bloqueia?
```

A última linha é a que mais impressiona, porque quase ninguém a menciona.

## Cartão de véspera

- [ ] Explicar cache-aside em 30 segundos
- [ ] Dizer três tipos e um uso real para cada
- [ ] RDB e AOF: o que cada um perde
- [ ] Por que `KEYS` é proibido em produção
- [ ] Trava: pegar **e** soltar
- [ ] Um problema que você resolveu com Redis, e um que **não** deveria ter resolvido com ele

> [!atencao] Decorar sem ter rodado
>
> O entrevistador troca um detalhe da pergunta e a resposta decorada cai. Suba um contêiner e provoque cada caso: encha a memória, derrube o servidor, erre o tipo de uma chave. Meia hora disso vale mais que esta página.
