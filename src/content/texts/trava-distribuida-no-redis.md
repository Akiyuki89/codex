> [!definicao]
>
> **Trava distribuída** é um combinado entre **vários servidores**: "só um faz isto por vez". Serve para fechar o caixa do dia, mandar o relatório, renovar um cache. No Redis, a trava é **uma chave**: quem consegue criá-la é o dono.

> [!analogia] A chave do depósito
>
> O depósito tem **uma chave só**, pendurada no balcão. Quem a pega entra; os outros esperam. Três cuidados fazem funcionar. Um: se a pessoa **sumir** com a chave, em dez minutos o chaveiro faz outra (prazo). Dois: cada um prende na chave a **sua fita colorida** (senha). Três: **só devolve** quem confere que a fita é a sua. Sem o terceiro, alguém atrasado devolveria a chave que **já é de outro**.

```animacao
chave-do-deposito-redis
```

## Pegar

```text conversa
Caio> SET trava:caixa "fita-azul" NX PX 10000
OK
Lia> SET trava:caixa "fita-rosa" NX PX 10000
(nil)
```

- `NX`: só se não existir. O Caio ouviu `OK`; a Lia, `(nil)`.
- `PX 10000`: some em 10 segundos, mesmo que o Caio caia.
- O valor é a **fita**: um texto sorteado, diferente a cada vez.

## Soltar: o erro comum

Usar `DEL` parece certo, e está errado. Veja a sequência:

1. O Caio pega a trava por 10 segundos e demora 12.
2. Aos 10, a trava **vence**, e a Lia pega.
3. Aos 12, o Caio termina e dá `DEL`. Ele apagou a trava **da Lia**.
4. Um terceiro entra. Agora são dois no depósito.

Soltar é "**apague só se a fita for a minha**". Desde a versão 8.4, há um comando para isso:

```text conversa
Caio> DELEX trava:caixa IFEQ "fita-azul"
(integer) 0
Lia> DELEX trava:caixa IFEQ "fita-rosa"
(integer) 1
```

Em versões anteriores, um script faz o mesmo:

```lua soltar.lua
if redis.call('GET', KEYS[1]) == ARGV[1] then
  return redis.call('DEL', KEYS[1])
end
return 0
```

## Completo, com três candidatos

```js trava.js
import { createClient } from 'redis'
import { randomUUID } from 'node:crypto'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))

async function comTrava(nome, prazo, trabalho) {
  const fita = randomUUID()
  const pegou = await redis.set(nome, fita, { NX: true, PX: prazo })
  if (!pegou) return false
  try {
    await trabalho()
    return true
  } finally {
    await redis.eval(
      "if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end return 0",
      { keys: [nome], arguments: [fita] },
    )
  }
}

await Promise.all(['Caio', 'Lia', 'Duda'].map(async (quem) => {
  const fez = await comTrava('trava:caixa', 5000, async () => {
    console.log(quem, 'está fechando o caixa')
    await esperar(200)
  })
  if (!fez) console.log(quem, 'viu que já há alguém e foi embora')
}))

console.log('Trava ainda existe?', Boolean(await redis.exists('trava:caixa')))
redis.close()
```

O resultado:

```text saída
Caio está fechando o caixa
Lia viu que já há alguém e foi embora
Duda viu que já há alguém e foi embora
Trava ainda existe? false
```

O `finally` solta a trava mesmo se o trabalho der erro.

## Desistir ou esperar?

| Situação | Comportamento |
| --- | --- |
| Tarefa que basta acontecer uma vez | Não pegou? Vá embora |
| Cada um precisa da sua vez | Tente de novo, com uma pausa e um pouco de acaso |

## O trabalho demora mais que o prazo

Duas saídas:

- **Prazo folgado**, bem maior que o pior caso.
- **Renovar**: a cada terço do prazo, aumente, **conferindo a fita**:

```text conversa
> EVAL "if redis.call('GET',KEYS[1]) == ARGV[1] then return redis.call('PEXPIRE',KEYS[1],ARGV[2]) end return 0" 1 trava:caixa fita-azul 30000
(integer) 1
> PTTL trava:caixa
(integer) 29994
```

Bibliotecas prontas, como o Redisson em Java, já renovam sozinhas.

> [!nao] Talvez você não precise
>
> Muita trava existe para evitar fazer algo duas vezes. Às vezes dá para tornar a repetição **inofensiva**, com uma chave única no banco. É mais seguro que qualquer trava.

> [!atencao] A trava pode falhar
>
> Se o programa congela por 15 segundos, a trava vence, outro entra, e o primeiro acorda achando que ainda é o dono. O prazo protege contra quem some, e não contra quem **volta**. Quando isso custa dinheiro, use também o token de cerca, assunto do próximo artigo.
