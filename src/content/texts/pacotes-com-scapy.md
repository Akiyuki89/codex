> [!definicao]
>
> O **Scapy** é uma biblioteca Python que entende pacotes de rede. Você entrega um arquivo **pcap**, a gravação de uma conversa, e ele mostra cada **camada** com os campos pelo nome. Aqui ele serve para **estudar protocolos e investigar** capturas do próprio laboratório.

> [!analogia] As bonecas russas
>
> Uma **boneca russa** se abre, e dentro há outra, e outra. A de fora diz de que casa ela veio. A do meio, para quem vai. A menorzinha carrega o **bilhete**. Quem só olha a de fora não sabe o recado. E dá para aprender muito **sem abrir a última**: quantas chegaram, de onde, e a que horas.

```animacao
bonecas-russas-cy
```

## Gravar primeiro

Em um Ubuntu de teste, gravamos o tráfego do próprio computador enquanto fazíamos um `ping`, uma consulta de DNS e um acesso a uma página:

```bash
sudo tcpdump -i lo -U -w dia.pcap
```

A interface `lo` é o *loopback*: só passa por ela o que a máquina fala consigo mesma.

## Uma linha por pacote

```py
from scapy.all import rdpcap

for i, p in enumerate(rdpcap("dia.pcap")):
    print(i, p.summary())
```

```text (os sete primeiros de dezesseis)
0 Ether / IP / ICMP 127.0.0.1 > 127.0.0.1 echo-request 0 / Raw
1 Ether / IP / ICMP 127.0.0.1 > 127.0.0.1 echo-reply 0 / Raw
2 Ether / IP / UDP / DNS Qry b'portal.example.'
3 Ether / IP / UDP / DNS Ans 10.66.0.10
4 Ether / IP / TCP 127.0.0.1:37322 > 127.0.0.1:http_alt S
5 Ether / IP / TCP 127.0.0.1:http_alt > 127.0.0.1:37322 SA
6 Ether / IP / TCP 127.0.0.1:37322 > 127.0.0.1:http_alt A
```

As barras são as bonecas: Ethernet, dentro dela IP, dentro dele TCP. E as linhas 4, 5 e 6 são o [aperto de mão do TCP](/conceitos/tcp-e-udp), `S`, `SA`, `A`, acontecendo de verdade.

O conteúdo da página também está lá, legível: `b'GET / HTTP/1.1\r\nHost: 127.0.0.1:8080…'`. Sem [HTTPS](/conceitos/https-e-tls), quem grava, lê.

## Um pacote por dentro

Para estudar os campos, monte um `ping` **na memória** e olhe. Nada é enviado:

```py anatomia.py
from scapy.all import ICMP, IP, Raw

pacote = IP(dst="127.0.0.1", ttl=64) / ICMP(type="echo-request", id=7, seq=1) / Raw(b"ola")
print(pacote.summary())
print(len(pacote), "bytes:", bytes(pacote).hex(" "))
pacote.show2()
```

A saída, sem os campos vazios:

```text
31 bytes: 45 00 00 1f 00 01 00 00 40 01 7c db 7f 00 00 01 7f 00 00 01 08 00 27 8b 00 07 00 01 6f 6c 61
###[ IP ]###
  version   = 4
  len       = 31
  ttl       = 64
  proto     = icmp
  chksum    = 0x7cdb
###[ ICMP ]###
     type      = echo-request
###[ Raw ]###
        load      = b'ola'
```

Agora leia os bytes. O `45` é “versão 4, cabeçalho de 5 blocos”. O `40` é 64 em hexadecimal, o TTL. O `7f 00 00 01` é `127.0.0.1`. E `6f 6c 61`, no fim, é `ola`. São 20 bytes de IP, 8 de ICMP e 3 de recado.

## Um detector de estranhezas

Fizemos uma segunda gravação. Nela, rodamos o nosso [verificador de portas](/conceitos/verificador-de-portas-do-laboratorio) e 20 consultas de DNS com nomes sorteados. Este programa procura os dois padrões:

```py le.py (trecho)
with PcapReader(sys.argv[1]) as captura:
    for p in captura:
        if IP not in p:
            continue
        tipos[p[IP].sprintf("%IP.proto%")] += 1
        if TCP in p and p[TCP].flags == "S":
            tentou[p[IP].src, p[IP].dst].add(p[TCP].dport)
        elif TCP in p and p[TCP].flags == "SA":
            atendeu[p[IP].dst, p[IP].src].add(p[TCP].sport)
        if DNS in p and p[DNS].qr == 0 and DNSQR in p:
            nomes[p[IP].src].append(p[DNSQR].qname.decode(errors="replace").rstrip("."))
```

No fim, ele compara as portas tentadas com as que atenderam, e mede o tamanho dos nomes:

```text python3 le.py dia.pcap
pacotes: {'icmp': 2, 'udp': 2, 'tcp': 12}
```

A gravação do dia comum não gera alerta. A segunda, sim:

```text python3 le.py estranho.pcap
pacotes: {'tcp': 20008, 'udp': 40}
ATENÇÃO 127.0.0.1 → 127.0.0.1: 10000 portas tentadas, 9998 sem atender
ATENÇÃO 127.0.0.1: 20 consultas DNS com nome longo, ex.: 2bbe8dc9491f1dbedde25fcfef643d86a7b9b4cc.dados.example
```

| Sinal | Pode ser | Também pode ser |
| --- | --- | --- |
| Muitas portas sem atender | Alguém mapeando a rede | A sua própria auditoria, como aqui |
| Muitos nomes longos no DNS | Dados saindo escondidos em consultas | Antivírus e redes de entrega, que usam nomes assim |

O detector **não acusa**. Ele diz onde olhar. Sem conhecer o normal da rede, todo alerta parece ataque.

- [ ] A captura é da minha rede, com autorização
- [ ] O arquivo está guardado com acesso restrito e prazo para apagar
- [ ] Anotei quando e onde ela foi feita

> [!nao] Gravar a rede dos outros “para estudar”
>
> Uma captura leva conversas, nomes e às vezes senhas de quem não autorizou. Use o seu laboratório, ou os arquivos de exemplo publicados pelo projeto Wireshark.

> [!atencao] Scapy é didático, e lento
>
> Ler 20 mil pacotes levou 2,3 segundos. Uma rede movimentada produz isso em um instante. Para volume, filtre antes com o `tcpdump`, ou use um sensor feito para isso, como o Suricata do [laboratório de defesa](/conceitos/laboratorio-de-defesa).
