> [!definicao]
>
> Quando o prazo de uma chave acaba, o Redis a apaga de **dois jeitos**: **na hora em que alguém a procura** e em uma **ronda** que passa várias vezes por segundo. Você nunca recebe um valor vencido, mas a memória pode demorar um instante para ser devolvida.

> [!analogia] Iogurte vencido na geladeira
>
> O Beto não fica parado olhando a data de cada iogurte. Ele faz duas coisas. Quando alguém **pega um**, ele confere a data e, se venceu, joga fora em vez de servir. E, de tempos em tempos, ele **abre a geladeira e olha uns vinte**, ao acaso. Se muitos estavam vencidos, olha mais vinte. Ninguém jamais **come** iogurte vencido, mas um pode ficar um tempinho esquecido no fundo.

```animacao
iogurte-vencido-redis
```

## Jeito 1: ao ser procurada

Chama-se expiração **passiva**. A cada uso, o Redis olha o prazo antes. Venceu? Ele apaga e responde como se não existisse.

## Jeito 2: a ronda

Chama-se expiração **ativa**. Uma chave que ninguém mais procura ficaria ocupando memória para sempre. Por isso, cerca de **dez vezes por segundo**, o Redis faz assim:

**A ronda**

```fluxo
Sortear um punhado | Chaves que têm prazo
Apagar as vencidas | Libera a memória
Muitas vencidas? | Repete na hora
Poucas vencidas? | Para até a próxima ronda
```

Ele também tem um limite de tempo por ronda, para não segurar a fila.

Vamos criar dez mil chaves que vencem em um segundo e **não tocar** nelas:

```text conversa
> EVAL "for i=1,10000 do redis.call('SET','iogurte:'..i,'x','PX',1000) end return redis.call('DBSIZE')" 0
(integer) 10000
> DBSIZE
(integer) 10000
> DBSIZE
(integer) 0
```

Ninguém leu nenhuma, e elas foram embora. No primeiro `DBSIZE`, o prazo tinha acabado de passar e a ronda ainda não viera: a contagem inclui as vencidas que esperam a limpeza.

```bash
redis-cli INFO stats | grep -E '^expired_keys'
```

```text saída
expired_keys:10000
expired_keys_active:10000
```

## O problema do vencimento em massa

Se um milhão de chaves vence **no mesmo segundo**, a ronda trabalha no limite, e os clientes sentem. Pior: todos os dados do cache somem juntos, e o banco leva a pancada.

A cura é **espalhar**. Some um pouco de acaso ao prazo:

```js espalhar.js
const base = 300
const prazo = () => base + Math.floor(Math.random() * 60)

console.log('Prazos:', Array.from({ length: 6 }, prazo).join(', '))
```

O resultado:

```text saída
Prazos: 331, 333, 359, 321, 317, 300
```

Em vez de tudo vencer em 300 segundos, vence entre 300 e 360.

## Nas réplicas

Uma réplica, a cópia do servidor principal, **não apaga sozinha**. Ela espera a ordem do principal. Ainda assim, não entrega o que já venceu: se alguém ler, responde que não existe.

## Não confunda com eviction

| | Expiração | Eviction |
| --- | --- | --- |
| Motivo | O prazo acabou | A memória **encheu** |
| Quem é apagado | Só chaves com prazo vencido | Depende da política escolhida |
| Você controla com | `EXPIRE`, `EX` | `maxmemory`, `maxmemory-policy` |
| Contador no `INFO` | `expired_keys` | `evicted_keys` |

> [!atencao] A memória não cai na hora
>
> Depois de um vencimento em massa, o sistema operacional pode continuar mostrando o Redis grande por um tempo. O espaço está livre **para o Redis** usar de novo. O artigo sobre fragmentação explica essa diferença.
