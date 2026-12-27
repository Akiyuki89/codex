> [!definicao]
>
> O Ansible não inventa uma conexão própria: ele chama o programa **`ssh`** da sua máquina. Tudo o que você já sabe de [SSH](/conceitos/ssh) vale aqui, como chaves, `~/.ssh/config` e agente.

> [!analogia] Visita a um condomínio
>
> Você mostra o **documento** (a sua chave). Antes, confere se a casa é mesmo aquela, pela **foto da fachada** que recebeu (o *known_hosts*). Se a casa fica no fundo, passa primeiro pela **portaria** (o *bastion*). E, como vai entrar várias vezes, pede para **deixar o portão encostado** (o *ControlPersist*).

```animacao
visita-ao-condominio-ansible
```

## A sua chave

Crie o par e copie a parte **pública** para o servidor:

```bash
ssh-keygen -t ed25519 -C "ansible"
ssh-copy-id chef@web1
```

A parte privada nunca sai da sua máquina. Se ela tem senha, e deveria ter, guarde-a na memória com o **agente**:

```bash
eval "$(ssh-agent)"
ssh-add ~/.ssh/id_ed25519
```

Você digita a senha uma vez. Sem o agente, o Ansible pararia para pedi-la em cada servidor.

## A fachada da casa

Na primeira visita, o SSH não conhece o servidor. Num terminal, ele pergunta “confia?”. O Ansible não deve responder por você, então falha:

```bash
ansible web1 -m ansible.builtin.ping < /dev/null
```

```text
web1 | UNREACHABLE! => {
    "changed": false,
    "msg": "Task failed: Failed to connect to the host via ssh: Host key verification failed.",
    "unreachable": true
}
```

O jeito certo é **apresentar** os servidores antes:

```bash
ssh-keyscan -q -t ed25519 web1 web2 db1 >> ~/.ssh/known_hosts
ansible web1 -m ansible.builtin.ping --one-line 2> /dev/null
```

```text
web1 | SUCCESS => {"ansible_facts": {"discovered_interpreter_python": "/usr/bin/python3.13"},"changed": false,"ping": "pong"}
```

> [!nao] Não desligue a conferência
>
> Muito tutorial manda pôr `host_key_checking = False`. Isso aceita **qualquer** máquina que responda naquele endereço, inclusive a de um impostor. O `ssh-keyscan` também confia no que vier, então rode-o uma vez, numa rede confiável, e guarde o arquivo. Na nuvem, dá para ler a impressão digital da chave no console da máquina.

## Atravessar a portaria

O `db1` está numa rede privada, e só o `web1` consegue alcançá-lo. O `web1` vira a portaria, o ***bastion***. Diga isso no inventário:

```yaml inventario.yml
web:
  hosts:
    web1:
    web2:
banco:
  hosts:
    db1:
  vars:
    ansible_ssh_common_args: -o ProxyJump=chef@web1
```

```bash
ansible db1 -m ansible.builtin.command -a "printenv SSH_CONNECTION"
getent hosts web1
```

```text
db1 | CHANGED | rc=0 >>
172.19.0.6 48480 172.19.0.3 22
172.19.0.6      web1
```

O primeiro endereço é de quem o `db1` viu chegar: o `web1`, e não a sua máquina. A sua chave não fica gravada na portaria, só passa por ela.

Se preferir, escreva o mesmo no `~/.ssh/config`. O Ansible lê esse arquivo, e o seu `ssh` de todo dia também aproveita:

```text
Host db1
  ProxyJump chef@web1
```

## O portão encostado

Abrir uma conexão SSH custa tempo, e um playbook faz isso em cada tarefa. O **ControlPersist** deixa a conexão aberta por um tempo, e as tarefas seguintes entram por ela. Já vem ligado, com 60 segundos. Para playbooks longos, aumente:

```text
[ssh_connection]
ssh_args = -C -o ControlMaster=auto -o ControlPersist=300s
```

## Outros meios de chegar

Quem faz a conexão é um **plugin**, escolhido por `ansible_connection`:

| Plugin | Para |
| --- | --- |
| `ssh` | O padrão, para Linux e macOS |
| `local` | A própria máquina, sem rede |
| `community.docker.docker` | Dentro de um contêiner, sem SSH |
| `psrp` e `winrm` | [Windows](/conceitos/windows-com-ansible) |
| `ansible.netcommon.network_cli` | [Roteadores e switches](/conceitos/redes-com-ansible) |

## Não conectou?

Tire o Ansible do meio e teste com o SSH puro:

```bash
ssh -v chef@web1
```

Se o SSH puro falha, o problema é de rede, chave ou usuário. Se funciona, compare com o que o Ansible está usando, em `ansible web1 -m ansible.builtin.ping -vvv`.

> [!atencao] A impressão digital mudou
>
> “*REMOTE HOST IDENTIFICATION HAS CHANGED*” quer dizer que a fachada não é a da foto. Se você **recriou** o servidor, é esperado: apague a linha antiga com `ssh-keygen -R web1` e apresente de novo. Se ninguém recriou nada, pare e descubra o motivo antes de entrar.
