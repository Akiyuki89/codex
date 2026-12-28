> [!definicao]
>
> **Extrair um componente** é dar nome a um pedaço da tela para usá-lo em vários lugares. Com Tailwind isso importa mais, porque a aparência mora no HTML. Copiar o HTML é copiar o estilo.

> [!analogia] A placa da terceira pergunta
>
> Um cliente pergunta onde fica o banheiro, e o dono da loja aponta. Outro pergunta, ele aponta de novo. No **terceiro**, ele prega uma placa. Pregar placas antes da primeira pergunta enche a parede. Não pregar nunca é passar o dia apontando.

```animacao
placa-na-terceira-vez-tailwind
```

## A escada

| Situação | O que fazer | Neste projeto |
| --- | --- | --- |
| Uma vez | Deixe as classes no lugar | O título da página |
| Muitas vezes, no mesmo laço | Nada: o `map` já escreve uma vez | Os limites do mês |
| Duas ou três vezes no mesmo arquivo | Uma constante | `grade`, em `Lancamentos.tsx` |
| Pedaço de tela repetido no arquivo | Um componente local | `Amostra`, no gráfico |
| Em vários arquivos, **pelo mesmo motivo** | Um componente em `pecas/` | `Botao`, `Cartao` |

“Pelo mesmo motivo” é a parte importante. Dois blocos com `flex justify-between gap-2` são só dois blocos lado a lado. Se um mudar, o outro **não** precisa mudar, e uni-los amarra quem não tinha relação.

## O botão

```tsx src/pecas/Botao.tsx
import type { ComponentProps } from 'react'

const base = 'foco inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 font-semibold disabled:cursor-not-allowed disabled:opacity-55'

// Nomes inteiros: o Tailwind lê este arquivo como texto e só encontra o que está escrito.
const tipos = {
  cheio: 'bg-marca text-sobre-marca not-disabled:hover:brightness-110',
  contorno: 'border border-tinta-suave text-tinta hover:bg-fundo aria-pressed:border-marca aria-pressed:text-marca',
}

type Props = ComponentProps<'button'> & { tipo?: keyof typeof tipos }

export const Botao = ({ tipo = 'contorno', ...resto }: Props) => <button type="button" className={`${base} ${tipos[tipo]}`} {...resto} />
```

O objeto `tipos` é a lista de variantes. Não há biblioteca, porque há uma escolha só. Com três ou quatro escolhas combinadas, uma como o [`cva`](/conceitos/variantes-no-tailwind) compensa.

**Os nomes estão inteiros.** O Tailwind lê o arquivo como texto. Ele não executa o programa e nunca verá o resultado de `bg-${cor}`.

O componente leva mais do que cor: `min-h-11` dá 44 pixels para o dedo, `foco` mostra onde o teclado está, `type="button"` evita enviar um formulário sem querer. É isso que se perde ao copiar só as classes bonitas.

## O cartão

```tsx src/pecas/Cartao.tsx
import type { ReactNode } from 'react'

type Props = { titulo: string; children: ReactNode; largo?: boolean }

/** Moldura de tudo no painel. O @container deixa o conteúdo perguntar quanto espaço recebeu. */
export const Cartao = ({ titulo, children, largo }: Props) => (
  <section className={`@container flex flex-col gap-3 rounded-xl border border-contorno bg-placa p-4 ${largo ? 'lg:col-span-2' : ''}`}>
    <h2 className="font-semibold">{titulo}</h2>
    {children}
  </section>
)
```

`@container` permite que o conteúdo pergunte “quanto espaço **eu** recebi?”. O mesmo gráfico se arruma sozinho num cartão largo ou estreito, sem olhar o tamanho da tela.

## Os limites do mês

```tsx src/graficos/Orcamento.tsx
import { reais } from '../dominio/dinheiro.ts'
import type { Gasto, Situacao } from '../dominio/resumo.ts'

// A situação aparece em texto. A cor só reforça.
const aparencia: Record<Situacao, { texto: string; barra: string; letra: string }> = {
  folga: { texto: 'Dentro', barra: 'bg-marca', letra: 'text-tinta-suave' },
  atencao: { texto: 'Quase no limite', barra: 'bg-saiu', letra: 'font-semibold' },
  estourou: { texto: 'Estourou', barra: 'bg-estourou', letra: 'font-semibold text-estourou' },
}

export const Orcamento = ({ gastos }: { gastos: readonly Gasto[] }) => (
  <ul className="grid gap-4 @md:grid-cols-2">
    {gastos.map(({ categoria, gasto, limite, situacao }) => (
      <li key={categoria}>
        <p className="flex justify-between gap-2 text-sm">
          <span id={`limite-${categoria}`}>{categoria}</span>
          <span className={aparencia[situacao].letra}>{aparencia[situacao].texto}</span>
        </p>
        <div role="meter" aria-labelledby={`limite-${categoria}`} aria-valuemin={0} aria-valuemax={limite} aria-valuenow={Math.min(gasto, limite)}
          aria-valuetext={`${reais(gasto)} de ${reais(limite)}`} className="my-1 h-2 overflow-hidden rounded-full bg-contorno">
          <div className={`h-full rounded-full forced-colors:bg-[CanvasText] ${aparencia[situacao].barra}`} style={{ width: `${Math.min(100, (gasto / limite) * 100)}%` }} />
        </div>
        <p className="text-xs text-tinta-suave tabular-nums">{reais(gasto)} de {reais(limite)}</p>
      </li>
    ))}
  </ul>
)
```

Aqui a palavra do domínio vira aparência. O `Record<Situacao, …>` obriga a cobrir todas as situações: se o domínio criar a quarta, este arquivo **não compila** até alguém decidir como ela aparece.

`role="meter"` avisa que a barra é um medidor. A largura vai em `style`, porque é um número qualquer, e não uma escolha entre opções. Uma classe por porcentagem seria pedir cem regras.

## O painel

```tsx src/telas/Painel.tsx
import { useMemo, useState } from 'react'
import type { Centavos } from '../dominio/dinheiro.ts'
import { lerExtrato, type Categoria } from '../dominio/extrato.ts'
import { orcamento, porMes } from '../dominio/resumo.ts'
import { BarrasPorMes } from '../graficos/BarrasPorMes.tsx'
import { LinhaDeSaldo } from '../graficos/LinhaDeSaldo.tsx'
import { Orcamento } from '../graficos/Orcamento.tsx'
import { Botao } from '../pecas/Botao.tsx'
import { Cartao } from '../pecas/Cartao.tsx'
import { Lancamentos } from './Lancamentos.tsx'

const limites: Partial<Record<Categoria, Centavos>> = { Mercado: 130000, Transporte: 80000, Lazer: 70000, Saúde: 130000 }

function TrocaDeTema() {
  const [escuro, escurecer] = useState(() => document.documentElement.dataset.tema === 'escuro')
  function trocar() {
    document.documentElement.dataset.tema = escuro ? 'claro' : 'escuro'
    localStorage.setItem('tema', escuro ? 'claro' : 'escuro')
    escurecer(!escuro)
  }
  return <Botao aria-pressed={escuro} onClick={trocar}>Tema escuro</Botao>
}

export function Painel({ extrato, baixar }: { extrato: string; baixar: (texto: string) => void }) {
  const { lancamentos, recusadas } = useMemo(() => lerExtrato(extrato), [extrato])
  const meses = useMemo(() => porMes(lancamentos), [lancamentos])
  const ultimo = meses.at(-1)
  const gastos = useMemo(() => (ultimo ? orcamento(lancamentos, ultimo.mes, limites) : []), [lancamentos, ultimo])
  if (!ultimo) return <main className="p-8 text-center">O extrato está vazio.</main>
  return (
    <main className="mx-auto grid max-w-6xl gap-4 p-4 lg:grid-cols-2">
      <header className="flex flex-wrap items-center justify-between gap-3 lg:col-span-2">
        <h1 className="text-2xl font-semibold">Minhas finanças</h1>
        <div className="flex gap-2">
          <TrocaDeTema />
          <Botao tipo="cheio" onClick={() => baixar(extrato)}>Baixar extrato</Botao>
        </div>
      </header>
      {recusadas.length > 0 && (
        <p role="alert" className="rounded-xl border border-estourou bg-placa p-4 lg:col-span-2">
          {recusadas.length} linhas do extrato não foram lidas. A primeira é a linha {recusadas[0]!.linha}: {recusadas[0]!.motivo}.
        </p>
      )}
      <Cartao titulo="Saldo"><LinhaDeSaldo meses={meses} /></Cartao>
      <Cartao titulo="Limites do mês"><Orcamento gastos={gastos} /></Cartao>
      <Cartao titulo="Mês a mês" largo><BarrasPorMes meses={meses} /></Cartao>
      <Cartao titulo="Lançamentos" largo><Lancamentos lancamentos={lancamentos} /></Cartao>
    </main>
  )
}
```

```tsx src/entrada.tsx
import { createRoot } from 'react-dom/client'
import { extratoDeExemplo } from './dados/exemplo.ts'
import { Painel } from './telas/Painel.tsx'

function baixar(texto: string) {
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([texto], { type: 'text/csv' })), download: 'extrato.csv' })
  link.click()
  URL.revokeObjectURL(link.href)
}

const linhas = Number(new URLSearchParams(location.search).get('linhas') ?? 400)
createRoot(document.querySelector('#app')!).render(<Painel extrato={extratoDeExemplo(linhas)} baixar={baixar} />)
```

O painel recebe o extrato e a função `baixar` prontos. Ele não sabe de onde veio o texto. Hoje é um exemplo. Amanhã pode ser um arquivo que a pessoa escolheu.

> [!nao] `@apply` para “limpar” o HTML
>
> Trocar `class="flex gap-2 …"` por `class="cartao-topo"` devolve o problema antigo: inventar nomes e procurar em outro arquivo o que eles fazem. Quem tira a repetição é o componente. O `@apply` serve para o HTML que **você não controla**, como o texto que vem de um editor.

> [!atencao] E se eu extrair cedo demais?
>
> Aparece uma peça com oito opções, cada uma para agradar a uma tela. Desfaça sem culpa: copie as classes de volta, apague as opções e espere a terceira pergunta.
