> [!definicao]
>
> No **CSRF**, outra página faz o seu navegador enviar um pedido para um site em que você está logado. O cookie vai junto, e o servidor pensa que foi você. O **SameSite** diz ao navegador **quando** mandar o cookie.

> [!analogia] O carimbo automático
>
> O escritório tem uma máquina que carimba todo papel que passa pela porta da diretora. Prático. Um dia, alguém empurrou um papel por baixo, e ele saiu carimbado. A máquina não errou. Ela confere a **porta**, e nunca perguntou quem escreveu o papel.

```animacao
carimbo-automatico
```

## Os três valores

| Situação | `Strict` | `Lax` | `None; Secure` |
| --- | --- | --- | --- |
| clicar no seu próprio site | vai | vai | vai |
| chegar por um link em outro site | não | **vai** | vai |
| formulário POST de outro site | não | não | **vai** |
| imagem, `fetch` ou quadro de outro site | não | não | **vai** |

E quando ninguém escreve nada? O Chrome e o Edge tratam como `Lax`. O Firefox e o Safari **não**, segundo os dados do [caniuse](https://caniuse.com/mdn-http_headers_set-cookie_samesite_lax_default). Portanto, escreva sempre.

```http
Set-Cookie: __Host-sessao=...; Path=/; Secure; HttpOnly; SameSite=Lax
```

## Os três buracos

**1. GET que muda alguma coisa.** Com `Lax`, um link vindo de fora leva o cookie. Se `/sair`, `/aprovar?id=9` ou `/apagar/9` funcionam com GET, basta um link. GET **lê**; mudança pede POST, PUT ou DELETE.

**2. O vizinho de subdomínio.** *Site* não é o mesmo que *origem*. Para o SameSite, `blog.escola.example` e `portal.escola.example` são **o mesmo site**. Uma falha no blog antigo atravessa essa cerca.

**3. Sistema que precisa de `None`.** Pagamento, painel dentro de outro sistema, entrada única. Ali o SameSite não protege, e a defesa tem de ser outra.

## A conferência no servidor

Os navegadores atuais contam de onde o pedido veio, no cabeçalho `Sec-Fetch-Site`. A página não consegue falsificá-lo. Para os antigos, há o `Origin`:

```py fiscal.py
MINHA = "https://portal.escola.example"
MUDA = {"POST", "PUT", "PATCH", "DELETE"}

def aceita(metodo, cab):
    if metodo not in MUDA:
        return True, "só leitura"
    lugar = cab.get("Sec-Fetch-Site")
    if lugar:
        return lugar in ("same-origin", "none"), f"Sec-Fetch-Site: {lugar}"
    origem = cab.get("Origin")
    if origem:
        return origem == MINHA, f"Origin: {origem}"
    return False, "sem nenhuma pista"

CASOS = [("próprio portal", "POST", {"Sec-Fetch-Site": "same-origin"}),
         ("outro site", "POST", {"Sec-Fetch-Site": "cross-site"}),
         ("blog da escola", "POST", {"Sec-Fetch-Site": "same-site"}),
         ("navegador antigo", "POST", {"Origin": MINHA}),
         ("sem cabeçalhos", "POST", {}),
         ("link de fora", "GET", {"Sec-Fetch-Site": "cross-site"})]
for nome, m, cab in CASOS:
    ok, por_que = aceita(m, cab)
    print(f"{nome:<17}{m:<5}{'aceita' if ok else 'RECUSA':<8}{por_que}")
```

O resultado:

```text saída
próprio portal   POST aceita  Sec-Fetch-Site: same-origin
outro site       POST RECUSA  Sec-Fetch-Site: cross-site
blog da escola   POST RECUSA  Sec-Fetch-Site: same-site
navegador antigo POST aceita  Origin: https://portal.escola.example
sem cabeçalhos   POST RECUSA  sem nenhuma pista
link de fora     GET  aceita  só leitura
```

O blog, que o SameSite deixaria passar, foi recusado. É o buraco 2 fechado.

A última linha mostra por que o buraco 1 é tão importante: GET passa. Se um GET muda dados, **nenhuma** dessas defesas ajuda.

Um programa que não é navegador, como o aplicativo ou outro servidor, não manda essas pistas. Ele também não usa cookie: autentica com token no cabeçalho, e o CSRF não se aplica. Separe as rotas.

## E o token de formulário?

Continua valendo, e muitos frameworks já trazem ligado. Se o seu traz, **não desligue**. As camadas somam:

1. `SameSite=Lax` ou `Strict` escrito;
2. conferência de origem no servidor;
3. token do framework;
4. pedir a senha ou a passkey de novo em ação grave.

## No laboratório

Dá para ver sem atacar ninguém. No portal de homologação, abra as ferramentas do navegador, aba de rede, e envie um formulário seu. Olhe `Sec-Fetch-Site`, `Origin` e quais cookies foram. Depois, chegue ao portal por um link em um e-mail e compare. Duas observações ensinam mais do que a tabela.

Os exercícios do lado ofensivo estão na [Web Security Academy](https://portswigger.net/web-security/csrf).

## Perceber

Registre a recusa com a origem. Uma recusa isolada costuma ser um marcador antigo ou uma integração esquecida. Muitas, de contas diferentes, vindas da **mesma** origem estranha, no mesmo dia, contam que há uma página lá fora apontando para você.

- [ ] Nenhum GET muda dados.
- [ ] Todo cookie de sessão com `SameSite` escrito.
- [ ] Conferência de origem em um lugar só, antes das rotas.
- [ ] Subdomínios antigos desligados.
- [ ] Teste automático com `Sec-Fetch-Site: cross-site`, esperando 403.

> [!nao] Casos simulados
>
> O programa recebe os cabeçalhos prontos; não abri navegadores para este artigo. O `Sec-Fetch-Site` só é enviado para endereços com HTTPS e para `localhost`. A regra segue a orientação atual da OWASP.

> [!atencao] Procure verbos em links
>
> Busque `href` com *excluir*, *aprovar*, *cancelar* ou *sair* nas suas telas. Cada um é um GET que muda alguma coisa.

## Fontes

- [OWASP: prevenir CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [MDN: `Sec-Fetch-Site`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Sec-Fetch-Site)
