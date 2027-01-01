> [!definicao]
>
> Uma estrutura **probabilística** não guarda os dados: guarda um **resumo** deles. Por isso ocupa pouco, e por isso pode **errar de leve**, dentro de um limite que você escolhe. O Redis 8 traz cinco delas prontas, além do [HyperLogLog](/conceitos/bitmaps-e-hyperloglog).

> [!analogia] O segurança de boa memória
>
> Na porta da pizzaria, o Tonho não anota ninguém. Ele guarda **traços**: "alguém de boné vermelho e bigode já passou". Se ele diz "**esse aí nunca veio**", pode confiar. Se diz "acho que já veio", pode estar confundindo com outro de boné e bigode. Ele atende uma multidão sem usar uma folha de papel.

```animacao
tonho-na-porta-redis
```

## Bloom: já vi isto?

Você quer saber se um cupom **já foi usado**, entre milhões. Ao criar, diga o **erro aceito** e a **quantidade esperada**:

```text conversa
> BF.RESERVE cupons 0.01 1000
OK
> BF.ADD cupons "A1"
(integer) 1
> BF.MADD cupons "A2" "A3"
1) (integer) 1
2) (integer) 1
> BF.EXISTS cupons "A1"
(integer) 1
> BF.EXISTS cupons "Z9"
(integer) 0
> MEMORY USAGE cupons
(integer) 1512
```

`0.01` é 1% de chance de um "sim" enganado. Veja quanto ele erra de verdade, com mil cupons colocados e dez mil que **nunca** entraram:

```text conversa
> EVAL "for i=1,1000 do redis.call('BF.ADD','cupons','C'..i) end local e=0 for i=1,10000 do if redis.call('BF.EXISTS','cupons','X'..i)==1 then e=e+1 end end return 'enganos em 10000: '..e" 0
"enganos em 10000: 55"
```

Ficou abaixo do combinado. E "não" enganado **nunca** acontece.

**Onde usar:** nome de usuário já existe? Este e-mail já recebeu a campanha? Esta página já foi visitada? Se o Bloom diz não, nem consulte o banco.

## Cuckoo: igual, mas dá para apagar

Do Bloom não se tira nada. O Cuckoo permite:

```text conversa
> CF.RESERVE presentes 1000
OK
> CF.ADD presentes "Rosa"
(integer) 1
> CF.EXISTS presentes "Rosa"
(integer) 1
> CF.DEL presentes "Rosa"
(integer) 1
> CF.EXISTS presentes "Rosa"
(integer) 0
```

Apague só o que **você tem certeza** de que colocou. Apagar algo que nunca entrou pode remover o traço de outro.

## Count-Min: quantas vezes?

Conta repetições sem guardar os nomes. Pode dizer um pouco **a mais**, nunca a menos:

```text conversa
> CMS.INITBYPROB pedidos 0.001 0.01
OK
> CMS.INCRBY pedidos "calabresa" 5 "atum" 1
1) (integer) 5
2) (integer) 1
> CMS.INCRBY pedidos "calabresa" 2
1) (integer) 7
> CMS.QUERY pedidos "calabresa" "atum" "milho"
1) (integer) 7
2) (integer) 1
3) (integer) 0
```

Os dois números da criação: erro de até 0,1% do total, com 1% de chance de passar disso.

## Top-K: os campeões

Guarda só os **K mais frequentes**. Quando um novo entra, ele devolve quem saiu:

```text conversa
> TOPK.RESERVE campeas 2
OK
> TOPK.ADD campeas "calabresa" "calabresa" "atum" "calabresa" "milho" "milho"
1) (nil)
2) (nil)
3) (nil)
4) (nil)
5) "atum"
6) (nil)
> TOPK.LIST campeas WITHCOUNT
1) "calabresa"
2) (integer) 3
3) "milho"
4) (integer) 2
> TOPK.QUERY campeas "atum"
1) (integer) 0
```

Um sorted set faria o mesmo de forma exata, mas guardaria **todos** os nomes.

## t-digest: quanto espera a maioria?

A média engana: uma entrega de duas horas estraga a conta de noventa boas. O **percentil** é melhor: "95% dos clientes esperam até **X**".

```text conversa
> TDIGEST.CREATE espera
OK
> TDIGEST.ADD espera 20 22 25 21 30 24 23 120 26 28
OK
> TDIGEST.QUANTILE espera 0.5 0.9
1) "25"
2) "120"
> TDIGEST.CDF espera 30
1) "0.85"
> TDIGEST.MAX espera
"120"
```

- `0.5` é o valor do meio: metade espera menos do que isso. Com só dez medidas, a entrega de 120 minutos já pesa no `0.9`; com milhares, o número fica mais justo.
- `CDF 30` responde o contrário: que fração espera até perto de 30 minutos.

## Escolher

| Pergunta | Use | O erro possível |
| --- | --- | --- |
| Já vi isto? | Bloom | Um "sim" enganado |
| Já vi isto, e vou apagar depois? | Cuckoo | Um "sim" enganado |
| Quantas vezes vi isto? | Count-Min | Conta um pouco a mais |
| Quais os mais vistos? | Top-K | Trocar os últimos da lista |
| Quanto demora para 95%? | t-digest | Valor aproximado |
| Quantos diferentes? | HyperLogLog | Perto de 1% para mais ou menos |

> [!nao] Precisa de módulo?
>
> No Redis 8, não: já vêm incluídas. Em versões anteriores, era o módulo RedisBloom, que vinha no Redis Stack. O Valkey tem um módulo próprio para Bloom.

> [!atencao] Calcule o tamanho antes
>
> Um Bloom que passa da quantidade prevista cria camadas novas: fica maior e mais lento. Com `NONSCALING`, ele recusa. Estime com folga, e não use nada disto para dinheiro ou permissão de acesso, em que "quase certo" não serve.
