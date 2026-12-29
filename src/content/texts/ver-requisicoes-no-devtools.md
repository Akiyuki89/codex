> [!definicao]
>
> O **DevTools** é o conjunto de ferramentas que já vem no navegador. Ele mostra, ao vivo, cada pedido que a página faz, o que voltou, quais cookies existem e o que o navegador **bloqueou**.

> [!analogia] A cozinha com parede de vidro
>
> No salão, você vê o prato pronto. Em um restaurante com **parede de vidro**, vê também a cozinha: quem pediu o quê, qual panela demorou, o que foi devolvido. O vidro não deixa você mexer na comida dos outros. Só mostra o que **já acontecia**. E lembra ao cozinheiro que nada ali é segredo.

```animacao
cozinha-de-vidro-cy
```

## Onde olhar

Abra com `F12` ou `Ctrl+Shift+I`, e recarregue a página com o painel aberto.

| Aba | Responde |
| --- | --- |
| **Rede** (*Network*) | O que foi pedido, o que voltou, quanto demorou |
| **Aplicação** (*Application*) | Cookies com as suas travas, armazenamento local |
| **Console** | Erros, e o que CSP e CORS barraram |
| **Segurança** (*Security*) | TLS e certificado |

No Firefox, os cookies ficam em **Armazenamento** (*Storage*).

## Uma página, quatro pedidos

Você digita um endereço, e o navegador faz vários pedidos. Isto foi o que o Chromium 161 fez ao abrir o portal:

```text
Método  Status  Endereço       Tipo         Espera
GET     200     /              document     7 ms
GET     200     /estilo.css    stylesheet   2 ms
GET     200     /app.js        script       2 ms
GET     200     /api/avisos    fetch        2 ms
```

O último não estava no HTML: quem pediu foi o `app.js`. Clique em uma linha para ver **Cabeçalhos**, **Resposta** e **Tempo**. Marque **Preservar registro** (*Preserve log*) para não perder tudo quando a página muda, como em um login.

## Conferir uma proteção em um minuto

**A sessão está bem guardada?** Em Aplicação → Cookies, procure as marcas:

```text
Nome             HttpOnly   Secure   SameSite
__Host-sessao    sim        sim      Lax
tema             não        sim      Lax
```

O `tema` pode ficar sem `HttpOnly`: é só uma cor. A sessão, não.

**A API devolve dado demais?** Abra a aba **Resposta** do pedido e compare com o que a tela mostra. Campo que sobra é [vazamento](/conceitos/apis-rest-para-quem-defende).

**Alguma coisa foi barrada?** O Console diz o motivo. Estas mensagens são reais, dos testes deste módulo:

```text Console
Executing inline script violates the following Content Security Policy directive 'default-src 'self''. (…) The action has been blocked.

Framing 'https://portal.escola.example/' violates the following Content Security Policy directive: "frame-ancestors 'none'". The request has been blocked.

Access to fetch at 'https://api.escola.example/api/avisos' from origin 'https://forum.example' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

Nas três, o bloqueio era o que queríamos. Se uma delas aparece no **seu** site, para uma coisa legítima, ajuste a regra, e não desligue a proteção. Os detalhes estão em [cabeçalhos de segurança](/conceitos/cabecalhos-de-seguranca) e [CORS](/conceitos/same-origin-policy-e-cors).

## O que o DevTools não prova

Ele mostra **um** navegador, o seu. Não mostra o que o servidor faz por dentro, nem o que outro programa conseguiria pedir. Por isso o roteiro completo é: DevTools, depois [curl](/conceitos/requisicoes-a-mao-com-curl), depois o log do servidor.

- [ ] Nenhuma chave ou senha aparece nas respostas e nos arquivos `.js`
- [ ] A sessão tem `HttpOnly`, `Secure` e `SameSite`
- [ ] Não há pedido por `http://`
- [ ] Você reconhece todos os domínios de terceiros da lista

> [!nao] Colar no Console um código que alguém mandou
>
> O código roda como se fosse o site, com a **sua** conta aberta. É um golpe antigo, e por isso os navegadores mostram um aviso antes da primeira colagem. Nenhum suporte sério pede isso.

> [!atencao] O que você exporta pode ser a sua chave
>
> **Copiar como cURL** leva os seus cookies no texto. Um arquivo **HAR** guarda todos os pedidos da aba. Desde a versão 130, o Chrome tira `Cookie`, `Set-Cookie` e `Authorization` do HAR por padrão, mas o corpo dos pedidos continua lá, inclusive a senha digitada em um login. Antes de enviar a alguém, abra, confira e, se tiver dúvida, saia da conta.
