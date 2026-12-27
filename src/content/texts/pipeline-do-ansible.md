> [!definicao]
>
> Um **pipeline** é uma sequência de etapas que roda sozinha a cada mudança no Git. No caso do Ansible, ele **lê** a receita, **testa** num servidor descartável, **ensaia** no ambiente de homologação e só então deixa **aplicar**.

> [!analogia] A esteira do aeroporto
>
> A mala passa pela balança, depois pelo raio-X, depois pelo cão farejador. Cada posto é mais demorado que o anterior, e a maioria dos problemas aparece **na balança**, em dois segundos. Mala reprovada não chega perto do avião.

```animacao
esteira-do-aeroporto-ansible
```

## O que vai no caminho

**Do barato ao caro**

```fluxo
Inventário: todos os ambientes abrem?
Lint: a receita segue as regras?
Molecule: a role funciona num servidor novo, duas vezes?
Ensaio: o que mudaria na homologação?
Aplicar: homologação, e depois produção com aprovação
```

## As conferências num script

Escreva as etapas rápidas num script. O CI só o chama, e você descobre o erro **antes** de enviar:

```yaml inventarios/homologacao/hosts.yml
web:
  hosts:
    web1:
```

```yaml inventarios/producao/hosts.yml
web:
  hosts:
    web1:
    web2:
```

```yaml playbooks/site.yml
- name: Servidores web
  hosts: web
  gather_facts: false
  tasks:
    - name: Mostrar quem é
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }}"
```

```bash conferir.sh
#!/bin/bash
set -euo pipefail
export ANSIBLE_INVENTORY_ANY_UNPARSED_IS_FAILED=true

for ambiente in inventarios/*; do
  ansible-inventory -i "$ambiente/hosts.yml" --list > /dev/null
  echo "inventário ok: $ambiente"
done

ansible-lint -q playbooks/ && echo "lint ok"
ansible-playbook -i inventarios/homologacao/hosts.yml --syntax-check playbooks/site.yml
```

```bash
chmod +x conferir.sh && ./conferir.sh 2>/dev/null
```

```text
inventário ok: inventarios/homologacao
inventário ok: inventarios/producao
lint ok

playbook: playbooks/site.yml
```

Repare no `ANY_UNPARSED_IS_FAILED`, no alto do script. Sem ele, um inventário quebrado rende só um **aviso**, e o comando termina “com sucesso”, com zero servidores. Veja com um arquivo torto:

```bash
printf 'web:\n  hosts\n    web1:\n' > inventarios/homologacao/hosts.yml
./conferir.sh > /dev/null 2>&1 || { echo "conferir.sh parou com código $?"; exit 1; }
```

```text
conferir.sh parou com código 1
```

## No GitHub Actions

```yaml .github/workflows/ansible.yml
name: ansible
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ansible-${{ github.ref }}

jobs:
  conferir:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with: { python-version: "3.14", cache: pip }
      - run: pip install -r requirements.txt
      - run: ./conferir.sh

  molecule:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        role: [nginx, loja]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with: { python-version: "3.14", cache: pip }
      - run: pip install -r requirements.txt
      - run: docker build --target servidor -t ansible-lab-web1 tests/servidor
      - run: molecule test
        working-directory: roles/${{ matrix.role }}

  homologacao:
    needs: [conferir, molecule]
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: homologacao
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with: { python-version: "3.14", cache: pip }
      - run: pip install -r requirements.txt
      - uses: webfactory/ssh-agent@v0.10.0
        with:
          ssh-private-key: ${{ secrets.CHAVE_SSH }}
      - run: echo "$SERVIDORES_CONHECIDOS" >> ~/.ssh/known_hosts
        env:
          SERVIDORES_CONHECIDOS: ${{ vars.SERVIDORES_CONHECIDOS }}
      - name: Ensaiar e aplicar
        env:
          SENHA_DO_COFRE: ${{ secrets.SENHA_DO_COFRE }}
        run: |
          receita="ansible-playbook -i inventarios/homologacao playbooks/site.yml"
          $receita --check --diff
          $receita
```

- **`concurrency`** — duas execuções no mesmo ramo entram em fila. Duas receitas ao mesmo tempo no mesmo servidor brigam.
- **`environment: homologacao`** — os segredos dali só existem nesse trabalho.
- **`SERVIDORES_CONHECIDOS`** — a impressão digital dos servidores, guardada uma vez. Desligar a [conferência de host](/conceitos/conexao-ssh-no-ansible) no CI é deixar a porta aberta justo onde estão as chaves.

A senha do cofre chega por uma variável, e um script de uma linha a entrega ao [Vault](/conceitos/vault-ids-e-rotacao):

```bash senha-do-cofre.sh
#!/bin/bash
printf '%s\n' "$SENHA_DO_COFRE"
```

Com `vault_password_file = senha-do-cofre.sh` no `ansible.cfg`, nada vai para o disco.

## No GitLab CI

```yaml .gitlab-ci.yml
stages: [conferir, homologacao]

default:
  image: python:3.14-slim
  before_script:
    - pip install -q -r requirements.txt

conferir:
  stage: conferir
  script:
    - ./conferir.sh

homologacao:
  stage: homologacao
  environment: homologacao
  resource_group: homologacao
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  script:
    - apt-get update -qq && apt-get install -yqq openssh-client
    - eval "$(ssh-agent -s)" && ssh-add "$CHAVE_SSH"
    - mkdir -p ~/.ssh && cp "$SERVIDORES_CONHECIDOS" ~/.ssh/known_hosts
    - ansible-playbook -i inventarios/homologacao playbooks/site.yml --diff
```

Aqui, `CHAVE_SSH` e `SERVIDORES_CONHECIDOS` são variáveis do tipo **arquivo**, marcadas como protegidas. O `resource_group` faz a fila.

## Os segredos, em três regras

1. **Só na etapa que usa.** O lint não precisa da chave SSH.
2. **Nunca em pedido de fora.** O GitHub não entrega segredos a um *pull request* vindo de uma cópia do repositório. Não contorne isso com `pull_request_target`.
3. **De preferência, sem chave fixa.** Para a nuvem, use [OIDC](/conceitos/oidc-no-github-actions): o CI recebe uma credencial que dura minutos.

> [!nao] Um erro comum
>
> Instalar o Ansible com `pip install ansible`, sem versão. O pipeline muda sozinho numa segunda-feira. As versões moram no `requirements.txt`, e as collections, no [`requirements.yml`](/conceitos/collections-do-ansible).

> [!atencao] O ensaio não é o mesmo que a verdade
>
> O `--check` na homologação mostra **mudança**, e não prova que funciona. Por isso ele vem junto com o Molecule, que cria do zero, e com o [teste de fumaça](/conceitos/deploy-e-rollback-com-ansible), que bate na porta depois.
