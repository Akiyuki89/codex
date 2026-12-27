> [!definicao]
>
> **Menor privilégio** é dar a cada um **só o poder de que precisa**. O Ansible concentra muito poder num lugar só: quem controla a máquina de controle controla **todos** os servidores. Por isso, três perguntas: quem pode rodar, o que ficou registrado e de onde veio o código.

> [!analogia] A chave-mestra do hotel
>
> A camareira abre os quartos **do andar dela**. O gerente tem a chave-mestra, que fica num cofre, com um **caderno** de quem pegou e quando. E ninguém compra uma fechadura de um desconhecido na calçada, porque ele pode ter ficado com uma cópia.

```animacao
chave-mestra-do-hotel-ansible
```

## Um usuário só para isso

```yaml preparar-acesso.yml
- name: Criar o acesso do Ansible
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: O usuário existe, sem senha para entrar
      ansible.builtin.user:
        name: automacao
        shell: /bin/bash
        password: "*"

    - name: Só entra com esta chave, e só vindo da máquina de controle
      ansible.posix.authorized_key:
        user: automacao
        key: "{{ lookup('ansible.builtin.file', 'automacao.pub') }}"
        key_options: 'from="172.16.0.0/12",no-agent-forwarding,no-port-forwarding,no-X11-forwarding'
        exclusive: true

    - name: O sudo dele está registrado num arquivo próprio
      ansible.builtin.copy:
        content: |
          automacao ALL=(root) NOPASSWD: ALL
          Defaults:automacao log_output
        dest: /etc/sudoers.d/automacao
        owner: root
        group: root
        mode: "0440"
        validate: /usr/sbin/visudo -cf %s
```

```bash
ssh-keygen -q -t ed25519 -N "" -C automacao -f automacao
ansible-playbook preparar-acesso.yml | grep ok=
ansible web1 -u automacao --private-key automacao -b -a "whoami"
```

```text
web1                       : ok=3    changed=3    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1 | CHANGED | rc=0 >>
root
```

- **`from=`** — a chave roubada não funciona de outro endereço.
- **`password: "*"`** — não há senha que sirva.
- **`log_output`** — o `sudo` grava o que os comandos dele mostraram.

## Por que não limitar os comandos do sudo

Parece natural liberar só `systemctl` e `apt`. Com o Ansible não dá: cada módulo é um programa Python, com nome diferente a cada execução. Para o `sudo`, tudo é `/bin/sh -c …`. Liberar isso é liberar tudo.

O que funciona:

| Limite | Como |
| --- | --- |
| **Quem** roda | Permissão no Git, no CI ou no [AWX](/conceitos/awx) |
| **De onde** | `from=` na chave e regra no firewall |
| **Onde alcança** | Uma chave por ambiente: a de teste não abre produção |
| **Quando** | Aprovação antes de produção |
| **Quanto** | `become` só nas [tarefas que precisam](/conceitos/become-no-ansible) |

## O caderno de registros

Do lado de quem manda, uma linha no `ansible.cfg`:

```ini
[defaults]
log_path = /var/log/ansible/execucao.log
```

Do lado do servidor, cada módulo já se anota no diário do sistema:

```bash
ansible web1 -b -m ansible.builtin.shell -a "journalctl -o cat --no-pager | grep -m2 'Invoked with'"
```

```text
web1 | CHANGED | rc=0 >>
Invoked with name=automacao password=$REDACTED$ shell=/bin/bash state=present non_unique=False force=False remove=False create_home=True system=False
Invoked with exclusive=True key=ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIKB10Ipym2xqKOyLAO4mmbPtIv8p3PVPhUbV1/E2SdQU automacao key_options=from="172.16.0.
```

Ficam o módulo e os argumentos, com os segredos conhecidos mascarados. Para esconder um caso especial, `no_log: true`. Mande esses registros para [fora do servidor](/conceitos/logs-no-linux): o invasor apaga o que está dentro.

## Desconfie do que vem de fora

Uma role baixada da internet roda no seu servidor **como root**. Trate-a como trataria um estranho pedindo a chave-mestra:

- **Fixe a versão** no `requirements.yml`, e em repositório Git, o **commit**.
- **Leia antes.** Procure `shell`, `curl`, `get_url` e endereços estranhos.
- **Confira se não mudou** depois de instalada:

```bash
ansible-galaxy collection verify ansible.posix:2.2.2 -p ./collections 2>&1 | tail -3
```

O `verify` compara o que está no disco com o que a loja publicou. Para uma garantia mais forte, há a verificação de **assinatura**, com `--keyring`, que prova quem publicou.

- **Confira o que baixa**, com [`checksum`](/conceitos/downloads-com-ansible).
- **Espelhe** o essencial numa loja interna, se a empresa for grande.

## Proteja a máquina de controle

Ela é o alvo mais valioso da rede. Disco cifrado, acesso com segundo fator, poucas pessoas, atualizações em dia e chaves SSH **com senha**. Em time, o melhor é ninguém rodar do próprio notebook: a execução parte do CI ou do AWX, e o registro fica num lugar só.

> [!nao] Um erro comum
>
> Deixar `host_key_checking = False` “porque dava erro”. Sem essa conferência, alguém na rede pode se passar pelo servidor e receber os seus segredos. Resolva com o [known_hosts](/conceitos/conexao-ssh-no-ansible).

> [!atencao] O playbook também é um atacante em potencial
>
> Quem consegue pôr uma linha num repositório de infraestrutura consegue rodar como root em tudo. Proteja a `main`, exija revisão de duas pessoas e não rode *pull request* de desconhecido com credenciais de verdade.
