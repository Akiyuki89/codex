> [!definicao]
>
> **Fingir a internet** é pôr, dentro do laboratório, serviços que respondem como os de verdade: nomes, páginas, e-mail. O programa acredita que está conectado. Nada sai, e você lê tudo.

> [!analogia] O telefone de brinquedo
>
> A criança só conta o segredo se for para a **vovó**, no telefone. Você entrega o de brinquedo, vai para o outro quarto e atende: “alô, aqui é a vovó”. Ela conta tudo. Se você responder “a vovó está brava”, conta outra parte. A vovó de verdade nem soube.

```animacao
telefone-de-brinquedo
```

## Por que não ligar a verdadeira?

Porque o dono do programa vê a ligação. Ele aprende o **seu** endereço, descobre que está sendo estudado e pode mandar a segunda parte, desligar tudo ou atacar. E a sua máquina pode atacar terceiros, em seu nome.

## Um servidor de brinquedo

Já sabemos, pela [análise dinâmica](/conceitos/analise-dinamica-arquivos-processos-e-rede), que a amostra procura a porta 8099. Quinze linhas atendem e anotam:

```py vovo.py
from http.server import BaseHTTPRequestHandler, HTTPServer

class Vovo(BaseHTTPRequestHandler):
    def do_GET(self):
        with open("ouvido.txt", "a") as f:
            f.write(f"{self.command} {self.path}\n")
            for nome, valor in self.headers.items():
                f.write(f"  {nome}: {valor}\n")
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"ok\n")

    do_POST = do_GET

    def log_message(self, *a):
        pass

HTTPServer(("127.0.0.1", 8099), Vovo).serve_forever()
```

Repare no `127.0.0.1`: ele só atende a própria máquina.

```bash
python3 vovo.py &
./leitor
cat ouvido.txt
```

```text saída
Leitor de PDF Rapido 3.0
pronto

GET /oi?v=3
  Host: pulso.exemplo.invalid
  User-Agent: LeitorRapido/3.0
  Connection: close
```

Desta vez, ele disse **“pronto”**. E entregou três coisas:

- o **caminho** e a versão: `/oi?v=3`;
- o nome escondido, no campo `Host`: `pulso.exemplo.invalid`. É o mesmo que achamos [desfazendo o XOR](/conceitos/empacotados-e-ofuscados). Duas fontes, uma resposta;
- como ele se apresenta: `LeitorRapido/3.0`, algo raro e bom para um alerta.

## O DNS

A maioria dos programas primeiro pergunta o **endereço de um nome**. Um DNS falso responde sempre com o endereço do laboratório e anota a pergunta:

```py nomes.py
import socket

s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind(("127.0.0.1", 5353))
while True:
    pergunta, quem = s.recvfrom(512)
    partes, i = [], 12
    while pergunta[i]:
        partes.append(pergunta[i + 1:i + 1 + pergunta[i]].decode())
        i += pergunta[i] + 1
    with open("nomes.txt", "a") as f:
        f.write(".".join(partes) + "\n")
    # mesma pergunta de volta, com uma resposta: 127.0.0.1
    resposta = pergunta[:2] + b"\x81\x80\0\1\0\1\0\0\0\0" + pergunta[12:i + 5]
    resposta += b"\xc0\x0c\0\1\0\1\0\0\0\x3c\0\4" + socket.inet_aton("127.0.0.1")
    s.sendto(resposta, quem)
```

```py pergunta.py
import socket
import sys

for nome in sys.argv[1:]:
    q = b"\x12\x34\1\0\0\1\0\0\0\0\0\0" + b"".join(bytes([len(p)]) + p.encode() for p in nome.split(".")) + b"\0\0\1\0\1"
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.settimeout(2)
    s.sendto(q, ("127.0.0.1", 5353))
    print(nome, "->", socket.inet_ntoa(s.recv(512)[-4:]))
```

O resultado:

```text saída
pulso.exemplo.invalid -> 127.0.0.1
qualquer-coisa.invalid -> 127.0.0.1
```

Qualquer nome, até um que não existe, leva ao laboratório. E a lista fica em `nomes.txt`.

## Prontos

| Ferramenta | Onde | Faz |
| --- | --- | --- |
| **INetSim** | na observadora, Linux | DNS, HTTP, HTTPS, e-mail, FTP e outros |
| **FakeNet-NG** | na própria vítima, Windows | desvia todas as conexões e grava um `.pcap` |
| **PolarProxy**, **mitmproxy** | na observadora | abre HTTPS com um certificado do laboratório |

O INetSim devolve um arquivo inofensivo quando pedem um programa. É muito útil: você vê se a amostra **executaria** o que baixou.

## Mudar a resposta

Aqui está a parte divertida. Responda de outras formas e observe:

- **404**: ele tenta outro endereço? Pode haver uma lista de reserva.
- resposta vazia: ele repete? De quanto em quanto tempo?
- um texto qualquer: ele tenta interpretar?

Cada mudança revela uma regra do programa. Troque **uma** coisa por vez e anote.

## Quando não funciona

| Sintoma | Causa provável |
| --- | --- |
| conecta em um IP direto, sem DNS | desvie por regra de rede, ou use o FakeNet |
| HTTPS, e desiste | confere o certificado; veja com um [depurador](/conceitos/usar-um-depurador) |
| primeiro pergunta por um site famoso | testa se há internet de verdade; responda também a esse |
| o nome muda todo dia | nomes **gerados** por conta; anote a regra |

- [ ] Paredes testadas, sem rota para fora
- [ ] DNS falso primeiro, HTTP depois
- [ ] Pedido completo guardado
- [ ] Captura `.pcap` junto

> [!nao] Domínio de verdade não se toca
>
> Achou o nome do servidor? Não abra no navegador, nem “só para ver”. Passe à equipe, no formato que não vira link: `pulso[.]exemplo[.]invalid`.

> [!atencao] Reaproveite para os seus testes
>
> Um servidor que anota tudo o que recebe também mostra o que os programas **honestos** da escola andam contando.
