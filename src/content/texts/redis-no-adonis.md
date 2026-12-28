> [!definicao]
>
> O **Redis** é um banco que guarda tudo na memória, muito rápido, e que vários servidores usam juntos. Uma **trava** (*lock*) é um aviso de “estou mexendo nisto”, para que ninguém mais mexa ao mesmo tempo.

> [!analogia] O mural e a chave do salão
>
> No prédio, o **mural** da entrada é de todos: qualquer um escreve e lê, e o recado velho sai. Já o salão de festas tem **uma chave só**. Quem está com ela usa. Quem chega depois espera, ou volta amanhã. O Redis é o mural. A trava é a chave.

```animacao
mural-e-chave-do-salao-adonisjs
```

## Ligar ao Redis

```bash
node ace add @adonisjs/redis
```

Ele cria o `config/redis.ts` e as variáveis do endereço. Os comandos têm os mesmos nomes do [Redis](/conceitos/estruturas-do-redis):

```ts app/services/visitas.ts
import redis from '@adonisjs/redis/services/main'

export async function contarVisita(quartoId: number) {
  const chave = `visitas:${quartoId}`
  const total = await redis.incr(chave)
  if (total === 1) await redis.expire(chave, 86_400)
  return total
}
```

Quase sempre você não fala com ele direto. Quem fala são os outros pacotes: [sessão](/conceitos/sessao-no-adonis), [cache](/conceitos/cache-no-adonis), [filas](/conceitos/filas-no-adonis) e [limite](/conceitos/limite-de-requisicoes-no-adonis).

| Precisa dele? | Situação |
| --- | --- |
| Não | Um servidor, movimento normal. O banco e a memória dão conta |
| Sim | Vários servidores dividindo contadores, cache ou avisos |
| Sim | Fila com muito movimento |

## O problema da corrida

Duas pessoas pedem o último quarto no mesmo instante. Os dois pedidos leem “livre”, e os dois reservam. Dentro do processo, não há `if` que resolva, porque pode haver **dois processos**.

## A chave única

```bash
node ace add @adonisjs/lock
```

Ele guarda a trava no Redis ou no banco. Aqui, no banco:

```ts rascunho.ts
import travas from '@adonisjs/lock/services/main'
import { setTimeout as espera } from 'node:timers/promises'

async function reservar(quem: string) {
  const trava = travas.createLock('quarto:1', '10s')

  const [entrou, recibo] = await trava.runImmediately(async () => {
    await espera(200)
    return `reserva da ${quem}`
  })
  return entrou ? recibo : `${quem}: já tem alguém reservando`
}

console.log(await Promise.all([reservar('Bia'), reservar('Ana')]))
console.log(await reservar('Ana'))
```

```text Saída
[ 'reserva da Bia', 'Ana: já tem alguém reservando' ]
reserva da Ana
```

- `createLock` recebe o **nome** do que se protege e o **prazo**.
- `runImmediately` tenta uma vez. Não deu, devolve `false`.
- `run` espera a vez e então faz.
- Nos dois, a chave é devolvida sozinha no fim, mesmo se houver erro.

## Por que o prazo

Se o servidor cair com a chave na mão, ninguém entraria nunca mais. Com o prazo, ela volta sozinha. Escolha um tempo **maior** do que o trabalho leva. Se a trava vencer no meio, outro entra, e você tem dois lá dentro.

## Trava, transação ou índice único?

| Ferramenta | Use quando |
| --- | --- |
| Índice único | “Não pode haver dois iguais.” O banco garante, sem falha |
| [Transação](/conceitos/transacoes-no-lucid) com `forUpdate` | Tudo acontece no mesmo banco |
| Trava | Há algo **fora** do banco: uma cobrança, um arquivo, uma tarefa |

Comece pela primeira linha que resolver. A trava é a mais flexível e a que mais depende de você.

> [!nao] O armazenamento `memory` das travas
>
> Ele só vale dentro de **um** processo. Serve para testes. Com dois servidores, cada um tem a sua chave do mesmo salão.

> [!nao] Redis fora do ar
>
> Por padrão, o Adonis anota o erro no log e tenta reconectar 10 vezes. Decida antes o que acontece com o site: sem cache, ele fica lento. Sem sessão, ninguém entra.

> [!sim] Uma conexão para cada fim
>
> Dá para separar em `config/redis.ts`: uma para o cache, que pode ser apagada a qualquer hora, e outra para filas e sessões, que não podem perder nada.

> [!atencao] Pub/Sub: o recado para quem está ouvindo
>
> O pacote também tem `redis.subscribe` e `redis.publish`. Quem estiver ligado recebe na hora. Quem não estiver, **não recebe depois**. Para trabalho que não pode se perder, use fila.
