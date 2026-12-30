> [!definicao]
>
> O **Nmap** é um programa que pergunta a cada porta de uma máquina se há alguém atendendo. Aqui ele aparece em um papel só: **inventário do que é seu**. O resto da página são os comandos que respondem “por que não conecta?”.

> [!analogia] A volta do zelador ao fim da tarde
>
> Ele passa pelo próprio prédio empurrando cada porta: esta abre, esta está trancada, nesta ninguém responde. Anota na prancheta e compara com ontem. No prédio vizinho ele não empurra nada, porque ali não é o zelador.

```animacao
volta-do-zelador
```

:::perigo
Aponte estes comandos para `127.0.0.1`, para o seu laboratório ou para o que uma [autorização por escrito](/conceitos/autorizacao-por-escrito) cobrir. Varrer a rede dos outros pode ser crime e dispara alarmes de verdade.
:::

## Nmap: inventário

| Quero | Comando |
| --- | --- |
| portas comuns desta máquina | `nmap 127.0.0.1` |
| portas escolhidas | `nmap -p 22,80,443 127.0.0.1` |
| todas as portas | `nmap -p- 127.0.0.1` |
| que programa e versão atende | `nmap -sV -p 80 127.0.0.1` |
| só quais máquinas do laboratório respondem | `nmap -sn 10.66.0.0/24` |
| guardar para comparar depois | `nmap -oN hoje.txt 127.0.0.1` |
| comparar dois dias | `ndiff ontem.xml hoje.xml` (com `-oX`) |

Subi dois serviços de teste e pedi três portas:

```bash
nmap -p 22,8080,9090 127.0.0.1
```

```text saída
Nmap scan report for localhost (127.0.0.1)
Host is up (0.000047s latency).
PORT     STATE  SERVICE
22/tcp   closed ssh
8080/tcp open   http-proxy
9090/tcp open   zeus-admin
```

Os três estados que importam:

| Estado | Quer dizer | Se eu não esperava |
| --- | --- | --- |
| `open` | há programa atendendo | descubra qual, com `ss` |
| `closed` | a máquina respondeu que ali não há ninguém | normal |
| `filtered` | silêncio. Um firewall pode estar descartando | normal visto de fora |

A coluna `SERVICE` é um **palpite pelo número**, e não uma identificação. A 9090 aparece com o nome de outro programa, e quem atende ali é um servidor Python.

## Quem está escutando aqui dentro

```bash
ss -ltnp
```

```text saída
LISTEN 127.0.0.1:8080 users:(("python3",pid=12876,fd=3))
LISTEN 0.0.0.0:9090 users:(("python3",pid=12877,fd=3))
```

`-l` escutando, `-t` TCP, `-n` números, `-p` programa. Troque o `t` por `u` para UDP. Leia o endereço:

- `127.0.0.1:8080` só atende **esta** máquina;
- `0.0.0.0:9090` atende **qualquer** interface. Era para ser assim?

O Nmap viu as duas abertas porque perguntou de dentro. De outra máquina, a 8080 estaria fechada. Por isso se olha dos dois lados.

## Endereços e rotas

| Quero | Linux | Windows |
| --- | --- | --- |
| meus endereços | `ip -br address` | `ipconfig /all` |
| por onde sai | `ip route get 1.1.1.1` | `route print` |
| vizinhos na rede local | `ip neigh` | `arp -a` |
| conexões abertas agora | `ss -tnp` | `netstat -ano` |
| quem usa a porta 8080 | `ss -ltnp 'sport = :8080'` | `Get-NetTCPConnection -LocalPort 8080` |
| testar uma porta | `nc -vz host 443` | `Test-NetConnection host -Port 443` |

## Nomes

| Quero | Comando |
| --- | --- |
| endereço de um nome | `dig +short exemplo.com.br` |
| perguntar a outro servidor | `dig @1.1.1.1 exemplo.com.br` |
| quem recebe e-mail | `dig +short MX exemplo.com.br` |
| SPF e outros textos | `dig +short TXT exemplo.com.br` |
| o caminho desde a raiz | `dig +trace exemplo.com.br` |
| o que o sistema responde, com o arquivo `hosts` | `getent hosts exemplo.com.br` |

Se o `dig` e o `getent` discordam, há algo no `/etc/hosts` ou no cache.

## HTTP e TLS

| Quero | Comando |
| --- | --- |
| só os cabeçalhos | `curl -sI https://site` |
| quanto demorou cada etapa | `curl -s -o /dev/null -w '%{time_connect} %{time_starttransfer}\n' https://site` |
| testar antes de mudar o DNS | `curl --resolve site:443:10.0.0.5 https://site` |
| validade do certificado | `openssl s_client -connect site:443 -servername site </dev/null 2>/dev/null \| openssl x509 -noout -dates` |

## Olhar os pacotes

| Quero | Comando |
| --- | --- |
| uma porta | `tcpdump -ni eth0 port 443` |
| uma máquina | `tcpdump -ni eth0 host 10.0.0.5` |
| só inícios de conexão | `tcpdump -ni eth0 'tcp[tcpflags] & tcp-syn != 0'` |
| gravar com limite | `tcpdump -ni eth0 -c 1000 -w amostra.pcap` |

## “Não conecta”: a ordem

1. O **nome** vira endereço? `getent hosts`
2. Existe **rota**? `ip route get`
3. A **porta** atende? `nc -vz`
   - *recusada*: chegou lá, e ninguém escuta;
   - *esgotou o tempo*: alguém no caminho descarta;
4. O **TLS** fecha? `openssl s_client`
5. A **aplicação** responde? `curl -v`

Pare no primeiro que falhar. É ali.

- [ ] Uma varredura por mês da sua própria rede, guardada.
- [ ] Porta nova tem explicação e dono.
- [ ] Nada escutando em `0.0.0.0` sem motivo.

> [!nao] O que rodei
>
> `nmap` e `ss` rodaram em um contêiner, contra ele mesmo. As linhas do Windows vêm da documentação da Microsoft.

> [!atencao] Compare, não memorize
>
> O valor está na diferença entre ontem e hoje. Uma porta 3389 que apareceu no fim de semana diz mais que a lista inteira.

## Fontes

- [Nmap: guia de referência](https://nmap.org/book/man.html)
- [ss(8), manual do Linux](https://man7.org/linux/man-pages/man8/ss.8.html)
