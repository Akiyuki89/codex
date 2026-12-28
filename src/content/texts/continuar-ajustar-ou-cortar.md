> [!definicao]
>
> Decidir o futuro de uma campanha é comparar o custo real com **dois limites que você já tinha**: a meta e o máximo. E só vale quando há **dados suficientes**.

> [!analogia] O semáforo do cruzamento
>
> Ninguém discute o significado da luz **enquanto** atravessa. Verde, amarelo e vermelho foram combinados antes, com calma, para funcionar na pressa. Motorista que inventa a regra no cruzamento freia por susto ou acelera por teimosia. Quem anuncia sem regra faz as duas coisas no mesmo dia.

```animacao
semaforo-da-campanha-trafego
```

## O que escrever antes

| Combinado | Na Grão Cedo |
| --- | --- |
| CPA máximo | R$ 120 |
| CPA-meta | R$ 80 |
| Verba do teste | R$ 2.400 |
| Prazo mínimo | 14 dias, com dois fins de semana |
| Conversões mínimas para julgar | 20 |
| Quem decide | Uma pessoa, com nome |

Os dois primeiros saem de [ticket médio e CPA máximo](/conceitos/ticket-medio-e-cpa-maximo). A verba do teste precisa **caber no mínimo de conversões**: 20 vendas a R$ 120 são R$ 2.400. Com R$ 300, o teste termina antes de responder.

O mínimo de 20 é uma escolha desta loja, para não julgar duas vendas soltas. Quanto exigir depende do tamanho da diferença que você quer enxergar, e a conta está em [teste A/B](/conceitos/teste-a-b-de-anuncios).

## As cinco saídas

| Situação | Luz | O que fazer |
| --- | --- | --- |
| CPA abaixo da meta, dados confiáveis | Verde | Manter e [aumentar aos poucos](/conceitos/escalar-campanha) |
| CPA entre a meta e o máximo | Amarelo | Ajustar uma coisa por vez |
| CPA acima do máximo, com volume | Vermelho | Cortar ou refazer do zero |
| Poucas conversões | Apagado | Inconclusivo: esperar ou mudar a oferta |
| CPA bom, clientes que não ficam | Pisca | Rever a qualidade da conversão |

```js semaforo.mjs
const regras = { meta: 80, maximo: 120, minimo: 20 }

function decidir({ verba, vendas }) {
  if (vendas < regras.minimo) return verba > regras.maximo * regras.minimo
    ? 'cortar: gastou o teste inteiro sem chegar ao mínimo'
    : 'esperar: dados insuficientes'
  const cpa = verba / vendas
  if (cpa <= regras.meta) return `continuar: CPA ${cpa.toFixed(0)}`
  if (cpa <= regras.maximo) return `ajustar: CPA ${cpa.toFixed(0)}`
  return `cortar: CPA ${cpa.toFixed(0)}`
}

const campanhas = {
  busca: { verba: 2_100, vendas: 30 },
  video: { verba: 2_200, vendas: 22 },
  banner: { verba: 3_000, vendas: 21 },
  nova: { verba: 200, vendas: 0 },
  lista: { verba: 2_900, vendas: 6 },
}
for (const [nome, dados] of Object.entries(campanhas)) {
  console.log(nome.padEnd(7), decidir(dados))
}
```

```bash
node semaforo.mjs
```

```text
busca   continuar: CPA 70
video   ajustar: CPA 100
banner  cortar: CPA 143
nova    esperar: dados insuficientes
lista   cortar: gastou o teste inteiro sem chegar ao mínimo
```

A campanha `nova` gastou R$ 200 e não vendeu. Com um máximo de R$ 120 por venda, isso ainda não diz quase nada. Já a `lista` consumiu a verba inteira do teste e ficou longe do mínimo: esperar mais seria torcida.

## Mudar também tem custo

Cada mudança grande faz o sistema de lances reaprender. Mexer todo dia mantém a campanha **sempre no começo**. Junte as mudanças pequenas, faça-as em dia marcado e anote a data.

## Quando usar

> [!sim] Corte na hora, sem esperar dados
>
> Página fora do ar, preço errado, anúncio enganoso, produto sem estoque, verba saindo muito acima do combinado.

> [!nao] Cortar por um dia ruim
>
> Segunda-feira chuvosa existe. Julgue pela janela inteira.

## O erro mais comum

Mudar a regra **no meio do jogo**, porque a campanha é querida ou porque deu medo. Se a regra estava errada, anote o motivo, corrija e aplique na próxima.

> [!atencao] Cortar não é apagar
>
> Pause e escreva uma linha: o que testou, quanto gastou, o que aprendeu. Sem esse caderno, a mesma ideia volta em seis meses e gasta os mesmos R$ 2.400.
