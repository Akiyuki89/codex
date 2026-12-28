> [!definicao]
>
> **Progresso** parece um número: “parou no minuto 12”. Mas esse número engana. Quem arrasta a barra até o fim parou no último minuto e não viu nada. Aqui, progresso é a **lista dos pedaços vistos**, como `0 a 95` e `120 a 140`.

> [!analogia] A cerca pintada
>
> Dois irmãos pintam a mesma cerca. Um começa da esquerda, o outro da direita, sem combinar. No fim do dia, basta olhar **quais tábuas têm tinta**. Tábua pintada duas vezes continua sendo uma tábua pintada. Ninguém precisa saber quem veio primeiro.

```animacao
cerca-pintada-nuxtjs
```

## Por que trechos

| Situação | Guardando a posição | Guardando trechos |
| --- | --- | --- |
| Pula para o final | Aula “concluída” | Só vale o que viu |
| Celular e computador ao mesmo tempo | O último a gravar apaga o outro | Os dois se somam |
| O envio se repete por falha de rede | Pode voltar no tempo | Nada muda |
| Os envios chegam trocados | Posição errada | O mesmo resultado |

## Juntar

```ts shared/dominio/progresso.ts
/** Um pedaço assistido, em segundos: de onde até onde. */
export type Trecho = [inicio: number, fim: number]

/** Junta tudo o que foi visto. Repetir, atrasar ou trocar a ordem não muda o resultado. */
export function unir(...listas: Trecho[][]): Trecho[] {
  const juntos: Trecho[] = []
  for (const [inicio, fim] of listas.flat().toSorted((a, b) => a[0] - b[0])) {
    const ultimo = juntos.at(-1)
    if (ultimo && inicio <= ultimo[1] + 0.5) ultimo[1] = Math.max(ultimo[1], fim)
    else juntos.push([inicio, fim])
  }
  return juntos
}

export const segundos = (trechos: Trecho[]) => trechos.reduce((soma, [inicio, fim]) => soma + fim - inicio, 0)

/** Pular para o final não conta: vale o que foi visto, e não onde a agulha parou. */
export const concluida = (trechos: Trecho[], duracao: number) => segundos(trechos) >= duracao * 0.9

export const trechosValidos = (x: unknown, duracao: number): x is Trecho[] =>
  Array.isArray(x) &&
  x.length <= 200 &&
  x.every((t) => Array.isArray(t) && t.length === 2 && t.every(Number.isFinite) && 0 <= t[0] && t[0] < t[1] && t[1] <= duracao + 1)

/** Ninguém assiste a dez minutos em dez segundos. Até 2x é possível no tocador; a folga cobre a rede. */
export const ritmoPossivel = (antes: Trecho[], depois: Trecho[], passaram: number) =>
  segundos(depois) - segundos(antes) <= passaram * 2 + 15
```

`unir` põe os trechos em ordem e cola os que se tocam. O meio segundo de folga existe porque o tocador avisa a posição umas quatro vezes por segundo, e não a cada instante.

## No navegador

```ts app/composables/useProgresso.ts
import { concluida, segundos, unir, type Trecho } from '../../shared/dominio/progresso'

/** Lembra o que foi visto e conta ao servidor a cada dez segundos. O que não foi entregue espera a próxima vez. */
export function useProgresso(id: string, duracao: number, jaVistos: Trecho[]) {
  const vistos = shallowRef(jaVistos)
  let guardar: Trecho[] = []
  let ultimo: number | null = null
  let enviando = false

  function passouPor(agora: number) {
    const andou = ultimo === null ? 0 : agora - ultimo
    // Um salto maior que dois segundos é a pessoa arrastando a barra, e não assistindo.
    if (andou > 0 && andou < 2) {
      const trecho: Trecho = [ultimo!, Math.min(agora, duracao)]
      guardar = unir(guardar, [trecho])
      vistos.value = unir(vistos.value, [trecho])
    }
    ultimo = agora
  }

  async function enviar() {
    if (enviando || guardar.length === 0) return
    enviando = true
    const lote = guardar
    guardar = []
    try {
      await $fetch(`/api/aluno/aulas/${id}`, { method: 'POST', body: lote })
    } catch {
      guardar = unir(lote, guardar)
    }
    enviando = false
  }

  /** A aba está fechando: não dá para esperar resposta. O sendBeacon entrega mesmo assim. */
  function despedir() {
    if (guardar.length === 0) return
    if (navigator.sendBeacon(`/api/aluno/aulas/${id}`, new Blob([JSON.stringify(guardar)], { type: 'application/json' }))) guardar = []
  }

  let relogio: ReturnType<typeof setInterval>
  onMounted(() => {
    relogio = setInterval(enviar, 10_000)
    addEventListener('pagehide', despedir)
  })
  onBeforeUnmount(() => {
    clearInterval(relogio)
    removeEventListener('pagehide', despedir)
    void enviar()
  })

  return {
    passouPor,
    enviar,
    parte: computed(() => Math.min(1, segundos(vistos.value) / duracao)),
    pronta: computed(() => concluida(vistos.value, duracao)),
  }
}
```

Os três cuidados:

1. **Salto não é aula.** Se a posição mudou mais de dois segundos entre um aviso e outro, a pessoa arrastou a barra.
2. **Falhou, espera.** O lote que não foi entregue volta para `guardar` e vai junto com o próximo. Como repetir não estraga, não há risco.
3. **Fechou a aba.** Um `fetch` comum pode ser cancelado quando a página morre. O `sendBeacon` passa o recado ao navegador, que o entrega **depois** de a página sumir.

## As rotas

```ts server/api/aluno/aulas/[id].get.ts
export default atender((event) => usarEscola().aula(alunoDe(event), getRouterParam(event, 'id')!))
```

```ts server/api/aluno/aulas/[id].post.ts
export default atender(async (event) => usarEscola().anotar(alunoDe(event), getRouterParam(event, 'id')!, await readBody(event)))
```

Atrás delas está o `anotar`, do [artigo de arquitetura](/conceitos/escola-de-musica-com-nuxtjs-arquitetura). Ele roda dentro da transação, com a caneta na mão.

## O aluno apressado

Quem abre as ferramentas do navegador pode mandar “vi de 0 a 180” na mão. O servidor compara com o relógio: em cinco segundos, dá para ver no máximo dez, na velocidade dobrada. O resto é recusado.

```ts testes/regras.test.ts
test('ninguém assiste a cem segundos em cinco', () => {
  const { escola, relogio } = montar()
  escola.aula(ana, 'samba-1')
  relogio.agora += 5_000
  assert.throws(() => escola.anotar(ana, 'samba-1', [[0, 100]]), { motivo: 'ritmo' })
  assert.throws(() => escola.anotar(ana, 'samba-1', [[0, 1e9]]), { motivo: 'dados' })
```

## As telas

A aula:

```vue app/pages/aluno/aulas/[id].vue
<script setup lang="ts">
definePageMeta({ middleware: 'so-aluno' })
const { id } = useRoute('aluno-aulas-id').params
const { data: aula, error } = await useFetch(`/api/aluno/aulas/${id}`)
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 500, message: 'Esta aula não está disponível', fatal: true })
useSeoMeta({ title: () => aula.value!.titulo, robots: 'noindex' })
</script>

<template>
  <template v-if="aula">
    <h1>{{ aula.titulo }}</h1>
    <Tocador :aula="aula" />
    <p><NuxtLink to="/aluno">Voltar aos cursos</NuxtLink></p>
  </template>
</template>
```

E a lista, com o que já abriu e o que falta destrancar:

```vue app/pages/aluno/index.vue
<script setup lang="ts">
definePageMeta({ middleware: 'so-aluno' })
const { data: cursos } = await useFetch('/api/aluno/painel', { default: () => [] })
const NOMES: Record<string, string> = { livre: 'Assistir', concluida: 'Rever', trancada: 'Termine a anterior', vencida: 'Matrícula vencida' }
useSeoMeta({ title: 'Meus cursos', robots: 'noindex' })
</script>

<template>
  <h1>Meus cursos</h1>
  <section v-for="c in cursos" :key="c.curso">
    <h2>{{ c.nome }}</h2>
    <ol>
      <li v-for="a in c.aulas" :key="a.id">
        {{ a.titulo }}
        <progress :value="a.parte" :aria-label="`Quanto você viu de ${a.titulo}`" />
        <NuxtLink v-if="a.situacao === 'livre' || a.situacao === 'concluida'" :to="`/aluno/aulas/${a.id}`">{{ NOMES[a.situacao] }}</NuxtLink>
        <small v-else>{{ NOMES[a.situacao] }}</small>
      </li>
    </ol>
  </section>
</template>
```

## O teste que provoca

Um navegador de verdade toca três segundos, a aba fecha, outra abre:

```ts testes/navegador.test.ts
test('fechar a aba no meio da aula não perde o progresso', async () => {
  const contexto = await navegador.newContext()
  const pagina = await contexto.newPage()
  await entrar(pagina)
  await pagina.goto(`${site}/aluno/aulas/violao-samba-1`)
  await tocar(pagina)
  await pagina.waitForTimeout(3_000)
  await pagina.close({ runBeforeUnload: true })
  const outra = await contexto.newPage()
  await outra.waitForTimeout(500)
  await outra.goto(`${site}/aluno/aulas/violao-samba-1`)
  assert.ok(Number(await outra.locator('main progress').getAttribute('value')) > 0.01)
```

> [!nao] Salvar a cada aviso
>
> O evento `timeupdate` dispara umas quatro vezes por segundo. Um envio para cada um são **77 pedidos em 20 segundos**, por aluno. Com mil alunos, quase quatro mil gravações por segundo para guardar quase nada.

> [!atencao] O que a conta do ritmo não pega
>
> Quem abre a aula, espera três minutos sem olhar e então envia “vi tudo” passa. Isso não é um cadeado: é um desestímulo. Se um certificado depender disso, acrescente uma prova no final.
