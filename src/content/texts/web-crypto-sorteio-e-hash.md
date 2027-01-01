> [!definicao]
>
> O objeto **`crypto`** tem ferramentas de segurança prontas: sorteio **imprevisível**, **hash** (a impressão digital de um conteúdo) e cifragem. Existe no navegador e no Node.js.

> [!analogia] O dado e a impressão digital
>
> `Math.random` é um dado que **um observador atento consegue prever**. Para um jogo, serve. Para um cofre, não. E a **impressão digital** identifica uma pessoa sem ter a pessoa dentro: dela você não reconstrói ninguém, mas sabe dizer "é a mesma".

```animacao
dado-e-digital-js
```

## Sorteios

```js sorteio.js
const id = crypto.randomUUID()
console.log(id.length, /^[0-9a-f]{8}-[0-9a-f]{4}-4/.test(id))

function codigo(tamanho) {
  const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const sorteados = crypto.getRandomValues(new Uint32Array(tamanho))
  return Array.from(sorteados, (n) => letras[n % letras.length]).join('')
}
console.log(codigo(6).length, codigo(6) !== codigo(6))
```

O resultado:

```text saída
36 true
6 true
```

Mostro só o tamanho, porque o resultado muda a cada vez. O alfabeto não tem `I`, `L`, `O`, `0` nem `1`, que as pessoas confundem ao ditar.

| Para | Use |
| --- | --- |
| Identificador de um registro | `crypto.randomUUID()` |
| Código, token, senha provisória | `crypto.getRandomValues()` |
| Jogo, cor ao acaso, animação | `Math.random()` |

## Hash

```js hash.js
async function sha256(texto) {
  const bytes = new TextEncoder().encode(texto)
  const resumo = await crypto.subtle.digest('SHA-256', bytes)
  return new Uint8Array(resumo).toHex()
}

const a = await sha256('sorvete de uva')
const b = await sha256('sorvete de uva!')
console.log(a)
console.log(b)
console.log((await sha256('x'.repeat(1_000_000))).length)
```

```text saída
f7a2366850d0955a669de15df906a1404f642caf88b6aeb4af8c3bec29644d79
7b582651e5f61c94566a8f51e525f7182ef848659edd9d53d5df41e955f16718
64
```

Um ponto de exclamação mudou **tudo**. E um milhão de letras deu o mesmo tamanho: 64. Não há caminho de volta do hash para o texto.

Serve para saber se dois arquivos são iguais, se um download chegou inteiro ou para nomear um arquivo pelo conteúdo.

> [!nao] toHex é recente
>
> `Uint8Array.prototype.toHex` chegou em 2025. Antes se escrevia `Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')`.

## Assinar e cifrar

`crypto.subtle` também cifra (`AES-GCM`), assina (`HMAC`, `ECDSA`) e deriva chaves. O nome *subtle* é um aviso da própria especificação: os detalhes são **sutis**, e um engano pequeno derruba a proteção sem dar erro. Use receitas de uma biblioteca revisada, e não invente a sua.

> [!atencao] SHA-256 não é para senhas
>
> Ele é **rápido**, e isso ajuda quem tenta adivinhar: bilhões de tentativas por segundo. Senhas pedem um algoritmo lento de propósito, como Argon2 ou bcrypt, rodando **no servidor**. E `crypto.subtle` só existe em `https://` ou `localhost`.
