> [!definicao]
>
> O **WebSocket** começa como um pedido HTTP e vira uma conversa **aberta**, nos dois sentidos. As defesas que você põe em cada pedido HTTP não rodam em cada mensagem. É preciso trazê-las para dentro.

> [!analogia] O walkie-talkie na excursão
>
> No ônibus, a professora conferiu cada nome e entregou os aparelhos. Depois do almoço, um deles caiu na grama, e quem achou passou a dar ordens: *todos para o portão*. Ninguém estranhou. Aquele aparelho tinha sido conferido. De manhã.

```animacao
walkie-na-excursao
```

## A abertura

O pedido de abertura leva os **cookies**, mesmo vindo de outra página, e a política de mesma origem **não** o bloqueia. Se o servidor só olha o cookie, qualquer site consegue abrir uma conversa no nome de quem está logado. É parente do [CSRF](/conceitos/csrf-no-laboratorio-e-samesite), e pior: aqui a página de fora também **lê** as respostas.

A defesa é conferir o `Origin`, com igualdade exata, antes de aceitar:

```py porta.py
import base64
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ORIGENS = {"https://portal.escola.example"}
SESSOES = {"s-duda": "duda"}
FIXO = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"             # valor da RFC 6455

class Porta(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        h = self.headers
        if h.get("Origin") not in ORIGENS:
            return self.nega(403)
        if SESSOES.get((h.get("Cookie") or "").removeprefix("sessao=")) is None:
            return self.nega(401)
        aceite = base64.b64encode(hashlib.sha1((h["Sec-WebSocket-Key"] + FIXO).encode()).digest()).decode()
        self.send_response(101)
        for n, v in (("Upgrade", "websocket"), ("Connection", "Upgrade"), ("Sec-WebSocket-Accept", aceite)):
            self.send_header(n, v)
        self.end_headers()
        self.close_connection = True

    def nega(self, codigo):
        self.send_response(codigo)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def log_message(self, *a):
        pass

if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8956), Porta).serve_forever()
```

```py testa.py
import http.client

CASOS = {"portal, com sessão": ("https://portal.escola.example", "s-duda"),
         "outro site, com sessão": ("https://outro.example", "s-duda"),
         "sem origem": (None, "s-duda"), "portal, sem sessão": ("https://portal.escola.example", "")}
for nome, (origem, sessao) in CASOS.items():
    cab = {"Upgrade": "websocket", "Connection": "Upgrade", "Sec-WebSocket-Version": "13",
           "Sec-WebSocket-Key": "ZXhlbXBsby1kZS1lc3R1ZG8=", "Cookie": f"sessao={sessao}"}
    if origem:
        cab["Origin"] = origem
    c = http.client.HTTPConnection("127.0.0.1", 8956, timeout=3)
    c.request("GET", "/conversa", headers=cab)
    print(f"{nome:<24}{c.getresponse().status}")
```

O resultado:

```text saída
portal, com sessão      101
outro site, com sessão  403
sem origem              403
portal, sem sessão      401
```

O segundo caso tinha um cookie válido e foi barrado. É a linha mais importante do teste. Se aparecer 101 ali, há uma falha.

O aplicativo de celular não manda `Origin` de navegador. Dê a ele outra rota, com token.

## Dentro da conversa

Cada mensagem passa por três perguntas, como se fosse um pedido novo:

```py mensagem.py
import json
import time

SALAS = {"7A": {"duda", "ana"}, "7B": {"caio"}}
TIPOS = {"falar": {"tipo", "sala", "texto"}, "entrar": {"tipo", "sala"}}

def trata(conversa, bruto):
    if time.time() > conversa["vale_ate"]:
        return "fecha 4401: a sessão acabou"
    if len(bruto) > 2000:
        return "fecha 1009: grande demais"
    try:
        m = json.loads(bruto)
    except json.JSONDecodeError:
        return "erro: formato"
    if not isinstance(m, dict) or set(m) != TIPOS.get(m.get("tipo")) or not all(isinstance(v, str) for v in m.values()):
        return "erro: campos"
    if conversa["quem"] not in SALAS.get(m["sala"], ()):
        return "erro: sala"                              # não existe e não é sua: mesma resposta
    return f"ok: {m['tipo']} em {m['sala']}"

duda = {"quem": "duda", "vale_ate": time.time() + 60}
velha = {"quem": "duda", "vale_ate": time.time() - 1}
for c, b in [(duda, '{"tipo":"falar","sala":"7A","texto":"oi"}'), (duda, '{"tipo":"falar","sala":"7B","texto":"oi"}'),
             (duda, '{"tipo":"expulsar","sala":"7A"}'), (duda, "x" * 5000), (velha, '{"tipo":"entrar","sala":"7A"}')]:
    print(f"{b[:44]:<46}{trata(c, b)}")
```

O resultado:

```text saída
{"tipo":"falar","sala":"7A","texto":"oi"}     ok: falar em 7A
{"tipo":"falar","sala":"7B","texto":"oi"}     erro: sala
{"tipo":"expulsar","sala":"7A"}               erro: campos
xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx  fecha 1009: grande demais
{"tipo":"entrar","sala":"7A"}                 fecha 4401: a sessão acabou
```

A segunda linha é um [IDOR](/conceitos/idor-no-laboratorio-trocar-um-numero) dentro da conversa: sala alheia. A última é o aparelho achado na grama.

## O que mais segurar

- **Sair** encerra as conversas abertas daquela sessão. O botão da tela não basta.
- Limite de conversas por conta e de mensagens por segundo. Sem isso, um só navegador ocupa o servidor.
- `wss://` sempre.
- Token **nunca** no endereço: ele fica no registro do proxy. Use cookie, ou a primeira mensagem.
- O texto recebido é escapado ao mostrar. Mural em tempo real também sofre [XSS](/conceitos/consertar-xss-escapar-sanear-e-csp).

## Testar com o proxy

Burp e ZAP mostram as mensagens nos dois sentidos, e deixam repetir uma com um campo mudado. Roteiro curto:

- [ ] abrir com origem trocada;
- [ ] pedir a sala da outra conta de teste;
- [ ] sair em uma aba e falar na outra;
- [ ] mandar um tipo desconhecido e um texto enorme;
- [ ] mandar cinquenta mensagens em um segundo.

A Web Security Academy tem [laboratórios de WebSocket](https://portswigger.net/web-security/websockets).

## Perceber

O registro comum só guarda a **abertura**: uma linha para três horas de conversa. Registre também recusa de origem, mensagem recusada, com motivo, fechamento e duração. Sem o conteúdo das conversas.

> [!nao] Só a porta
>
> O servidor do laboratório aceita ou recusa a abertura e desliga. As regras das mensagens rodaram como função. Em produção, use uma biblioteca de WebSocket.

> [!atencao] Deixe aberto
>
> Entre no sistema, abra o chat, troque a sua senha em outro navegador e volte. Se ainda der para falar, a conversa sobreviveu a quem a autorizou.

## Fontes

- [RFC 6455: considerações de segurança](https://www.rfc-editor.org/rfc/rfc6455#section-10)
- [OWASP: segurança em WebSocket](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html)
