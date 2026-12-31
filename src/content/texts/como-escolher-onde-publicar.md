> [!definicao]
>
> **Escolher onde publicar** é casar três coisas: o que o seu projeto **precisa**, quanto você **pode gastar** e quanto **trabalho** quer ter.

> [!analogia] Escolher o sapato pela trilha
>
> Ninguém compra bota de montanha para ir à padaria, nem sobe o morro de chinelo. Primeiro você olha **o caminho**. Depois, o preço. A marca vem por último.

```animacao
sapato-e-caminho-deploys
```

## As cinco perguntas

1. **Tem back-end?** Se não tem, pare aqui: [Netlify](/conceitos/o-que-e-netlify) ou [Vercel](/conceitos/o-que-e-vercel).
2. **O back fica ligado?** Chat, fila e robô precisam de um programa sempre acordado. Funções não servem bem.
3. **Quanto pode gastar por mês?** Zero, uma pizza ou um jantar mudam a lista.
4. **O público está no Brasil?** Servidor longe soma atraso a cada pedido.
5. **Quem conserta às três da manhã?** Se a resposta for "ninguém", evite o VPS.

## Do projeto à plataforma

| Seu projeto | Comece por | Por quê |
| --- | --- | --- |
| Portfólio, página de evento | Netlify ou Vercel | Grátis, com HTTPS e deploy por Git |
| Next.js | Vercel | É a casa de quem criou o Next.js |
| Front e algumas rotas de API | Netlify ou Vercel | A função mora junto do site |
| API em Node, Python ou Ruby sem mexer em servidor | Heroku ou Square Cloud | Você envia o código, eles ligam |
| API em NestJS que vai crescer na AWS | [Mau](/conceitos/o-que-e-o-mau) | Feito pela equipe do Nest |
| Robô de Discord ou WhatsApp | [Square Cloud](/conceitos/o-que-e-a-square-cloud) | Nasceu para isso, cobra em real |
| Vários projetos, banco e custo fixo | [Hostinger VPS](/conceitos/o-que-e-um-vps-da-hostinger) | Uma máquina só, tudo dentro |

## O preço de entrada

Valores conferidos nos sites oficiais em **dezembro de 2026**. Confira de novo antes de pagar.

| Plataforma | Dá para começar de graça? | Primeiro degrau pago |
| --- | --- | --- |
| Netlify | Sim, 300 créditos por mês | US$ 9 |
| Vercel | Sim, plano Hobby | US$ 20 |
| Heroku | Não | US$ 5 (Eco) |
| Mau | Só teste grátis | US$ 12, mais a conta da AWS |
| Square Cloud | Não | R$ 12,49 |
| Hostinger VPS | Não | R$ 29,99 no plano de 24 meses |

> [!sim] Teste duas
>
> O front leva minutos para publicar. Ponha o mesmo projeto em duas plataformas e veja qual painel você entende melhor.

> [!nao] Escolher pelo limite que você nunca vai atingir
>
> O seu projeto tem dez visitas por dia. A diferença entre um milhão e dois milhões de pedidos não importa agora.

> [!atencao] Leia a regra de uso, além do preço
>
> O plano grátis da Vercel é para uso **pessoal e não comercial**. O plano Eco do Heroku também é para apps pessoais. Loja e site de cliente pedem plano pago.
