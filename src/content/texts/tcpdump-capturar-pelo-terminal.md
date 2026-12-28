> [!definicao]
>
> O **tcpdump** captura pacotes pelo terminal. Ele é pequeno, existe em quase todo Linux e grava no mesmo formato do Wireshark. O uso mais comum é este par: **capturar no servidor, analisar no seu computador**.

> [!analogia] A câmera da garagem
>
> A câmera da garagem grava em **rodízio**: quando o disco enche, apaga o dia mais velho. O porteiro não assiste a tudo. Quando some uma bicicleta, ele procura só o trecho das 14h, só o **portão B**. E, se a gravação for para a polícia, ele anota quem copiou e **lacra** a cópia. O tcpdump sabe fazer os três: rodízio, filtro e uma cópia que dá para conferir.

```animacao
camera-da-garagem-cy
```

## Capturar e ler

```bash
sudo tcpdump -ni eth0 -c 10 -w caso.pcap 'host 10.20.30.10 and tcp port 80'
```

```text
tcpdump: listening on eth0, link-type EN10MB (Ethernet), snapshot length 262144 bytes
10 packets captured
10 packets received by filter
0 packets dropped by kernel
```

| Pedaço | Para que serve |
| --- | --- |
| `-n` | Não troca IP por nome. Sem ele, o tcpdump **faz consultas de DNS** e suja a captura |
| `-i eth0` | Em qual placa. `any` pega todas |
| `-c 10` | Para depois de 10 pacotes |
| `-w caso.pcap` | Grava em arquivo |
| O texto entre aspas | O filtro |

A última linha merece atenção. Se `dropped by kernel` não for zero, **faltam pacotes** na gravação. Filtre mais ou capture menos.

```bash
tcpdump -nr caso.pcap 'tcp[tcpflags] & (tcp-syn|tcp-fin|tcp-rst) != 0'
```

```text
10.20.10.15.44668 > 10.20.30.10.80: Flags [S]
10.20.30.10.80 > 10.20.10.15.44668: Flags [S.]
10.20.10.15.44668 > 10.20.30.10.80: Flags [F.]
10.20.30.10.80 > 10.20.10.15.44668: Flags [F.]
```

De dez pacotes, sobraram os quatro que contam a história: abriu, foi aceito, um lado encerrou, o outro também.

## Filtros que valem decorar

| Filtro | O que pega |
| --- | --- |
| `host 10.20.30.10` | Tudo de uma máquina |
| `net 10.20.20.0/24` | Tudo de uma rede |
| `port 53` | DNS |
| `src net 10.20.30.0/24 and not dst net 10.20.0.0/16` | Servidores falando com o lado de fora |
| `port 67 or port 68` | DHCP |
| `arp` | Perguntas de “quem tem este IP?” |
| `icmp6 and ip6[40]==134` | [Anúncios de roteador IPv6](/conceitos/ipv6-para-quem-defende) |
| `not port 22` | Tira a sua própria sessão de SSH do meio |

## Gravar sem encher o disco

Problema que acontece de madrugada pede uma captura que se apaga sozinha:

```bash
sudo tcpdump -ni eth0 -s 128 -C 100 -W 10 -w plantao.pcap 'not port 22'
```

- `-C 100 -W 10`: arquivos de cerca de 100 MB, no máximo 10. O décimo primeiro apaga o primeiro.
- `-s 128`: guarda só os 128 primeiros bytes de cada pacote. Bastam para ver quem, quando e quanto, e quase não levam conteúdo.

No laboratório, baixamos um arquivo de 3 MB com `-s 128`. A gravação ficou com 39 KB, em 341 pacotes. Economiza disco **e** protege a privacidade.

## Se pode virar prova

```bash
sha256sum caso.pcap | tee caso.pcap.sha256
```

```text
81d76d523fcbac58139806e98baff6bdcc14529677eac8f492372043343057d4  caso.pcap
```

Esse resumo muda se um único byte mudar. Anote junto quem capturou, em qual máquina, com qual comando, em que horário e fuso. Trabalhe em uma **cópia**.

- [ ] Relógio da máquina certo antes de começar
- [ ] Espaço em disco conferido
- [ ] Alguém sabe que a captura está rodando, e quando ela termina
- [ ] O arquivo foi retirado do servidor e apagado de lá

> [!nao] Rodar sem filtro em um servidor movimentado, por SSH
>
> Cada linha mostrada na tela vira um pacote de SSH, que vira outra linha. Grave em arquivo e use `not port 22`.

> [!atencao] A captura acontece antes do firewall, na chegada
>
> No Linux, o tcpdump vê o pacote que **entra** antes de as regras decidirem. Se ele aparece na captura e o programa não o recebe, desconfie do firewall da própria máquina. Na **saída** é o contrário: o que o firewall barrou não aparece.
