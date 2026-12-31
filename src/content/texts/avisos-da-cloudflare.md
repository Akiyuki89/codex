> [!definicao]
>
> Os **avisos** (Alerts, no painel) são mensagens que a Cloudflare manda quando algo sai do normal: um ataque, erros demais, um certificado, um gasto. Há os **prontos**, que você só liga, e os **monitores**, em que você escreve a pergunta e o limite.

> [!analogia] O detector de fumaça
>
> Bom detector fica **quieto quase sempre** e grita quando há fogo. Se ele apita toda vez que alguém faz torrada, o morador tira a pilha. No dia do incêndio, está sem pilha. Ajustar a sensibilidade vale tanto quanto instalar.

```animacao
detector-de-fumaca-cloudflare
```

## Os que quase todo site quer

No painel, em **Alerts**, crie estes primeiro:

| Aviso | Por que |
| --- | --- |
| Incidentes da Cloudflare | saber que o problema não é seu |
| Erros na origem | seu servidor começou a falhar |
| Ataque DDoS | entender um pico |
| Uso e cobrança | pegar o gasto cedo |
| Verificação de saúde ou do túnel | a origem sumiu |
| Token do Access vencendo | robô interno vai parar |

Alguns dependem do plano. Cada tipo mostra na tela a partir de qual plano existe.

## Para onde mandar

- **E-mail**: todos os planos. Use um endereço **da equipe**, e não o de uma pessoa que tira férias.
- **Webhook**: todos os planos. Vai para o chat ou para um programa seu.
- **PagerDuty**: a partir do plano Business, em dezembro de 2026.

Depois de criar, use a opção **Test** do menu. Aviso nunca testado costuma ter o endereço errado.

## Um webhook que confere a senha

O seu endereço de webhook é público. Qualquer um poderia mandar um aviso falso. Por isso você cadastra um **segredo**, e a Cloudflare o envia no cabeçalho `cf-webhook-auth`:

```js index.js
import { timingSafeEqual } from "node:crypto";

const igual = (a, b) => {
  const [x, y] = [a, b].map((t) => new TextEncoder().encode(t));
  return x.length === y.length && timingSafeEqual(x, y);
};

export default {
  async fetch(pedido, env) {
    const senha = pedido.headers.get("cf-webhook-auth") ?? "";
    if (!igual(senha, env.SENHA_DO_AVISO)) {
      return new Response("não reconheço você", { status: 401 });
    }
    const aviso = await pedido.json();
    const acabou = aviso.alert_event === "ALERT_STATE_EVENT_END";
    console.log(`${acabou ? "RESOLVIDO" : "ABERTO"} | ${aviso.name} | ${aviso.text}`);
    return new Response("anotado");
  },
};
```

Mandei três mensagens com o formato da documentação; a primeira, com a senha errada:

```text simulação local do webhook
não reconheço você  401
anotado  200
anotado  200
ABERTO | Erros na origem | 5xx acima do normal em loja.exemplo.com.br
RESOLVIDO | Erros na origem | voltou ao normal
```

Os campos `alert_event` de início e fim permitem fechar o chamado sozinho.

## Monitores: a sua pergunta

Um **monitor** roda uma consulta de tempos em tempos e compara. Este conta erros dos últimos cinco minutos, no formato mostrado pela documentação:

```sql trecho
SELECT COUNT(*) AS value
FROM events.httpRequests
WHERE accountTag = 'SUA_CONTA'
  AND timestamp >= NOW() - INTERVAL '5' MINUTE
  AND edgeResponseStatus >= 500
```

Há três jeitos de decidir:

```ramos
Como o monitor decide
Limite fixo -> passou de 50, avisa
Fora do costume -> compara com as horas anteriores
Meta de acerto (SLO) -> 99,9% certo na janela curta e na longa
```

## Por que duas janelas

Um tropeço de um minuto não merece acordar ninguém. A meta de acerto olha **duas janelas**: só avisa se as duas estiverem ruins. Um **modelo** com números inventados:

```js janelas.mjs
const meta = 0.99;
const acerto = ({ erros, total }) => 1 - erros / total;
const casos = {
  "tropeço de 1 minuto": { curta: { erros: 40, total: 1000 }, longa: { erros: 45, total: 12000 } },
  "problema de verdade": { curta: { erros: 60, total: 1000 }, longa: { erros: 400, total: 12000 } },
  "já passou":           { curta: { erros: 1, total: 1000 }, longa: { erros: 400, total: 12000 } },
};
for (const [nome, { curta, longa }] of Object.entries(casos)) {
  const [c, l] = [acerto(curta), acerto(longa)];
  const avisa = c < meta && l < meta;
  console.log(nome.padEnd(20), (c * 100).toFixed(1), (l * 100).toFixed(1), avisa ? "AVISA" : "quieto");
}
```

```text curta, longa e decisão
tropeço de 1 minuto  96.0 99.6 quieto
problema de verdade  94.0 96.7 AVISA
já passou            99.9 96.7 quieto
```

> [!nao] Site pequeno, cuidado
>
> Com dez visitas por hora, **um** erro já é 10%. Em site de pouco tráfego, baixe a sensibilidade ou exija um número mínimo de pedidos. A documentação faz o mesmo alerta.

## A regra do bom aviso

Todo aviso precisa responder: **o que faço quando ele tocar?** Sem resposta, vire gráfico, e não aviso. Escreva o primeiro passo no próprio nome: "Erros na origem: ver painel do servidor". Em manutenção marcada, use **Mute** por tempo determinado.

> [!atencao] Poucos e testados
>
> Seis avisos que alguém lê protegem mais que sessenta ignorados. Teste cada um no dia em que criar.
