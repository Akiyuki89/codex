> [!definicao]
>
> Uma **lista virtual** mostra um pedaço de cada vez. Ela sabe quantas linhas existem, calcula quais cabem na janela e cria **só essas**. Ao rolar, troca as linhas de lugar.

> [!analogia] O pergaminho
>
> O mensageiro tem um pergaminho de dez metros. Ele não o estende na praça. Segura os dois rolos e abre **um palmo**: enrola de um lado, desenrola do outro. Quem lê vê sempre um palmo, e o texto inteiro está ali.

```animacao
pergaminho-enrolado-tailwind
```

## O código

```tsx src/telas/Lancamentos.tsx
import { useDeferredValue, useMemo, useState } from 'react'
import { reais } from '../dominio/dinheiro.ts'
import type { Lancamento } from '../dominio/extrato.ts'
import { procurar, type Coluna } from '../dominio/resumo.ts'

const ALTURA = 48 // h-12, em pixels
const JANELA = 480 // h-120
const FOLGA = 5
const colunas: { nome: string; coluna: Coluna }[] = [{ nome: 'Dia', coluna: 'dia' }, { nome: 'Descrição', coluna: 'descricao' }, { nome: 'Valor', coluna: 'valor' }]
const grade = 'grid grid-cols-[5rem_1fr_6.5rem] items-center gap-2 px-3 text-sm @md:grid-cols-[6rem_1fr_8rem] @md:text-base'

/** Só as linhas à vista existem na página. As outras são espaço em branco com a altura certa. */
export function Lancamentos({ lancamentos }: { lancamentos: readonly Lancamento[] }) {
  const [busca, buscar] = useState('')
  const [ordem, ordenar] = useState<{ coluna: Coluna; crescente: boolean }>({ coluna: 'dia', crescente: false })
  const [topo, rolar] = useState(0)
  const depois = useDeferredValue(busca)
  const achados = useMemo(() => procurar(lancamentos, { busca: depois, ...ordem }), [lancamentos, depois, ordem])
  const primeira = Math.max(0, Math.floor(topo / ALTURA) - FOLGA)
  const visiveis = achados.slice(primeira, primeira + Math.ceil(JANELA / ALTURA) + FOLGA * 2)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm">
          Procurar
          <input type="search" value={busca} onChange={(e) => buscar(e.target.value)} className="foco h-11 rounded-lg border border-tinta-suave px-3" />
        </label>
        <p role="status" className="text-sm text-tinta-suave">{achados.length.toLocaleString('pt-BR')} lançamentos</p>
      </div>
      <div role="table" aria-label="Lançamentos" aria-rowcount={achados.length + 1} className="rounded-lg border border-contorno">
        <div role="row" className={`${grade} h-12 border-b border-contorno font-semibold`}>
          {colunas.map(({ nome, coluna }) => {
            const ativa = ordem.coluna === coluna
            return (
              <div key={coluna} role="columnheader" aria-sort={ativa ? (ordem.crescente ? 'ascending' : 'descending') : 'none'} className="group last:text-end">
                <button type="button" className="foco cursor-pointer rounded" onClick={() => ordenar({ coluna, crescente: ativa ? !ordem.crescente : coluna === 'descricao' })}>
                  {nome} <span aria-hidden="true" className="hidden group-aria-[sort=ascending]:inline-block group-aria-[sort=ascending]:rotate-180 group-aria-[sort=descending]:inline-block">↓</span>
                </button>
              </div>
            )
          })}
        </div>
        <div role="rowgroup" tabIndex={0} aria-label="Linhas" className="foco h-120 overflow-y-auto" onScroll={(e) => rolar(e.currentTarget.scrollTop)}>
          <div role="presentation" className="relative" style={{ height: achados.length * ALTURA }}>
            <div role="presentation" className="absolute inset-x-0" style={{ top: primeira * ALTURA }}>
              {visiveis.map((l, i) => (
                <div key={l.id} role="row" aria-rowindex={primeira + i + 2} className={`${grade} h-12 border-b border-contorno hover:bg-fundo`}>
                  <span role="cell" className="text-sm text-tinta-suave tabular-nums">{l.dia.split('-').reverse().join('/')}</span>
                  <span role="cell" className="truncate">{l.descricao} <small className="text-tinta-suave">{l.categoria}</small></span>
                  <span role="cell" className={`text-end tabular-nums ${l.valor > 0 ? 'font-semibold text-entrou' : ''}`}>{l.valor > 0 ? '+' : ''}{reais(l.valor)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {achados.length === 0 && <p className="text-center text-tinta-suave">Nada com “{depois}”.</p>}
    </>
  )
}
```

A conta cabe em quatro linhas:

**Que linhas mostrar?**

```fluxo
Rolou 9.600 pixels
Cada linha tem 48 pixels: a primeira à vista é a 200
Volta 5 linhas de folga: começa na 195
Mostra 20 linhas a partir dali
O bloco é empurrado para baixo com top
```

A **folga** evita o branco que piscaria na borda durante a rolagem.

As duas contas dependem de a linha ter altura fixa. `h-12` são 48 pixels, e a constante `ALTURA` diz o mesmo número. Se uma mudar sem a outra, as linhas se sobrepõem. O comentário ao lado é o aviso.

## `style` ou classe?

A altura total e o `top` mudam a cada instante e podem ter milhares de valores. Eles vão em `style`. Tudo que é **escolha de desenho** (`h-12`, `border-b`, `px-3`) é classe.

O `grid-cols-[5rem_1fr_6.5rem]` fica entre os dois: é um valor que o Tailwind não traz pronto, mas é fixo. Os colchetes criam uma classe para ele. O traço baixo vira espaço.

A constante `grade` é usada no cabeçalho e nas linhas. Se as colunas mudassem num lugar só, nada mais se alinharia.

## A busca que não trava

`useDeferredValue` separa duas urgências. A letra digitada aparece **na hora**. A lista filtrada vem logo depois, e o React larga uma busca antiga se chegar outra letra. O `useMemo` impede que rolar a tabela refaça a busca.

## Para quem não vê a tabela

Com `<div>`, os papéis de tabela precisam ser ditos: `table`, `row`, `columnheader`, `cell`. Dois avisos fazem diferença:

| Atributo | O que o leitor de tela ganha |
| --- | --- |
| `aria-rowcount` | “Tabela com 9.997 linhas”, e não 21 |
| `aria-rowindex` | A posição verdadeira de cada linha |
| `aria-sort` | Qual coluna está em ordem, e em que sentido |

O `aria-sort` também comanda a setinha, com `group-aria-[sort=descending]:inline-block`. O que se vê e o que se ouve saem do mesmo lugar.

A caixa que rola tem `tabIndex={0}`. Sem isso, quem usa só o teclado não consegue rolar.

> [!nao] Virtualizar cem linhas
>
> A busca do navegador (Ctrl+F) **não acha** o que não está na página, e imprimir mostra só o palmo aberto. Até algumas centenas de linhas, mostre todas. O preço da lista virtual só se paga no exagero.

> [!atencao] E `content-visibility`?
>
> A propriedade do CSS deixa todas as linhas na página e pula o desenho das distantes. Mantém o Ctrl+F e exige uma linha de código. Mas os elementos continuam existindo e ocupando memória. Para mil linhas, tente ela primeiro.
