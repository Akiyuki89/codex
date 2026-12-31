> [!definicao]
>
> O **Email Service** tem duas metades. O **Email Routing** recebe o que chega em `contato@exemplo.com.br` e encaminha para a sua caixa de sempre, ou entrega a um Worker. O **Email Sending** manda mensagens: confirmação de conta, recibo, aviso. Ele **não guarda e-mails** nem tem tela de leitura.

> [!analogia] A sala de correspondência da firma
>
> As cartas chegam, alguém lê o destinatário e leva à mesa certa. Carta para "vendas" vai para a Carla. Propaganda volta. E as cartas da firma saem dali com o carimbo oficial, que faz o destinatário acreditar nelas. A sala **não arquiva** nada: quem guarda é cada um.

```animacao
sala-de-correspondencia-cloudflare
```

## Receber, sem código

No painel, em dezembro de 2026: **Email Service** → **Email Routing**. São três passos:

1. Aceitar os registros de DNS que ele propõe (MX e SPF).
2. Cadastrar a caixa de destino e **confirmar** no e-mail que chega lá.
3. Criar o endereço: `contato@exemplo.com.br` → sua caixa.

Se o domínio **já usa** Google Workspace ou Microsoft 365, pare aqui. Trocar os [registros MX](/conceitos/registros-mx-txt-srv-e-caa) desliga a caixa atual.

## Receber com código

```js index.js
export default {
  async email(mensagem, env) {
    const assunto = mensagem.headers.get("subject") ?? "(sem assunto)";

    if (mensagem.rawSize > 1_000_000) return mensagem.setReject("Mensagem grande demais");
    if (mensagem.to.startsWith("vendas@")) {
      console.log("para vendas:", assunto);
      return mensagem.forward("carla@exemplo.com.br");
    }
    console.log("para a caixa geral:", assunto);
    await mensagem.forward("equipe@exemplo.com.br");
  },

  async fetch(request, env) {
    const { para, numero } = await request.json();
    try {
      await env.CORREIO.send({
        from: { email: "loja@exemplo.com.br", name: "Loja da Ana" },
        to: para,
        subject: `Recebemos o pedido ${numero}`,
        text: `Oi! O pedido ${numero} chegou aqui. Avisamos quando sair.`,
        html: `<p>Oi! O pedido <b>${Number(numero)}</b> chegou aqui. Avisamos quando sair.</p>`,
      });
      return new Response("enviado\n");
    } catch (e) {
      console.log("falhou:", e.message);
      return new Response("não deu para enviar\n", { status: 502 });
    }
  },
};
```

```json wrangler.jsonc
{
  "name": "correio",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "send_email": [{ "name": "CORREIO", "allowed_sender_addresses": ["loja@exemplo.com.br"] }]
}
```

O Wrangler imita as duas metades no computador. **Nada é enviado de verdade**:

```text duas cartas chegam e um recibo sai, tudo simulado
resposta do envio: enviado
para vendas: Orcamento de 30 canecas
  encaminhada para carla@exemplo.com.br
para a caixa geral: Horario de sabado
  encaminhada para equipe@exemplo.com.br
From: "Loja da Ana" <loja@exemplo.com.br>
To: bia@exemplo.com.br
Subject: Recebemos o pedido 87
```

## Quem pode enviar, e quanto custa

De **dezembro de 2026**. O envio ainda está em beta:

| | Grátis | Pago |
| --- | --- | --- |
| Receber e encaminhar | Sem limite | Sem limite |
| Enviar para endereços **confirmados** da sua conta | Sim | Sim |
| Enviar para qualquer pessoa | Não | 3 mil por mês, depois US$ 0,35 por mil |

Contas novas começam com um **teto diário baixo**, que cresce conforme a reputação. Descubra o seu número antes de um lançamento.

## Chegar na caixa de entrada

Enviar é a parte rápida. Ser aceito depende de provar quem você é:

| Prova | Diz |
| --- | --- |
| SPF | Estes servidores podem enviar por mim |
| DKIM | Esta mensagem não foi alterada |
| DMARC | O que fazer com quem finge ser eu |

O serviço cria esses registros ao cadastrar o domínio. O que cada um significa está em [SPF, DKIM e DMARC](/conceitos/spf-dkim-e-dmarc-na-cloudflare).

```ramos
O que você quer enviar?
Pense em quem pediu
Recibo, senha nova, aviso -> Email Service
Aviso para a própria equipe -> Email Service, até no plano grátis
Novidades para 10 mil assinantes -> uma ferramenta de newsletter, com botão de sair
Conversa com cliente, com histórico -> uma caixa postal de verdade
```

> [!nao] A pessoa não vai esperar o e-mail sair
>
> Não mande o e-mail antes de responder ao clique. Ponha na [fila](/conceitos/cloudflare-queues): se o serviço falhar, ela tenta de novo, e a tela continua rápida.

> [!atencao] Endereços que devolvem estragam o nome da casa
>
> Insistir em endereços que não existem faz os provedores desconfiarem do seu domínio. O serviço mantém uma **lista de supressão**, com quem não deve mais receber. Respeite-a, e confirme o endereço no cadastro.
