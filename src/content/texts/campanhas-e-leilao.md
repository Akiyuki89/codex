> [!definicao]
>
> Uma **campanha** é o plano: objetivo, verba e regras. O **leilão de anúncios** é a disputa automática que acontece **a cada espaço livre**, para decidir quem aparece.

> [!analogia] A melhor vaga da feira
>
> O dono da feira tem uma vaga boa, bem na entrada. Uma banca oferece mais dinheiro, mas vende tomate amassado, e o freguês vai embora irritado. Outra oferece um pouco menos e tem fila de gente feliz. O dono dá a vaga à **segunda**: freguês contente volta amanhã. A plataforma pensa igual.

```animacao
vaga-da-feira-trafego
```

## Três andares

```arvore
Conta/
└── Campanha/          # objetivo e verba
    └── Grupo/         # público ou tema
        ├── Anuncio-A  # texto, imagem, link
        └── Anuncio-B
```

| Andar | Decide | No Google Ads | Na Meta |
| --- | --- | --- | --- |
| Campanha | O **objetivo**, como vendas ou leads | *Campaign* | *Campaign* |
| Grupo | **Para quem** ou **sobre o quê** | Grupo de anúncios | Conjunto de anúncios |
| Anúncio | **O que a pessoa vê** e para onde vai | Anúncio | Anúncio |

A peça que a pessoa vê, seja texto, foto ou vídeo, chama-se **criativo**. A página que abre depois do clique é a **página de destino** (*landing page*).

## O leilão, passo a passo

**Em uma fração de segundo**

```fluxo
Alguém faz uma busca ou abre o aplicativo
A plataforma junta os anúncios que podem aparecer ali
Cada um recebe uma nota
Quem não alcança o mínimo fica de fora
As melhores notas ocupam os espaços
```

A nota mistura três ideias:

- **Lance**: quanto você aceita pagar.
- **Chance de resultado**: a probabilidade de aquela pessoa clicar ou comprar.
- **Qualidade**: se o anúncio e a página são bons para quem vê.

No Google, a nota se chama *Ad Rank* e também considera a busca, o aparelho, o lugar e a hora. Na Meta, chama-se valor total. As fórmulas completas **não são públicas**.

## Um leilão em miniatura

Este modelo tem apenas dois fatores. Serve para ver a ideia:

```js leilao.mjs
const anuncios = [
  { nome: 'A', lance: 4, qualidade: 3 },
  { nome: 'B', lance: 3, qualidade: 5 },
]

const pontos = (anuncio) => anuncio.lance * anuncio.qualidade
const [vencedor] = anuncios.toSorted((x, y) => pontos(y) - pontos(x))

console.log(`${vencedor.nome} vence com ${pontos(vencedor)} pontos`)
```

```bash
node leilao.mjs
```

```text
B vence com 15 pontos
```

**B oferece menos e ganha.** Melhorar o anúncio e a página é, portanto, uma forma de pagar menos.

## Você paga o lance?

Em geral, **menos**. O lance é o teto. No Google, o clique costuma custar abaixo dele, só o necessário para manter a posição. E o preço muda a cada leilão, porque os concorrentes e as pessoas mudam.

Nem tudo é cobrado por clique. Na busca, quase sempre é. Nas redes sociais, o comum é pagar por [impressões](/conceitos/cpm-ctr-e-cpc), mesmo quando a meta é vender.

## Quando mexer em cada andar

> [!sim] Campanhas separadas
>
> Objetivos ou verbas diferentes. Vender e pedir cadastro não cabem no mesmo plano.

> [!sim] Grupos separados
>
> Temas ou públicos que pedem mensagens diferentes.

> [!nao] Um grupo para cada detalhe
>
> Picar demais deixa cada parte com poucos dados, e a plataforma demora a aprender.

## O erro mais comum

Trocar público, texto e página no mesmo dia. Se o resultado muda, ninguém sabe qual troca causou. **Altere uma coisa por vez** e espere juntar dados. O jeito certo está em [teste A/B](/conceitos/teste-a-b-de-anuncios).

> [!atencao] Existe um porteiro antes do leilão
>
> Todo anúncio passa por uma revisão automática e, às vezes, humana. Alguns setores são proibidos ou pedem autorização. Leia as [políticas](/conceitos/politicas-de-anuncios) antes de produzir a peça: refazer depois custa mais.
