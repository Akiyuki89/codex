> [!definicao]
>
> Alguns processos dependem de alguém: o gerente aprova, o banco avisa que o PIX caiu. O **`waitForEvent`** pausa o Workflow até chegar um **evento com o nome certo** ou até o prazo acabar. Parado, ele não gasta processador.

> [!analogia] A autorização do passeio
>
> A professora manda o bilhete para casa e **segue com a aula**. Se o bilhete volta assinado, o aluno vai. Se volta com "não", não vai. Se não volta até sexta, também não vai, e ela já sabe o que fazer. O erro seria ficar parada na porta esperando, ou não ter combinado a sexta-feira.

```animacao
bilhete-assinado-cloudflare
```

## Um reembolso que pede aprovação

```js index.js
import { WorkflowEntrypoint } from "cloudflare:workers";

export class Reembolso extends WorkflowEntrypoint {
  async run(evento, passo) {
    const { valor } = evento.payload;
    if (valor <= 100) return `reembolso de R$ ${valor} feito sem aprovação`;

    await passo.do("avisar o gerente", async () => console.log(`gerente, aprove R$ ${valor}`));

    let resposta;
    try {
      resposta = await passo.waitForEvent("esperar o gerente", { type: "decisao", timeout: "3 seconds" });   // na vida real: "2 days"
    } catch {
      return "ninguém respondeu: enviado para a diretoria";
    }
    const { aprovado, por } = resposta.payload;
    return aprovado ? `reembolso de R$ ${valor} feito, aprovado por ${por}` : `recusado por ${por}`;
  }
}

export default {
  async fetch(request, env) {
    const u = new URL(request.url), [, id, acao] = u.pathname.split("/");
    if (acao === "abrir") {
      await env.REEMBOLSOS.create({ id, params: { valor: Number(u.searchParams.get("valor")) } });
      return new Response("aberto\n");
    }
    const processo = await env.REEMBOLSOS.get(id);
    if (acao === "decidir") {
      await processo.sendEvent({ type: "decisao", payload: { aprovado: u.searchParams.get("ok") === "sim", por: "marta" } });
      return new Response("decisão entregue\n");
    }
    return new Response(`${id}: ${(await processo.status()).output ?? "esperando"}\n`);
  },
};
```

```text quatro reembolsos, quatro finais
r2: esperando
decisão entregue
decisão entregue

r1: reembolso de R$ 50 feito sem aprovação
r2: reembolso de R$ 900 feito, aprovado por marta
r3: recusado por marta
r4: ninguém respondeu: enviado para a diretoria
```

O r4 ficou sem resposta, e o prazo decidiu por ele. **Todo `waitForEvent` precisa de um plano para o silêncio.**

## O prazo

Sem `timeout`, o padrão é de **24 horas**. O valor vai de 1 segundo a 5 anos. Passado o prazo, o passo lança um erro. Se você não o tratar com `try`, o Workflow inteiro termina como falho.

## Receber o aviso do banco

O caso mais comum é o pagamento. O banco chama um endereço seu, o *webhook*:

**Do PIX à entrega**

```fluxo
O Workflow cria a cobrança e espera "pagamento", por 30 minutos
A pessoa paga no aplicativo do banco
O banco chama /webhook/pagamento
O Worker confere a assinatura do aviso
O Worker acha o processo pelo número do pedido e usa sendEvent
O Workflow acorda e libera a entrega
```

O passo do meio é o que protege você. Sem conferir a assinatura, qualquer um manda "pago" para o seu endereço. O jeito de conferir está na documentação do seu meio de pagamento.

## O aviso pode chegar antes

Às vezes o banco responde mais rápido do que o seu processo chega ao `waitForEvent`. A documentação de dezembro de 2026 diz que o evento enviado antes **fica guardado** e é entregue quando o passo começa, desde que o processo já exista. Crie o Workflow **antes** de pedir a cobrança.

| Situação | Resultado |
| --- | --- |
| Evento chega durante a espera | O processo continua na hora |
| Evento chega antes da espera | Fica guardado |
| Evento com outro `type` | É ignorado por esta espera |
| O processo já terminou | `sendEvent` dá erro: trate no webhook |

## Aprovar por um botão

Para o e-mail do gerente, não ponha um link que aprova sozinho: programas de segurança **abrem os links** antes da pessoa. O link leva a uma página com login, e o botão dessa página faz um `POST`.

```ramos
Quem responde?
Pense em como a resposta chega
Uma pessoa da equipe -> página com login, atrás do Access
Um serviço de fora -> webhook com assinatura conferida
O próprio cliente -> página com a conta dele
Outro Workflow seu -> sendEvent direto, pelo binding
```

> [!nao] Milhares podem esperar juntos
>
> Processos em espera não contam no limite de execuções ao mesmo tempo. Você pode ter um milhão de carrinhos aguardando pagamento sem pagar processador por eles. O espaço que ocupam conta.

> [!atencao] Registre quem decidiu e quando
>
> Guarde a decisão num passo próprio, com nome, hora e valor. Meses depois, alguém vai perguntar "quem aprovou isto?", e o histórico do Workflow já terá sido apagado.
