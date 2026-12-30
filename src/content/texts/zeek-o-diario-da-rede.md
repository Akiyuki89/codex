> [!definicao]
>
> O **Zeek** (antes chamado Bro) observa o tráfego e escreve **registros estruturados**: um de conexões, um de DNS, um de HTTP, um de certificados, e outros. Também tem uma linguagem própria para analisar enquanto observa.

> [!analogia] O recepcionista que anota tudo e não barra ninguém
>
> Nome, hora, com quem falou, quanto ficou. Não opina. Em outubro alguém pergunta: “o rapaz da copiadora veio em julho?”. O segurança da porta não lembra. O caderno responde em um minuto, com a hora.

```animacao
recepcionista-que-anota
```

## O registro que mais se usa

Cada conversa vira **uma** linha no `conn.log`. Os campos principais:

| Campo | É |
| --- | --- |
| `ts` | quando começou |
| `uid` | identificador da conversa |
| `id.orig_h`, `id.resp_h` | quem ligou, quem atendeu |
| `id.resp_p` | porta |
| `service` | protocolo que ele **reconheceu**, não o da porta |
| `duration` | quanto durou |
| `orig_bytes`, `resp_bytes` | quanto cada lado mandou |
| `conn_state` | como terminou |

O `service` merece atenção: SSH na porta 443 aparece como `ssh`. É assim que se acha quem usa porta conhecida para outra coisa.

O `uid` é o fio que costura. O mesmo código aparece no `dns.log`, no `http.log` e no `ssl.log`.

## Fazer um pequeno

O Zeek não está instalado aqui. Dá para entender a ideia montando uma versão mínima com o `tshark`, a partir de uma captura em `127.0.0.1`:

```py caderno.py
import subprocess
from collections import OrderedDict

campos = "tcp.stream ip.src tcp.srcport ip.dst tcp.dstport tcp.len frame.time_relative tcp.flags.reset tcp.flags.fin".split()
saida = subprocess.run(["tshark", "-r", "dia.pcap", "-T", "fields"] + [x for c in campos for x in ("-e", c)],
                       capture_output=True, text=True).stdout
c = OrderedDict()
for linha in saida.splitlines():
    s, de, pde, para, ppara, n, t, rst, fin = linha.split("\t")
    x = c.setdefault(s, {"de": (de, pde), "para": (para, ppara), "ida": 0, "volta": 0, "t0": float(t), "rst": 0, "fin": 0})
    x["ida" if (de, pde) == x["de"] else "volta"] += int(n)
    x["t1"], x["rst"], x["fin"] = float(t), x["rst"] or rst in ("1", "True"), x["fin"] or fin in ("1", "True")

print("uid  quem ligou  atendeu          enviou  recebeu  terminou")
for s, x in c.items():
    fim = "recusada" if x["rst"] and not x["fin"] else "normal"
    print(f"C{s:<3} {x['de'][0]:<11} {x['para'][0]}:{x['para'][1]:<6} {x['ida']:>6} {x['volta']:>8}  {fim}")
```

O resultado:

```text saída
uid  quem ligou  atendeu          enviou  recebeu  terminou
C0   127.0.0.1   127.0.0.1:8091       77      187  normal
C1   127.0.0.1   127.0.0.1:8091       87   200204  normal
C2   127.0.0.1   127.0.0.1:8092        0        0  recusada
```

Três linhas contam o que levaria dezenas de pacotes para ler. O Zeek faz isso ao vivo, para centenas de protocolos.

## As perguntas que ele responde

- Quem falou com este endereço nos últimos noventa dias?
- Que máquina enviou mais do que recebeu ontem à noite?
- Alguma conversa durou mais de oito horas?
- Que nomes a cantina consultou pela primeira vez hoje?

Um exemplo do segundo tipo, com registros no formato dele:

```text conn.log
ts	orig	resp	porta	servico	duracao	enviou	recebeu
01:10	10.20.1.8	198.51.100.4	443	ssl	12	4000	90000
01:32	10.20.0.5	203.0.113.60	443	ssl	5400	9200000000	210000
02:05	10.20.1.8	198.51.100.4	443	ssl	9	3500	71000
03:15	10.20.1.31	203.0.113.9	443	ssh	30200	81000	64000
```

```bash
awk -F'\t' 'NR>1 && $7 > 10*$8 && $7 > 1e9 {print $2" mandou "int($7/1e9)" GB para "$3}
            NR>1 && $4==443 && $5!="ssl"    {print $2" fala "$5" na porta 443 com "$3" por "int($6/3600)" h"}' conn.log
```

```text saída
10.20.0.5 mandou 9 GB para 203.0.113.60
10.20.1.31 fala ssh na porta 443 com 203.0.113.9 por 8 h
```

Nenhuma **regra** foi escrita antes sobre esses endereços. O caderno estava lá, e a pergunta veio depois.

## Zeek ou Suricata?

| Pergunta | Quem responde |
| --- | --- |
| “Isto está na lista de coisas ruins?” | [Suricata](/conceitos/suricata-e-snort) |
| “O que aconteceu exatamente?” | Zeek |

Muitos lugares usam os dois sobre a mesma cópia do tráfego. O **Security Onion** é uma distribuição que já vem com ambos montados.

Para uma escola pequena, comece pelo Suricata, que já registra o básico. Traga o Zeek quando houver alguém para **ler** o caderno.

## Guardar

A captura completa enche um disco em horas. O registro de conexões ocupa perto de um centésimo. Dá para guardar meses.

- [ ] Noventa dias à mão, um ano guardado.
- [ ] Relógio certo em todas as máquinas.
- [ ] Acesso restrito: o caderno mostra a vida das pessoas.
- [ ] Combinado escrito com a equipe sobre o que se observa e por quê.

> [!nao] Imitação declarada
>
> O `caderno.py` é meu, e o `conn.log` de exemplo é inventado e simplificado. O Zeek real tem mais campos e outra forma de contar o fim das conversas.

> [!atencao] Faça a pergunta antes de instalar
>
> “Quem falou com este endereço em setembro?” Tente responder hoje, com o que a escola tem. A dificuldade diz se o caderno faz falta.

## Fontes

- [Zeek: registros](https://docs.zeek.org/en/master/logs/index.html)
- [Security Onion](https://docs.securityonion.net/)
