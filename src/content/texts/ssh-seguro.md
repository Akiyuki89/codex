Todo servidor com a porta 22 aberta recebe tentativas de login o dia inteiro. Com senha desligada, elas não têm o que adivinhar.

## A configuração

Crie um arquivo separado, em vez de editar o principal:

```text /etc/ssh/sshd_config.d/00-seguro.conf
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
AllowUsers ana deploy
```

- **Senha:** desligada. Só entra quem tem chave.
- **Root:** ninguém entra direto como root. Cada um usa a própria conta e o sudo.
- **`AllowUsers`:** só estas contas. Quem não está na lista não entra, nem com chave.

> [!atencao] Vale a primeira que aparecer
>
> No SSH, a **primeira** ocorrência de uma opção vence. Imagens de nuvem costumam trazer um arquivo próprio nessa pasta, e por isso o nosso começa com `00-`.

## Aplicar sem se trancar para fora

```fluxo
Entre com a sua chave: confirme que ela funciona
sshd -t: confere a sintaxe
sshd -T: mostra o que vai valer
reload: aplica sem derrubar sessões
Nova janela: teste antes de fechar a atual
```

```bash
sudo sshd -t && echo ok
sudo sshd -T | grep -E '^(passwordauth|permitroot|allowusers)'
sudo systemctl reload ssh      # no Fedora e no RHEL, o nome é sshd
```

> [!sim] Mantenha a sessão aberta
>
> A conexão atual continua viva depois do `reload`. Se a nova falhar, é por ela que você conserta.

## Outras camadas

- **Rede:** libere a porta só para a VPN ou para os IPs da equipe.
- **Bastion:** uma única máquina exposta, e as outras só acessíveis por ela.
- **Sem porta:** serviços como o AWS Session Manager dispensam o SSH público.
- **Chaves:** uma por pessoa, com frase-senha, e removida quando a pessoa sai.
- **Certificados:** em times grandes, uma autoridade assina chaves que vencem sozinhas.

## Quem entrou?

```bash
who                                              # quem está agora
journalctl -u ssh --since today | grep Accepted  # logins que deram certo
last -n 10                                       # últimas sessões
```

No Debian 13 e no Ubuntu 26.04, o `last` não vem mais instalado. Ele está no pacote `wtmpdb`.
