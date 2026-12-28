> [!definicao]
>
> **Incrementalidade** é quanto a campanha **causou a mais**: as vendas que **não existiriam** sem o anúncio.

> [!analogia] O galo e o sol
>
> Todo dia o galo canta e o sol nasce. O galo tem um relatório impecável: cem por cento de sucesso, 365 amanheceres. Ele pediu até aumento de milho. Só há um jeito de saber: **deixar o galo quieto uma manhã**. O sol nasceu. O galo está revendo a carreira.

```animacao
galo-e-o-sol-trafego
```

## Crédito não é causa

A [atribuição](/conceitos/modelos-de-atribuicao) reparte os pedidos **que aconteceram**. Ela não sabe o que teria acontecido **sem** o anúncio. Quem busca “Grão Cedo” no Google provavelmente já ia comprar. Se há um anúncio no caminho, ele fica com o crédito.

## O teste com grupo de controle

Sorteie as pessoas. A maior parte **pode** ver a campanha. Uma parte menor, o **controle** (*holdout*), não vê. No fim, compare os dois grupos **inteiros**:

```js controle.mjs
const campanha = { pessoas: 900_000, pedidos: 10_800 }
const controle = { pessoas: 100_000, pedidos: 1_000 }
const gasto = 180_000
const creditoDaPlataforma = 6_000

const taxa = (g) => g.pedidos / g.pessoas
const diferenca = taxa(campanha) - taxa(controle)
const erro = Math.sqrt([campanha, controle].reduce((s, g) => s + (taxa(g) * (1 - taxa(g))) / g.pessoas, 0))
const aMais = (d) => Math.round(d * campanha.pessoas)
const n = (v) => v.toLocaleString('pt-BR')

console.log(`viriam sem anúncio: ${n(campanha.pedidos - aMais(diferenca))}`)
console.log(`causados: ${n(aMais(diferenca))} (entre ${n(aMais(diferenca - 1.96 * erro))} e ${n(aMais(diferenca + 1.96 * erro))})`)
console.log(`CPA da plataforma: R$ ${gasto / creditoDaPlataforma}`)
console.log(`CPA incremental: R$ ${gasto / aMais(diferenca)}`)
```

```bash
node controle.mjs
```

```text
viriam sem anúncio: 9.000
causados: 1.800 (entre 1.209 e 2.391)
CPA da plataforma: R$ 30
CPA incremental: R$ 100
```

*Números de exemplo.* A plataforma recebeu crédito por 6.000 pedidos. A campanha **causou** perto de 1.800. O custo real por pedido novo é mais que o triplo do painel. Ainda pode valer a pena, se a margem for maior do que R$ 100. E veja a faixa: ela é larga, mesmo com um milhão de pessoas.

Conte **todos** do grupo, inclusive quem nem chegou a ver o anúncio. Contar só quem viu compara gente mais ativa com gente comum e estraga o sorteio.

## Os jeitos de testar

| Jeito | Como funciona | Bom quando |
| --- | --- | --- |
| **Pela plataforma** (*Conversion Lift*) | Ela sorteia usuários ou regiões | Há volume e uma plataforma só |
| **Por região** | Algumas cidades sem campanha | Vários canais, lojas físicas |
| **Ligar e desligar** | Pausar e observar | Só para efeitos enormes |

No teste por região, escolha cidades que **costumam andar juntas** nas vendas e compare com a previsão de antes. Feriado local, frete e concorrente atrapalham. O estudo geográfico do Google aceita campanhas voltadas a **um** país por vez.

O “ligar e desligar” é o mais fraco. A semana sem anúncio pode ser a do pagamento, da chuva ou do jogo.

## Por onde começar

1. A campanha **com melhor relatório** e público que já conhece você: marca ou remarketing.
2. A maior verba.
3. A que alguém quer dobrar.

São as decisões em que descobrir um engano economiza mais.

## Quando não dá

Loja pequena não terá volume. Sem problema. Use o que cabe:

- [MER](/conceitos/por-que-os-numeros-nao-batem): receita total sobre mídia total, mês a mês.
- Pergunta no fim da compra: “como nos conheceu?”.
- Exclusão rigorosa de clientes atuais.
- Pausas curtas e anotadas, lidas com desconfiança.

## Quando usar

> [!sim] Verba grande ou decisão grande
>
> O teste custa vendas do grupo de controle, e compensa.

> [!nao] Toda semana, em tudo
>
> Um ou dois por trimestre já mudam as decisões.

## O erro mais comum

Ler “sem diferença detectada” como “**não funciona**”. Talvez o teste fosse pequeno demais para enxergar. Olhe a faixa: de −50 a +2.000 pedidos quer dizer “não sei”.

> [!atencao] Combine a decisão antes
>
> “Se o custo incremental passar de 120, cortamos metade.” Escreva e peça que todos concordem **antes** do resultado. Depois, sempre aparece um defensor do galo.
