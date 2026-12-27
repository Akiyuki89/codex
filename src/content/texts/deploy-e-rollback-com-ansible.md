> [!definicao]
>
> Publicar em produção tem quatro momentos: alguém **aprova**, a versão **entra**, um **teste de fumaça** (*smoke test*) confere o básico, e, se algo falhar, a receita **volta** à versão anterior (*rollback*). No fim, fica o **registro** de quem fez o quê.

> [!analogia] O alpinista e o grampo
>
> Antes do paredão, o guia olha o tempo e **autoriza**. A cada trecho, o alpinista finca um grampo e prende a corda. Depois **puxa** para ver se aguenta. Escorregou no trecho novo? Cai um metro, e a corda o segura **no último grampo firme**, não no chão. No refúgio, ele anota a subida no caderno.

```animacao
alpinista-e-grampo-ansible
```

## Um atalho e uma pasta por versão

```arvore
loja
├── atual            # atalho para a versão no ar
├── publicacoes.log
└── versoes
    ├── 1.0
    │   └── pagina.txt
    └── 1.1
        └── pagina.txt
```

A versão nova chega **ao lado** da velha. Trocar é mudar o atalho, e isso leva um instante. Voltar também.

```text versoes/1.0/pagina.txt
Loja da cantina 1.0: aberta
```

```text versoes/1.1/pagina.txt
Loja da cantina 1.1: erro ao abrir
```

```yaml publicar.yml
- name: Publicar a loja
  hosts: web1
  gather_facts: false
  vars:
    loja_pasta: ~/loja
  tasks:
    - name: Qual versão está no ar?
      ansible.builtin.stat:
        path: "{{ loja_pasta }}/atual"
      register: loja_antes

    - name: Publicar, e voltar se não der certo
      block:
        - name: A pasta das versões existe
          ansible.builtin.file:
            path: "{{ loja_pasta }}/versoes"
            state: directory
            mode: "0755"

        - name: Os arquivos da versão chegaram
          ansible.builtin.copy:
            src: "versoes/{{ loja_versao }}"
            dest: "{{ loja_pasta }}/versoes/"
            mode: "0644"
            directory_mode: "0755"

        - name: O atalho aponta para a versão nova
          ansible.builtin.file:
            src: "versoes/{{ loja_versao }}"
            dest: "{{ loja_pasta }}/atual"
            state: link

        - name: A loja abriu?
          ansible.builtin.command: "cat {{ loja_pasta }}/atual/pagina.txt"
          register: loja_fumaca
          changed_when: false
          failed_when: "'aberta' not in loja_fumaca.stdout"

      rescue:
        - name: O atalho volta para a versão anterior
          ansible.builtin.file:
            src: "{{ loja_antes.stat.lnk_target | default(omit, true) }}"
            dest: "{{ loja_pasta }}/atual"
            state: "{{ loja_antes.stat.exists | ternary('link', 'absent') }}"

        - name: Avisar que não deu certo
          ansible.builtin.fail:
            msg: "A {{ loja_versao }} falhou. No ar: {{ loja_antes.stat.lnk_target | default('nada', true) }}"

    - name: A publicação está no diário
      ansible.builtin.lineinfile:
        path: "{{ loja_pasta }}/publicacoes.log"
        line: "{{ now(fmt='%Y-%m-%d %H:%M') }} versão={{ loja_versao }} por={{ loja_autor | default('manual') }}"
        create: true
        mode: "0644"
```

O exemplo publica na pasta do usuário e testa lendo um arquivo, para caber no [laboratório](/conceitos/laboratorio-do-ansible). Num site de verdade, o teste é uma visita com o módulo [`uri`](/conceitos/apis-com-ansible).

## A primeira versão

```bash
ansible-playbook publicar.yml -e loja_versao=1.0 -e loja_autor=ana
```

```text
TASK [Qual versão está no ar?] ***
ok: [web1]
TASK [A pasta das versões existe] ***
changed: [web1]
TASK [Os arquivos da versão chegaram] ***
changed: [web1]
TASK [O atalho aponta para a versão nova] ***
changed: [web1]
TASK [A loja abriu?] ***
ok: [web1]
TASK [A publicação está no diário] ***
changed: [web1]
```

## A versão com defeito

```bash
ansible-playbook publicar.yml -e loja_versao=1.1 -e loja_autor=bia
```

```text
TASK [Qual versão está no ar?] ***
ok: [web1]
TASK [A pasta das versões existe] ***
ok: [web1]
TASK [Os arquivos da versão chegaram] ***
changed: [web1]
TASK [O atalho aponta para a versão nova] ***
changed: [web1]
TASK [A loja abriu?] ***
fatal: [web1]: FAILED! =>
    stdout: 'Loja da cantina 1.1: erro ao abrir'
TASK [O atalho volta para a versão anterior] ***
changed: [web1]
TASK [Avisar que não deu certo] ***
fatal: [web1]: FAILED! =>
    msg: 'A 1.1 falhou. No ar: versoes/1.0'
```

A saída acima está encurtada. O teste reprovou, o `rescue` devolveu o atalho, e a receita **terminou em erro de propósito**. (Se fosse a primeira publicação, sem versão anterior, o `ternary` removeria o atalho.) Se terminasse verde, o pipeline contaria uma mentira: “1.1 publicada”.

```bash
ansible web1 -m ansible.builtin.shell -a "cat ~/loja/atual/pagina.txt; cat ~/loja/publicacoes.log"
```

```text
web1 | CHANGED | rc=0 >>
Loja da cantina 1.0: aberta
(data e hora) versão=1.0 por=ana
```

A loja segue aberta na 1.0. O diário só tem a publicação que valeu.

Em vários servidores, junte isso ao `serial` do [rolling update](/conceitos/rolling-update-com-ansible): se o primeiro falha, os outros nem são tocados.

## A aprovação

O ensaio roda sozinho. A produção espera uma pessoa **ler** o que vai mudar:

```yaml .github/workflows/producao.yml
name: producao
on:
  workflow_dispatch:
    inputs:
      versao:
        description: Versão que vai ao ar
        required: true

permissions:
  contents: read

concurrency:
  group: producao

jobs:
  ensaio:
    runs-on: ubuntu-latest
    environment: producao-leitura
    steps: &preparo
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
      - name: Rodar a receita
        env:
          VERSAO: ${{ inputs.versao }}
          AUTOR: ${{ github.actor }}
          EXTRA: ${{ github.job == 'ensaio' && '--check' || '' }}
        run: >-
          ansible-playbook -i inventarios/producao publicar.yml --diff $EXTRA
          -e "loja_versao=$VERSAO" -e "loja_autor=$AUTOR"

  publicar:
    needs: ensaio
    runs-on: ubuntu-latest
    environment: producao
    steps: *preparo
```

A trava fica no site, em *Settings*, *Environments*, `producao`, *Required reviewers*. O trabalho `publicar` para e só anda quando alguém da lista clica. No GitLab, o equivalente é `when: manual` com um ambiente protegido.

Repare que a versão digitada passa por uma **variável de ambiente**. Colar `${{ inputs.versao }}` direto no comando deixaria alguém escrever ali um segundo comando.

## O que não volta

| Mudança | Como se preparar |
| --- | --- |
| Arquivos, imagem, configuração | Atalho ou número da versão. Volta em segundos |
| Coluna nova no banco | Volta sem problema, se o código antigo a ignora |
| Coluna **apagada** no banco | Não volta. Apague só na versão **seguinte**, quando ninguém mais a usa |
| Mensagem enviada, cobrança feita | Não volta. O teste tem de vir antes |

> [!sim] Ensaie a volta
>
> Publique de propósito uma versão que falha, na homologação, uma vez por mês. Corda que ninguém testou não é segurança.

> [!atencao] Limpe as versões velhas, mas nem todas
>
> Guarde as últimas três ou cinco. A pasta `versoes` cresce em silêncio e, no dia em que o disco enche, é a **publicação** que falha. Ache as antigas com o módulo `find`, ordene por data e nunca inclua a que o atalho aponta.
