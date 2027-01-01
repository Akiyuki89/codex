> [!definicao]
>
> `WATCH` **vigia** uma chave. Se alguém mexer nela antes do seu `EXEC`, a transação **inteira é cancelada**, e você tenta de novo. Chama-se trava **otimista** porque ela **não tranca** ninguém: aposta que ninguém vai mexer e confere no fim.

> [!analogia] A última mesa
>
> Ana olha o quadro: "mesa 7, **livre**". Enquanto fala com o cliente, guarda de cabeça **como o quadro estava**. Antes de escrever o nome, **olha de novo**. Se outro atendente já mexeu, ela **não escreve por cima**: volta, vê o que está livre agora e recomeça. Ninguém precisou segurar o quadro.

```animacao
ultima-mesa-redis
```

## O problema, passo a passo

Ana quer somar 2 pontos à conta de Rosa. Ela lê, faz a conta e grava. Ivo faz o mesmo, ao mesmo tempo:

```text conversa
Ana> GET pontos:rosa
"10"
Ivo> GET pontos:rosa
"10"
Ana> SET pontos:rosa 12
OK
Ivo> SET pontos:rosa 15
OK
Ana> GET pontos:rosa
"15"
```

Os 2 pontos de Ana sumiram. Para uma soma pura, `INCRBY` resolve sozinho. Quando a conta é mais complicada, entra o `WATCH`.

## Com WATCH

```text conversa
Ana> WATCH pontos:rosa
OK
Ana> GET pontos:rosa
"10"
Ivo> SET pontos:rosa 15
OK
Ana> MULTI
OK
Ana> SET pontos:rosa 12
QUEUED
Ana> EXEC
(nil)
Ana> GET pontos:rosa
"15"
```

O `EXEC` respondeu `(nil)`: cancelado, nada foi gravado. O 15 de Ivo está a salvo. Ana lê de novo e refaz a conta a partir do 15.

| Comando | O que faz |
| --- | --- |
| `WATCH a b` | Passa a vigiar as chaves. Precisa vir **antes** do `MULTI` |
| `EXEC` | Confere e, com sucesso ou não, **para** de vigiar |
| `DISCARD` | Joga a fila fora e para de vigiar |
| `UNWATCH` | Desiste de vigiar sem ter aberto um bloco |

## O laço de tentativas

`WATCH` sozinho só avisa. Quem repete é o seu programa. Aqui, dez atendentes disputam três mesas livres, e a regra é nunca passar de três:

```js mesas.js
import { createClient, WatchError } from 'redis'
const r = await createClient({ url: 'redis://127.0.0.1:6390' }).connect()
await r.del(['livres', 'ocupadas'])
await r.set('livres', 3)
let repeticoes = 0

async function reservar(nome) {
  const meu = await r.duplicate().connect()
  try {
    for (let vez = 1; vez <= 20; vez++) {
      await meu.watch('livres')
      const livres = Number(await meu.get('livres'))
      if (livres === 0) { await meu.unwatch(); return 'lotado' }
      try {
        await meu.multi().set('livres', livres - 1).sAdd('ocupadas', nome).exec()
        return 'reservou'
      } catch (erro) {
        if (!(erro instanceof WatchError)) throw erro
        repeticoes++
      }
    }
    return 'desistiu'
  } finally { meu.destroy() }
}

const respostas = await Promise.all(Array.from({ length: 10 }, (_, i) => reservar(`cliente:${i}`)))
console.log('reservaram:', respostas.filter((x) => x === 'reservou').length)
console.log('lotado:', respostas.filter((x) => x === 'lotado').length)
console.log('livres:', await r.get('livres'), '| ocupadas:', await r.sCard('ocupadas'))
console.log('alguém precisou repetir?', repeticoes > 0)
r.destroy()
```

O resultado:

```text saída
reservaram: 3
lotado: 7
livres: 0 | ocupadas: 3
alguém precisou repetir? true
```

Três detalhes sustentam esse código:

- **Uma conexão para cada um.** A vigia pertence à **conexão**. Se duas tarefas dividem a mesma, uma cancela a vigia da outra. Daí o `duplicate()`. Em um servidor de verdade, use um conjunto de conexões prontas.
- **Limite de tentativas.** Sem ele, um dia de muita disputa vira laço sem fim.
- **Só `WatchError` repete.** Outros erros sobem.

## O que conta como mudança

Qualquer escrita na chave, mesmo que grave o **mesmo valor**:

```text conversa
Ana> WATCH mesa:7
OK
Léo> SET mesa:7 livre
OK
Ana> MULTI
OK
Ana> SET mesa:7 rosa
QUEUED
Ana> EXEC
(nil)
```

Apagar e recriar também conta. Ler não conta. Se a chave **vence** pelo prazo depois do `WATCH`, isso também cancela, desde o Redis 6.0.9.

## WATCH ou script?

| | `WATCH` | Script em Lua |
| --- | --- | --- |
| Onde fica a decisão | No seu programa, na sua linguagem | Dentro do Redis |
| Se houver disputa | Repete, e repete | Cada um na sua vez, sem repetir |
| Viagens de rede | Três ou mais | Uma |
| Bom para | Pouca disputa; conta que precisa de outros dados do programa | Muita disputa; regra curta |

Desde o Redis 8.4, o `SET` com `IFEQ` cobre o caso de uma chave só: "troque se o valor ainda for este".

```text conversa
> SET mesa:7 rosa IFEQ livre
OK
> SET mesa:7 ivo IFEQ livre
(nil)
> GET mesa:7
"rosa"
```

> [!atencao] Ler fora da vigia
>
> Se você lê **antes** do `WATCH`, alguém pode mexer entre os dois, e a vigia já começa com o valor velho na sua cabeça. A ordem é sempre vigiar, ler, decidir, `MULTI`, gravar, `EXEC`.
