> [!definicao]
>
> Em um sistema com vários clientes, toda chamada traz duas perguntas: **quem é a pessoa** e **de que empresa ela é**. A segunda resposta é o **contexto do cliente**. Se ela se perde no caminho, o sistema mistura os dados. Este artigo mostra onde ela nasce e como viaja.

> [!analogia] A pulseira do hospital
>
> Na entrada, conferem o documento e prendem uma **pulseira** no pulso do paciente. Dali em diante, ninguém pergunta "qual é o seu nome?": cada pessoa **lê a pulseira** antes do remédio. O paciente não escreve na própria pulseira. E sem pulseira, ninguém aplica nada.

```animacao
pulseira-do-hospital-aws
```

## Onde ela nasce

**Do login à consulta**

```fluxo
Login | a pessoa entra no Cognito
Gatilho | antes de emitir o token, uma função acrescenta a empresa
Token | assinado: quem mudar uma letra invalida
API | confere a assinatura e lê a empresa
Consulta | usa a empresa lida, e nenhuma outra
```

O conteúdo de um token, depois de conferido:

```json
{
  "sub": "3b1f-pessoa-31",
  "custom:empresa": "mercadinho-sol",
  "custom:papel": "gerente",
  "exp": 1798900000
}
```

## Os três lugares de onde ela NÃO pode vir

| Origem | O que acontece |
|---|---|
| `GET /pedidos?empresa=sol` | trocar a palavra abre o vizinho |
| Cabeçalho `X-Empresa: sol` | o navegador escreve o que quiser |
| Corpo do pedido | idem |

O endereço pode **mostrar** a empresa, como em `sol.app.example`. Nesse caso, compare com o token, e recuse se forem diferentes.

## Testando o guarda

Um guarda pequeno, que recebe o token já conferido e a chamada:

```js guarda.mjs
export function contexto(token, chamada) {
  const empresa = token?.["custom:empresa"];
  if (!empresa) return { status: 403, motivo: "token sem empresa" };
  const noEndereco = chamada.host.split(".")[0];
  if (noEndereco !== empresa) return { status: 403, motivo: `token de ${empresa} usado em ${noEndereco}` };
  return { status: 200, ctx: Object.freeze({ empresa, pessoa: token.sub, papel: token["custom:papel"] ?? "leitor" }) };
}
```

```js prova.mjs
import { contexto } from "./guarda.mjs";
const sol = { sub: "31", "custom:empresa": "sol", "custom:papel": "gerente" };
const casos = {
  "Sol no endereço da Sol": [sol, { host: "sol.app.example" }],
  "Sol no endereço da Lua": [sol, { host: "lua.app.example" }],
  "token sem empresa": [{ sub: "9" }, { host: "sol.app.example" }],
  "corpo diz outra empresa": [sol, { host: "sol.app.example", corpo: { empresa: "lua" } }],
};
for (const [nome, c] of Object.entries(casos)) {
  const r = contexto(...c);
  console.log(nome.padEnd(25), r.status, r.motivo ?? `atende como ${r.ctx.empresa}`);
}
```

O resultado:

```text saída
Sol no endereço da Sol    200 atende como sol
Sol no endereço da Lua    403 token de sol usado em lua
token sem empresa         403 token sem empresa
corpo diz outra empresa   200 atende como sol
```

O último caso mostra a regra certa: o corpo foi **ignorado**. Ninguém precisa recusar o campo; precisa não usá-lo.

## A pessoa que é de duas empresas

O contador atende cinco mercadinhos. Ele tem **um** login e cinco vínculos. Guarde os vínculos em uma tabela e, ao escolher a empresa na tela, emita um token **novo**, só com ela. Um token com as cinco obriga cada linha de código a decidir qual vale, e alguma vai decidir errado.

## O contexto depois da API

A API responde, e o trabalho continua em uma fila. Lá não há mais token.

```json mensagem na fila
{
  "tipo": "gerar-relatorio",
  "empresa": "sol",
  "pedido_por": "31",
  "correlacao": "a7f3"
}
```

Quem escreve a mensagem é o **servidor**, com o contexto já conferido. A fila aceita só o papel da API, e por isso quem consome pode confiar. O mesmo vale para eventos e para tarefas agendadas.

## No registro também

Ponha `empresa` em toda linha de log, em JSON. Três ganhos: achar o problema de um cliente em segundos, somar o uso de cada um, e perceber que os erros são só de uma empresa. Não ponha o **nome** dela em métricas com milhares de valores: cada valor novo é uma métrica paga. Para isso, use o log.

## Falhar fechado

Se o contexto faltar, a resposta é **parar**. Um valor padrão, como "empresa 1", é o pior caminho: o erro some, e os dados de alguém aparecem na tela de outro. Prefira um erro feio a uma resposta bonita e errada.

> [!atencao] O cache esquece a pulseira
>
> A chave `relatorio:janeiro` serve para todo mundo. A primeira empresa grava, e a segunda lê. A empresa precisa estar na **chave**: `sol:relatorio:janeiro`. Crie uma função que monta a chave a partir do contexto, e proíba montar à mão.
