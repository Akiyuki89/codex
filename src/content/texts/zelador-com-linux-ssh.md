> [!definicao]
>
> **Endurecer** o SSH é tirar dele tudo o que você não usa: senha, root, repasse de tela, repasse de chaves. O risco da operação é conhecido de todo administrador: errar uma linha e **ficar do lado de fora** do próprio servidor.

> [!analogia] A chave nova da casa
>
> O chaveiro trocou a fechadura. Antes de bater a porta, você faz três coisas: **testa a chave com a porta aberta**, deixa alguém do lado de dentro e só então fecha. Quem bate a porta primeiro descobre na calçada que a chave não gira.

```animacao
chave-nova-da-casa-linux
```

## As regras

```text ssh/10-zelador.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
AuthenticationMethods publickey
AllowGroups administradores
MaxAuthTries 3
LoginGraceTime 20
X11Forwarding no
AllowAgentForwarding no
ClientAliveInterval 300
ClientAliveCountMax 2
```

| Linha | O que evita |
| --- | --- |
| `PasswordAuthentication no` | Robôs que testam senhas dia e noite |
| `KbdInteractiveAuthentication no` | A senha entrando por outra porta |
| `PermitRootLogin no` | Um acesso total sem saber de quem foi |
| `AllowGroups administradores` | O usuário de um programa ganhar um terminal |
| `ClientAliveInterval 300` | Sessão esquecida num café |

O nome começa com `10-` por um motivo. O `sshd` usa o **primeiro** valor que encontra. Muitos servidores de nuvem trazem um `50-cloud-init.conf` que liga a senha. Se o seu arquivo se chamasse `99-…`, ele seria lido depois e **não valeria nada**, sem erro algum.

## A troca com rede de proteção

```bash passos/20-ssh.sh
# shellcheck shell=bash
getent group administradores >/dev/null || { groupadd administradores; mudou "grupo administradores"; }
if ! id "$ADMIN" &>/dev/null; then
  useradd --create-home --shell /bin/bash --groups administradores "$ADMIN"
  mudou "usuário $ADMIN"
fi

[[ -s chaves/$ADMIN.pub ]] || { echo "Falta chaves/$ADMIN.pub: sem ela, ninguém entraria depois."; exit 1; }
install -d -m 700 -o "$ADMIN" -g "$ADMIN" "/home/$ADMIN/.ssh"
if colocar 600 "chaves/$ADMIN.pub" "/home/$ADMIN/.ssh/authorized_keys"; then
  chown "$ADMIN:" "/home/$ADMIN/.ssh/authorized_keys"
fi

regras_ssh=/etc/ssh/sshd_config.d/10-zelador.conf
if colocar 644 ssh/10-zelador.conf "$regras_ssh"; then
  if ! sshd -t; then
    rm "$regras_ssh"
    echo "O sshd recusou as regras novas. Voltamos às antigas."; exit 1
  fi
  # A corda de segurança: sem confirmação em cinco minutos, a porta volta a ser como era.
  systemctl stop zelador-ssh-volta.timer 2>/dev/null || true
  systemd-run -q --unit=zelador-ssh-volta --on-active="${ESPERA_SSH:-5min}" \
    /bin/sh -c "rm -f $regras_ssh && systemctl reload ssh"
  systemctl reload ssh
  echo "  Abra OUTRO terminal, entre como $ADMIN e rode, como root: systemctl stop zelador-ssh-volta.timer"
fi
```

São três proteções, na ordem em que aparecem:

1. **Chave primeiro.** Sem `chaves/ana.pub`, o script para antes de mexer na porta.
2. **Conferir antes de valer.** `sshd -t` lê as regras e aponta erros. Com erro, o arquivo novo sai e nada muda.
3. **A corda.** `systemd-run --on-active=5min` agenda a volta às regras antigas. Você abre **outro** terminal, entra com a chave e cancela a volta.

A terceira cobre o que as outras não veem: regras corretas que trancam **você**. Um grupo digitado errado passa no `sshd -t`. A corda não precisa entender o motivo. Se ninguém confirmou em cinco minutos, ela desfaz.

```bash
# em outro terminal, sem fechar o primeiro
ssh -i ~/.ssh/ana ana@servidor
# deu certo? de volta ao primeiro terminal, como root:
systemctl stop zelador-ssh-volta.timer
```

O `reload` não derruba quem já está conectado. O primeiro terminal continua aberto durante a troca inteira.

## A prova

No teste, a usuária tinha uma senha válida. Entrar com a chave funcionou. Com a senha certa, **não**. Encurtamos a corda para dois segundos, não confirmamos, e a configuração voltou sozinha.

| Tentativa | Resultado |
| --- | --- |
| Ana, com a chave | Entra |
| Ana, com a senha certa | Negado |
| Root, com a mesma chave | Negado |
| Regra com erro de digitação | Desfeita, e Ana continua entrando |
| Regra certa sem confirmação | Desfeita quando o prazo vence |

O que está valendo de verdade, depois de juntar todos os arquivos, sai em:

```bash
sshd -T | grep -E 'passwordauth|permitroot|allowgroups'
```

> [!nao] Trocar a porta 22 e achar que resolveu
>
> Mudar para 2222 diminui o barulho no diário e não protege quem usa senha fraca. É aceitável como limpeza. Como defesa, conta quase nada.

> [!atencao] O que ainda falta na entrada
>
> A chave da Ana precisa de senha própria, e a máquina dela, de disco criptografado. O [firewall](/conceitos/firewall-no-linux) ficou de fora porque depende da sua rede: libere 22, 80 e 443, e feche o resto. O mural escuta só em `127.0.0.1` e espera um [Nginx](/conceitos/nginx-como-proxy-reverso) na frente, com HTTPS.
