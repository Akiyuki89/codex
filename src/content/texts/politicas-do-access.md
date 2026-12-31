> [!definicao]
>
> Uma **política do Access** responde quem pode entrar. Ela junta uma **ação** (permitir, bloquear, ignorar ou autenticar um serviço) com **condições**: e-mail, grupo, país, aparelho, método de login. Se nenhuma política permitir, a resposta é não.

> [!analogia] A excursão da escola
>
> Pode ir quem é do **7º ano ou do 8º ano**. Além disso, precisa ter **autorização assinada e tênis**. E não vai quem está **com febre**. São três perguntas diferentes, e a ordem delas não muda o resultado: basta um "não" para ficar.

```animacao
excursao-da-escola-cloudflare
```

## Os três tipos de condição

| Tipo | Lê-se | Regra |
| --- | --- | --- |
| **Include** | "pode ser..." | Basta **uma** (OU) |
| **Require** | "e precisa ter..." | Precisa de **todas** (E) |
| **Exclude** | "menos..." | Basta **uma** para sair da política |

Toda política precisa de pelo menos um Include. É ele que define o grupo inicial de pessoas.

## Um avaliador de verdade, em miniatura

```js politicas.mjs
const casa = (cond, p) =>
  cond.email ? p.email === cond.email
  : cond.terminaEm ? p.email.endsWith(cond.terminaEm)
  : cond.pais ? p.pais === cond.pais
  : cond.discoCifrado ? p.discoCifrado : false;

const vale = (pol, p) =>
  pol.include.some((c) => casa(c, p)) &&
  (pol.require ?? []).every((c) => casa(c, p)) &&
  !(pol.exclude ?? []).some((c) => casa(c, p));

export function decidir(politicas, p) {
  const primeiro = politicas.filter((x) => ["bypass", "service"].includes(x.acao));
  const depois = politicas.filter((x) => ["allow", "block"].includes(x.acao));
  for (const pol of [...primeiro, ...depois]) if (vale(pol, p)) return `${pol.acao} (${pol.nome})`;
  return "negado (nenhuma política serviu)";
}
```

```js testar.mjs
import { decidir } from "./politicas.mjs";
const politicas = [
  { nome: "equipe", acao: "allow",
    include: [{ terminaEm: "@exemplo.com.br" }, { email: "rita@parceiro.exemplo" }],
    require: [{ discoCifrado: true }],
    exclude: [{ email: "estagio@exemplo.com.br" }] },
];
const gente = [
  { email: "ana@exemplo.com.br", discoCifrado: true },
  { email: "rita@parceiro.exemplo", discoCifrado: true },
  { email: "bia@exemplo.com.br", discoCifrado: false },
  { email: "estagio@exemplo.com.br", discoCifrado: true },
  { email: "leo@fora.exemplo", discoCifrado: true },
];
for (const p of gente) console.log(p.email.padEnd(24), decidir(politicas, p));
```

```text cinco pessoas na porta
ana@exemplo.com.br       allow (equipe)
rita@parceiro.exemplo    allow (equipe)
bia@exemplo.com.br       negado (nenhuma política serviu)
estagio@exemplo.com.br   negado (nenhuma política serviu)
leo@fora.exemplo         negado (nenhuma política serviu)
```

## A armadilha dos dois países

Você quer liberar Brasil **ou** Portugal e escreve os dois no Require. Só que Require é "e". A regra passa a exigir alguém que esteja **nos dois países ao mesmo tempo**:

```js paises.mjs
import { decidir } from "./politicas.mjs";
const eu = { email: "ana@exemplo.com.br", pais: "BR" };
const errada = [{ nome: "países no require", acao: "allow",
  include: [{ terminaEm: "@exemplo.com.br" }], require: [{ pais: "BR" }, { pais: "PT" }] }];
const certa = [{ nome: "países no include", acao: "allow",
  include: [{ pais: "BR" }, { pais: "PT" }], require: [{ terminaEm: "@exemplo.com.br" }] }];
console.log("errada:", decidir(errada, eu));
console.log("certa: ", decidir(certa, eu));
```

```text o mesmo pedido, duas escritas
errada: negado (nenhuma política serviu)
certa:  allow (países no include)
```

Na escrita certa, o "ou" está no Include. Quando você precisa de dois "ou" na mesma política, crie um **grupo de regras** com um deles e exija o grupo.

## As quatro ações

| Ação | Faz | Cuidado |
| --- | --- | --- |
| **Allow** | Deixa entrar depois do login | A mais usada |
| **Block** | Nega quem casar | Só faz sentido junto de um Allow |
| **Service Auth** | Aceita [service token](/conceitos/service-tokens-do-access) ou certificado, sem tela de login | Só para máquinas |
| **Bypass** | **Desliga** o Access para aquele caso | Nada é conferido nem registrado |

## A ordem em que são lidas

Pela documentação de dezembro de 2026, primeiro vêm **Bypass** e **Service Auth**, de cima para baixo. Depois vêm **Allow** e **Block**, também de cima para baixo. O primeiro que casar decide, e a leitura para ali.

Por isso um Block só vence se estiver **acima** do Allow que ele quer barrar. E o Exclude **não bloqueia**: ele só tira a pessoa daquela política, e a política seguinte ainda pode deixá-la entrar.

> [!nao] Teste antes de avisar
>
> O painel tem um testador que recebe o e-mail de uma pessoa e mostra se a política deixa passar. Teste sempre dois casos: alguém que **deve** entrar e alguém que **não deve**.

> [!atencao] Três jeitos de abrir sem querer
>
> Pôr **Everyone** no Include de um Allow libera qualquer pessoa que consiga fazer login. Pôr só "método de login: código por e-mail" libera **qualquer e-mail do mundo**. E trocar a ação para Bypass "para testar" deixa o sistema público e sem registro de quem passou.
