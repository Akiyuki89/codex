> [!definicao]
>
> **Porta** é o número que diz a qual programa de uma máquina a conversa se destina. Vai de 0 a 65535. As de 0 a 1023 são reservadas para serviços conhecidos. O número é uma **convenção**: qualquer programa pode atender em qualquer porta.

> [!analogia] O painel do elevador do hospital
>
> Térreo, recepção. Terceiro, maternidade. Subsolo, lavanderia. Quem trabalha ali sabe de cor. Alguns botões pedem crachá, e não é por mistério: visita não tem o que fazer no centro cirúrgico.

```animacao
painel-do-elevador
```

## A tabela

**Exposta?** quer dizer: faz sentido qualquer pessoa da internet alcançar?

| Porta | Serviço | Exposta? | Observação |
| --- | --- | --- | --- |
| 20, 21 | FTP | não | sem cifra; use SFTP |
| 22 | SSH, SFTP | evite | só chave, e origem limitada |
| 23 | Telnet | **nunca** | sem cifra, alvo de botnets |
| 25 | SMTP entre servidores | servidor de e-mail | bloqueie a saída das estações |
| 53 | DNS | só servidor público de DNS | não responda a todos como resolvedor |
| 67, 68 udp | DHCP | não | rede local |
| 80 | HTTP | sim | só para redirecionar ao 443 |
| 88 | Kerberos | não | controlador de domínio |
| 110, 143 | POP3, IMAP | não | use 995 e 993 |
| 123 udp | NTP | não | relógio |
| 135, 139, 445 | RPC, NetBIOS, SMB | **nunca** | arquivos do Windows |
| 161 udp | SNMP | não | use a versão 3 |
| 389, 636 | LDAP, LDAPS | não | diretório |
| 443 | HTTPS, HTTP/3 em udp | sim | a porta da frente |
| 465, 587 | envio de e-mail | servidor de e-mail | com autenticação |
| 514 udp, 6514 | syslog, syslog com TLS | não | registros |
| 853 | DNS sobre TLS | depende | cifrado |
| 1433 | SQL Server | **nunca** | |
| 1521 | Oracle | **nunca** | |
| 1883, 8883 | MQTT, MQTT com TLS | evite a primeira | [veja MQTT](/conceitos/mqtt-e-bluetooth-riscos-e-protecao) |
| 2049 | NFS | não | arquivos do Linux |
| 2375 | Docker sem TLS | **nunca** | quem alcança manda na máquina |
| 3306 | MySQL, MariaDB | **nunca** | |
| 3389 | RDP | **nunca** direto | por VPN ou portal, com segundo fator |
| 5432 | PostgreSQL | **nunca** | |
| 5900 | VNC | não | tela remota |
| 5985, 5986 | WinRM | não | administração do Windows |
| 6379 | Redis | **nunca** | muitas vezes sem senha |
| 6443 | API do Kubernetes | limite a origem | |
| 8080, 8443 | web alternativa | depende | painéis esquecidos moram aqui |
| 9200 | Elasticsearch, OpenSearch | **nunca** | |
| 11211 | Memcached | **nunca** | |
| 27017 | MongoDB | **nunca** | |
| 502 | Modbus | **nunca** | [indústria](/conceitos/scada-e-clp-quando-o-ataque-mexe-no-mundo) |

Tudo sem indicação é TCP.

## O Linux já traz uma lista

```bash
grep -wE '^(ssh|https|ldaps|ms-sql-s|postgresql|redis)' /etc/services
```

```text saída
ssh  22/tcp  # SSH Remote Login Protocol
https  443/tcp  # http protocol over TLS/SSL
https  443/udp  # HTTP/3
ldaps  636/tcp  # LDAP over SSL
ldaps  636/udp
ms-sql-s  1433/tcp  # Microsoft SQL Server
postgresql  5432/tcp  postgres  # PostgreSQL Database
redis  6379/tcp
```

É de onde o Nmap e o `ss` tiram nomes parecidos. A lista oficial é mantida pela IANA.

## Conferir a sua

Cole aqui o que o seu inventário encontrou visto **de fora**:

```text abertas.txt
80
443
22
3389
6379
8443
31337
```

```py julga.py
NUNCA = {23: "Telnet", 445: "SMB", 1433: "SQL Server", 2375: "Docker", 3306: "MySQL", 3389: "RDP",
         5432: "PostgreSQL", 6379: "Redis", 9200: "Elasticsearch", 27017: "MongoDB"}
CUIDADO = {21: "FTP", 22: "SSH", 5900: "VNC", 8080: "web alternativa", 8443: "web alternativa"}
ESPERADAS = {80, 443}

for porta in sorted(int(l) for l in open("abertas.txt") if l.strip()):
    if porta in ESPERADAS:
        print(f"{porta:>6}  ok")
    elif porta in NUNCA:
        print(f"{porta:>6}  FECHAR AGORA: {NUNCA[porta]}")
    elif porta in CUIDADO:
        print(f"{porta:>6}  justificar e limitar a origem: {CUIDADO[porta]}")
    else:
        print(f"{porta:>6}  desconhecida: descobrir que programa atende e quem é o dono")
```

O resultado:

```text saída
    22  justificar e limitar a origem: SSH
    80  ok
   443  ok
  3389  FECHAR AGORA: RDP
  6379  FECHAR AGORA: Redis
  8443  justificar e limitar a origem: web alternativa
 31337  desconhecida: descobrir que programa atende e quem é o dono
```

## Três enganos

**“Mudei o SSH para a 2222, estou seguro.”** Diminui o barulho nos registros e não protege. Quem varre todas as portas acha em minutos.

**“A porta está fechada no servidor.”** E na nuvem, no roteador e no IPv6? Teste de fora, nas duas famílias.

**“É só uma porta de saída.”** Saída também importa. Um servidor de banco não precisa navegar. Limitar o que ele alcança atrapalha quem quiser levar os dados.

- [ ] Lista de portas esperadas por servidor, escrita.
- [ ] Comparação mensal, de fora e de dentro.
- [ ] Bloqueio por padrão, com exceção anotada e dono.

> [!nao] Costume, e não lei
>
> A tabela traz o uso mais comum. Produtos diferentes escolhem números diferentes, e o seu ambiente pode ter razões próprias.

> [!atencao] Imprima só as suas
>
> De trinta linhas, a escola usa seis. Um cartão com essas seis, ao lado do rack, é consultado todo dia.

## Fontes

- [IANA: registro de portas e serviços](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml)
- [Microsoft: portas usadas pelo Windows](https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements)
