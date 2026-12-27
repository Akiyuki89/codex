> [!definicao]
>
> Um **execution environment** (ambiente de execução, ou **EE**) é uma **imagem de contêiner** com o Ansible, as collections e as bibliotecas Python nas versões certas. O time inteiro, o CI e o painel usam a mesma imagem.

> [!analogia] O food truck
>
> Cozinhar na casa dos outros é uma loteria: falta panela, o fogão é outro. O **food truck** leva a cozinha junto. Pode estacionar na praia ou na faculdade, e o hambúrguer sai igual, porque a chapa é a mesma.

```animacao
food-truck-ansible
```

## O problema que ele resolve

Ana tem `amazon.aws` 12 e `boto3` novo. Bruno tem outra versão, instalada há um ano. O mesmo playbook passa num computador e quebra no outro. Os arquivos [`requirements`](/conceitos/instalar-o-ansible) já ajudam muito. O EE vai até o fim: trava também o Python e os programas do sistema.

## A receita da imagem

```bash
pip install ansible-builder==3.2.0 ansible-navigator==26.11.1 ansible-runner==2.4.3
```

```yaml execution-environment.yml
version: 3

images:
  base_image:
    name: quay.io/fedora/fedora:44

dependencies:
  ansible_core:
    package_pip: ansible-core==2.22.1
  ansible_runner:
    package_pip: ansible-runner==2.4.3
  galaxy: requirements.yml
  python: requirements.txt
  system:
    - openssh-clients [platform:rpm]
    - rsync [platform:rpm]

options:
  tags: [cantina-ee:1.0]
```

```yaml requirements.yml
collections:
  - name: amazon.aws
    version: 12.1.0
```

```text requirements.txt
boto3
```

- **`base_image`** — tem de ser da família Red Hat, com o `dnf`. O Python dela precisa servir ao Ansible: o 2.22 pede a versão 3.13 ou mais nova.
- **`galaxy`, `python`, `system`** — collections, bibliotecas e programas. O builder ainda lê de cada collection o que **ela** exige.
- **`additional_build_steps`** — linhas extras de Dockerfile, como o certificado da sua empresa.

O builder primeiro escreve um Dockerfile e depois constrói. Você pode pedir só a primeira parte e olhar:

```bash
ansible-builder create -v 0 > /dev/null && find context -type f | sort
```

```text
context/Dockerfile
context/_build/bindep.txt
context/_build/requirements.txt
context/_build/requirements.yml
context/_build/scripts/assemble
context/_build/scripts/check_ansible
context/_build/scripts/check_galaxy
context/_build/scripts/entrypoint
context/_build/scripts/install-from-bindep
context/_build/scripts/introspect.py
context/_build/scripts/pip_install
```

```bash
ansible-builder build --container-runtime docker
```

## Rodar dentro dela

O **`ansible-navigator`** é o `ansible-playbook` que executa dentro da imagem:

```yaml ansible-navigator.yml
ansible-navigator:
  execution-environment:
    container-engine: docker
    image: cantina-ee:1.0
    pull:
      policy: missing
  mode: stdout
  playbook-artifact:
    enable: false
```

```bash
ansible-navigator run site.yml
ansible-navigator doc amazon.aws.ec2_instance
```

A pasta do projeto entra sozinha no contêiner, e a chave SSH chega pelo **ssh-agent**. Com `mode: interactive`, ele abre uma tela em que você entra em cada tarefa e vê o resultado completo.

## Chamar o Ansible de um programa

O **`ansible-runner`** é o motor por baixo do AWX e do navigator. Ele trabalha com uma pasta de formato combinado:

```yaml pedido/project/ola.yml
- name: Dizer olá
  hosts: all
  gather_facts: false
  tasks:
    - name: Olá
      ansible.builtin.debug:
        msg: "Olá, {{ nome }}"
```

```ini pedido/inventory/hosts
localhost ansible_connection=local
```

```yaml pedido/env/extravars
nome: Ana
```

```py chamar.py
import ansible_runner

r = ansible_runner.run(private_data_dir="pedido", playbook="ola.yml", quiet=True)
print("situação:", r.status, "| código:", r.rc)
for evento in r.events:
    if evento["event"] == "runner_on_ok":
        print(evento["event_data"]["host"], "->", evento["event_data"]["res"]["msg"])
```

```bash
python3 chamar.py
```

```text
situação: successful | código: 0
localhost -> Olá, Ana
```

Em vez de recortar texto da tela, o seu programa recebe **eventos** com nome e dados. Tudo fica guardado em `pedido/artifacts`.

## Quando vale a pena

| Situação | Use |
| --- | --- |
| Você e um projeto pequeno | `pipx`, com versões fixas |
| Time que briga com versões | EE com o navigator |
| [AWX](/conceitos/awx) ou Automation Platform | EE: lá, tudo já roda assim |
| CI | Um EE, ou `pip install` com versões fixas |

> [!nao] Um erro comum
>
> Usar a etiqueta `latest` na imagem do EE. O objetivo era que todos usassem a **mesma**, e `latest` quer dizer “a que eu baixei da última vez”. Numere, como `cantina-ee:1.0`, e mude o número no Git.

> [!atencao] O contêiner não vê o seu computador
>
> O playbook que lia `~/segredos.yml` falha no EE: a sua pasta pessoal não está lá dentro. Só entra o projeto. Monte o que faltar com `volume-mounts` no `ansible-navigator.yml` ou, melhor, traga o segredo de um [cofre](/conceitos/segredos-fora-dos-logs).
