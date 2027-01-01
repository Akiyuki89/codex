> [!definicao]
>
> **Cliente** é a biblioteca que traduz o seu código em pedidos ao Redis. Ela mantém uma **conexão**, um canal aberto com o servidor. **Pool** é um grupo de conexões já abertas, que o programa **pega emprestada e devolve**.

> [!analogia] A linha telefônica com o balcão
>
> Ligar para a pizzaria dá trabalho: discar, esperar, dizer "alô". Quem faz dez pedidos **não desliga** a cada um: mantém a linha. Um escritório grande tem **alguns telefones já ligados** com o balcão, e cada funcionário usa um e devolve. Ruim é cada pessoa instalar uma linha nova a cada pedido.

```animacao
linha-com-o-balcao-redis
```

## Conectar uma vez

Com o cliente oficial do Node.js, instalado com `npm install redis`:

```js conexao.js
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
redis.on('error', (erro) => console.error('Redis:', erro.message))
await redis.connect()

await redis.set('mesa:4', 'calabresa')
console.log(await redis.get('mesa:4'))

redis.close()
```

O resultado:

```text saída
calabresa
```

- `REDIS_URL` é o endereço, como `redis://localhost:6379`. Fica fora do código, em uma variável de ambiente.
- `on('error', …)` é obrigatório na prática: sem quem ouça o erro, uma queda do Redis encerra o programa.
- `connect()` roda **uma vez**, ao ligar o programa. Não a cada pedido.

## Quanto custa ligar de novo

Trezentos pedidos, abrindo uma conexão para cada um, e depois na mesma conexão:

```js custo.js
import { createClient } from 'redis'
const url = process.env.REDIS_URL

let inicio = performance.now()
for (let i = 0; i < 300; i++) {
  const novo = await createClient({ url }).connect()
  await novo.get('mesa:4')
  novo.destroy()
}
console.log('Uma conexão por pedido:', Math.round(performance.now() - inicio), 'ms')

const redis = await createClient({ url }).connect()
inicio = performance.now()
for (let i = 0; i < 300; i++) await redis.get('mesa:4')
console.log('A mesma conexão:       ', Math.round(performance.now() - inicio), 'ms')
redis.destroy()
```

O resultado:

```text saída
Uma conexão por pedido: 267 ms
A mesma conexão:        41 ms
```

E isso sem senha nem criptografia. Com elas, ligar fica bem mais caro.

## Preciso de pool?

Depende de como a sua linguagem trabalha:

| Linguagem | Costume | Por quê |
| --- | --- | --- |
| Node.js | Uma conexão resolve | Os pedidos já vão em fila pela mesma linha |
| Python | Pool, já embutido no `redis-py` | Cada thread pega uma conexão |
| Java com Jedis | Pool | A conexão não pode ser dividida entre threads |
| Java com Lettuce | Uma conexão compartilhada | Ela aceita várias threads |
| Go | Pool, já embutido no `go-redis` | Muitas goroutines ao mesmo tempo |

O tamanho do pool raramente precisa ser grande. Como o Redis atende um por vez, 10 ou 20 conexões por processo costumam bastar. Multiplique pelo número de processos e compare com o limite do servidor:

```text conversa
> CONFIG GET maxclients
1) "maxclients"
2) "10000"
```

## Conexões que precisam ficar sozinhas

Algumas ordens **ocupam a linha** e não deixam passar mais nada:

- `BLPOP`, `BLMOVE`, `XREAD BLOCK`: ficam esperando chegar algo.
- `SUBSCRIBE`: a conexão passa a só ouvir avisos.
- `WATCH` com `MULTI`: a conversa é daquela conexão.

Para elas, abra uma conexão extra. No Node.js, `redis.duplicate()` cria outra igual. Os clientes atuais também têm um pool para isso:

```js espera.js
import { createClient } from 'redis'

const redis = await createClient({ url: process.env.REDIS_URL }).connect()
const ouvinte = await redis.duplicate().connect()

const chegada = ouvinte.blPop('fila:forno', 2)
await redis.rPush('fila:forno', 'mesa 4')
console.log(await chegada)

redis.close()
ouvinte.close()
```

O resultado:

```text saída
{ key: 'fila:forno', element: 'mesa 4' }
```

## Dar nome às linhas

Com dezenas de programas ligados, o nome ajuda a achar o culpado:

```text conversa
Forno> CLIENT SETNAME forno-1
OK
Forno> CLIENT GETNAME
"forno-1"
```

No Node.js, passe `name: 'forno-1'` ao criar o cliente. O nome aparece no `CLIENT LIST`.

> [!atencao] Funções na nuvem multiplicam conexões
>
> Em ambientes que criam uma cópia do programa por pedido, cada cópia abre a própria conexão, e o limite estoura de repente. Crie o cliente **fora** da função que atende o pedido, para ser reaproveitado, ou use um serviço com acesso por HTTP.
