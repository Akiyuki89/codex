> [!definicao]
>
> O **domínio** é a parte que sabe de dinheiro: ler, somar, comparar com o limite. Ele não sabe o que é um botão. A tela pergunta “como está o lazer?”, ouve “estourou” e só então escolhe um vermelho.

> [!analogia] O contador e o cartazista
>
> O contador entrega um papel: “lazer: 723,40, limite 700, **estourou**”. O cartazista faz o cartaz. Se o dono da loja quiser tudo em roxo, ninguém liga para o contador. Se a regra do limite mudar, o cartazista nem fica sabendo.

```animacao
contador-e-cartazista-tailwind
```

## Dinheiro

```ts src/dominio/dinheiro.ts
/** Dinheiro é sempre um número inteiro de centavos. */
export type Centavos = number

const formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const curto = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

export const reais = (valor: Centavos) => formato.format(valor / 100)
export const reaisCurto = (valor: Centavos) => curto.format(valor / 100)

/** "-1.234,56" vira -123456. Devolve null quando não é um valor em reais. */
export function lerReais(texto: string): Centavos | null {
  const achado = /^(-?)(\d{1,3}(?:\.\d{3})*|\d+),(\d{2})$/.exec(texto.trim())
  if (!achado) return null
  const inteiro = Number(achado[2]!.replaceAll('.', '')) * 100 + Number(achado[3])
  return achado[1] ? -inteiro : inteiro
}
```

O computador guarda números quebrados em base 2, e 0,10 não cabe certinho nela. Some dez vezes `0.1` e o resultado não é `1`. Num extrato, a diferença aparece como um centavo que ninguém acha.

**Centavos inteiros** não têm esse problema. A divisão por 100 acontece uma vez, dentro de `reais`, na hora de mostrar.

`lerReais` é rígida de propósito: aceita `1.234,56` e recusa `1,234.56`, o formato americano. Adivinhar errado aqui multiplica um valor por cem.

## O extrato

```ts src/dominio/extrato.ts
import { lerReais, type Centavos } from './dinheiro.ts'

export const categorias = ['Salário', 'Moradia', 'Mercado', 'Transporte', 'Lazer', 'Saúde', 'Outros'] as const
export type Categoria = (typeof categorias)[number]
export type Lancamento = { id: number; dia: string; descricao: string; categoria: Categoria; valor: Centavos }
export type Recusada = { linha: number; motivo: string }

const ehCategoria = (texto: string): texto is Categoria => categorias.includes(texto as Categoria)
const ehDia = (texto: string) => /^\d{4}-\d{2}-\d{2}$/.test(texto) && !Number.isNaN(Date.parse(texto))

/** Lê "dia;descrição;categoria;valor". Linha ruim não derruba o extrato: sai na lista de recusadas. */
export function lerExtrato(texto: string): { lancamentos: Lancamento[]; recusadas: Recusada[] } {
  const lancamentos: Lancamento[] = []
  const recusadas: Recusada[] = []
  for (const [i, linha] of texto.split(/\r?\n/).entries()) {
    if (i === 0 || !linha.trim()) continue
    const [dia = '', descricao = '', categoria = '', escrito = ''] = linha.split(';').map((parte) => parte.trim())
    const valor = lerReais(escrito)
    if (!ehDia(dia)) recusadas.push({ linha: i + 1, motivo: `dia inválido: "${dia}"` })
    else if (valor === null) recusadas.push({ linha: i + 1, motivo: `valor inválido: "${escrito}"` })
    else lancamentos.push({ id: i, dia, descricao, categoria: ehCategoria(categoria) ? categoria : 'Outros', valor })
  }
  return { lancamentos, recusadas }
}
```

Arquivo de banco vem com surpresa: linha em branco, data em outro formato, um “cinco” por extenso. Há três jeitos de reagir:

| Reação | Resultado |
| --- | --- |
| Parar tudo no primeiro erro | A pessoa não vê nada por causa de uma linha |
| Pular em silêncio | O saldo sai errado, e ninguém sabe |
| **Separar e contar** | O painel abre e avisa: “2 linhas não foram lidas” |

Categoria desconhecida é diferente: o valor ainda vale. Ela cai em “Outros”.

## Os resumos

```ts src/dominio/resumo.ts
import type { Centavos } from './dinheiro.ts'
import type { Categoria, Lancamento } from './extrato.ts'

export type Mes = { mes: string; entrou: Centavos; saiu: Centavos; saldo: Centavos }
export type Situacao = 'folga' | 'atencao' | 'estourou'
export type Gasto = { categoria: Categoria; gasto: Centavos; limite: Centavos; situacao: Situacao }

/** Um item por mês, em ordem, com o saldo acumulado até o fim dele. */
export function porMes(lancamentos: readonly Lancamento[]): Mes[] {
  const meses = new Map<string, Mes>()
  for (const { dia, valor } of lancamentos) {
    const chave = dia.slice(0, 7)
    const mes = meses.get(chave) ?? { mes: chave, entrou: 0, saiu: 0, saldo: 0 }
    if (valor > 0) mes.entrou += valor
    else mes.saiu -= valor
    meses.set(chave, mes)
  }
  let saldo = 0
  return [...meses.values()].sort((a, b) => a.mes.localeCompare(b.mes)).map((mes) => ({ ...mes, saldo: (saldo += mes.entrou - mes.saiu) }))
}

export function orcamento(lancamentos: readonly Lancamento[], mes: string, limites: Partial<Record<Categoria, Centavos>>): Gasto[] {
  return Object.entries(limites).map(([categoria, limite]) => {
    const gasto = lancamentos.reduce((soma, l) => (l.valor < 0 && l.categoria === categoria && l.dia.startsWith(mes) ? soma - l.valor : soma), 0)
    const situacao = gasto > limite ? 'estourou' : gasto >= limite * 0.8 ? 'atencao' : 'folga'
    return { categoria: categoria as Categoria, gasto, limite, situacao }
  })
}

export type Coluna = 'dia' | 'descricao' | 'valor'
export type Pedido = { busca: string; coluna: Coluna; crescente: boolean }

const semAcento = (texto: string) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function procurar(lancamentos: readonly Lancamento[], { busca, coluna, crescente }: Pedido): Lancamento[] {
  const alvo = semAcento(busca.trim())
  const achados = alvo ? lancamentos.filter((l) => semAcento(`${l.descricao} ${l.categoria}`).includes(alvo)) : [...lancamentos]
  const sinal = crescente ? 1 : -1
  return achados.sort((a, b) => sinal * (coluna === 'valor' ? a.valor - b.valor : a[coluna] < b[coluna] ? -1 : a[coluna] > b[coluna] ? 1 : 0))
}
```

- **`porMes`** soma tudo numa passada e, no fim, acumula o saldo em ordem.
- **`orcamento`** devolve uma palavra: `folga`, `atencao` ou `estourou`. A palavra “vermelho” não aparece.
- **`procurar`** ignora acentos dos dois lados. Quem digita “farmacia” quer a farmácia. E ela ordena **uma cópia**: `sort` bagunçaria a lista original.

## O extrato de mentira

```ts src/dados/exemplo.ts
const gastos = [
  ['Mercado', ['Mercado do bairro', 'Feira de sábado', 'Padaria'], 1500, 28000],
  ['Transporte', ['Ônibus', 'Combustível', 'Aplicativo de carro'], 500, 18000],
  ['Lazer', ['Cinema', 'Livraria', 'Pizza com amigos'], 2000, 16000],
  ['Saúde', ['Farmácia', 'Dentista'], 1500, 30000],
] as const

/** Um extrato inventado, sempre igual, com o formato que um banco entregaria. */
export function extratoDeExemplo(linhas: number): string {
  let semente = 7
  const sorteio = () => (semente = (semente * 48271) % 2147483647) / 2147483647
  const dinheiro = (centavos: number) => `${Math.floor(centavos / 100)},${String(centavos % 100).padStart(2, '0')}`
  const texto = ['dia;descricao;categoria;valor']
  for (let mes = 1; mes <= 12; mes++) {
    const dia = (d: number) => `2026-${String(mes).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    texto.push(`${dia(5)};Salário;Salário;${dinheiro(620000 + (mes === 12 ? 620000 : 0))}`, `${dia(10)};Aluguel;Moradia;-1850,00`)
    // Poucas linhas: gastos comuns. Muitas: valores menores, para o mês não explodir.
    const porMes = Math.max(0, Math.floor(linhas / 12) - 2)
    for (let i = 0; i < porMes; i++) {
      const [categoria, nomes, minimo, maximo] = gastos[Math.floor(sorteio() * gastos.length)]!
      const valor = Math.max(1, Math.round((minimo + sorteio() * (maximo - minimo)) * Math.min(1, 30 / porMes)))
      texto.push(`${dia(1 + Math.floor(sorteio() * 28))};${nomes[Math.floor(sorteio() * nomes.length)]};${categoria};-${dinheiro(valor)}`)
    }
  }
  return texto.join('\n')
}
```

O sorteio parte sempre do mesmo número. O exemplo é igual em todo computador, e um teste que falha hoje falha amanhã também.

> [!nao] Guardar o valor já formatado
>
> `"R$ 1.234,56"` no estado parece prático até precisar somar. Guarde o número, e formate no último passo.

> [!atencao] E moedas sem centavos?
>
> O iene não tem centavos, e outras moedas têm três casas. Se o painel um dia lidar com mais de uma moeda, guarde a moeda junto do valor e nunca some duas diferentes.
