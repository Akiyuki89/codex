> [!definicao]
>
> Um **socket** é a ponta de uma conversa de rede. O **servidor** abre uma [porta](/conceitos/portas-e-protocolos) e espera. O **cliente** bate nela. Navegador, banco de dados e chat fazem isso por baixo.

> [!analogia] A campainha do vizinho
>
> Você toca a **campainha**. Podem acontecer três coisas. Alguém **abre**. Alguém grita lá de dentro: “**aqui não mora ninguém com esse nome!**” Ou nada, só **silêncio**: a casa está vazia, ou a campainha não funciona. Quem não combina consigo mesmo quanto vai esperar fica plantado na calçada até a noite.

```animacao
campainha-do-vizinho-cy
```

## As três respostas

```py bate.py
import socket


def bate(porta: int) -> str:
    try:
        with socket.create_connection(("127.0.0.1", porta), timeout=1) as s:
            s.sendall("olá\n".encode())
            resposta = s.recv(1024)
            return f"respondeu {resposta!r}" if resposta else "fechou sem responder"
    except ConnectionRefusedError:
        return "recusou: ninguém escuta aqui"
    except TimeoutError:
        return "silêncio: o tempo acabou"


for p in (7000, 7001, 7002):
    print(p, bate(p))
```

Na 7000, há um servidor nosso. Na 7001, nada. Na 7002, um programa que atende e fica mudo:

```text
7000 respondeu b'recebi 5 bytes\n'
7001 recusou: ninguém escuta aqui
7002 silêncio: o tempo acabou
```

Para quem investiga um problema, cada resposta aponta para um lado:

| Resposta | O que costuma ser |
| --- | --- |
| Recusou | A máquina está viva, e o serviço está parado ou em outra porta |
| Silêncio ao conectar | Um [firewall](/conceitos/firewall) descartando, ou a máquina desligada |
| Silêncio **depois** de conectar | O programa travou, ou está sobrecarregado |

Repare que “olá” e a quebra de linha deram **5 bytes**. O `á` ocupa dois. Rede transporta bytes, e não letras.

## Um servidor que se protege

```py servidor.py
import socket

LIMITE = 1024

with socket.create_server(("127.0.0.1", 7000)) as porta:
    while True:
        conexao, quem = porta.accept()
        with conexao:
            conexao.settimeout(3)
            try:
                with conexao.makefile("rb") as entrada:
                    linha = entrada.readline(LIMITE + 1)
                if len(linha) > LIMITE or not linha.endswith(b"\n"):
                    conexao.sendall("recusado: linha grande ou incompleta\n".encode())
                    continue
                conexao.sendall(b"recebi %d bytes\n" % len(linha))
            except TimeoutError:
                print("cliente calado, desliguei", flush=True)
            except OSError as e:
                print("conexão caiu:", e.strerror, flush=True)
```

São quatro defesas em poucas linhas:

- **`127.0.0.1`**: só este computador alcança. Com `0.0.0.0`, a rede toda alcançaria.
- **`settimeout(3)`**: mandamos um cliente que não falava nada, e o servidor registrou `cliente calado, desliguei`.
- **`LIMITE`**: enviamos 3.000 letras de uma vez, e a resposta foi `recusado: linha grande ou incompleta`.
- **Os erros têm nome**, e um cliente ruim não derruba o servidor.

Ele atende **um por vez**. Serve para aprender. Em produção, use um servidor pronto, que alguém já testou contra gente impaciente.

## O TCP não separa as mensagens

Enviamos três comandos, um de cada vez, e lemos do outro lado:

```py
for parte in (b"abrir\n", b"ler\n", b"fechar\n"):
    a.sendall(parte)
print(b.recv(1024))
```

```text
b'abrir\nler\nfechar\n'
```

Chegou tudo **junto**. E o contrário também ocorre: mandamos 5.000 bytes, e um `recv(1024)` trouxe 1.024. O TCP garante a **ordem**, e não os pacotinhos. Quem escreve o programa precisa combinar onde a mensagem termina: com uma quebra de linha, como aqui, ou enviando o tamanho antes.

Muita falha antiga nasceu desse engano: dois programas que discordam sobre **onde uma mensagem acaba** e a outra começa.

- [ ] Todo socket tem tempo máximo
- [ ] Toda leitura tem tamanho máximo
- [ ] O serviço escuta só onde precisa
- [ ] O fim da mensagem está combinado

> [!nao] Inventar o próprio protocolo de segurança
>
> Um socket puro manda tudo **aberto**. Se os dados importam, use [TLS](/conceitos/https-e-tls), com o módulo `ssl` e as opções padrão. Embaralhar os bytes por conta própria não protege.

> [!atencao] O tempo máximo é por leitura
>
> O `settimeout(3)` recomeça a cada pedaço recebido. Um cliente que envia uma letra a cada dois segundos continua ligado. Servidores de verdade têm também um prazo para a conversa **inteira**.
