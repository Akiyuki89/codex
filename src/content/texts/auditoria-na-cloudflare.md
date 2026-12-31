> [!definicao]
>
> A **auditoria** (Audit Logs) é o diário da **conta**: cada mudança feita por uma pessoa, um token ou pela própria Cloudflare, com data, autor e o que foi mexido. Ela não fala dos visitantes do site. Fala de **quem administra**.

> [!analogia] A câmera do caixa
>
> A câmera não impede o erro do troco. Ela mostra **o que aconteceu**, sem depender da memória de ninguém. Na maioria das vezes, a gravação inocenta: foi engano, às 15h12, e dá para corrigir. Só o fato de existir já deixa todos mais cuidadosos.

```animacao
camera-do-caixa-cloudflare
```

## A primeira pergunta de todo problema

O site parou às 15h20. Antes de abrir o servidor, pergunte: **o que mudou um pouco antes?** Em **Manage Account**, **Audit Logs**, filtre pelo horário. Muitas quedas terminam aí: alguém apagou um registro ou ligou uma regra.

## O que há em cada linha

| Campo | Responde |
| --- | --- |
| Autor (actor) | quem: pessoa, token ou sistema |
| Ação | criou, mudou, apagou, viu |
| Recurso | registro de DNS, regra, membro, Worker |
| Interface | pelo painel ou pela API |
| IP e horário | de onde e quando |
| Nome do token | qual automação fez |

O último campo é o motivo para **dar nome bom aos tokens**. "deploy da loja, GitHub" explica a linha. "teste2" não explica nada.

## Uma investigação

Montei um registro de mentira com o formato da documentação. A pergunta: quem mexeu no DNS na tarde do dia 10?

```js audita.mjs
const linha = (time, actor, product, type, description, token) => ({
  action: { time, type, description, result: "success" },
  actor: { email: actor, type: token ? "account" : "user", token_name: token ?? null, context: token ? "api_token" : "dash" },
  resource: { product }, zone: { name: "loja.exemplo.com.br" },
});
const registro = [
  linha("2026-12-10T12:02:00Z", "ana@exemplo.com.br", "members", "create", "Convidou membro"),
  linha("2026-12-10T17:40:00Z", "", "workers", "update", "Publicou Worker loja", "deploy da loja, GitHub"),
  linha("2026-12-10T18:12:09Z", "beto@exemplo.com.br", "dns_records", "delete", "Apagou A www"),
  linha("2026-12-10T18:31:44Z", "ana@exemplo.com.br", "dns_records", "create", "Criou A www"),
  linha("2026-12-11T09:00:00Z", "ana@exemplo.com.br", "rulesets", "update", "Mudou regra de cache"),
];

const hora = (t) => new Date(t).toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" });
const mostra = (l) =>
  console.log(hora(l.action.time), "|", l.actor.token_name ? `token: ${l.actor.token_name}` : l.actor.email, "|", l.action.description);

console.log("tudo na tarde do dia 10:");
registro.filter((l) => l.action.time >= "2026-12-10T15:00" && l.action.time < "2026-12-11").forEach(mostra);

const [apagou, criou] = ["delete", "create"].map((tipo) =>
  registro.find((l) => l.resource.product === "dns_records" && l.action.type === tipo));
const minutos = (new Date(criou.action.time) - new Date(apagou.action.time)) / 60000;
console.log(`o www ficou ${Math.round(minutos)} minutos sem registro`);
```

```text investigação com dados inventados
tudo na tarde do dia 10:
14:40:00 | token: deploy da loja, GitHub | Publicou Worker loja
15:12:09 | beto@exemplo.com.br | Apagou A www
15:31:44 | ana@exemplo.com.br | Criou A www
o www ficou 20 minutos sem registro
```

Três linhas contam a história: o Worker foi publicado, Beto apagou o registro, Ana recriou. O deploy, que parecia culpado, era inocente.

> [!nao] O horário é UTC
>
> Os registros vêm em **UTC**, três horas à frente de Brasília. "18h12" no registro é 15h12 no relógio da parede. Quem esquece procura no horário errado e conclui que não houve nada.

## Buscar pela API

```bash
curl "https://api.cloudflare.com/client/v4/accounts/$CONTA/logs/audit?since=2026-12-10&before=2026-12-11" \
  -H "Authorization: Bearer $CF_TOKEN"
```

`since` e `before` são obrigatórios. Em dezembro de 2026, na versão 2 da auditoria:

- a guarda era de **18 meses**, em todos os planos;
- a tela do painel buscava os **últimos 90 dias**; para o resto, a API;
- plano Enterprise pode mandar para fora pelo [Logpush](/conceitos/logpush) e guardar por mais tempo.

## Hábitos

- **Uma vez por mês**, olhe três coisas: membros novos, tokens novos e regras apagadas.
- **Depois de um token vazado**, filtre pelo nome dele e veja cada ação.
- **Antes de culpar alguém**, veja o contexto. A linha diz o que foi feito, e não o motivo.

Um registro só tem valor se cada pessoa entra com a própria conta. Com senha dividida, todas as linhas dizem o mesmo nome.

> [!atencao] O que mudou?
>
> Faça essa pergunta primeiro, com o relógio em UTC. A resposta costuma estar a dez minutos do problema.
