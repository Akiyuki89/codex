> [!definicao]
>
> Um **provedor de identidade** (*identity provider*, ou **IdP**) é o serviço que **confirma quem é a pessoa**. Pode ser o Google, o GitHub, o Microsoft Entra ID, o Okta ou um código enviado por e-mail. O Access confia nessa resposta e **nunca vê a senha**.

> [!analogia] O cartório
>
> O banco não precisa conhecer a sua letra. Ele aceita o documento porque **o cartório reconheceu a firma**. O banco decide se abre a conta; o cartório só diz "é ela mesma".

```animacao
firma-reconhecida-cloudflare
```

## Quem faz o quê

| | Provedor de login | Access |
| --- | --- | --- |
| Guarda a senha | Sim | Não |
| Pede o segundo fator | Sim | Pode pedir um próprio também |
| Diz quem é a pessoa | Sim | Repete o que ouviu |
| Diz se ela entra no sistema | Não | **Sim**, pela [política](/conceitos/politicas-do-access) |

## As opções mais usadas

| Opção | Bom para | Precisa configurar |
| --- | --- | --- |
| **Cloudflare** | Começar no mesmo dia; é o padrão de organizações novas | Nada |
| **One-time PIN** | Parceiro, cliente e freelancer | Só ligar |
| **Google** ou **Google Workspace** | Empresa que usa Gmail | Um aplicativo no console do Google |
| **GitHub** | Time de desenvolvimento | Um OAuth App |
| **Entra ID**, **Okta**, **Keycloak** | Empresa com diretório central | Um registro no diretório |
| **OIDC** ou **SAML** genérico | Qualquer outro que siga o padrão | Endereços e chaves do provedor |

Pela documentação de dezembro de 2026, elas ficam em **Zero Trust > Integrations > Identity providers**. O código por e-mail já não vem ligado sozinho: é preciso adicionar.

## Como funciona o código por e-mail

A pessoa digita o e-mail e recebe um **código de uso único**. Se conseguir ler a caixa de entrada, prova que o endereço é dela. Este modelo mostra os cuidados que um código desses precisa ter:

```js codigo.mjs
import { randomInt } from "node:crypto";
const guardados = new Map();
const permitidos = ["rita@parceiro.exemplo"];

function pedir(email, agora) {
  if (permitidos.includes(email))
    guardados.set(email, { codigo: String(randomInt(1e6)).padStart(6, "0"), vence: agora + 600, erros: 0 });
  return "Se este e-mail tiver acesso, um código foi enviado";   // a mesma frase para todos
}
function usar(email, codigo, agora) {
  const g = guardados.get(email);
  if (!g || agora > g.vence || g.erros >= 3) return "recusado";
  if (g.codigo !== codigo) { g.erros++; return "código errado"; }
  guardados.delete(email);                                       // vale uma vez só
  return "entrou";
}

console.log(pedir("rita@parceiro.exemplo", 0));
console.log(pedir("curioso@fora.exemplo", 0));
const c = guardados.get("rita@parceiro.exemplo").codigo;
console.log("código com", c.length, "números");
console.log("no prazo:       ", usar("rita@parceiro.exemplo", c, 60));
console.log("o mesmo de novo:", usar("rita@parceiro.exemplo", c, 61));
pedir("rita@parceiro.exemplo", 100);
console.log("atrasado:       ", usar("rita@parceiro.exemplo", guardados.get("rita@parceiro.exemplo").codigo, 9999));
```

```text o código em ação
Se este e-mail tiver acesso, um código foi enviado
Se este e-mail tiver acesso, um código foi enviado
código com 6 números
no prazo:        entrou
o mesmo de novo: recusado
atrasado:        recusado
```

Repare na primeira resposta. Ela é **igual** para quem tem e para quem não tem acesso. Assim um curioso não descobre quais e-mails estão na lista. No Access, o código dura dez minutos.

## Ligar o GitHub

**Um OAuth App para o Access**

```fluxo
No GitHub, crie um OAuth App na organização
Em homepage, ponha https://nome-do-time.cloudflareaccess.com
Em callback, ponha o mesmo endereço com /cdn-cgi/access/callback
Copie o Client ID e gere um Client Secret
No painel do Zero Trust, adicione o GitHub com os dois valores
Use o botão de teste antes de avisar a equipe
```

O endereço de *callback* é para onde o GitHub **devolve** a pessoa. Uma letra errada nele é a causa mais comum de falha. Essa conversa segue o padrão [OAuth 2.0](/conceitos/oauth-2-passo-a-passo).

## Vários ao mesmo tempo

Você pode ligar o Google para a equipe e o código por e-mail para os parceiros. Em cada aplicação, escolha **quais** aparecem. Se só um estiver ligado, a opção de login instantâneo pula a tela de escolha.

> [!nao] O segundo fator mora no provedor
>
> Se o Google da empresa já exige [passkey](/conceitos/passkeys-por-dentro) ou aplicativo de códigos, o Access herda essa proteção. Quem entra por código de e-mail tem a segurança **da caixa de entrada**, e só.

> [!atencao] Desligou no provedor, e a sessão continua
>
> Quem já entrou carrega um crachá válido até o prazo acabar. Ao desligar alguém, bloqueie a conta no provedor **e** revogue o usuário no painel do Zero Trust. Sessões curtas nos sistemas sensíveis diminuem essa janela.
