> [!definicao]
>
> **Pipeline** é mandar **vários comandos de uma vez**, sem esperar a resposta de cada um. As respostas voltam **juntas e na mesma ordem**. O Redis faz o mesmo trabalho; o que some é o tempo parado, esperando a rede.

> [!analogia] A bandeja do Léo
>
> O garçom Léo leva **um copo por vez** até a mesa. Serve, volta, pega o próximo. São dez copos e dez caminhadas. Ana lhe dá uma **bandeja**: dez copos, **uma caminhada**. Encher os copos demora a mesma coisa. Quem ficou mais curto foi o **caminho**.

```animacao
bandeja-do-leo-redis
```

## Quanto se ganha

O programa abaixo grava mil bilhetes de duas formas. Na primeira, espera cada resposta. Na segunda, pede todos e espera no fim:

```js bandeja.js
import { createClient } from 'redis'
const r = await createClient({ url: 'redis://127.0.0.1:6390' }).connect()
const medir = async (nome, tarefa) => {
  const inicio = performance.now()
  await tarefa()
  return { nome, ms: performance.now() - inicio }
}

const um = await medir('um por vez', async () => {
  for (let i = 0; i < 1000; i++) await r.set(`mesa:${i}`, 'livre')
})
const todos = await medir('pipeline', async () => {
  const pedidos = []
  for (let i = 0; i < 1000; i++) pedidos.push(r.set(`mesa:${i}`, 'livre'))
  await Promise.all(pedidos)
})

console.log('o pipeline foi mais rápido?', todos.ms < um.ms)
console.log('pelo menos 3 vezes?', um.ms / todos.ms > 3)
console.log('bilhetes gravados:', await r.dbSize())
r.destroy()
```

O resultado:

```text saída
o pipeline foi mais rápido? true
pelo menos 3 vezes? true
bilhetes gravados: 1000
```

No `node-redis` não há um botão de pipeline: os comandos pedidos **no mesmo instante**, sem `await` entre eles, saem juntos. É isso que o `Promise.all` faz.

Aqui o servidor está no mesmo computador, onde a viagem é curtíssima. Pela rede, a diferença cresce. Uma conta com ida e volta de 1 milissegundo:

| Forma | Viagens | Só de espera |
| --- | --- | --- |
| 1.000 comandos, um por vez | 1.000 | 1 segundo |
| 1.000 comandos em um pipeline | 1 | 1 milissegundo |
| `MSET` com 1.000 chaves | 1 | 1 milissegundo |

## Por baixo, é só texto em sequência

Para ver sem biblioteca nenhuma, mandamos três pedidos grudados, direto pelo `nc`, um programa que só envia e recebe texto:

```bash
printf 'SET massa 5\r\nINCR massa\r\nGET massa\r\n' | nc -w 1 127.0.0.1 6379
```

```text saída
+OK
:6
$1
6
```

Três respostas, na ordem dos pedidos: `+OK`, o número `:6` e o texto de tamanho `$1`, que é `6`.

## Carregar um arquivo enorme

O `redis-cli --pipe` lê comandos de um arquivo e manda tudo em sequência. É o jeito certo de carregar dados pela primeira vez:

```bash
for i in $(seq 1 50000); do echo "SET cliente:$i ativo"; done > carga.txt
redis-cli --pipe < carga.txt
redis-cli DBSIZE
```

```text saída
All data transferred. Waiting for the last reply...
Last reply received from server.
errors: 0, replies: 50000
50000
```

`errors: 0` é a linha que interessa: um erro no meio **não para** os outros.

## Pipeline não é transação

Os comandos viajam juntos, mas não formam um bloco trancado. Se um falhar, os demais continuam. E outro cliente pode ser atendido entre dois deles:

```js erro.js
import { createClient } from 'redis'
const r = await createClient({ url: 'redis://127.0.0.1:6390' }).connect()
await r.set('sabor', 'calabresa')
const respostas = await Promise.allSettled([
  r.set('mesa:4', 'ocupada'),
  r.incr('sabor'),
  r.set('mesa:5', 'ocupada'),
])
for (const x of respostas) console.log(x.status, '|', x.value ?? x.reason.message)
r.destroy()
```

O resultado:

```text saída
fulfilled | OK
rejected | ERR value is not an integer or out of range
fulfilled | OK
```

Com `Promise.all`, o primeiro erro encerra a espera, e você não fica sabendo dos outros. Para conferir um por um, use `Promise.allSettled`.

| Preciso de | Use |
| --- | --- |
| Menos viagens | Pipeline |
| Ninguém no meio | [MULTI e EXEC](/conceitos/multi-e-exec-no-redis) |
| Ler, decidir e gravar sem ninguém no meio | [Script em Lua](/conceitos/eval-no-redis) |
| Gravar várias strings | `MSET`, que é um comando só |

## Os cuidados

- **Tamanho.** O Redis guarda as respostas na memória até o cliente ler. Mande em lotes, por exemplo de mil a dez mil comandos, e espere o lote antes de mandar o próximo.
- **Dependência.** Não dá para usar a resposta do primeiro no segundo: quando você a recebe, o segundo já foi.
- **Queda no meio.** Se a conexão cair, alguns comandos rodaram, e você não sabe quais. Prefira comandos que podem ser repetidos sem estrago.
- **Cluster.** Cada nó recebe a própria bandeja. O cliente de cluster costuma separar sozinho.

> [!atencao] O laço que esconde mil viagens
>
> Procure por `await` dentro de `for` no código que fala com o Redis. É o motivo mais comum de "o Redis está lento" quando o servidor está quase parado.
