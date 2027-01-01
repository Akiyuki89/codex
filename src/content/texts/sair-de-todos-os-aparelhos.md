> [!definicao]
>
> **Sessão** é o que prova que você já entrou no sistema. Cada aparelho tem a sua. Para oferecer o botão "**sair de todos os aparelhos**", o sistema precisa saber **quais sessões são daquela pessoa**, e apagar todas.

> [!analogia] As pulseiras da Rosa
>
> Quem entra na festa do Beto ganha uma **pulseira numerada**. A Rosa tem três: dela, do filho e uma que **perdeu na rua**. Para cancelar todas, o Beto precisa da **ficha da Rosa**, com os três números anotados. Sem a ficha, teria de examinar o braço de todo mundo.

```animacao
pulseiras-da-rosa-redis
```

## O jeito clássico: um set por pessoa

Cada login cria a sessão e anota o código na ficha:

```text conversa
> SET sessao:aaa "rosa" EX 1800
OK
> SADD sessoes:rosa aaa
(integer) 1
> SET sessao:bbb "rosa" EX 1800
OK
> SADD sessoes:rosa bbb
(integer) 1
> SMEMBERS sessoes:rosa
1) "aaa"
2) "bbb"
> UNLINK sessao:aaa sessao:bbb sessoes:rosa
(integer) 3
> GET sessao:aaa
(nil)
```

Funciona em qualquer versão. O defeito: quando uma sessão **vence sozinha**, o código dela continua na ficha. É preciso limpar de vez em quando.

## O jeito novo: um hash com prazo por campo

Desde a versão 7.4, cada **linha** da ficha pode vencer sozinha, e a sobra não existe:

```text conversa
> HSETEX sessoes:rosa EX 1800 FIELDS 1 aaa "celular"
(integer) 1
> HSETEX sessoes:rosa EX 1800 FIELDS 1 bbb "TV da tia"
(integer) 1
> HGETALL sessoes:rosa
1) "aaa"
2) "celular"
3) "bbb"
4) "TV da tia"
> HTTL sessoes:rosa FIELDS 2 aaa bbb
1) (integer) 1800
2) (integer) 1800
> HDEL sessoes:rosa bbb
(integer) 1
> HEXISTS sessoes:rosa bbb
(integer) 0
> DEL sessoes:rosa
(integer) 1
```

- **Listar** os aparelhos: `HGETALL`.
- **Encerrar um**: `HDEL`.
- **Encerrar todos**: `DEL`.

O crachá entregue ao navegador precisa levar **de quem é** e **qual é**, como `rosa.aaa`, para o sistema saber em que ficha olhar.

## Um login completo

```js sessoes.js
import { createClient } from 'redis'
import { randomBytes } from 'node:crypto'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
const MEIA_HORA = 1800

async function entrar(pessoa, aparelho) {
  const codigo = randomBytes(16).toString('hex')
  await redis.hSetEx(`sessoes:${pessoa}`, { [codigo]: aparelho }, { expiration: { type: 'EX', value: MEIA_HORA } })
  return `${pessoa}.${codigo}`
}

async function conferir(cracha) {
  const [pessoa, codigo] = cracha.split('.')
  const [aparelho] = await redis.hGetEx(`sessoes:${pessoa}`, codigo, { expiration: { type: 'EX', value: MEIA_HORA } })
  return aparelho ? `${pessoa} no ${aparelho}` : 'precisa entrar de novo'
}

const celular = await entrar('rosa', 'celular')
const tablet = await entrar('rosa', 'tablet')

console.log(await conferir(celular))
console.log('Aparelhos:', Object.values(await redis.hGetAll('sessoes:rosa')))

await redis.del('sessoes:rosa')
console.log(await conferir(celular))
console.log(await conferir(tablet))
redis.close()
```

O resultado:

```text saída
rosa no celular
Aparelhos: [ 'tablet', 'celular' ]
precisa entrar de novo
precisa entrar de novo
```

O `hGetEx` lê **e renova** o prazo: quem está usando não é expulso.

O código da sessão tem 32 letras sorteadas por um gerador seguro. Um número em sequência poderia ser adivinhado.

## Quando encerrar todas

- A pessoa clicou no botão.
- Ela **trocou a senha**.
- A conta foi bloqueada, ou mudou de permissão.
- Houve suspeita de invasão.

## E o JWT?

Um **JWT** é um crachá que se prova sozinho, sem consultar nada. Por isso mesmo, **não dá para cancelar** antes do prazo. As saídas: prazo bem curto, mais uma consulta ao Redis para renovar; ou guardar "a partir de quando os crachás da Rosa valem" e recusar os mais velhos.

> [!atencao] Não guarde a sessão só no nome
>
> Chaves como `sessao:aaa` aparecem em logs e no `MONITOR`. Quem vê o código entra como a pessoa. Guarde no Redis um **resumo** (SHA-256) do código, e deixe o original só com o navegador.
