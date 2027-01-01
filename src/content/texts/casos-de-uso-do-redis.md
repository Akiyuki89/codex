> [!definicao]
>
> **Caso de uso** é uma situação real em que a ferramenta resolve um problema. Os do Redis têm algo em comum: **muita gente** perguntando ou escrevendo **a mesma coisa**, e a resposta precisa sair **na hora**.

> [!analogia] O que vai para o quadro do Beto
>
> O Beto não escreve tudo no quadro. Vai para lá o que alguém pergunta o tempo todo: os **pedidos abertos**, a **fila do forno**, as **mais pedidas** da noite, quem está **trabalhando agora**. Cada canto do quadro tem um desenho próprio para o seu assunto.

```animacao
cantos-do-quadro-redis
```

## O mapa

| Trabalho | O problema | Tipo usado |
| --- | --- | --- |
| Cache | A resposta demora e se repete | String com prazo |
| Sessão | Saber quem está logado | Hash ou string com prazo |
| Contador | Curtidas, visitas, estoque | String com `INCR` |
| Limite de uso | Barrar quem pede demais | Contador com prazo |
| Fila de tarefas | Fazer depois, sem perder | List ou Stream |
| Ranking | Quem está na frente | Sorted set |
| Aviso ao vivo | Contar a todos agora | Pub/Sub |
| Perto de mim | Lojas por distância | Geoespacial |
| Busca por sentido | Achar textos parecidos | Conjunto de vetores |

## Cache: a resposta pronta

Calcular o cardápio do dia exige somar estoque, preço e promoção. O Beto calcula uma vez e deixa no quadro por cinco minutos:

```text conversa
> SET cardapio:hoje "calabresa 42 | mussarela 38" EX 300
OK
> GET cardapio:hoje
"calabresa 42 | mussarela 38"
> TTL cardapio:hoje
(integer) 300
```

`EX 300` quer dizer "apague sozinho em 300 segundos". `TTL` mostra quanto falta.

## Contador: somar sem confusão

Cada visita ao site soma um. `INCR` faz isso em uma ordem só:

```text conversa
> INCR visitas:hoje
(integer) 1
> INCR visitas:hoje
(integer) 2
> INCR visitas:hoje
(integer) 3
```

## Fila: um põe, outro tira

O balcão coloca os pedidos no fim. O forno pega do começo:

```text conversa
> RPUSH fila:forno "mesa 4"
(integer) 1
> RPUSH fila:forno "mesa 7"
(integer) 2
> LPOP fila:forno
"mesa 4"
> LRANGE fila:forno 0 -1
1) "mesa 7"
```

## Ranking: sempre em ordem

```text conversa
> ZADD placar 120 "calabresa" 95 "mussarela" 130 "portuguesa"
(integer) 3
> ZRANGE placar 0 1 REV WITHSCORES
1) "portuguesa"
2) "130"
3) "calabresa"
4) "120"
```

Ninguém precisou ordenar nada. O Redis guarda os itens **já na ordem** dos pontos.

## Presença: quem está no turno

```text conversa
> SADD turno "Ana" "Caio"
(integer) 2
> SISMEMBER turno "Ana"
(integer) 1
> SISMEMBER turno "Duda"
(integer) 0
```

`1` é sim, `0` é não.

> [!nao] Uma ferramenta, vários papéis
>
> É comum um sistema começar com cache e, meses depois, usar o mesmo Redis para fila e limite de uso. Quando isso crescer, separe em servidores diferentes: o cache pode ser apagado a qualquer hora, e a fila não.

> [!atencao] Comece pelo problema
>
> Colocar Redis em um sistema que já responde rápido só acrescenta uma peça para cuidar. Meça primeiro o que está lento e depois escolha o canto do quadro.
