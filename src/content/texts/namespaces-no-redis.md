> [!definicao]
>
> **Namespace** quer dizer "espaço de nomes". No Redis, é o começo do nome da chave: `loja:sessao:9` e `blog:sessao:9` convivem sem se chocar. O servidor **não sabe** que isso é uma divisão. Quem a faz respeitar é você, ou uma ACL.

> [!analogia] Duas marcas no mesmo quadro
>
> A Dona Cida, da confeitaria ao lado, pediu para usar **um pedaço do quadro** do Beto. Combinaram: tudo dela começa com "**Cida:**". Funciona enquanto todos lembram. Um dia, um ajudante distraído apaga "mesa 4"... da Cida. Então o Beto passa uma **fita no meio** e dá a cada ajudante um crachá: **o seu lado, e só ele**.

```animacao
fita-no-quadro-redis
```

## Por que separar

- **Dois programas no mesmo Redis** escolhem o mesmo nome, `sessao:9`, e um estraga o outro.
- **Apagar só o de um**: `loja:*` pode ser percorrido com `SCAN`; sem prefixo, não há como saber de quem é.
- **Permissão**: a ACL trabalha com padrões de nome.

## Um prefixo que não se esquece

Escrever `loja:` à mão em cem lugares é pedir erro. Faça uma função, em um lugar só:

```js espaco.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()

const espaco = (nome) => (...partes) => [nome, ...partes].join(':')
const loja = espaco('loja')
const blog = espaco('blog')

await redis.set(loja('sessao', 9), 'Rosa no carrinho')
await redis.set(blog('sessao', 9), 'Ivo escrevendo')
console.log(await redis.get(loja('sessao', 9)), '|', await redis.get(blog('sessao', 9)))

async function esvaziar(nome) {
  let apagadas = 0
  for await (const chaves of redis.scanIterator({ MATCH: `${nome}:*`, COUNT: 200 })) {
    if (chaves.length) apagadas += await redis.unlink(chaves)
  }
  return apagadas
}
console.log('Apagadas do blog:', await esvaziar('blog'))
console.log('Sobrou:', await redis.keys('*'))
redis.destroy()
```

O resultado:

```text saída
Rosa no carrinho | Ivo escrevendo
Apagadas do blog: 1
Sobrou: [ 'loja:sessao:9' ]
```

Algumas bibliotecas têm isso pronto, como a opção `keyPrefix` do ioredis. Cuidado: nem todo comando recebe o prefixo, e padrões de `SCAN` costumam ficar de fora.

## O prefixo que o servidor cobra

```text conversa
> ACL SETUSER loja on >senha-loja ~loja:* &loja:* +@all -@dangerous -@admin
OK
> ACL SETUSER blog on >senha-blog ~blog:* &blog:* +@all -@dangerous -@admin
OK
> SET loja:sessao:9 "Rosa no carrinho"
OK
Blog> AUTH blog senha-blog
OK
Blog> SET blog:post:1 "Massa fina"
OK
Blog> GET loja:sessao:9
(error) NOPERM No permissions to access a key
Blog> FLUSHALL
(error) NOPERM User blog has no permissions to run the 'flushall' command
Blog> SCAN 0
1) "0"
2) 1) "blog:post:1"
   2) "loja:sessao:9"
```

O `GET` na chave da loja foi barrado, e o `FLUSHALL` também. Repare na última linha: `SCAN` **não respeita** o padrão de chaves, e mostraria os **nomes** das chaves dos outros, mesmo sem deixar ler os valores. Se nem os nomes podem vazar, tire-o: `-scan -randomkey -dbsize`.

## O que continua dividido

| | Prefixo | Prefixo + ACL | Instância separada |
| --- | --- | --- | --- |
| Nomes não se chocam | Sim | Sim | Sim |
| Um não lê o outro | Não | Sim | Sim |
| Um comando lento de um trava o outro | Sim | Sim | **Não** |
| Um enche a memória do outro | Sim | Sim | **Não** |
| Reiniciar um derruba o outro | Sim | Sim | **Não** |
| Trabalho de manter | Nenhum | Pouco | Mais um servidor |

Clientes que **não se conhecem** e pagam por isso merecem instâncias separadas. Uma vazia ocupa poucos megabytes.

> [!nao] E o SELECT 1, SELECT 2?
>
> Os bancos numerados separam os nomes, mas não a memória nem a velocidade, e no cluster só existe o zero. Prefixo é melhor quase sempre.

> [!atencao] Identificador vindo de fora
>
> Se o prefixo contém algo que o visitante envia, como `cliente:${id}`, um `id` com valor `7:segredo` alcança outra chave. Valide: aceite só números ou letras, e nunca `:` nem `*`.
