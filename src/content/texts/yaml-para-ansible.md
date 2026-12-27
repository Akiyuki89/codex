> [!definicao]
>
> **YAML** é um jeito de escrever dados que uma pessoa lê sem esforço. Há só três peças: o **valor** (*scalar*), a **lista** (*sequence*) e o **par** de chave e valor (*mapping*). O **recuo**, os espaços no começo da linha, diz o que está dentro do quê.

> [!analogia] As caixas da mudança
>
> Na etiqueta da caixa está escrito “cozinha”. Dentro dela há uma caixa menor, “talheres”, com uma **lista**: garfo, faca, colher. No papel, você mostraria isso escrevendo cada coisa mais para dentro. É o que o YAML faz com espaços.

```animacao
caixas-da-mudanca-ansible
```

## As três peças

```yaml cozinha.yml
nome: Cantina da Ana
lugares: 40
aberta: true
gerente: null
endereco:
  rua: Rua do Sol
  numero: 12
pratos:
  - moqueca
  - feijoada
equipe:
  - nome: Bia
    funcao: chef
  - nome: Caio
    funcao: garçom
```

| Linha | É |
| --- | --- |
| `lugares: 40` | Um par, com um número |
| `gerente: null` | Vazio de propósito |
| `endereco:` e o que está recuado | Um par que guarda outros pares |
| `- moqueca` | Um item de lista |
| `- nome: Bia` com `funcao` alinhado | Um item que é um conjunto de pares |

Na última, repare no alinhamento: `funcao` começa **debaixo do n** de `nome`, e não debaixo do hífen.

## As cinco pegadinhas

Este arquivo parece inocente:

```yaml pegadinhas.yml
- name: O que o YAML entendeu
  hosts: localhost
  gather_facts: false
  vars:
    pais: no
    versao: 1.10
    codigo: 007
    horario: 12:30
    limpo: "no"
  tasks:
    - name: Mostrar cada valor
      ansible.builtin.debug:
        msg: "{{ item }} virou {{ lookup('ansible.builtin.vars', item) | to_json }}"
      loop: [pais, versao, codigo, horario, limpo]
      loop_control:
        label: "{{ item }}"
```

```bash
ansible-playbook pegadinhas.yml
```

```text
    msg: pais virou false
ok: [localhost] => (item=versao) =>
    msg: versao virou 1.1
ok: [localhost] => (item=codigo) =>
    msg: codigo virou 7
ok: [localhost] => (item=horario) =>
    msg: horario virou 750
ok: [localhost] => (item=limpo) =>
    msg: limpo virou "no"
```

- **`no` virou `false`.** Vale também para `yes`, `on` e `off`. A Noruega, cujo código é NO, sofre com isso há anos.
- **`1.10` virou `1.1`.** Versão é texto, e não número.
- **`007` virou `7`.** Zero à esquerda some, e o número ainda é lido em base 8.
- **`12:30` virou `750`.** O YAML antigo entende hora como conta de base 60.
- **Com aspas**, tudo chega como você escreveu.

> [!sim] Na dúvida, aspas
>
> Versão, código, hora, permissão de arquivo e qualquer coisa que você não vai somar: ponha entre aspas.

## Chaves no começo pedem aspas

```yaml quebrado.yml
- name: Falta uma aspa
  hosts: localhost
  vars:
    prato: moqueca
  tasks:
    - name: Servir
      ansible.builtin.debug:
        msg: {{ prato }} com arroz
```

```bash
ansible-playbook quebrado.yml --syntax-check
```

```text
[ERROR]: YAML parsing failed: This may be an issue with missing quotes around a template block.
Origin: /projeto/quebrado.yml:8:14

6     - name: Servir
7       ansible.builtin.debug:
8         msg: {{ prato }} com arroz
               ^ column 14

For example:

    raw: {{ some_var }}

Should be:

    raw: "{{ some_var }}"
```

Em YAML, `{` abre um conjunto de pares. Por isso ele se perde. O certo é `msg: "{{ prato }} com arroz"`. A mensagem mostra a linha e uma seta: comece sempre por ela.

## Textos de várias linhas

```yaml textos.yml
- name: Textos longos
  hosts: localhost
  gather_facts: false
  vars:
    barra: |
      linha um
      linha dois
    maior: >
      tudo isto
      vira uma linha
    barra_traco: |-
      sem quebra no fim
  tasks:
    - name: Mostrar
      ansible.builtin.debug:
        msg:
          - "{{ barra | to_json }}"
          - "{{ maior | to_json }}"
          - "{{ barra_traco | to_json }}"
```

```bash
ansible-playbook textos.yml
```

```text
    msg:
    - '"linha um\nlinha dois\n"'
    - '"tudo isto vira uma linha\n"'
    - '"sem quebra no fim"'
```

| Sinal | Faz | Use para |
| --- | --- | --- |
| `\|` | Guarda as quebras de linha | Scripts, arquivos inteiros |
| `>` | Junta tudo numa linha | Frases e comandos longos |
| `-` depois do sinal | Tira a quebra do fim | Senhas, valores exatos |

## Âncoras: escrever uma vez

O `&` dá nome a um pedaço, a **âncora** (*anchor*). O `*` o repete, e é a **referência** (*alias*). O `<<` mistura os pares:

```yaml ancoras.yml
- name: Repetir sem copiar
  hosts: localhost
  gather_facts: false
  vars:
    padrao: &padrao
      memoria: 512
      reinicia: sempre
    loja:
      <<: *padrao
      memoria: 1024
  tasks:
    - name: A loja herdou e trocou um valor
      ansible.builtin.debug:
        var: loja
```

```bash
ansible-playbook ancoras.yml
```

```text
 8     loja:
 9       <<: *padrao
10       memoria: 1024
         ^ column 7

    loja:
        memoria: 1024
        reinicia: sempre
```

A âncora só vale **dentro do mesmo arquivo**. Para dividir valores entre arquivos, use [variáveis](/conceitos/variaveis-no-ansible).

## Conferir antes de rodar

- **`ansible-playbook site.yml --syntax-check`** — o arquivo se deixa ler?
- **`yamllint .`** — recuos tortos, linhas longas, chaves repetidas.
- **`ansible-lint`** — tudo isso e mais as [boas práticas do Ansible](/conceitos/ansible-lint).

> [!atencao] Tab não entra
>
> O YAML proíbe a tecla Tab no recuo. No editor, ligue a opção que troca Tab por dois espaços e mostre os caracteres invisíveis. Metade dos erros “inexplicáveis” é um Tab escondido ou um espaço a mais.
