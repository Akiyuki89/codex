> [!definicao]
>
> Nem todo programa vem no `apt`. Para o resto, **`get_url`** baixa um arquivo, **`unarchive`** abre um pacote compactado e **`git`** copia um repositório. Todos sabem dizer “já está aqui”.

> [!analogia] O lacre do remédio
>
> Na farmácia, antes de levar, você olha o **lacre**. Se está rompido, devolve. O ***checksum*** é o lacre do arquivo: um número calculado a partir do conteúdo. Mudou um byte, o número é outro.

```animacao
lacre-do-remedio-ansible
```

## Instalar um programa solto

O `node_exporter` publica as métricas de um servidor. Ele vem como um arquivo compactado e uma lista de checksums:

```yaml exporter.yml
- name: Instalar o node_exporter
  hosts: web1
  become: true
  gather_facts: false
  vars:
    versao: "1.13.1"
    pacote: "node_exporter-{{ versao }}.linux-amd64"
    origem: "https://github.com/prometheus/node_exporter/releases/download/v{{ versao }}"
  tasks:
    - name: Baixar conferindo o lacre
      ansible.builtin.get_url:
        url: "{{ origem }}/{{ pacote }}.tar.gz"
        dest: "/opt/{{ pacote }}.tar.gz"
        checksum: "sha256:{{ origem }}/sha256sums.txt"
        mode: "0644"

    - name: Extrair
      ansible.builtin.unarchive:
        src: "/opt/{{ pacote }}.tar.gz"
        dest: /opt
        remote_src: true
        owner: root
        group: root
        creates: "/opt/{{ pacote }}/node_exporter"

    - name: A versão em uso
      ansible.builtin.file:
        src: "/opt/{{ pacote }}/node_exporter"
        dest: /usr/local/bin/node_exporter
        state: link
```

```bash
ansible-playbook exporter.yml | grep ok=
ansible-playbook exporter.yml | grep ok=
ansible web1 -m ansible.builtin.shell -a "node_exporter --version 2>&1 | head -1"
```

```text
web1                       : ok=3    changed=3    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=2    changed=0    unreachable=0    failed=0    skipped=1    rescued=0    ignored=0
web1 | CHANGED | rc=0 >>
node_exporter, version 1.13.1 (branch: HEAD, revision: 0192dd896337e6eeb5935024cd5d8aec431caf3a)
```

- **`checksum`** aceita o número direto ou o endereço da lista. O Ansible acha a linha do seu arquivo.
- **`remote_src: true`** diz que o pacote **já está no servidor**. Sem isso, o Ansible procura na sua máquina e o envia.
- **`creates`** evita extrair de novo.
- **O atalho** no fim deixa várias versões lado a lado. Voltar atrás é apontar o atalho para a anterior.

## E se o lacre não bater?

```yaml rompido.yml
- name: Um lacre rompido
  hosts: web1
  gather_facts: false
  tasks:
    - name: Baixar com o número errado
      ansible.builtin.get_url:
        url: https://github.com/prometheus/node_exporter/releases/download/v1.13.1/sha256sums.txt
        dest: /tmp/lista.txt
        checksum: "sha256:0000000000000000000000000000000000000000000000000000000000000000"
        mode: "0644"
```

```bash
ansible-playbook rompido.yml
```

```text
    msg: The checksum for (arquivo temporário)
        did not match 0000…;
        it was ca50e924ac2b….
```

O arquivo é jogado fora, e nada fica no destino.

## Clonar um repositório

```yaml clonar.yml
- name: Trazer o código
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: O git está instalado
      ansible.builtin.apt:
        name: git
        update_cache: true

    - name: O código está na versão certa
      ansible.builtin.git:
        repo: https://github.com/octocat/Hello-World.git
        dest: /srv/ola
        version: 7fd1a60b01f91b314f59955a4e4d4e80d8edf11d
      register: codigo

    - name: Mostrar
      ansible.builtin.debug:
        msg: "de {{ codigo.before | default('nada', true) }} para {{ codigo.after }}"
```

```bash
ansible-playbook clonar.yml
```

```text
    msg: de nada para 7fd1a60b01f91b314f59955a4e4d4e80d8edf11d
```

A `version` pode ser uma etiqueta, um *branch* ou o código de um commit. Um **branch** como `main` traz **o que houver hoje**, e dois servidores atendidos em horas diferentes ficam diferentes. Prefira a etiqueta ou o commit.

Para repositório privado, use uma chave só de leitura (`key_file`) ou um token vindo do cofre.

## Baixar uma vez, entregar para todos

Cem servidores baixando o mesmo pacote cansam a rede e podem esbarrar no limite do site. Há dois caminhos:

- baixar **uma vez** na máquina de controle, com `delegate_to: localhost` e `run_once: true`, e distribuir com `copy`;
- manter um espelho interno e apontar o `url` para ele.

> [!nao] Um erro comum
>
> `curl https://site/instala.sh | bash` dentro de um `shell`. Você roda, como administrador, um texto que pode mudar amanhã, sem lacre e sem registro. Baixe, confira o checksum e só então execute.

> [!atencao] O get_url e o arquivo que mudou lá
>
> Sem `checksum`, se o arquivo já existe no destino, o `get_url` **não baixa de novo**, mesmo que a origem tenha mudado. Com `force: true`, ele baixa sempre e compara. Com `checksum`, ele só baixa quando o número não bate. O último é o melhor dos três.
