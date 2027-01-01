> [!definicao]
>
> Uma operação é **atômica** quando acontece **inteira ou nem começa a ser vista**: ninguém enxerga a metade. No Redis, cada comando já é assim. Com um script, a **sua regra** também fica: conferir, calcular e gravar viram um passo só.

> [!analogia] Fechar a portinhola
>
> Beto precisa trocar o combo do dia: tirar duas pizzas do estoque, um refrigerante e anotar o pedido. Se ele fizer aos poucos, alguém vê o estoque **pela metade**. Então **fecha a portinhola do balcão**, confere **tudo**, mexe em tudo e **reabre**. Quem espera vê só o antes ou só o depois.

```animacao
portinhola-do-balcao-redis
```

## A receita: conferir tudo, gravar no fim

O combo só sai se **todos** os ingredientes tiverem saldo:

```lua combo.lua
-- KEYS: pedidos, depois uma chave de estoque por item
-- ARGV: número do pedido, depois a quantidade de cada item
for i = 2, #KEYS do
  local tem = tonumber(redis.call('GET', KEYS[i]) or '0')
  local quer = tonumber(ARGV[i])
  if tem < quer then
    return { 'faltou', KEYS[i], tem }
  end
end

for i = 2, #KEYS do
  redis.call('DECRBY', KEYS[i], ARGV[i])
end
redis.call('RPUSH', KEYS[1], ARGV[1])
return { 'vendido', ARGV[1] }
```

```bash
redis-cli MSET estoque:pizza 3 estoque:refri 1
redis-cli --eval combo.lua pedidos estoque:pizza estoque:refri , pedido:88 2 1
redis-cli --eval combo.lua pedidos estoque:pizza estoque:refri , pedido:89 1 1
redis-cli MGET estoque:pizza estoque:refri
```

```text saída
OK
vendido
pedido:88
faltou
estoque:refri
0
1
0
```

O segundo combo tinha pizza, e não tinha refrigerante. A pizza **não foi descontada**, porque as conferências vêm todas antes da primeira gravação.

Se a ordem fosse "confere e grava, confere e grava", a pizza sairia do estoque e o pedido seria recusado. O Redis não desfaz. **A ordem do script é a sua garantia.**

## Mil pedidos ao mesmo tempo

Cem entregadores, dez pizzas. Compare ler-e-gravar pelo programa com o script:

```js disputa.js
import { createClient } from 'redis'
const r = await createClient({ url: 'redis://127.0.0.1:6390' }).connect()
const SCRIPT = `
  local tem = tonumber(redis.call('GET', KEYS[1]))
  if tem < 1 then return 0 end
  redis.call('DECR', KEYS[1])
  return 1`

async function soltos() {
  const tem = Number(await r.get('pizza'))
  if (tem < 1) return 0
  await r.decr('pizza')
  return 1
}
const comScript = () => r.eval(SCRIPT, { keys: ['pizza'] })

for (const [nome, vender] of [['soltos', soltos], ['script', comScript]]) {
  await r.set('pizza', 10)
  const vendas = await Promise.all(Array.from({ length: 100 }, vender))
  console.log(nome, '| vendidas:', vendas.reduce((a, b) => a + b), '| estoque:', await r.get('pizza'))
}
r.destroy()
```

O resultado:

```text saída
soltos | vendidas: 100 | estoque: -90
script | vendidas: 10 | estoque: 0
```

Sem o script, todos leram "10" antes de alguém descontar, e o estoque ficou **negativo**.

## Repetir sem cobrar duas vezes

O cliente aperta "pagar" de novo porque a tela travou. O script guarda a **resposta** do primeiro pedido e a devolve na repetição:

```lua pagar.lua
-- KEYS: 1 recibo, 2 saldo   ARGV: 1 valor, 2 validade do recibo em segundos
local antes = redis.call('GET', KEYS[1])
if antes then
  return { 'repetido', antes }
end

local saldo = tonumber(redis.call('GET', KEYS[2]) or '0')
local valor = tonumber(ARGV[1])
if saldo < valor then
  return { 'recusado', tostring(saldo) }
end

local novo = redis.call('DECRBY', KEYS[2], valor)
redis.call('SET', KEYS[1], novo, 'EX', ARGV[2])
return { 'pago', tostring(novo) }
```

```bash
redis-cli SET saldo:rosa 100
redis-cli --eval pagar.lua recibo:88 saldo:rosa , 30 86400
redis-cli --eval pagar.lua recibo:88 saldo:rosa , 30 86400
redis-cli GET saldo:rosa
```

```text saída
OK
pago
70
repetido
70
70
```

Cobrou 30 uma vez só. Dinheiro de verdade mora no banco em disco, com a mesma ideia: [Idempotência](/conceitos/idempotencia-com-chave-unica).

## Antes de escrever, procure pronto

Muito script antigo virou comando. Um comando pronto é mais curto, mais rápido e já testado:

| Regra | Comando pronto | Desde |
| --- | --- | --- |
| Gravar só se não existir, com prazo | `SET … NX EX` | 2.6.12 |
| Gravar só se o valor ainda for este | `SET … IFEQ` | 8.4 |
| Apagar só se o valor for este | `DELEX … IFEQ` | 8.4 |
| Somar com teto e prazo | `INCREX` | 8.8 |
| Ler e apagar | `GETDEL`, `HGETDEL` | 6.2 e 8.0 |
| Mover de uma lista a outra | `LMOVE` | 6.2 |
| Atualizar só se a nota for maior | `ZADD … GT` | 6.2 |

## Os limites da garantia

- **Erro no meio não desfaz.** Um `redis.call` que falha na quinta linha deixa as quatro primeiras gravadas.
- **Não alcança fora do Redis.** O script não chama o banco, não abre arquivo, não acessa a internet.
- **Queda.** Se o servidor cair antes de gravar em disco, o script inteiro se perde. Nunca fica pela metade no AOF.
- **Cluster.** Todas as chaves na mesma gaveta: `{pedido:88}:estoque`, por exemplo.

> [!atencao] Conferir fora e gravar dentro
>
> Se o programa lê o saldo, decide e manda o script só para gravar, o buraco continua aberto. A conferência precisa estar **dentro** do script, junto da gravação.
