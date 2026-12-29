> [!definicao]
>
> **Normalizar** é traduzir registros de formatos diferentes para um **vocabulário comum**: os mesmos nomes de campo, a mesma forma de escrever a hora, a mesma grafia das contas.

> [!analogia] As receitas da família
>
> A avó mede em **xícaras**. O tio, em **copos de requeijão**. A prima estrangeira, em **onças**. Para fazer a festa, alguém precisa comparar as receitas e somar a farinha. Então a Lia passa **tudo para gramas** em uma ficha nova. E guarda o papel original da avó **atrás**, porque um dia surge a dúvida: a xícara dela era grande?

```animacao
receitas-da-familia-cy
```

## O mesmo fato, três jeitos

Alguém tentou entrar como Ana, do mesmo endereço, em três sistemas:

```text como-chegam.txt
2026-12-28T22:05:41-03:00 portal sshd[812]: Failed password for ana from 198.51.100.7 port 50122 ssh2
{"ts": 1798506366, "usr": "Ana", "cli": "198.51.100.7", "st": 200}
28/12/2026;22:04:10;ESCOLA\ana;198.51.100.7;NEGADO
```

Nomes diferentes, três formas de hora, três grafias da mesma conta. Uma regra que procure “ana” perde duas delas.

## Traduzir

Um leitor pequeno para cada formato, todos devolvendo a mesma coisa:

```py normaliza.py
import json
import re
from datetime import datetime, timezone

SSH = re.compile(r"^(\S+) (\S+) sshd\[\d+\]: (Accepted|Failed) \w+ for (?:invalid user )?(\S+) from (\S+)")


def do_ssh(linha):
    hora, maquina, r, conta, ip = SSH.match(linha).groups()
    return hora, maquina, conta, ip, r == "Accepted"


def do_portal(linha):
    e = json.loads(linha)
    return datetime.fromtimestamp(e["ts"], timezone.utc).isoformat(), "portal-web", e["usr"], e["cli"], e["st"] == 200


def da_vpn(linha):
    d, h, conta, ip, r = linha.split(";")
    dia, mes, ano = d.split("/")
    return f"{ano}-{mes}-{dia}T{h}-03:00", "vpn", conta.split("\\")[-1], ip, r == "OK"


ENTRADA = [
    (do_ssh, "2026-12-28T22:05:41-03:00 portal sshd[812]: Failed password for ana from 198.51.100.7 port 50122 ssh2"),
    (do_portal, '{"ts": 1798506366, "usr": "Ana", "cli": "198.51.100.7", "st": 200}'),
    (da_vpn, "28/12/2026;22:04:10;ESCOLA\\ana;198.51.100.7;NEGADO"),
]
saida = []
for leitor, linha in ENTRADA:
    hora, maquina, conta, ip, ok = leitor(linha)
    hora = datetime.fromisoformat(hora).astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    saida.append({"@timestamp": hora, "event.action": "login", "event.outcome": "success" if ok else "failure",
                  "user.name": conta.lower(), "source.ip": ip, "host.name": maquina})
for e in sorted(saida, key=lambda e: e["@timestamp"]):
    print(json.dumps(e))
```

A saída, já em ordem:

```json
{"@timestamp": "2026-12-29T01:04:10Z", "event.action": "login", "event.outcome": "failure", "user.name": "ana", "source.ip": "198.51.100.7", "host.name": "vpn"}
{"@timestamp": "2026-12-29T01:05:41Z", "event.action": "login", "event.outcome": "failure", "user.name": "ana", "source.ip": "198.51.100.7", "host.name": "portal"}
{"@timestamp": "2026-12-29T01:06:06Z", "event.action": "login", "event.outcome": "success", "user.name": "ana", "source.ip": "198.51.100.7", "host.name": "portal-web"}
```

Agora a história aparece: recusado na VPN, recusado no SSH, **aceito** no portal. Em dois minutos.

## Não invente os nomes

| Esquema | De onde vem | Quando faz sentido |
| --- | --- | --- |
| [**ECS**](https://www.elastic.co/docs/reference/ecs) | Elastic | Pilhas Elastic e OpenSearch. É o do exemplo |
| [**OCSF**](https://ocsf.io/) | Projeto aberto da Linux Foundation | Vários produtos e nuvens |
| O do seu SIEM | O fabricante | Quando as regras prontas dependem dele |

Todos resolvem o mesmo problema. O pior esquema é ter **dois**.

## O que traduzir primeiro

| Campo | Cuidado |
| --- | --- |
| **Hora** | Tudo em UTC, com fuso explícito |
| **Conta** | Minúsculas, sem domínio na frente. Guarde o domínio em outro campo |
| **Origem** | Atrás de um proxy, qual é o endereço de verdade? |
| **Resultado** | Só dois valores: `success` e `failure` |
| **Ação** | Uma lista curta e combinada |

## Quando a linha não cabe

Um sistema é atualizado, o formato muda, e o seu leitor para de reconhecer. Se ele **descarta em silêncio**, você ficou cego e não sabe.

**Nunca jogue fora**

```fluxo
Tentou ler
Coube? Segue normal
Não coube? Guarda com a marca "não lida"
Conta por origem, por hora
Passou de 1%? Alerta
```

- [ ] A linha original fica guardada em um campo
- [ ] Cada leitor tem exemplos de teste, com linhas reais limpas
- [ ] Existe um gráfico de “não lidas”
- [ ] Um campo novo é combinado antes de entrar

> [!nao] Normalizar tudo antes de começar
>
> Meses criando o molde perfeito, sem uma regra no ar. Traduza os **cinco campos** da tabela para as três fontes principais. O resto vem com a necessidade.

> [!atencao] Traduzir pode apagar detalhe
>
> “Recusado por senha errada” e “recusado por conta bloqueada” viram os dois `failure`. Guarde o motivo em outro campo. É ele que diferencia um ataque de uma segunda-feira.
