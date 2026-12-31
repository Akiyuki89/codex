> [!definicao]
>
> A **Square Cloud** é uma plataforma brasileira que roda programas: APIs, sites e bots de Discord ou WhatsApp. Você contrata uma quantidade de **memória** e divide entre os projetos.

> [!analogia] A cozinha compartilhada
>
> Você aluga **metros de bancada**. Pode pôr um fogão grande ou três pequenos, desde que caibam. A cozinha tem luz, gás e segurança. O prato, você traz **já montado**.

```animacao
metros-de-bancada-square
```

## O que ela roda

- **APIs** em Node, Python, Go, Java, PHP, Rust, Ruby, Elixir, .NET e outras.
- **Sites**: arquivos prontos ou com servidor, como Next.js.
- **Bots**, que ficam ligados sem ter um endereço.
- **Bancos** gerenciados: PostgreSQL, MySQL, MongoDB e Redis.

## Como funciona

**Do seu computador ao ar**

```fluxo
Você constrói o projeto em casa, se ele precisar de build
O arquivo squarecloud.app diz como ligar
A CLI compacta a pasta e envia
A Square Cloud instala as dependencies
O programa liga e atende em nome.squareweb.app
```

## No que ela é diferente

| | Netlify e Vercel | Square Cloud |
| --- | --- | --- |
| Build | Roda lá | Roda no seu computador ou no CI |
| Back-end | Função que liga por pedido | Programa sempre ligado |
| WebSocket e bot | Limitado ou não | Sim |
| Plano grátis | Tem | Não tem |
| Cobrança | Dólar | Real, com Pix |

## Para quem

| Combina | Não combina |
| --- | --- |
| API sempre ligada, sem cuidar de servidor | Só um site estático: grátis em outro lugar |
| Bot de Discord ou WhatsApp | Precisa de Docker próprio |
| Quem quer pagar em real | Quem precisa de máquina com controle total: use um [VPS](/conceitos/o-que-e-um-vps-da-hostinger) |

> [!sim] Confira os dois avisos antes
>
> Sem `SUBDOMAIN` no primeiro envio, a aplicação nunca vira site: é preciso criar outra.

> [!nao] Enviar só o código TypeScript
>
> Lá, `devDependencies` não são instaladas. O TypeScript não existe na máquina deles.

> [!atencao] O disco guarda, mas não confie só nele
>
> Diferente do Heroku, os arquivos continuam lá depois do reinício. Mesmo assim, dado importante vai para banco e backup.
