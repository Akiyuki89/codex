> [!definicao]
>
> `INCR` lê um número, **soma um** e grava, em uma operação só. `DECR` **tira um**. É a ferramenta para contar visitas, controlar estoque e gerar números em sequência.

> [!analogia] O contador de catraca
>
> Na entrada há uma **catraca com contador**. Cada pessoa que passa gira e o número sobe. Duas pessoas **não conseguem girar ao mesmo tempo**: o mecanismo não deixa. Ninguém precisa olhar o número, somar de cabeça e escrever de novo.

```animacao
catraca-na-entrada-redis
```

## O básico

```text conversa
> INCR visitas
(integer) 1
> INCR visitas
(integer) 2
> INCRBY visitas 10
(integer) 12
> DECR visitas
(integer) 11
> DECRBY visitas 5
(integer) 6
> INCRBY visitas -2
(integer) 4
> GET visitas
"4"
```

Não foi preciso criar a chave. Se ela não existe, o Redis começa do **zero**.

## Números em sequência

Como cada um recebe um número diferente, `INCR` serve para gerar senhas de atendimento ou códigos:

```text conversa
Ana> INCR senha
(integer) 1
Caio> INCR senha
(integer) 2
Duda> INCR senha
(integer) 3
```

Três pessoas ao mesmo tempo, três números. O único porém: se alguém pega o número e desiste, fica um **buraco** na sequência. Para nota fiscal, em que buraco é proibido, use o banco relacional.

## Centenas ao mesmo tempo

Quinhentos pedidos, vindos de dez conexões diferentes:

```js catraca.js
import { createClient } from 'redis'
const url = process.env.REDIS_URL
const pessoas = await Promise.all(Array.from({ length: 10 }, () => createClient({ url }).connect()))

await Promise.all(pessoas.map(async (pessoa) => {
  for (let i = 0; i < 50; i++) await pessoa.incr('catraca')
}))

console.log('Passaram:', await pessoas[0].get('catraca'))
for (const pessoa of pessoas) pessoa.close()
```

O resultado:

```text saída
Passaram: 500
```

Nenhum se perdeu.

## Por dia, por página, por hora

O segredo de um bom contador está no **nome** e no **prazo**:

```text conversa
> INCR visitas:2027-01-01
(integer) 1
> EXPIRE visitas:2027-01-01 7776000 NX
(integer) 1
> INCR visitas:2027-01-01
(integer) 2
> EXPIRE visitas:2027-01-01 7776000 NX
(integer) 0
```

Um contador por dia, que some em 90 dias. `NX` só põe o prazo na primeira vez; na segunda respondeu `0`.

Para muitos contadores de uma mesma coisa, use um hash: `HINCRBY pagina:7 curtidas 1`.

## Com limite e prazo, em uma ordem

Desde o Redis 8.8, o `INCREX` junta tudo. Estoque que nunca fica negativo:

```text conversa
> SET estoque 2
OK
> INCREX estoque BYINT -1 LBOUND 0
1) (integer) 1
2) (integer) -1
> INCREX estoque BYINT -1 LBOUND 0
1) (integer) 0
2) (integer) -1
> INCREX estoque BYINT -1 LBOUND 0
1) (integer) 0
2) (integer) 0
```

A resposta traz o valor e **quanto mudou**. Na terceira, mudou `0`: acabou, e a venda deve ser recusada.

## Erros comuns

```text conversa
> SET mesa "calabresa"
OK
> INCR mesa
(error) ERR value is not an integer or out of range
> SET preco 42.50
OK
> INCR preco
(error) ERR value is not an integer or out of range
> INCRBYFLOAT preco 1
"43.5"
> SET grande 9223372036854775807
OK
> INCR grande
(error) ERR increment or decrement would overflow
```

| Erro | Motivo |
| --- | --- |
| `value is not an integer` | Há texto ou casa decimal na chave |
| `would overflow` | Passou de 9 quintilhões, o máximo de 64 bits |

> [!atencao] Dinheiro em centavos
>
> `INCRBYFLOAT` faz contas com decimais, que podem perder um centavo aqui e ali. Guarde o preço em **centavos inteiros**: R$ 42,50 vira `4250`, e `INCRBY` é exato.
