> [!definicao]
>
> **Recuperar** um Droplet é voltar a entrar nele, ou ao menos salvar os arquivos, quando o SSH não responde. Há três portas de emergência, e cada uma serve para um defeito.

> [!analogia] Trancado para fora de casa
>
> Primeiro, tente a **porta da frente** com calma: às vezes era a chave errada. Depois, a **porta dos fundos**. Não deu? Chame o **chaveiro**, que troca a fechadura. E, em último caso, os **bombeiros** entram pela janela e tiram o que importa.

```animacao
trancado-para-fora-digitalocean
```

## Primeiro, descubra o defeito

| O que aparece | Provável causa | Tente |
| --- | --- | --- |
| `Permission denied` | O servidor respondeu; chave ou usuário errado | [Conferir a chave](/conceitos/chaves-ssh-na-digitalocean) |
| `Connection refused` | Máquina ligada, SSH parado | Recovery Console |
| `Connection timed out` | Firewall, rede ou máquina desligada | Ver o estado e o [firewall](/conceitos/cloud-firewalls) |

```bash
doctl compute droplet get web-1 --format Status,PublicIPv4
doctl compute firewall list-by-droplet <id-do-droplet>
ssh -v ana@203.0.113.10
```

Um clássico: seu IP de casa mudou, e a regra do firewall aceitava só o antigo.

## As três portas

| Porta | Precisa de rede? | Precisa de senha? | Para |
| --- | --- | --- | --- |
| **Droplet Console** (botão *Web Console*) | Sim, porta do SSH aberta | Não | Dia a dia, sem chave por perto |
| **Recovery Console** | Não | **Sim** | Rede ou SSH quebrados |
| **Recovery ISO** | Não | Não | Disco corrompido, sistema que não liga |

## Porta 2: Recovery Console

1. Na página do Droplet, aba **Settings**, use **Reset root password**. Uma senha temporária chega por e-mail, e o servidor reinicia.
2. Na mesma aba, em **Recovery console**, abra o console.
3. Entre como `root`, troque a senha e desfaça o estrago.

```bash
# o que o SSH reclama?
sshd -t
systemctl status ssh
journalctl -u ssh -n 50

# o firewall de dentro bloqueou?
ufw status
ufw allow 22/tcp
```

O console é lento, e colar texto pode falhar. Use só para religar o SSH, e siga por ele. O reset de senha não vale para AlmaLinux, Rocky Linux e Fedora.

## Porta 3: Recovery ISO

O Droplet liga por um **sistema de socorro**, com o seu disco parado ao lado. Desligue o Droplet, vá em **Settings**, **Recovery mode**, escolha **Boot from Recovery ISO** e ligue de novo. O menu permite:

- verificar o disco com `fsck`;
- montar o disco e copiar os arquivos para fora;
- entrar no sistema original e consertar a configuração.

No fim, volte para **Boot from Hard Drive**. Muita gente esquece.

## Disco cheio parece rede quebrada

Com o disco em 100%, o SSH aceita e trava, o banco para e o site some. Pelo console:

```bash
df -h
sudo du -xh / --max-depth=2 2>/dev/null | sort -h | tail -n 15
sudo journalctl --vacuum-size=200M
```

> [!sim] A quarta porta
>
> Se o servidor nasceu de uma receita, crie outro e destrua o doente. Recuperar é para quem não tem receita.

> [!nao] Reiniciar cinco vezes seguidas
>
> Se o disco está com defeito, cada reinício pode piorar. Reinicie uma vez. Não voltou? Console.

> [!atencao] O servidor invadido não se conserta
>
> Se a DigitalOcean cortou a rede por ataque saindo dele, trate como invadido: salve os **dados**, e não os programas, e monte outro do zero. O roteiro está em [auditoria e incidentes](/conceitos/auditoria-e-incidentes-na-digitalocean).
