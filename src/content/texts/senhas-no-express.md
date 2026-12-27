> [!definicao]
>
> Um **hash** é um código calculado a partir da senha, que **não tem volta**: com o código, ninguém descobre a senha. Para conferir um login, você calcula de novo e **compara**.

> [!analogia] O bolo e a receita
>
> Do bolo pronto, ninguém tira os ovos de volta. Mas quem tem a **receita** faz outro igual e compara. O hash é o bolo. E o **sal** é uma pitada sorteada para cada pessoa: duas pessoas com a mesma receita saem com bolos **diferentes**, e o ladrão não consegue comparar um com o outro.

```animacao
bolo-nao-volta-a-ser-ovo-express
```

## Por que um hash lento

Um hash comum, como o SHA-256, é feito para ser **rápido**. Quem rouba o banco testa bilhões de senhas por segundo. As funções próprias para senha gastam **tempo e memória** de propósito. Para um login, 40 ms não são nada. Para um bilhão de tentativas, são mais de um ano.

| Função | Situação |
| --- | --- |
| **Argon2id** | Primeira escolha |
| **scrypt** | Boa, e existe em versões antigas do Node |
| **bcrypt** | Aceitável em sistemas que já usam. Ignora o que passa de 72 bytes |
| SHA-256, MD5 | **Nunca** para senhas |

## No código

O Argon2 vem no `node:crypto` desde a versão 24.7, sem pacote:

```ts senhas.ts
import { argon2, randomBytes, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const calcular = promisify(argon2)

// 19 MiB de memória, 2 passadas, 1 faixa
const CUSTO = { memory: 19_456, passes: 2, parallelism: 1, tagLength: 32 }

export async function gerarHash(senha: string): Promise<string> {
  const sal = randomBytes(16)
  const hash = await calcular('argon2id', { ...CUSTO, message: senha, nonce: sal })
  const { memory: m, passes: t, parallelism: p } = CUSTO
  return `argon2id$${m}$${t}$${p}$${sal.toString('base64url')}$${hash.toString('base64url')}`
}

export async function senhaConfere(senha: string, guardado: string): Promise<boolean> {
  const [, m, t, p, sal, hash] = guardado.split('$')
  if (!sal || !hash) return false

  const esperado = Buffer.from(hash, 'base64url')
  const calculado = await calcular('argon2id', {
    message: senha,
    nonce: Buffer.from(sal, 'base64url'),
    memory: Number(m),
    passes: Number(t),
    parallelism: Number(p),
    tagLength: esperado.length,
  })
  return timingSafeEqual(calculado, esperado)
}
```

O texto guardado leva junto o **sal** e o **custo**. Assim, você pode aumentar o custo no futuro, e os hashes antigos continuam funcionando.

```ts provar.ts
import { gerarHash, senhaConfere } from './senhas.ts'

const guardado = await gerarHash('cavalo-bateria-grampo')
console.log(guardado)
console.log(await gerarHash('cavalo-bateria-grampo'))
console.log(await senhaConfere('cavalo-bateria-grampo', guardado))
console.log(await senhaConfere('123456', guardado))
```

```bash
node provar.ts
```

```text Resposta
argon2id$19456$2$1$n62-G2pimJGjUv2qxu0EMA$IM4OFvZfXWRvqf2ZihqqWXr5QyRT7GbHrO3zFZXgMYc
argon2id$19456$2$1$wn_opBb5eirL4yq0KsTUmg$aEKyTHk9oy4j_5qHCX2PgynCrFBmqun3T0ezz2FGrJE
true
false
```

A mesma senha deu **dois textos diferentes**: é o sal trabalhando. E as duas conferências funcionaram.

## O e-mail que não existe

Se a conta não existe e você responde na hora, a resposta sai mais rápida do que com senha errada. Medindo o tempo, alguém descobre **quem tem conta**. Faça o mesmo trabalho nos dois casos:

```ts conferir-login.ts
import { gerarHash, senhaConfere } from './senhas.ts'

const HASH_FALSO = await gerarHash('ninguem-usa-esta-senha')

export async function conferirLogin<U extends { senhaHash: string }>(
  usuario: U | undefined,
  senha: string,
): Promise<U | null> {
  const confere = await senhaConfere(senha, usuario?.senhaHash ?? HASH_FALSO)
  return usuario && confere ? usuario : null
}
```

## As regras da senha

- **Tamanho importa mais que símbolos.** Peça ao menos 8 caracteres, melhor 12 ou mais, e aceite frases longas.
- **Ponha um limite alto**, como 200, para ninguém mandar um texto enorme só para gastar o seu processador.
- **Recuse as vazadas**, comparando com uma lista das mais comuns.
- **Não obrigue a troca** de tempos em tempos. As pessoas só mudam o número no fim.

> [!nao] Registrar a senha no log
>
> Um `console.log(req.body)` na rota de login grava a senha de todo mundo em texto puro. Veja como [esconder campos](/conceitos/logs-no-express).

> [!atencao] Aumentar o custo sem incomodar ninguém
>
> Você só vê a senha no **momento do login**. Se ela conferiu e o hash tem custo antigo, calcule de novo com o custo atual e salve. Em alguns meses, quase todos terão migrado.
