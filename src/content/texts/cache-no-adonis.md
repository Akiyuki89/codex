> [!definicao]
>
> **Cache** é uma cópia guardada por pouco tempo de um resultado que deu trabalho. O pacote oficial é o `@adonisjs/cache`. Ele guarda na memória, no Redis, no banco ou em arquivo, sempre com os mesmos comandos.

> [!analogia] O bilhete no monitor
>
> Você liga para o ramal da contabilidade toda hora. Em vez de abrir a agenda, cola um bilhete no monitor. É muito mais rápido. Mas, se o ramal mudar, o bilhete **mente**. Por isso, ponha uma data nele e jogue fora quando souber da mudança.

```animacao
bilhete-no-monitor-adonisjs
```

## Instalar

```bash
node ace add @adonisjs/cache
```

> [!nao] O npm pode reclamar
>
> Em dezembro de 2026, o `@adonisjs/cache` 2.1 ainda pede uma versão antiga do pacote de Redis, e a instalação dos dois juntos para com `ERESOLVE`. A saída é dizer ao npm qual vale, no `package.json`: `"overrides": { "@adonisjs/cache": { "@adonisjs/redis": "$@adonisjs/redis" } }`.

## Buscar ou calcular

```ts app/services/vitrine.ts
import cache from '@adonisjs/cache/services/main'
import Quarto from '#models/quarto'

export async function quartosDaVitrine() {
  return cache.getOrSet({
    key: 'vitrine:quartos',
    ttl: '10m',
    tags: ['quartos'],
    factory: async () => {
      console.log('  fui ao banco')
      const quartos = await Quarto.query().where('ativo', true).orderBy('id')
      return quartos.map((q) => ({ id: q.id, nome: q.nome }))
    },
  })
}
```

```ts rascunho.ts
import cache from '@adonisjs/cache/services/main'
import { quartosDaVitrine } from '#services/vitrine'

console.log('1ª', (await quartosDaVitrine()).length)
console.log('2ª', (await quartosDaVitrine()).length)

await cache.deleteByTag({ tags: ['quartos'] })
console.log('3ª', (await quartosDaVitrine()).length)
```

```text Saída
  fui ao banco
1ª 3
2ª 3
  fui ao banco
3ª 3
```

- `key` é o nome do item. Ponha tudo o que muda o resultado: a página, o idioma, o usuário.
- `ttl` é o prazo. Passou, ele calcula de novo.
- `factory` é o trabalho caro. Só roda quando falta.
- `tags` agrupa itens, para apagar juntos.

Se cem pessoas pedem ao mesmo tempo e o item acabou de vencer, só **uma** vai ao banco. As outras esperam por ela.

## Quando o dado muda

Ao salvar um quarto, apague a etiqueta. O próximo pedido calcula o novo:

```ts app/services/mudar_diaria.ts
import cache from '@adonisjs/cache/services/main'
import type Quarto from '#models/quarto'

export async function mudarDiaria(quarto: Quarto, centavos: number) {
  await quarto.merge({ diariaCentavos: centavos }).save()
  await cache.deleteByTag({ tags: ['quartos'] })
}
```

Primeiro grave, depois apague. Na ordem inversa, alguém pode ler o dado velho no meio e guardá-lo de novo.

## O banco caiu

Com `grace`, o item vencido fica guardado de reserva:

```ts rascunho.ts
import cache from '@adonisjs/cache/services/main'
import { setTimeout as espera } from 'node:timers/promises'

const ler = (factory: () => Promise<string>) =>
  cache.getOrSet({ key: 'aviso', ttl: '1s', grace: '6h', factory })

console.log(await ler(async () => 'Piscina aberta'))
await espera(1200)
console.log(await ler(async () => Promise.reject(new Error('banco fora do ar'))))
```

```text Saída
Piscina aberta
Piscina aberta
```

O prazo já tinha passado e o cálculo falhou. A pessoa viu o aviso de antes, e não uma tela de erro.

## Onde guardar

| Camada | Vantagem | Limite |
| --- | --- | --- |
| Memória (L1) | A mais rápida | Cada processo tem a sua |
| Redis (L2) | Todos dividem | Uma viagem pela rede |
| As duas, com o *bus* | Rápida, e um avisa o outro da mudança | Precisa do Redis |

Com um processo só, a memória basta. Com dois ou mais, só memória faz cada um mostrar um dado diferente.

> [!nao] Dado de um no cache de todos
>
> Uma chave `minha-conta` sem o id da pessoa mostra a conta da Bia para o Caio. É o erro mais grave de cache. Na dúvida, ponha o id na chave, ou não guarde.

> [!nao] Guardar o model
>
> O cache transforma tudo em JSON. Na volta, um model vira um objeto comum: sem métodos, sem relações, e com as datas em texto. Guarde só os campos que você vai mostrar.

> [!sim] Meça primeiro
>
> Uma consulta com o [índice](/conceitos/indices) certo pode dispensar o cache. Cada item guardado é um lugar a mais onde o dado pode estar velho.

> [!atencao] O cache do navegador é outro
>
> Este fica no **seu** servidor. Para a pessoa nem pedir de novo, use os cabeçalhos `Cache-Control` e `ETag`, na [resposta](/conceitos/response-do-adonis). Os dois se somam.
