> [!definicao]
>
> O **Cloudflare Access** põe uma **tela de login na frente** de um sistema seu. Quem não passa pelo login **nunca chega ao servidor**. O sistema protegido pode ser antigo, pode não ter login nenhum e continua igual.

> [!analogia] O cordão de veludo
>
> A sala dos fundos do restaurante não tem tranca. O dono colocou **um cordão e uma pessoa** no corredor. Quem está na lista passa; os outros nem veem a porta. A sala é a mesma de sempre, e o controle ficou antes dela.

```animacao
cordao-de-veludo-cloudflare
```

## O que ele resolve

Quase toda empresa tem páginas internas frágeis: o painel do banco, o [Grafana](/conceitos/o-que-e-o-grafana), a área de administração do site, a versão de testes. Muitas têm uma senha única que todo mundo conhece.

Com o Access, cada pessoa entra com **o próprio login** da empresa. Quando alguém sai, você desliga a conta num lugar só.

## O caminho de um pedido

**Do primeiro clique ao sistema**

```fluxo
A pessoa abre painel.exemplo.com.br
A borda procura um crachá válido no pedido
Sem crachá, ela vai para a tela de login do time
O provedor confirma quem é
O Access confere as políticas do sistema
A borda entrega um crachá assinado e deixa passar
```

O crachá é um **JWT**, um texto assinado que não dá para falsificar. Ele fica no cookie `CF_Authorization` do navegador.

## Uma imitação para ver as etapas

Este servidor de estudo faz os dois papéis: a porta 5201 é a **borda** com login, e a 5202 é o **sistema** sem proteção nenhuma.

```js porta.mjs
import http from "node:http";
import { createHmac, timingSafeEqual } from "node:crypto";
const CHAVE = "chave-de-estudo", liberados = ["ana@exemplo.com.br"];
const assinar = (t) => createHmac("sha256", CHAVE).update(t).digest("base64url");
const ler = (cookie = "") => {
  const [corpo, ass] = (cookie.match(/CF_Authorization=([^;]+)/)?.[1] ?? "").split(".");
  if (!ass || ass.length !== 43 || !timingSafeEqual(Buffer.from(ass), Buffer.from(assinar(corpo)))) return null;
  return Buffer.from(corpo, "base64url").toString();
};

http.createServer((req, res) => {
  const url = new URL(req.url, "http://local");
  if (url.pathname === "/login") {               // faz o papel do provedor de login
    const corpo = Buffer.from(url.searchParams.get("email")).toString("base64url");
    return res.writeHead(302, { location: "/", "set-cookie": `CF_Authorization=${corpo}.${assinar(corpo)}; HttpOnly; Secure` }).end();
  }
  const quem = ler(req.headers.cookie);
  if (!quem) return res.writeHead(302, { location: "/login" }).end();
  if (!liberados.includes(quem)) return res.writeHead(403).end("Essa conta não tem acesso\n");
  http.get("http://127.0.0.1:5202", (r) => r.pipe(res));
}).listen(5201, "127.0.0.1");
```

```js sistema.mjs
import http from "node:http";
http.createServer((q, r) => { console.log("o sistema recebeu um pedido"); r.end("painel interno\n"); }).listen(5202, "127.0.0.1");
```

```text três visitas
sem login:
302 -> http://127.0.0.1:5201/login
ana:
painel interno
leo:
Essa conta não tem acesso
cookie inventado:
302
```

O Leo **fez login** com sucesso e mesmo assim ficou de fora. São duas perguntas diferentes: **quem é você** e **você pode entrar aqui**.

## Criar a proteção no painel

Pela documentação de dezembro de 2026, com o domínio já na Cloudflare:

1. Abra **Zero Trust > Access controls > Applications** e escolha criar uma aplicação.
2. Escolha **Self-hosted and private** e adicione o endereço público.
3. Ligue uma [política](/conceitos/politicas-do-access) que diga quem entra.
4. Escolha as formas de login.
5. Defina a **duração da sessão**.

O padrão é **negar**. Uma aplicação sem política que permita não abre para ninguém.

## Os tipos de aplicação

| Tipo | Para |
| --- | --- |
| **Self-hosted** | O que é seu: sites, painéis, Workers, endereços privados |
| **SaaS** | Serviços de fora que aceitam login central, como o Salesforce |
| **Infrastructure** | Servidores por [SSH](/conceitos/ssh-sem-porta-aberta), com controle de usuário |
| **Bookmark** | Só um atalho na página de aplicativos do time |

## Proteja só uma parte

O endereço pode ter caminho. Proteger `loja.exemplo.com.br/admin` deixa a loja aberta e a administração fechada. Confira se o sistema não tem **outro caminho** para a mesma tela, como uma API em `/api/admin`.

```ramos
Vale pôr o Access?
Pense em quem usa a página
Só a equipe -> sim
A equipe e alguns parceiros -> sim, com regra por e-mail
Clientes com cadastro no seu produto -> não, use o login do próprio produto
Um robô de publicação -> sim, com service token
```

> [!nao] Duas sessões, não uma
>
> Existe a sessão **geral** do time, que por padrão dura 24 horas, e a de **cada aplicação**. Enquanto a geral vale, a pessoa abre outros sistemas sem digitar a senha de novo.

> [!atencao] Feche a porta dos fundos
>
> O Access protege o **endereço que passa pela Cloudflare**. Se alguém descobre o IP do servidor e bate direto nele, não há login nenhum. Use o [Tunnel](/conceitos/cloudflare-tunnel), que não deixa porta aberta, e faça o sistema [conferir o crachá](/conceitos/conferir-o-jwt-do-access).
