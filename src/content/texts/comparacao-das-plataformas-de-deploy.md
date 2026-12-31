> [!definicao]
>
> Não existe a melhor plataforma. Existe a que combina com **o que você vai rodar**, **quanto pode pagar** e **quanto quer cuidar**.

> [!analogia] Bicicleta, ônibus, táxi e carro próprio
>
> Todos chegam. A bicicleta é grátis e leva pouco. O táxi cobra por corrida. O carro próprio leva tudo, e quem troca o pneu é você.

```animacao
jeitos-de-chegar-deploys
```

## O que cada uma roda

| | Front estático | Next.js | API sempre ligada | Banco |
| --- | --- | --- | --- | --- |
| **Netlify** | Sim | Sim | Só como função | Pela própria plataforma ou de parceiro |
| **Vercel** | Sim | Sim, a casa dele | Só como função | De parceiro |
| **Heroku** | Com servidor | Sim | Sim | Add-on |
| **Mau** | Não | Não | Sim, só Nest | Sim, na AWS |
| **Square Cloud** | Sim | Sim | Sim | Sim, no Standard |
| **VPS** | Sim | Sim | Sim | Você instala |

## Quanto custa começar

Preços de dezembro de 2026, por mês.

| | Entrada | Observação |
| --- | --- | --- |
| **Netlify** | Grátis | Créditos por mês |
| **Vercel** | Grátis | Só uso pessoal, não comercial |
| **Heroku** | US$ 12 | Dyno Basic e banco de 1 GB |
| **Mau** | US$ 7 a 12 | Mais a conta da AWS |
| **Square Cloud** | R$ 12,49 | 1 GB para dividir; banco a partir de R$ 44,99 |
| **VPS da Hostinger** | R$ 29,99 | 24 meses pagos juntos; renova a R$ 59,99 |

## O que você cuida

| | Build | HTTPS | Sistema | Volta atrás |
| --- | --- | --- | --- | --- |
| Netlify e Vercel | Deles | Deles | Deles | Um clique |
| Heroku | Dele | Dele | Dele | Um comando |
| Mau | No seu computador ou CI | Dele | Da AWS | Publicar o commit anterior |
| Square Cloud | No seu computador ou CI | Dela | Dela | Um comando, com snapshot |
| VPS | Seu | Você liga | **Seu** | O script que você escrever |

## Pontos que decidem

- **Heroku**: não recebe recursos novos desde fevereiro de 2026.
- **Vercel Hobby**: projeto de cliente ou loja pede o plano Pro.
- **Público no Brasil**: Vercel tem São Paulo, a Hostinger tem data center no Brasil, e o Heroku comum só tem Estados Unidos e Europa.
- **WebSocket e bot**: Heroku, Square Cloud, Mau ou VPS.

## Combinações que funcionam

```ramos
O que eu tenho?
Só um site -> Netlify ou Vercel
Site e API pequena, sem gastar -> Netlify com Functions e banco grátis de parceiro
Site e API sempre ligada -> front na Netlify e API na Square Cloud
API Nest em empresa que usa AWS -> Mau, com o front na Vercel
Três projetos completos -> um VPS com Compose
Quero aprender servidor -> VPS
```

> [!sim] Separe front e back na decisão
>
> Cada um pode morar no lugar que serve melhor. É o que o [projeto integrador](/conceitos/mural-no-ar) faz.

> [!nao] Escolher pelo que é grátis hoje e depender disso
>
> Plano grátis muda. Guarde o código e o banco de um jeito que dê para sair.

> [!atencao] Empate? Fique com a que você já conhece
>
> O deploy que o time sabe consertar às dez da noite vale mais que uma tabela.
