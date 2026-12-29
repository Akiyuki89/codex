> [!definicao]
>
> Este **verificador** é um auditor de exposição. Ele lê uma **lista combinada** de portas, a *baseline*, confere quais respondem de fato e acusa a **diferença**. Só funciona no seu computador e na rede isolada do laboratório.

> [!analogia] A chamada no ônibus da excursão
>
> Antes de sair, a professora faz a **chamada**. Ela tem uma lista. Faltou a Ana? Problema: ninguém sai. Mas ela também **conta as cabeças**: se há 31 no ônibus e 30 na lista, **quem é o outro**? Pode ser só o irmão de alguém. Mesmo assim, ela pergunta. E faz a chamada no ônibus **dela**, e não no da outra escola.

```animacao
chamada-do-onibus-cy
```

## O combinado

```json esperadas.json
{"127.0.0.1": {"5432": "banco", "8080": "portal"}}
```

Cada porta tem um **motivo**. Se ninguém sabe dizer por que ela está ali, ela não entra na lista. Guarde o arquivo no Git: abrir uma porta nova passa a ser uma mudança que alguém revisa.

## O script

```py confere_portas.py
#!/usr/bin/env python3
"""confere_portas.py ESPERADAS.json: compara o que está aberto com o combinado."""
import ipaddress
import json
import socket
import sys

LABORATORIO = [ipaddress.ip_network(r) for r in ("127.0.0.0/8", "10.66.0.0/16")]
PORTAS = range(1, 10001)


def permitido(texto: str) -> str:
    ip = ipaddress.ip_address(texto)  # nome de site não passa: só endereço
    if not any(ip in rede for rede in LABORATORIO):
        raise ValueError(f"{ip} está fora do laboratório")
    return str(ip)


def aberta(ip: str, porta: int) -> bool:
    try:
        with socket.create_connection((ip, porta), timeout=0.3):
            return True
    except OSError:
        return False


def main() -> int:
    try:
        with open(sys.argv[1], encoding="utf-8") as f:
            combinado = {permitido(ip): portas for ip, portas in json.load(f).items()}
    except (IndexError, OSError, ValueError, AttributeError) as e:
        print("RECUSADO:", e, file=sys.stderr)
        return 2
    diferencas = 0
    for ip, portas in combinado.items():
        esperadas = {int(p) for p in portas}
        abertas = {p for p in PORTAS if aberta(ip, p)}
        for p in sorted(abertas | esperadas):
            if p in abertas and p in esperadas:
                print(f"ok          {ip}:{p}  {portas[str(p)]}")
            elif p in abertas:
                print(f"INESPERADA  {ip}:{p}"); diferencas += 1
            else:
                print(f"FALTANDO    {ip}:{p}  {portas[str(p)]}"); diferencas += 1
    return 1 if diferencas else 0


if __name__ == "__main__":
    sys.exit(main())
```

É uma conexão TCP **comum**, igual à do navegador, uma por vez. Não tenta se esconder, e aparece nos logs como qualquer visita.

## A trava vem antes da ferramenta

A função `permitido` roda **antes** de qualquer conexão. Testamos um endereço de fora e um nome:

```text
RECUSADO: 192.0.2.10 está fora do laboratório
RECUSADO: 'portal.example' does not appear to be an IPv4 or IPv6 address
```

Os dois saíram com código `2`, sem abrir conexão. A rede `10.66.0.0/16` é a que usamos no [laboratório isolado](/conceitos/rede-isolada-para-estudos). Troque pela sua, e só se ela for mesmo **sua**. A trava evita acidentes, como um número digitado errado. A [autorização](/conceitos/regras-do-laboratorio) continua sendo com você.

## Um dia normal, e um nem tanto

```text segunda-feira
ok          127.0.0.1:5432  banco
ok          127.0.0.1:8080  portal
```

Depois, paramos o banco e deixamos ligado um servidor de testes, desses que se abre “só por um minuto”:

```text terça-feira
FALTANDO    127.0.0.1:5432  banco
ok          127.0.0.1:8080  portal
INESPERADA  127.0.0.1:9000
```

Conferir as 10 mil portas levou **0,12 segundo** no próprio computador.

Ele também nos pegou de verdade. Enquanto preparávamos o artigo sobre o [Scapy](/conceitos/pacotes-com-scapy), apareceu `INESPERADA 127.0.0.1:53`. Era o servidor DNS de teste, que nós mesmos tínhamos ligado e não anotado.

## De quem é essa porta?

O script diz **que** está aberta. O `ss`, rodando na máquina, diz **quem** abriu e **para quem**:

```text ss -tlnp (resumido)
127.0.0.1:8080 users:(("python3",pid=4204,fd=3))
0.0.0.0:9000 users:(("python3",pid=4211,fd=3))
```

A 9000 é pior do que parecia: está em `0.0.0.0`, ao alcance da rede toda.

**Apareceu uma porta inesperada**

```fluxo
Descubra o processo com ss -tlnp
Pergunte quem ligou e por quê
Não precisa: desligue e veja se volta no próximo início
Precisa: restrinja o endereço e o firewall
Anote o motivo na lista, com revisão
```

- [ ] Roda todo dia, com o resultado indo para alguém
- [ ] A lista está no Git
- [ ] Testei o alarme abrindo uma porta de propósito

> [!nao] Tirar a trava para olhar outra máquina
>
> Bater nas portas do computador dos outros sem autorização pode derrubar serviços frágeis, dispara alarmes e traz problema sério. No trabalho, use a ferramenta oficial da equipe, com escopo por escrito.

> [!atencao] O que ele não vê
>
> Só confere **TCP**, em IPv4, até a porta 10000. Um serviço UDP, ou na porta 27017, passa batido. Para a lista completa do próprio computador, `ss -tuln` é melhor. Saber o que a ferramenta não cobre faz parte da ferramenta.
