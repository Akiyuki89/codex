> [!definicao]
>
> Um **log** é o registro, linha a linha, do que o sistema fez, com data e hora. Para o dia a dia, ele ajuda a [achar defeitos](/conceitos/logs-no-linux). Para a segurança, ele responde a três perguntas: **quem entrou**, **o que fez** e **desde quando**.

> [!analogia] O diário de bordo do navio
>
> O capitão anota tudo no **diário de bordo**: hora, rumo, vento, quem ficou no leme. Em dia calmo, ninguém lê. Quando o navio encalha, o diário vale mais que a memória de dez marinheiros. Por isso ele é escrito a **caneta**, na hora. E os navios sérios mandam uma cópia para terra, porque o diário também afunda.

```animacao
diario-de-bordo-cy
```

## Onde olhar

| O que | Onde |
| --- | --- |
| Quase tudo, em sistemas com systemd | `journalctl` |
| Entradas, sudo e troca de senha | `/var/log/auth.log` no Ubuntu e no Debian, `/var/log/secure` no Red Hat e no Fedora |
| Quem entrou por último | `last`, e `lastb` para as falhas |
| Quem mexeu em um arquivo | O [auditd](/conceitos/auditoria-e-fail2ban), se você ligou |
| Cada programa | `/var/log/nginx`, `/var/log/postgresql` e assim por diante |

## Ler três histórias

Em uma máquina de teste, erramos a senha da Ana, tentamos um usuário que não existe e depois entramos direito. O servidor de SSH escreveu:

```text
Failed password for ana from 127.0.0.1 port 56612 ssh2
Invalid user estagiario from 127.0.0.1 port 45250
Failed password for invalid user estagiario from 127.0.0.1 port 45250 ssh2
Accepted password for ana from 127.0.0.1 port 45262 ssh2
```

- **`Failed password`**: a conta existe, e a senha não serviu.
- **`Invalid user`**: nem a conta existe. Costuma ser um robô testando nomes.
- **`Accepted password`**: entrou, e com **senha**. Se a sua regra é só chave, esta linha já é um alarme.

## O que procurar

Qualquer servidor na internet recebe tentativas o dia inteiro. Uma falha não diz nada. O **desenho** diz:

| Desenho | O que pode ser |
| --- | --- |
| Muitas falhas na mesma conta | Alguém insistindo em uma senha |
| Uma falha em cada uma de cem contas | A mesma senha testada em todo mundo |
| Muitas falhas e depois um **acerto** | Conseguiram. Trate como incidente |
| Acerto de um país ou horário fora do comum | Conta emprestada ou tomada |
| Buraco de horas sem nenhuma linha | Log apagado, ou serviço parado |

Três consultas para começar:

```bash
# quem entrou, e de onde
sudo journalctl -u ssh --since "7 days ago" | grep Accepted

# os endereços que mais falharam
sudo journalctl -u ssh --since today | grep "Failed password" \
  | grep -oE 'from [0-9a-f.:]+' | sort | uniq -c | sort -rn | head

# as recusas e os usos do sudo
sudo journalctl _COMM=sudo --since "7 days ago"
```

## Um log que sobrevive

Quem domina a máquina como root pode apagar o que ela anotou. Três cuidados resolvem:

1. **Cópia para fora**, na hora em que a linha nasce. Pode ser um servidor de logs ou um **SIEM**, o sistema que reúne e cruza os registros de todas as máquinas. O invasor não alcança o que já saiu.
2. **Relógio certo.** Com cada máquina em uma hora, ninguém monta a história. O Ubuntu 26.04 usa o `chrony` para isso. Confira com `timedatectl`.
3. **Prazo.** Invasões costumam ser descobertas tarde. Guardar só uma semana quase nunca basta. Defina quantos meses e confira o espaço.

## O que nunca escrever

Senha, número de cartão, *token* de acesso e o corpo inteiro das requisições. O log é lido por muita gente e copiado para vários lugares. Um segredo nele é um segredo perdido.

> [!nao] Só olhar o log depois do problema
>
> Sem conhecer o dia normal, tudo parece estranho. Leia dez minutos por semana em um dia tranquilo. É assim que se aprende o que é barulho.

> [!atencao] A falha também é informação sua
>
> Às vezes a pessoa digita a **senha** no campo do nome, e o log guarda `Invalid user` seguido da senha dela. É mais um motivo para proteger o arquivo: ele fica com `640`, só para o root e o grupo `adm`.
