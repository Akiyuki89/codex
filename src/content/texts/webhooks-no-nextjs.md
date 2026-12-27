> [!definicao]
>
> Um **webhook** é um aviso automático. Em vez de você perguntar “já pagaram?” a cada minuto, o sistema de pagamento **chama a sua API** quando o pagamento acontece.

> [!analogia] Encomenda e campainha
>
> Você espera um pacote. Pode ir ao portão de cinco em cinco minutos, ou esperar a **campainha**. A campainha é melhor. Só que qualquer um aperta uma campainha. Por isso você olha o **lacre** do pacote antes de abrir. E, se o entregador não ouvir resposta, ele toca de novo.

```animacao
campainha-do-pacote-nextjs
```

## O lacre: a assinatura

Os dois lados combinam uma senha secreta. Quem envia mistura a senha com o conteúdo e manda o resultado num cabeçalho. Você refaz a mistura e compara. Se alguém mudou uma letra no caminho, o resultado é outro. O nome da técnica é **HMAC**.

```ts app/api/webhooks/cardapio/route.ts
import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

function assinaturaConfere(corpo: string, recebida: string | null) {
  if (!recebida) return false;
  const esperada = createHmac("sha256", process.env.WEBHOOK_SEGREDO!).update(corpo).digest("hex");
  const a = Buffer.from(esperada);
  const b = Buffer.from(recebida);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const corpo = await request.text(); // o texto original, sem converter

  if (!assinaturaConfere(corpo, request.headers.get("x-assinatura"))) {
    return new Response("Assinatura inválida", { status: 401 });
  }

  const evento = JSON.parse(corpo) as { id: string; tipo: string };
  if (evento.tipo === "prato.alterado") {
    revalidateTag("cardapio", { expire: 0 }); // a próxima visita já busca o novo
  }
  return new Response(null, { status: 204 });
}
```

- `timingSafeEqual` compara sem revelar, pelo tempo gasto, quantas letras estavam certas.
- O cabeçalho e o cálculo variam. Cada serviço documenta os seus.

## Testar sem o outro sistema

Você sabe a senha, então pode fingir ser quem envia:

```bash
SEGREDO="segredo-de-teste"
CORPO='{"id":"evt_1","tipo":"prato.alterado"}'
ASSINATURA=$(printf '%s' "$CORPO" | openssl dgst -sha256 -hmac "$SEGREDO" -hex | sed 's/.*= *//')
URL=http://localhost:3000/api/webhooks/cardapio

curl -s -w "%{http_code}\n" -X POST -H "x-assinatura: $ASSINATURA" -d "$CORPO" $URL
curl -s -w " %{http_code}\n" -X POST -H "x-assinatura: $ASSINATURA" -d '{"id":"evt_1","tipo":"outro"}' $URL
```

```text
204
Assinatura inválida 401
```

A mesma assinatura com outro conteúdo não passa.

O serviço de verdade não enxerga o seu `localhost`. Para testar com ele, use a ferramenta de linha de comando que muitos oferecem, ou um programa de túnel.

## Responder rápido

Quem envia espera poucos segundos. Se você demorar, ele acha que falhou e envia **outra vez**.

**Recebeu um aviso**

```fluxo
Conferir a assinatura
Guardar o aviso, com o id dele
Responder 2xx
Fazer o trabalho demorado depois
```

O trabalho que não pode se perder vai para uma [fila de tarefas](/conceitos/tarefas-em-segundo-plano-no-nextjs), e não para o `after`.

## O aviso repetido

O mesmo evento pode chegar duas vezes, e isso é normal. Se ele libera um pedido, você não quer enviar dois. Cada aviso traz um `id`: grave-o numa coluna **única** do banco. Se já existe, responda 200 e pare.

> [!nao] Converter antes de conferir
>
> `await request.json()` e depois `JSON.stringify` pode mudar um espaço ou a ordem das chaves. A assinatura deixa de bater, e você culpa a senha. Leia com `request.text()`.

> [!nao] Senha na URL
>
> `?token=abc` aparece em registros de acesso por onde o pedido passou. Prefira a assinatura num cabeçalho.

> [!atencao] A ordem não é garantida
>
> O aviso “entregue” pode chegar antes do “enviado”. Use a data do evento, ou consulte o sistema de origem, antes de gravar um estado por cima do outro.
