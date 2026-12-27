> [!definicao]
>
> O **Molecule** testa roles. Ele cria um servidor **descartável**, aplica a sua role, aplica **de novo** para provar a [idempotência](/conceitos/idempotencia-no-ansible), confere o resultado e destrói o servidor.

> [!analogia] O bolo de teste
>
> Ninguém estreia uma receita no dia do casamento. A confeiteira assa um **bolo pequeno** antes, corta, prova, e o resto vai para os vizinhos. Se solou, solou na terça-feira, e a noiva nem fica sabendo.

```animacao
bolo-de-teste-ansible
```

## Instalar

O Molecule precisa criar servidores, então roda na **sua máquina**, onde o Docker está, e não dentro do contêiner `controle`:

```bash
pipx inject --include-apps ansible molecule==26.12.0
pipx inject ansible requests
```

O `requests` é a biblioteca que os módulos do Docker usam para conversar com ele.

## Os arquivos do teste

Vamos testar a [role nginx](/conceitos/roles-no-ansible). O comando `molecule init scenario`, dentro da pasta dela, cria um esqueleto. Um **cenário** é um conjunto de teste, e o principal se chama `default`:

```arvore
roles/nginx
├── defaults
├── handlers
├── tasks
├── templates
└── molecule
    └── default
        ├── inventario.yml   # o servidor descartável
        ├── molecule.yml     # a ordem dos passos
        ├── create.yml       # como criar
        ├── converge.yml     # aplicar a role
        ├── verify.yml       # conferir
        └── destroy.yml      # como apagar
```

```yaml roles/nginx/molecule/default/molecule.yml
ansible:
  executor:
    args:
      ansible_playbook:
        - --inventory=${MOLECULE_SCENARIO_DIRECTORY}/inventario.yml
  env:
    ANSIBLE_ROLES_PATH: ${MOLECULE_PROJECT_DIRECTORY}/..
scenario:
  test_sequence:
    - destroy
    - syntax
    - create
    - converge
    - idempotence
    - verify
    - destroy
```

```yaml roles/nginx/molecule/default/inventario.yml
all:
  hosts:
    molecule-nginx:
      ansible_connection: community.docker.docker
```

A conexão `community.docker.docker` entra no contêiner direto, sem SSH. O servidor nasce da imagem do [laboratório](/conceitos/laboratorio-do-ansible), que tem systemd:

```yaml roles/nginx/molecule/default/create.yml
- name: Criar o servidor descartável
  hosts: localhost
  gather_facts: false
  tasks:
    - name: O contêiner está de pé
      community.docker.docker_container:
        name: molecule-nginx
        image: ansible-lab-web1
        security_opts: ["writable-cgroups=true"]
        tmpfs: [/run, /tmp]
        memory: 512m

- name: Esperar o servidor
  hosts: all
  gather_facts: false
  tasks:
    - name: O systemd terminou de ligar
      ansible.builtin.command: systemctl is-system-running
      register: ligado
      until: ligado.stdout in ['running', 'degraded']
      retries: 30
      delay: 1
      changed_when: false
      failed_when: ligado.stdout not in ['running', 'degraded']
```

```yaml roles/nginx/molecule/default/destroy.yml
- name: Apagar o servidor descartável
  hosts: localhost
  gather_facts: false
  tasks:
    - name: O contêiner não existe
      community.docker.docker_container:
        name: molecule-nginx
        state: absent
```

## Aplicar e conferir

```yaml roles/nginx/molecule/default/converge.yml
- name: Aplicar a role
  hosts: all
  tasks:
    - name: A role nginx
      ansible.builtin.include_role:
        name: nginx
      vars:
        nginx_titulo: Bolo de teste
```

```yaml roles/nginx/molecule/default/verify.yml
- name: Conferir como um visitante
  hosts: all
  gather_facts: false
  tasks:
    - name: Abrir a página
      ansible.builtin.uri:
        url: http://localhost
        return_content: true
      register: pagina

    - name: O título é o combinado
      ansible.builtin.assert:
        that: pagina.content is search('Bolo de teste')
```

O **verify** pergunta de fora: a página abre e diz o que deveria? Não repita ali a role, do tipo “o pacote nginx está instalado”. Isso o próprio módulo já garantiu.

```bash
cd roles/nginx && molecule test 2>&1
```

```text
DETAILS
default > destroy: Executed: Successful
default > syntax: Executed: Successful
default > create: Executed: Successful
default > converge: Executed: Successful
default > idempotence: Executed: Successful
default > verify: Executed: Successful
default > destroy: Executed: Successful
SCENARIO RECAP
default                   : actions=7  successful=7  disabled=0  skipped=0  missing=0  failed=0
```

Se qualquer passo falhar, o `molecule test` para, mostra o erro e apaga o servidor.

## O ciclo do dia a dia

O `molecule test` faz tudo do zero e demora. Enquanto escreve, mantenha o servidor vivo:

| Comando | Faz |
| --- | --- |
| `molecule converge` | Cria, se preciso, e aplica a role. Repita à vontade |
| `molecule verify` | Só confere |
| `molecule idempotence` | Aplica de novo e reclama se algo mudar |
| `molecule destroy` | Apaga o servidor |
| `molecule test` | O ciclo inteiro. Rode antes de enviar |

## Conferir com Python

Quem prefere Python pode escrever a conferência com o **Testinfra**, que é uma extensão do `pytest`:

```py roles/nginx/testes/test_nginx.py
def test_servico_ligado(host):
    nginx = host.service("nginx")
    assert nginx.is_running
    assert nginx.is_enabled

def test_porta_aberta(host):
    assert host.socket("tcp://0.0.0.0:80").is_listening
```

Com o servidor vivo depois de um `converge`, rode `pytest --hosts=docker://molecule-nginx testes`.

## O que vale testar

- **O contrato**: com os valores padrão, a role funciona sozinha?
- **A idempotência**: a segunda passada não muda nada?
- **O resultado visível**: responde, escuta, recusa quem deveria recusar?
- **Cada sistema prometido**: se a ficha diz Debian e Alma, crie um servidor de cada.

> [!nao] Um erro comum
>
> Calar o teste de idempotência com `changed_when: false` numa tarefa que muda de verdade. O teste passa, e o defeito fica: em produção, um handler deixa de rodar, e ninguém entende por quê.

> [!atencao] Tutoriais antigos
>
> Você vai ver `driver`, `platforms` e `provisioner` no `molecule.yml`. É o jeito anterior, que ainda funciona. O atual usa playbooks e inventário comuns do Ansible, como aqui: o que você já sabe serve, e dá para testar contra contêiner, máquina virtual ou nuvem trocando só o `create.yml`.
