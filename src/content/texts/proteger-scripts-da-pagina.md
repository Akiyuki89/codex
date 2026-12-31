> [!definicao]
>
> A **segurança do lado do cliente** (*client-side security*, antes chamada **Page Shield**) vigia os **scripts que rodam no navegador** de quem visita o site. O seu servidor pode estar perfeito e, mesmo assim, um script de chat adulterado copia o número do cartão **direto da tela**.

> [!analogia] A faxineira da agência
>
> Você contrata uma empresa de limpeza e entrega a chave. Um dia, a empresa **troca a funcionária** sem avisar. Ela entra com a mesma chave e vê a mesma gaveta. O caderno de quem entrou e um cofre na gaveta fazem diferença.

```animacao
chave-da-faxina-cloudflare
```

## Por que isso é um risco

Uma página comum carrega scripts de várias empresas: estatística, anúncio, chat, mapa. **Todos têm o mesmo poder** que o seu próprio código. Eles leem campos, mudam botões e mandam dados para fora. Se um deles for invadido, o seu site distribui o problema.

O pedido malicioso sai do **navegador do cliente** para outro endereço. O seu servidor não vê, e o WAF também não.

## O que cada plano mostra

Em dezembro de 2026:

| Recurso | Free e Pro | Business e Enterprise | Adicional *Advanced* |
| --- | --- | --- | --- |
| Lista de scripts vistos | Sim | Sim | Sim |
| Conexões que eles fazem, cookies, em que página | Não | Sim | Sim |
| Aviso de script novo | Não | Sim | Sim |
| Aviso de script **malicioso** ou alterado | Não | Não | Sim |
| Regras que **bloqueiam** | Não | Não | 5 |

Ligue em **Security > Settings**, filtro **Client-side abuse**, opção **Continuous script monitoring**. A lista aparece em **Web Assets > Client-side resources**, depois de algum tempo.

O monitor funciona com um cabeçalho que só **relata**, em uma amostra das páginas. Ele não bloqueia nada.

## Bloquear, em qualquer plano

O bloqueio pode ser feito por você com o **CSP**, um cabeçalho que lista as origens permitidas:

```text cabeçalho
Content-Security-Policy: script-src 'self' https://challenges.cloudflare.com; connect-src 'self'; form-action 'self'
```

| Pedaço | Diz ao navegador |
| --- | --- |
| `script-src` | De onde aceitar scripts |
| `connect-src` | Para onde os scripts podem mandar dados |
| `form-action` | Para onde um formulário pode ser enviado |

O artigo [Content Security Policy](/conceitos/content-security-policy) entra nos detalhes.

## Travar a versão de um arquivo

O **SRI** (*Subresource Integrity*) é um resumo do arquivo escrito na etiqueta. Se uma letra mudar, o navegador **se recusa** a rodar. Gere o resumo assim:

```js biblioteca.js
window.saudar = (nome) => `Olá, ${nome}`;
```

```bash
echo "sha384-$(openssl dgst -sha384 -binary biblioteca.js | openssl base64 -A)"
```

```text saída
sha384-vEibcacwosPNa1WCY8RNBQEqiNbfdYRQXRWR0+5E1MW4uvjqe3Q8GV7URakKmSHH
```

E o que acontece se alguém alterar o arquivo:

```js travar.mjs
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const resumo = (c) => "sha384-" + createHash("sha384").update(c).digest("base64");
const original = readFileSync("biblioteca.js", "utf8");
const esperado = resumo(original);
for (const [nome, corpo] of [["original", original], ["com um espaço a mais", original + " "]]) {
  console.log(nome.padEnd(22), resumo(corpo) === esperado ? "roda" : "navegador recusa");
}
```

O resultado:

```text saída
original               roda
com um espaço a mais   navegador recusa
```

```html na página
<script src="https://cdn.exemplo.com.br/biblioteca.js"
        integrity="sha384-..." crossorigin="anonymous"></script>
```

Isso só serve para arquivo com **versão fixa**. Um script que a empresa atualiza toda semana para de funcionar na primeira mudança.

## O roteiro

**Da lista ao bloqueio**

```fluxo
Liste os scripts e pergunte de cada um: quem usa isto?
Tire os que ninguém usa
Tire todos da página de pagamento, menos o indispensável
Ligue o CSP em modo de relato e leia as violações
Passe para o modo que bloqueia
```

O passo 3 é o que mais protege. Página de pagamento não precisa de chat nem de anúncio.

> [!nao] O Zaraz ajuda por outro caminho
>
> O [Zaraz](/conceitos/zaraz) roda muitas ferramentas de estatística **na borda**, e não no navegador. Menos código de fora na página é menos coisa para vigiar.

> [!atencao] CSP copiado da internet quebra o site
>
> Cada página usa recursos diferentes. Comece com `Content-Security-Policy-Report-Only`, que só avisa. Se você ligar o bloqueio direto, o botão de comprar pode sumir sem erro aparente para você, que tem tudo em cache.
