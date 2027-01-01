> [!definicao]
>
> Memória é a parte **cara** do Redis. Antes de comprar mais, dá para gastar menos. Em ordem de ganho: **jogar fora** o que não serve, **agrupar** o que é pequeno, **encolher** o que é grande.

> [!analogia] A geladeira da pizzaria
>
> A geladeira lotou. Antes de comprar outra, o Beto abre a porta. **Um terço** é resto que ninguém vai usar: lixo. Depois, vinte potinhos **com uma colher de molho cada**, que cabem em **um pote só**. Por último, as **caixas de papelão**, que dobradas ocupam um quarto do espaço. A geladeira velha sobrou.

```animacao
geladeira-da-pizzaria-redis
```

## 1. Prazo em tudo que envelhece

Quantas chaves **não têm prazo**? O `INFO` conta:

```bash
redis-cli INFO keyspace
```

```text saída
# Keyspace
db0:keys=1200,expires=900,avg_ttl=599921,subexpiry=0
```

`keys` é o total; `expires`, as que têm prazo. Trezentas ficarão para sempre, e alguém precisa dizer por quê.

Não use o **mesmo** prazo para todas. Mil chaves criadas juntas vencem juntas, e o site inteiro corre ao banco. Some um pedaço sorteado: 600 segundos, mais até 60.

## 2. Agrupar o que é pequeno

Cada chave tem um **custo fixo**. Cem mil chaves minúsculas pagam cem mil vezes. Guardadas em mil hashes de cem campos:

```js agrupar.js
import { createClient } from 'redis'
const r = await createClient({ url: process.env.REDIS_URL }).connect()
const memoria = async () => Number((await r.info('memory')).match(/used_memory:(\d+)/)[1])

async function medir(nome, script) {
  await r.flushAll('SYNC')
  const antes = await memoria()
  await r.eval(script)
  console.log(nome.padEnd(30), ((await memoria() - antes) / 1e6).toFixed(1).padStart(5), 'MB')
}

await medir('100 mil strings', `for i = 1, 100000 do redis.call('SET', 'ponto:' .. i, i) end`)
await medir('1.000 hashes de 100 campos', `for i = 1, 100000 do redis.call('HSET', 'ponto:' .. math.floor(i / 100), i % 100, i) end`)
await medir('100 hashes de 1.000 campos', `for i = 1, 100000 do redis.call('HSET', 'ponto:' .. math.floor(i / 1000), i % 1000, i) end`)
r.destroy()
```

O resultado:

```text saída
100 mil strings                  4.7 MB
1.000 hashes de 100 campos       0.8 MB
100 hashes de 1.000 campos       3.0 MB
```

O segundo gasta uma fração do primeiro. E o terceiro, com hashes **maiores**, volta a gastar muito. Por quê?

## O limite do aperto

Coleções pequenas são guardadas em um formato espremido, o **listpack**. Passou do limite, o Redis troca para outro, rápido e gastador:

```text conversa
> CONFIG GET hash-max-listpack-*
1) "hash-max-listpack-entries"
2) "512"
3) "hash-max-listpack-value"
4) "64"
> OBJECT ENCODING h
"listpack"
> HSET h 513 1
(integer) 1
> OBJECT ENCODING h
"hashtable"
```

**512 campos**, ou **um** valor com mais de **64 bytes**, e o hash inteiro muda de formato. Ele não volta atrás quando encolhe. Aumentar os limites economiza memória e deixa cada acesso mais lento; meça antes.

## 3. Nomes mais curtos, com juízo

```text conversa
> SET informacoes:do:cliente:numero:7:nome:completo Rosa
OK
> SET cli:7:nome Rosa
OK
> MEMORY USAGE informacoes:do:cliente:numero:7:nome:completo
(integer) 72
> MEMORY USAGE cli:7:nome
(integer) 40
```

Em um milhão de chaves, a diferença passa de 30 MB. Mas `c7n` já é economia demais: ninguém entende. Encurte o que se repete e mantenha legível.

## 4. Comprimir o que é grande

```js comprimir.js
import { gzipSync } from 'node:zlib'
const pequeno = JSON.stringify({ id: 7, nome: 'Rosa' })
const grande = JSON.stringify(Array.from({ length: 200 }, (_, i) => ({ id: i, sabor: 'calabresa', preco: 40 + (i % 7), disponivel: true })))
for (const [nome, texto] of [['pequeno', pequeno], ['grande', grande]]) {
  const t = performance.now()
  const menor = gzipSync(texto)
  console.log(nome.padEnd(8), texto.length, '→', menor.length, 'bytes em', (performance.now() - t).toFixed(1), 'ms')
}
```

O resultado:

```text saída
pequeno  22 → 42 bytes em 1.0 ms
grande   11891 → 834 bytes em 0.2 ms
```

O texto pequeno **aumentou**. O grande encolheu muito. Uma regra prática: comprima a partir de uns 2 KB. Em troca, gasta-se processador nos dois lados, e não dá mais para ler o valor no terminal.

## 5. O tipo certo

| Em vez de | Use | Ganho |
| --- | --- | --- |
| Set para contar visitantes | HyperLogLog | No máximo 12 KB |
| Uma chave por "entrou hoje" | Bitmap | 1 bit por pessoa |
| JSON inteiro para mudar um campo | Hash | Menos tráfego |
| Números como texto com enfeite | O número puro | `42` ocupa menos que `"R$ 42,00"` |

## A ordem do trabalho

**Antes de comprar memória**

```fluxo
Pesar | redis-cli --keystats mostra as campeãs
Dar prazo | O que não precisa ser eterno
Agrupar e encolher | Só nas famílias que pesam
Definir maxmemory e a política | Para o dia em que faltar
```

> [!atencao] Não espreme o que já cabe
>
> Agrupar chaves em hashes complica o código e tira o prazo individual de cada item (até a 7.4, que trouxe prazo por campo). Se o banco tem 300 MB em uma máquina de 4 GB, deixe como está. Gaste o seu tempo onde há dor.
