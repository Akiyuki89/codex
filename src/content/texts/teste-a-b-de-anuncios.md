> [!definicao]
>
> Um **teste A/B** divide as pessoas **por sorteio** em dois grupos, mostra uma versão a cada um e compara o resultado. O sorteio garante que a diferença veio da **mudança**, e não do tipo de gente.

> [!analogia] As duas jarras de limonada
>
> Na festa da rua, uma jarra tem hortelã. Se você serve hortelã só para os amigos e a comum para os vizinhos bravos, a hortelã ganha **sempre**. Tem de sortear quem bebe o quê. E, se depois de **três** copos dois elogiaram, isso ainda não é uma receita. São dois elogios.

```animacao
duas-jarras-trafego
```

## Antes de começar, escreva

| Item | Exemplo |
| --- | --- |
| **Hipótese** | “Mostrar o frete no topo aumenta os pedidos, porque o frete é a maior dúvida.” |
| **Quem é sorteado** | A pessoa, e não a visita |
| **Medida principal** | Pedidos por visitante |
| **Medidas de proteção** | Margem, devolução, reclamação |
| **Menor ganho que interessa** | De 2% para 2,5% |
| **Amostra e prazo** | A conta abaixo, em semanas inteiras |

As **medidas de proteção** (*guardrails*) evitam a vitória ruim: mais pedidos, com metade devolvida.

## Quantas pessoas?

```js amostra.mjs
function porGrupo(de, para) {
  const media = (de + para) / 2
  const parte = 1.96 * Math.sqrt(2 * media * (1 - media)) + 0.8416 * Math.sqrt(de * (1 - de) + para * (1 - para))
  return Math.ceil(parte ** 2 / (para - de) ** 2)
}
const n = (v) => v.toLocaleString('pt-BR')
for (const [de, para] of [[0.02, 0.03], [0.02, 0.025], [0.02, 0.021]])
  console.log(`${n(de * 100)}% → ${n(para * 100)}%:`, n(porGrupo(de, para)), 'visitantes por grupo')
```

```bash
node amostra.mjs
```

```text
2% → 3%: 3.826 visitantes por grupo
2% → 2,5%: 13.810 visitantes por grupo
2% → 2,1%: 315.210 visitantes por grupo
```

A conta usa os valores mais comuns: 5% de chance de ver um efeito que não existe e 80% de chance de achar o que existe. Efeito **pequeno** exige uma multidão. Loja pequena deve testar mudanças **grandes**.

## Ler o resultado

```js resultado.mjs
const a = { visitas: 14_000, pedidos: 280 }
const b = { visitas: 14_000, pedidos: 350 }
const taxa = (g) => g.pedidos / g.visitas
const diferenca = taxa(b) - taxa(a)
const erro = Math.sqrt([a, b].reduce((s, g) => s + (taxa(g) * (1 - taxa(g))) / g.visitas, 0))
const pontos = (n) => (n * 100).toFixed(2).replace('.', ',')

console.log(`A ${pontos(taxa(a))}%  B ${pontos(taxa(b))}%`)
console.log(`diferença: ${pontos(diferenca)} ponto`)
console.log(`provável entre ${pontos(diferenca - 1.96 * erro)} e ${pontos(diferenca + 1.96 * erro)}`)
```

```bash
node resultado.mjs
```

```text
A 2,00%  B 2,50%
diferença: 0,50 ponto
provável entre 0,15 e 0,85
```

Essa faixa é o **intervalo de confiança**. Ela não encosta no zero, então há bom sinal de que B é melhor. O ganho real pode ser pequeno ou grande dentro da faixa. Se a **ponta de baixo** ainda paga o trabalho, adote.

## O perigo de espiar

Vamos testar duas versões **idênticas**, mil vezes. Nenhuma pode ganhar de verdade:

```js espiar.mjs
let semente = 42
const sorteio = () => {
  semente = (semente + 0x6d2b79f5) | 0
  let t = Math.imul(semente ^ (semente >>> 15), 1 | semente)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
}
const comprou = () => { let n = 0; for (let i = 0; i < 500; i++) if (sorteio() < 0.02) n++; return n }
let espiando = 0
let noFim = 0
for (let teste = 0; teste < 1000; teste++) {
  let [a, b, venceu, agora] = [0, 0, false, false]
  for (let dia = 1; dia <= 14; dia++) {
    a += comprou(); b += comprou()
    const media = (a + b) / (dia * 1000)
    agora = Math.abs(a - b) / (dia * 500) > 1.96 * Math.sqrt((2 * media * (1 - media)) / (dia * 500))
    venceu ||= agora
  }
  if (venceu) espiando++
  if (agora) noFim++
}
console.log(`falsos vencedores olhando só no fim: ${(noFim / 10).toFixed(1)}%`)
console.log(`parando no primeiro dia "vencedor":  ${(espiando / 10).toFixed(1)}%`)
```

```bash
node espiar.mjs
```

```text
falsos vencedores olhando só no fim: 4.5%
parando no primeiro dia "vencedor":  21.0%
```

Olhe todo dia para saber se algo **quebrou**. Não para declarar vencedor.

## Nas plataformas

Use a ferramenta de **experimentos** do Google Ads ou o **teste A/B** da Meta. Elas dividem as pessoas. O Google recomenda metade para cada lado. Dois anúncios no mesmo conjunto **não** são um teste: o sistema escolhe um favorito cedo e lhe dá quase toda a verba.

## O erro mais comum

Mudar título, foto, preço e público de uma vez. B venceu, e ninguém sabe por quê. Faça isso só quando quiser comparar **duas ideias inteiras**, e chame assim.

> [!atencao] Guarde os empates
>
> Anote toda hipótese, com data e resultado. Seis meses depois, alguém novo vai propor o mesmo teste, e você terá a resposta em um minuto.
