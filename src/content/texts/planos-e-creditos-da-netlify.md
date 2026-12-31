> [!definicao]
>
> **Crédito** é a moeda da Netlify. Cada plano dá uma quantidade por mês, e cada coisa que você usa desconta um pouco.

> [!analogia] O cartão do parque
>
> Você ganha um cartão com **300 fichas** por mês. A roda-gigante custa 15, o carrinho custa 2. Gastou tudo em voltas na roda? Espera o mês virar ou recarrega.

```animacao
cartao-do-parque-netlify
```

## Os planos

Preços em dólar, por mês, conferidos em dezembro de 2026.

| Plano | Preço | Créditos |
| --- | --- | --- |
| **Free** | US$ 0 | 300, com limite rígido |
| **Personal** | US$ 9 | 1.000 |
| **Pro** | US$ 20 | 3.000 |

## O que gasta

| Uso | Créditos |
| --- | --- |
| Um deploy de produção | 15 |
| 1 GB de tráfego | 20 |
| 10 mil pedidos | 2 |
| 1 GB-hora de computação das funções | 10 |

## Faça a conta do seu site

Um portfólio com 2 MB por visita, 1.000 visitas e 8 publicações no mês:

| Item | Conta | Créditos |
| --- | --- | --- |
| Publicações | 8 × 15 | 120 |
| Tráfego | 1.000 × 2 MB ≈ 2 GB × 20 | 40 |
| Pedidos | cerca de 20 mil | 4 |
| **Total** | | **164 de 300** |

Dá e sobra. O vilão seria publicar em produção a cada vírgula: 20 publicações já gastam o mês inteiro.

## Quando acaba

No plano Free, o visitante vê uma página "**Site not available**" até o mês virar ou até você mudar de plano. Ninguém cobra surpresa, e o site fica fora do ar.

> [!sim] Trabalhe em previews
>
> Abra um pull request ou rode `netlify deploy` sem `--prod`. Veja, corrija e só publique em produção quando estiver bom.

> [!nao] Deixar um vídeo de 80 MB na página inicial
>
> São 12 visitas por gigabyte. Ponha vídeo em um serviço de vídeo.

> [!atencao] Confira o seu tipo de conta
>
> Contas antigas seguem em planos por limites separados (minutos de build, gigabytes), e não por crédito. A página de cobrança do time mostra em qual dos dois você está.
