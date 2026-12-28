> [!definicao]
>
> **SVG** é um desenho feito de elementos, como o HTML. Uma barra é um `<rect>` com posição e tamanho. Por isso o Tailwind consegue pintá-la: `fill-entrou` preenche, `stroke-contorno` traça.

> [!analogia] A maquete do museu
>
> No museu há uma maquete do castelo. Quem enxerga olha. Quem não enxerga **passa a mão**. E há uma placa com o tamanho das torres, para quem quer o número. É um castelo só, com três portas de entrada. Um bom gráfico faz igual.

```animacao
maquete-do-museu-tailwind
```

## A conta

```ts src/graficos/escala.ts
/** Contas de desenho. Entram números, saem posições. Nada de React nem de cor. */
export const escala = (de: number, ate: number, inicio: number, fim: number) => (valor: number) =>
  Math.round((inicio + ((valor - de) / (ate - de || 1)) * (fim - inicio)) * 10) / 10

/** Um teto redondo (1, 2 ou 5 vezes dez, cem, mil...) e as linhas de grade até ele. */
export function marcas(maior: number, quantas = 4): number[] {
  const bruto = Math.max(maior, 1) / quantas
  const potencia = 10 ** Math.floor(Math.log10(bruto))
  const passo = [1, 2, 5, 10].find((n) => n * potencia >= bruto)! * potencia
  return Array.from({ length: Math.ceil(maior / passo) + 1 }, (_, i) => i * passo)
}

export const nomeDoMes = (mes: string, tamanho: 'short' | 'long' = 'short') =>
  new Intl.DateTimeFormat('pt-BR', { month: tamanho, timeZone: 'UTC' }).format(new Date(`${mes}-15`)).replace('.', '')
```

- **`escala`** é uma régua que converte: “zero reais fica no pixel 212, quinze mil no pixel 12”. O eixo do SVG cresce para baixo, então o início é maior que o fim.
- **`marcas`** escolhe um topo redondo. Um eixo que termina em 12.400 faz todo mundo calcular de cabeça.

Esse arquivo não sabe de cor nem de React. Dá para testá-lo com dois números.

## As barras

```tsx src/graficos/BarrasPorMes.tsx
import { useId, useState } from 'react'
import { reais, reaisCurto } from '../dominio/dinheiro.ts'
import type { Mes } from '../dominio/resumo.ts'
import { escala, marcas, nomeDoMes } from './escala.ts'

const L = 640
const A = 240
const [esquerda, base] = [76, A - 28]
// O desenho encolhe com o cartão. A letra cresce no sentido contrário, para continuar legível.
const letra = 'text-xl @md:text-base @3xl:text-[0.5rem]'

const Amostra = ({ cor, nome, valor }: { cor: string; nome: string; valor: number }) => (
  <span className="flex items-center gap-2">
    <span aria-hidden="true" className={`size-3 rounded-sm ${cor}`} />
    <span className="text-tinta-suave">{nome}</span>
    <strong className="tabular-nums">{reais(valor)}</strong>
  </span>
)

export function BarrasPorMes({ meses }: { meses: readonly Mes[] }) {
  const [vendo, ver] = useState(meses.length - 1)
  const explica = useId()
  const grade = marcas(Math.max(...meses.flatMap((m) => [m.entrou, m.saiu])))
  const y = escala(0, grade.at(-1)!, base, 12)
  const passo = (L - esquerda) / meses.length
  const mes = meses[vendo]!

  function andar(tecla: string) {
    const para = { ArrowLeft: vendo - 1, ArrowRight: vendo + 1, Home: 0, End: meses.length - 1 }[tecla]
    if (para !== undefined) ver(Math.min(Math.max(para, 0), meses.length - 1))
    return para !== undefined
  }

  return (
    <>
      <p className="flex flex-wrap gap-x-6 gap-y-1 text-sm" aria-live="polite">
        <span className="w-24 font-semibold capitalize">{nomeDoMes(mes.mes, 'long')}</span>
        <Amostra cor="bg-entrou" nome="Entrou" valor={mes.entrou} />
        <Amostra cor="bg-saiu" nome="Saiu" valor={mes.saiu} />
      </p>
      <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Entradas e saídas por mês" aria-describedby={explica} tabIndex={0}
        className="foco w-full rounded-lg" onKeyDown={(e) => andar(e.key) && e.preventDefault()}>
        <desc id={explica}>Use as setas para percorrer os meses. Os números também estão na tabela abaixo.</desc>
        {grade.map((valor) => (
          <g key={valor}>
            <line x1={esquerda} x2={L} y1={y(valor)} y2={y(valor)} className="stroke-contorno" />
            <text x={esquerda - 8} y={y(valor) + 4} textAnchor="end" className={`fill-tinta-suave ${letra}`}>{reaisCurto(valor)}</text>
          </g>
        ))}
        {meses.map((m, i) => {
          const x = esquerda + i * passo
          const largura = Math.min(passo / 2 - 5, 18)
          return (
            <g key={m.mes} className="group" data-vendo={i === vendo || undefined} onPointerEnter={() => ver(i)}>
              <rect x={x} y={0} width={passo} height={A} rx={6} className="fill-transparent group-data-vendo:fill-tinta/8" />
              <rect x={x + passo / 2 - largura - 1} y={y(m.entrou)} width={largura} height={base - y(m.entrou)} rx={3} className="fill-entrou" />
              <rect x={x + passo / 2 + 1} y={y(m.saiu)} width={largura} height={base - y(m.saiu)} rx={3} className="fill-saiu" />
              <text x={x + passo / 2} y={A - 10} textAnchor="middle" className={`fill-tinta-suave group-data-vendo:fill-tinta group-data-vendo:font-semibold ${letra}`}>{nomeDoMes(m.mes)}</text>
            </g>
          )
        })}
      </svg>
      <details className="text-sm">
        <summary className="foco cursor-pointer text-tinta-suave">Ver como tabela</summary>
        <table className="mt-2 w-full text-end tabular-nums">
          <thead className="text-tinta-suave">
            <tr><th scope="col" className="text-start">Mês</th><th scope="col">Entrou</th><th scope="col">Saiu</th><th scope="col">Saldo</th></tr>
          </thead>
          <tbody>
            {meses.map((m) => (
              <tr key={m.mes} className="border-t border-contorno">
                <th scope="row" className="py-1 text-start font-normal capitalize">{nomeDoMes(m.mes, 'long')}</th>
                <td>{reais(m.entrou)}</td><td>{reais(m.saiu)}</td><td>{reais(m.saldo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}
```

Quatro escolhas merecem atenção:

**O texto diz os valores.** A linha em cima do gráfico mostra o mês escolhido, com quadradinho de cor, nome e número. Ela faz o papel de legenda. Quem usa mouse passa por cima, quem usa teclado aperta as setas, e o `aria-live` conta ao leitor de tela.

**O alvo é a coluna inteira.** O retângulo transparente cobre a altura toda. Acertar uma barra de 18 pixels com o dedo é difícil. Acertar a coluna do mês, não.

**`group` e `data-vendo`.** O `<g>` recebe um atributo quando é o mês escolhido, e os filhos reagem com `group-data-vendo:`. Não há condição de cor espalhada no meio do desenho.

**A letra anda no sentido contrário.** O SVG inteiro encolhe com o cartão, inclusive o texto. No celular, a letra ficou com 6 pixels na nossa primeira versão. As classes `text-xl @md:text-base @3xl:text-[0.5rem]` compensam: quanto menor o cartão, maior a letra dentro do desenho.

## As duas cores

Azul e laranja foram conferidos com um programa que simula os tipos mais comuns de daltonismo. Nos dois temas, a separação passou com folga. Verde e vermelho, o par “natural” para dinheiro, é justamente o que mais gente confunde.

O vermelho ficou reservado para **estourou**, e sempre com a palavra ao lado.

## O saldo

```tsx src/graficos/LinhaDeSaldo.tsx
import type { Mes } from '../dominio/resumo.ts'
import { reais } from '../dominio/dinheiro.ts'
import { escala, nomeDoMes } from './escala.ts'

/** Uma linha pequena que acompanha um número grande. A forma importa, o valor está no texto. */
export function LinhaDeSaldo({ meses }: { meses: readonly Mes[] }) {
  const saldos = meses.map((m) => m.saldo)
  const [menor, maior] = [Math.min(0, ...saldos), Math.max(...saldos)]
  const x = escala(0, meses.length - 1, 4, 236)
  const y = escala(menor, maior, 56, 6)
  const pontos = saldos.map((saldo, i) => `${x(i)},${y(saldo)}`).join(' ')
  const ultimo = meses.at(-1)!
  return (
    <div className="flex flex-col gap-3 @sm:flex-row @sm:items-end @sm:justify-between">
      <p>
        <strong className="block text-3xl font-semibold">{reais(ultimo.saldo)}</strong>
        <span className="text-sm text-tinta-suave">no fim de {nomeDoMes(ultimo.mes, 'long')}</span>
      </p>
      <svg viewBox="0 0 240 64" role="img" className="h-16 max-w-60 grow"
        aria-label={`Saldo de ${reais(saldos[0]!)} em ${nomeDoMes(meses[0]!.mes, 'long')} a ${reais(ultimo.saldo)} em ${nomeDoMes(ultimo.mes, 'long')}`}>
        <line x1="0" x2="240" y1={y(0)} y2={y(0)} className="stroke-contorno" />
        <polyline points={pontos} className="fill-none stroke-marca stroke-2" strokeLinejoin="round" />
        <circle cx={x(saldos.length - 1)} cy={y(ultimo.saldo)} r="4" className="fill-marca stroke-placa stroke-2" />
      </svg>
    </div>
  )
}
```

Uma linha pequena, sem eixo, ao lado de um número grande. Ela responde “está subindo ou descendo?”. O valor está no texto, e o `aria-label` conta o começo e o fim.

`@sm:flex-row` olha o **cartão**. Estreito, a linha desce para baixo do número.

> [!nao] Dois eixos no mesmo gráfico
>
> Barras em reais à esquerda e saldo em outra escala à direita, sobrepostos, criam cruzamentos que não querem dizer nada. Mude a escala, e a história muda. Por isso o saldo tem um desenho só dele.

> [!atencao] E uma biblioteca?
>
> Para zoom, milhares de pontos ou vinte tipos de gráfico, use uma pronta. Para barras e uma linha, foram pouco mais de cem linhas de código, com o nosso tema, o nosso teclado e nenhum pacote.
