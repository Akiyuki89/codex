> [!definicao]
>
> Um **cookie** é um texto pequeno que o servidor pede para o navegador guardar e devolver a cada visita. Uma **sessão** é a memória que o servidor mantém sobre você. O cookie leva só o **número** dela.

> [!analogia] A comanda do restaurante
>
> Na entrada, você recebe uma **comanda numerada**. A conta não está escrita nela: fica no **caixa**, junto do número. O garçom não pergunta seu nome, só lê a comanda. É prático, e tem um risco: quem achar a sua comanda no chão **come na sua conta**. Por isso ela fica no bolso, o número não é fácil de adivinhar, e na saída o caixa **cancela** a comanda, em vez de só pegar o papel de volta.

```animacao
comanda-numerada-cy
```

## O que o servidor envia

A Ana entrou no portal. Esta foi a resposta:

```text curl -i (o número da sessão foi encurtado aqui)
HTTP/2 303
location: /
set-cookie: __Host-sessao=bOBg7k1pXt5v…; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=1800
set-cookie: tema=escuro; Path=/; Secure; SameSite=Lax
```

| Trava | O que faz |
| --- | --- |
| `HttpOnly` | O JavaScript da página não lê |
| `Secure` | Só viaja por HTTPS |
| `SameSite=Lax` | Não acompanha envios que partem de outro site |
| `Max-Age` | Vence sozinho |
| Prefixo `__Host-` | O navegador só aceita com `Secure`, `Path=/` e sem `Domain` |

No Chromium 161, perguntamos à página quais cookies ela enxerga. A sessão não apareceu:

```text document.cookie
tema=escuro
```

## A falha 1: a comanda roubada

**Modelo mental.** O servidor reconhece o **número**, e não a pessoa. Com uma cópia do número, outro computador continua a sua sessão, sem senha nem segundo fator. Chama-se **sequestro de sessão**.

**Por onde vaza.** HTTP sem proteção, uma falha de [XSS](/conceitos/codificacoes-url-base64-e-html), um log que guarda cookies, um programa malicioso no computador.

**Como aparece.** A mesma sessão muda de país ou de navegador no meio do uso. Registre um **resumo** do número, nunca o número.

**Como corrigir:**

```js
const velha = sessaoDe(req); if (velha) sessoes.delete(velha.id);
const id = randomBytes(32).toString("base64url");
sessoes.set(id, { usuario: nome, alunoId: u.id, papel: u.papel, expira: Date.now() + 30 * 60_000 });
```

- [ ] Número sorteado por gerador criptográfico, com 128 bits ou mais
- [ ] Número **novo** a cada login, para não herdar um que alguém já conhecia
- [ ] Prazo curto, e senha de novo antes de ações graves
- [ ] Sair apaga a sessão **no servidor**

Conferimos o último item. Guardamos uma cópia do cookie, saímos e usamos a cópia:

```text
{"erro":"entre para continuar"}
401
```

## A falha 2: alguém usa a sua comanda por você

**Modelo mental.** O navegador anexa os cookies do portal a qualquer pedido **para** o portal. Se outra página, aberta em outra aba, dispara um envio para lá, ele pode chegar com a sua sessão. O outro site não vê o seu cookie. Ele usa o **seu navegador** como mensageiro. O nome é **CSRF**, *Cross-Site Request Forgery*.

**Impacto.** Trocar e-mail, publicar, transferir: o que a sua conta puder fazer sem confirmar.

No teste, uma página de `forum.example` enviou um formulário ao portal, com a Ana logada. O Chromium segurou os dois cookies, por causa do `SameSite`:

```text motivo registrado pelo navegador
__Host-sessao  SchemefulSameSiteLax
tema           SchemefulSameSiteLax
```

O portal também conferiu de onde vinha, respondeu `403` e anotou:

```json portal.log
{"evento":"origem_recusada","rota":"POST /recados","origem":"https://forum.example","veio":"cross-site"}
```

São **duas** barreiras, de propósito. A do servidor é esta:

```js
const veio = req.headers["sec-fetch-site"];
const origem = req.headers.origin;
const mesma = veio ? veio === "same-origin" : !origem || origem === HOST;
```

O navegador preenche os dois cabeçalhos, e a página não consegue mudá-los. Se o seu framework já traz proteção, como um **token** no formulário, use a dele.

> [!nao] SameSite=None para “resolver” um defeito
>
> Ele libera o cookie para todos os sites. Só faz sentido em algo feito para viver dentro de outros, e aí a conferência no servidor é obrigatória.

> [!atencao] “Mesmo site” é mais largo do que parece
>
> Para o `SameSite`, `forum.escola.example` e `portal.escola.example` são o **mesmo site**. Um subdomínio esquecido e invadido fura essa barreira. Por isso o portal exige `same-origin`, e por isso subdomínios sem uso devem sair do [DNS](/conceitos/dns).
