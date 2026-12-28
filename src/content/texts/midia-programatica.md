> [!definicao]
>
> **Mídia programática** é a compra de anúncios **por software**, uma impressão de cada vez, em sites, aplicativos, vídeos e TVs. A compra em tempo real se chama **RTB** (*real-time bidding*).

> [!analogia] O leilão de peixe das quatro da manhã
>
> O barco atraca, e cada caixa é leiloada em segundos. Você não vai pessoalmente: manda um **comprador** com ordens claras: “robalo, até R$ 40, só se for de hoje”. Ele dá cem lances antes de você acordar. Se a ordem for “traga peixe”, ele volta com a caminhonete cheia **do que sobrou**.

```animacao
leilao-de-peixe-trafego
```

## Quem é quem

| Sigla | É a ferramenta de | Faz |
| --- | --- | --- |
| **DSP** | Quem anuncia | Avalia a impressão e dá o lance |
| **SSP** | O dono do site | Oferece o espaço e escolhe o vencedor |
| ***Ad exchange*** | Os dois | É o lugar do leilão |
| **Verificação** | Terceiros | Confere se foi visto, por gente, em lugar adequado |

**Em menos de meio segundo**

```fluxo
A pessoa abre uma página com espaço para anúncio.
O site oferece aquela impressão ao leilão.
Várias DSPs avaliam: é meu público? Quanto vale?
Cada uma manda um lance, ou fica quieta.
O vencedor aparece na tela.
```

## Um leilão em miniatura

```ts leilao.ts
type Impressao = { site: string; categoria: string; vezesVistas: number; piso: number }
type Ordem = { marca: string; categorias: string[]; limite: number; lance: number }

const ordens: Ordem[] = [
  { marca: 'Grão Cedo', categorias: ['receitas', 'casa'], limite: 3, lance: 12 },
  { marca: 'Tênis X', categorias: ['esporte'], limite: 5, lance: 15 },
  { marca: 'Banco Y', categorias: ['receitas', 'esporte', 'notícias'], limite: 2, lance: 9 },
]

function leiloar(imp: Impressao) {
  const [melhor] = ordens
    .filter((o) => o.categorias.includes(imp.categoria) && imp.vezesVistas < o.limite && o.lance >= imp.piso)
    .sort((a, b) => b.lance - a.lance)
  return melhor ? `${melhor.marca} (CPM ${melhor.lance})` : 'sem comprador'
}

console.log(leiloar({ site: 'bolos.example', categoria: 'receitas', vezesVistas: 1, piso: 5 }))
console.log(leiloar({ site: 'bolos.example', categoria: 'receitas', vezesVistas: 3, piso: 5 }))
console.log(leiloar({ site: 'jornal.example', categoria: 'notícias', vezesVistas: 0, piso: 10 }))
```

```bash
node leilao.ts
```

```text
Grão Cedo (CPM 12)
sem comprador
sem comprador
```

Na segunda linha, a pessoa já viu a Grão Cedo três vezes e o **limite de frequência** a tirou do leilão. Na terceira, o lance não alcançou o preço mínimo.

## As DSPs que você vai ouvir

| DSP | Observação |
| --- | --- |
| **Display & Video 360** | Do Google. Compra também espaço no YouTube |
| **The Trade Desk** | Independente, forte em TV conectada |
| **Amazon DSP** | Usa dados de compra da Amazon |
| **Criteo** | Especialista em [catálogo e lojas](/conceitos/criteo) |

O mercado muda de dono: a **Microsoft** marcou o fim da sua DSP, a antiga Xandr, para 28 de fevereiro de 2026 e indicou a Amazon aos clientes. Verifique se o nome do tutorial ainda existe.

## Para onde vai o dinheiro

De cada R$ 100, uma parte paga a DSP, outra os dados, outra a verificação, outra a agência e outra a SSP. O que chega ao site é **o que sobra**. Um CPM de R$ 10 no relatório pode ter custado R$ 14 no total. Peça o preço **por componente**, no contrato.

## O que conferir

- **Visível** (*viewability*): o anúncio apareceu na tela, e não no rodapé que ninguém alcançou.
- **Frequência**: quantas vezes cada pessoa viu.
- **Lista de sites**: onde, de verdade, ele apareceu.
- **Tráfego inválido**: quanto era robô.
- **Resultado a mais**: o que [não aconteceria sem ele](/conceitos/incrementalidade).

## Quando usar

> [!sim] Verba grande, vários formatos, alguém dedicado
>
> Controlar frequência entre sites, vídeo e TV num lugar só.

> [!nao] Loja com R$ 5.000 por mês
>
> A Rede de Display do Google já é programática e está na sua conta.

## O erro mais comum

Escolher o **CPM mais baixo**. Impressão barata costuma ser a que ninguém vê: janela escondida, página cheia de anúncios, robô. Compare o custo por mil impressões **vistas por gente**.

> [!atencao] Prefira lista de aprovados
>
> Em vez de bloquear sites ruins, que nascem todo dia, autorize os cem bons. A verba rende em lugares que você consegue abrir e olhar.
