> [!definicao]
>
> No **CSRF**, uma página qualquer faz o navegador da pessoa enviar um pedido a um site onde ela **já está logada**. O pedido chega com o cookie certo, e o site acredita que foi ela. É o **CWE-352**.

> [!analogia] O papel no meio da pilha para assinar
>
> Marta assina vinte autorizações de passeio, uma atrás da outra. Alguém pôs uma folha a mais no meio. A assinatura é dela, a caneta é dela, a mesa é a dela. A vontade, não.

```animacao
papel-no-meio-da-pilha
```

## Por que acontece

O cookie pertence ao **site de destino**. Quando um pedido vai para o portal, o navegador anexa o cookie do portal, não importando que página começou o pedido.

| A outra página consegue | Não consegue |
| --- | --- |
| fazer o navegador **enviar** um formulário simples | **ler** a resposta |
| usar a sessão aberta | ver o cookie |

A regra de [mesma origem](/conceitos/same-origin-policy-e-cors) protege a leitura. O estrago aqui está no **envio**: trocar o e-mail, aprovar algo, transferir.

Quem usa só o cabeçalho `Authorization`, posto à mão pelo JavaScript, não sofre disso. O navegador não o anexa sozinho.

## Barreira 1: SameSite

```text
Set-Cookie: __Host-sessao=…; Secure; HttpOnly; Path=/; SameSite=Lax
```

| Valor | O cookie vai junto quando o pedido vem de outro site? |
| --- | --- |
| `Strict` | nunca, nem ao clicar em um link |
| `Lax` | só ao **navegar** por link, com GET |
| `None` | sempre (exige `Secure`) |

O Chrome trata cookie sem indicação como `Lax`. Outros navegadores não garantem isso, então escreva. E repare na consequência: com `Lax`, uma ação por **GET** continua exposta. Ação que muda algo usa POST, PUT ou DELETE.

`SameSite` olha o **site**, não a origem. Uma página em `blog.escola.example` conta como o mesmo site do portal. Se o blog for invadido, a barreira não vale.

## Barreira 2: perguntar de onde veio

Navegadores atuais mandam `Sec-Fetch-Site`, e JavaScript de página não consegue forjá-lo. Quando falta, `Origin` ajuda.

## Barreira 3: o token

O servidor põe na página um valor que só ela conhece. A outra página não consegue ler, então não consegue repetir.

```py porteiro.py
import hashlib
import hmac
import secrets

CHAVE = secrets.token_bytes(32)
NOSSA = "https://portal.escola.example"

def token(sessao):
    return hmac.new(CHAVE, sessao.encode(), hashlib.sha256).hexdigest()

def aceita(metodo, cab, sessao, recebido):
    if metodo in ("GET", "HEAD", "OPTIONS"):
        return "ok (só leitura)"
    origem = cab.get("Sec-Fetch-Site")
    if origem and origem != "same-origin":
        return f"recusado: veio de {origem}"
    if not origem and cab.get("Origin") != NOSSA:
        return "recusado: origem ausente ou estranha"
    if not hmac.compare_digest(token(sessao), recebido or ""):
        return "recusado: token inválido"
    return "ok"

s = "sessao-da-rosa"
casos = [
    ("formulário do portal", "POST", {"Sec-Fetch-Site": "same-origin"}, token(s)),
    ("página de outro site", "POST", {"Sec-Fetch-Site": "cross-site"}, None),
    ("subdomínio vizinho", "POST", {"Sec-Fetch-Site": "same-site"}, None),
    ("navegador antigo", "POST", {"Origin": NOSSA}, token(s)),
    ("token de outra sessão", "POST", {"Sec-Fetch-Site": "same-origin"}, token("outra")),
]
for nome, metodo, cab, t in casos:
    print(f"{nome:<24} {aceita(metodo, cab, s, t)}")
```

O resultado:

```text saída
formulário do portal     ok
página de outro site     recusado: veio de cross-site
subdomínio vizinho       recusado: veio de same-site
navegador antigo         ok
token de outra sessão    recusado: token inválido
```

O token é ligado à **sessão**. Se fosse igual para todos, bastaria alguém ter conta no portal para conhecer um válido. Na prática, use o do seu framework. Django, Rails, Laravel e Spring já trazem.

## E a tela de entrada?

Ela também precisa. Sem proteção, alguém consegue fazer a pessoa entrar em **outra** conta, sem notar, e digitar dados ali.

## Reconhecer nos registros

- pedidos que mudam algo com `Referer` ou `Origin` de fora;
- ação sensível sem a visita anterior à página do formulário;
- muitas pessoas fazendo a mesma troca em poucos minutos;
- aumento de recusas por token, que também pode ser defeito seu.

## Ações graves

Para trocar e-mail, senha ou dado bancário, peça a **confirmação da identidade** de novo. Uma passkey tocada na hora não é algo que outra página consiga obter.

- [ ] Nenhuma ação que altere dados por GET.
- [ ] `SameSite` escrito em todo cookie de sessão.
- [ ] Token ou conferência de origem em toda alteração.
- [ ] CORS sem liberar origem qualquer com credenciais.
- [ ] Nova confirmação em ações graves.

> [!nao] O código é didático
>
> Ele mostra a ordem das perguntas. Não há exemplo de página maliciosa. A PortSwigger tem laboratórios próprios sobre CSRF.

> [!atencao] Procure os GET que mexem
>
> Liste as rotas com nomes como `apagar`, `aprovar` e `cancelar`. Se alguma responde a GET, é a primeira tarefa, e a mais simples.

## Fontes

- [OWASP: prevenir CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [MDN: Sec-Fetch-Site](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site)
