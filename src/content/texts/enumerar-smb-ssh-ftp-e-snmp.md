> [!definicao]
>
> **Enumerar** um serviço é descobrir o que ele conta a quem pergunta. **SMB** compartilha pastas, **SSH** dá acesso ao terminal, **FTP** transfere arquivos e **SNMP** informa o estado de equipamentos.

> [!analogia] Os quatro porteiros do prédio antigo
>
> O primeiro diz quem mora em cada andar. O segundo só pergunta a senha, mas aceita três tipos de chave, uma delas enferrujada. O terceiro grita a sua senha pelo corredor. O quarto entrega a planta do prédio a quem disser “bom dia”.

```animacao
quatro-porteiros
```

## O que cada um entrega

| Serviço | Conta a um estranho | Conserto principal |
| --- | --- | --- |
| SMB (445) | pastas, às vezes usuários e arquivos | sem convidado, sem SMB 1, assinatura |
| SSH (22) | versão e o que aceita | só chave, sem root |
| FTP (21) | senha e conteúdo em claro | trocar por SFTP |
| SNMP (161/UDP) | modelo, rotas, redes, processos | versão 3, ou desligar |

## Leia a sua configuração

De fora, a enumeração adivinha. De dentro, está escrito. Três arquivos de exemplo, com problemas:

```ini smb.conf
[global]
map to guest = Bad User
server min protocol = NT1

[secretaria]
path = /dados/secretaria
valid users = @secretaria

[publico]
path = /dados/publico
guest ok = yes
writable = yes
```

```text vsftpd.conf
listen=YES
anonymous_enable=YES
ssl_enable=NO
```

```text snmpd.conf
rocommunity public
rwcommunity escola2019 10.66.0.0/16
```

```py auditor.py
import configparser

achados = []
c = configparser.ConfigParser(strict=False)
c.read("smb.conf")
if c["global"].get("server min protocol", "SMB2").upper() in ("NT1", "CORE", "LANMAN1", "LANMAN2"):
    achados.append(("SMB", "GRAVE", "aceita SMB 1", "server min protocol = SMB3"))
for s in c.sections():
    if c[s].get("guest ok", "no").lower() == "yes":
        grave = c[s].get("writable", "no").lower() == "yes"
        achados.append(("SMB", "GRAVE" if grave else "olhar", f"[{s}] aberta a convidado" + (", com escrita" if grave else ""), "guest ok = no"))

ftp = dict(l.split("=") for l in open("vsftpd.conf").read().split())
if ftp.get("anonymous_enable") == "YES":
    achados.append(("FTP", "GRAVE", "entra sem senha", "anonymous_enable=NO"))
if ftp.get("ssl_enable") != "YES":
    achados.append(("FTP", "GRAVE", "senha viaja em claro", "trocar por SFTP"))

for l in open("snmpd.conf"):
    p = l.split()
    if p and p[0] in ("rocommunity", "rwcommunity"):
        achados.append(("SNMP", "GRAVE" if p[0][1] == "w" or p[1] in ("public", "private") else "olhar",
                        f"{'escrita' if p[0][1] == 'w' else 'leitura'} com palavra simples", "SNMPv3 com authPriv"))
for a in achados:
    print(f"{a[0]:<5}{a[1]:<6} {a[2]:<41} -> {a[3]}")
```

O resultado:

```text saída
SMB  GRAVE  aceita SMB 1                              -> server min protocol = SMB3
SMB  GRAVE  [publico] aberta a convidado, com escrita -> guest ok = no
FTP  GRAVE  entra sem senha                           -> anonymous_enable=NO
FTP  GRAVE  senha viaja em claro                      -> trocar por SFTP
SNMP GRAVE  leitura com palavra simples               -> SNMPv3 com authPriv
SNMP GRAVE  escrita com palavra simples               -> SNMPv3 com authPriv
```

A pasta `publico` com escrita para convidado é a pior das seis. É onde um *ransomware* escreve primeiro, e onde alguém deixa um arquivo com nome tentador.

## SSH: pergunte a ele mesmo

O `sshd -T` mostra a configuração **que vale**, com os padrões e as inclusões já resolvidos. Ler só o arquivo engana:

```bash
sshd -T -f sshd_config | grep -E '^(permitrootlogin|passwordauthentication|maxauthtries|x11forwarding) '
```

```text saída
maxauthtries 6
permitrootlogin yes
passwordauthentication yes
x11forwarding yes
```

`passwordauthentication yes` nem estava no arquivo. É o **padrão**. Para um servidor da escola:

```text
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
X11Forwarding no
AllowGroups administradores
```

Teste com `sshd -t` e mantenha uma sessão aberta ao recarregar. Trancar-se do lado de fora é um clássico.

## SNMP, o que ninguém olha

Vem ligado em impressoras, switches e nobreaks. Nas versões 1 e 2c, a “senha” é uma palavra que viaja em claro, e a de fábrica é `public`. Com ela se lê o nome do equipamento, as redes que ele conhece e, em servidores, a **lista de processos com argumentos**, que às vezes trazem senhas.

- não usa? Desligue;
- usa para monitorar? Versão 3 com autenticação e cifra;
- o equipamento só tem a 2c? Leitura apenas, palavra longa e acesso só do servidor de monitoramento.

## Quem deveria alcançar

Nenhum dos quatro tem motivo para falar com a internet. E a rede dos alunos não precisa falar SSH nem SNMP com servidor nenhum.

| Sinal | Quer dizer |
| --- | --- |
| muitas pastas SMB abertas em sequência | alguém mapeando |
| evento 5140 com usuário convidado | acesso anônimo |
| SNMP vindo de estação comum | reconhecimento interno |
| SSH de máquina para máquina, em cadeia | [movimentação lateral](/conceitos/movimentacao-lateral-o-conceito) |
| qualquer FTP | sistema antigo a aposentar |

## Checklist

- [ ] SMB 1 desligado em tudo, inclusive no equipamento de rede.
- [ ] Nenhuma pasta com convidado.
- [ ] SSH só com chave.
- [ ] FTP substituído.
- [ ] SNMP inventariado, um por um.
- [ ] Firewall: só quem precisa.

> [!nao] Arquivos de exemplo
>
> O auditor leu configurações escritas para o artigo. Só o SSH existe de verdade neste laboratório, e nenhum dos serviços foi consultado pela rede.

> [!atencao] Comece pela impressora
>
> Abra a página de administração dela e procure SNMP. Se estiver com `public`, você achou o conserto mais fácil do mês.

## Fontes

- [Microsoft: segurança do SMB](https://learn.microsoft.com/en-us/windows-server/storage/file-server/smb-security)
- [Manual do sshd_config](https://man.openbsd.org/sshd_config)
- [CISA: riscos do SNMP](https://www.cisa.gov/news-events/alerts/2017/06/05/reducing-risk-snmp-abuse)
