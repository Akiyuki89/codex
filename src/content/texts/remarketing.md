> [!definicao]
>
> **Remarketing** (ou *retargeting*) é mostrar anúncios a quem **já visitou** o site ou usou o aplicativo. Serve para lembrar, responder a uma dúvida e facilitar a volta.

> [!analogia] O vendedor de óculos na praia
>
> Ele passa, você olha um par e diz “agora não”. Meia hora depois, ele volta: “lembra daquele? Tem **com grau**”. Você compra. Se ele passasse a cada **dois minutos**, você mudaria de praia. E, se oferecesse óculos quando você já está **usando o que comprou dele**, viraria piada da família.

```animacao
vendedor-na-praia-trafego
```

## As três regras antes do texto

| Regra | Exemplo para o moedor |
| --- | --- |
| **Prazo** | Até 30 dias depois da visita |
| **Limite** | Umas poucas vezes por semana, somando os formatos |
| **Exclusão** | Comprou, reclamou, recusou *cookies*, pediu para sair |

## O prazo sai dos seus dados

Quem busca chaveiro decide em uma hora. Quem escolhe uma pós-graduação leva meses. Para saber o seu caso, veja **quantos dias** se passaram entre a primeira visita e a compra:

```js prazo.mjs
const diasAteComprar = [0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 12, 14, 19, 27, 58]

for (const prazo of [1, 7, 14, 30, 60]) {
  const dentro = diasAteComprar.filter((dias) => dias <= prazo).length
  console.log(`até ${String(prazo).padStart(2)} dias: ${Math.round((dentro / diasAteComprar.length) * 100)}% das compras`)
}
```

```bash
node prazo.mjs
```

```text
até  1 dias: 25% das compras
até  7 dias: 65% das compras
até 14 dias: 85% das compras
até 30 dias: 95% das compras
até 60 dias: 100% das compras
```

*Números de exemplo.* Duas semanas cobrem quase tudo. De 30 a 60 dias, a loja pagaria um mês de anúncios para alcançar uma compra. Divida o prazo em dois: nos primeiros dias, tire a dúvida. Depois, mostre algo novo. No fim, **silêncio**.

## Descubra por que a pessoa saiu

| Travou em | Mostre |
| --- | --- |
| Preço | Quanto dura, comparação honesta, parcelas |
| Confiança | Avaliações reais, troca, contato |
| Dúvida técnica | Vídeo curto usando |
| Frete | Prazo e valor para a região |
| Só estava olhando | Nada, ou um conteúdo útil |

Desconto é a **última** opção. Se todo carrinho abandonado ganha 10%, os clientes aprendem a abandonar.

Mostrar o produto exato que a pessoa viu, tirado do catálogo, chama-se remarketing **dinâmico**. As regras dele estão no artigo da [Criteo](/conceitos/criteo).

## O elogio exagerado

O relatório do remarketing costuma ser o mais bonito da conta. Desconfie: quem pôs no carrinho **talvez voltasse sozinho**. Só um grupo que fica sem ver os anúncios responde. É o tema de [incrementalidade](/conceitos/incrementalidade).

## Quando usar

> [!sim] Decisão que leva dias e tráfego suficiente
>
> O público precisa ter volume para rodar.

> [!nao] Assunto delicado
>
> Saúde, dívida, relacionamento. O anúncio aparece na tela da família, no computador do trabalho. Veja [os limites](/conceitos/segmentacao-responsavel).

> [!nao] Site novo, com vinte visitas por dia
>
> Primeiro traga gente.

## O erro mais comum

Esquecer de **excluir quem comprou**. A pessoa paga o preço cheio e passa um mês vendo o mesmo item com desconto. É o jeito mais caro de perder um cliente satisfeito.

> [!atencao] O melhor remarketing é consertar a página
>
> Se cem pessoas abandonam no frete, mostre o frete **antes**. Você deixa de pagar para buscar de volta quem nunca precisava ter saído.
