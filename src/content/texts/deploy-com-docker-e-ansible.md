> [!definicao]
>
> Uma aplicação costuma ter vários contêineres: a API, o site, o cache. O **Compose** descreve o conjunto num arquivo. O Ansible **gera** esse arquivo para cada servidor, leva os segredos e pede ao módulo **`docker_compose_v2`** que deixe tudo no ar.

> [!analogia] Trocar o cenário entre os atos
>
> A peça roda em dois teatros. Primeiro se troca o cenário no teatro A, com a cortina fechada, enquanto o B segue com público. Acende-se a luz, confere-se se nada cai, e só então abre-se a cortina e se vai ao B.

```animacao
dois-teatros-ansible
```

## O projeto

```arvore
projeto
├── deploy.yml
├── group_vars
│   └── web.yml
└── roles
    └── loja
        ├── tasks
        │   └── main.yml
        └── templates
            ├── compose.yml.j2
            └── loja.env.j2
```

```yaml group_vars/web.yml
loja_versao: 1.29-alpine
loja_porta: 8080
loja_token: troque-por-um-valor-do-vault
```

```yaml roles/loja/templates/compose.yml.j2
name: loja

services:
  web:
    image: nginx:{{ loja_versao }}
    env_file: loja.env
    ports:
      - "{{ loja_porta }}:80"
    restart: unless-stopped
    mem_limit: 128m
    healthcheck:
      test: ["CMD", "wget", "-q", "-O", "/dev/null", "http://127.0.0.1"]
      interval: 2s
      retries: 10
```

```jinja roles/loja/templates/loja.env.j2
AMBIENTE=producao
API_TOKEN={{ loja_token }}
```

```yaml roles/loja/tasks/main.yml
- name: A pasta da aplicação existe
  ansible.builtin.file:
    path: /opt/loja
    state: directory
    mode: "0750"

- name: Os segredos estão no lugar, só para o root
  ansible.builtin.template:
    src: loja.env.j2
    dest: /opt/loja/loja.env
    mode: "0600"
  diff: false

- name: O projeto está descrito
  ansible.builtin.template:
    src: compose.yml.j2
    dest: /opt/loja/compose.yml
    mode: "0644"

- name: Tudo no ar, e saudável
  community.docker.docker_compose_v2:
    project_src: /opt/loja
    state: present
    wait: true
    wait_timeout: 90
    remove_orphans: true

- name: A página responde para quem está de fora
  ansible.builtin.uri:
    url: "http://{{ inventory_hostname }}:{{ loja_porta }}"
  register: loja_resposta
  delegate_to: localhost
  become: false
```

```yaml deploy.yml
- name: Publicar a loja, um servidor por vez
  hosts: web
  become: true
  gather_facts: false
  serial: 1
  max_fail_percentage: 0
  roles:
    - loja
  post_tasks:
    - name: Contar a versão
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }} responde com {{ loja_resposta.server }}"
```

```bash
ansible-playbook deploy.yml
ansible-playbook deploy.yml -e loja_versao=1.30-alpine
```

```text
    msg: web1 responde com nginx/1.29.8
    msg: web2 responde com nginx/1.29.8
    msg: web1 responde com nginx/1.30.9
    msg: web2 responde com nginx/1.30.9
```

A segunda execução troca a versão nos dois servidores, **um depois do outro**. Em cada um, o `wait: true` só deixa a receita seguir quando o teste de saúde passa.

## E a volta?

```bash
ansible-playbook deploy.yml -e loja_versao=1.29-alpine
```

```text
    msg: web1 responde com nginx/1.29.8
    msg: web2 responde com nginx/1.29.8
```

A volta é o mesmo comando, com o número antigo. Por isso a versão fica **numa variável**, e a imagem antiga não deve ser apagada no mesmo dia.

## Dentro de um servidor só

O Compose **para** o contêiner velho e sobe o novo: há alguns segundos sem ninguém. Com um servidor só, você tem três opções:

| Opção | Como |
| --- | --- |
| Aceitar os segundos | Para muitos sistemas internos, está ótimo |
| Dois serviços, `loja-a` e `loja-b` | Suba o novo na outra porta, teste e mude o nginx |
| Um orquestrador | [Kubernetes](/conceitos/kubernetes-com-ansible) ou Docker Swarm |

## Segredos

O arquivo `.env` com `0600` já é melhor que o valor escrito no `compose.yml`. Mesmo assim, variáveis de ambiente aparecem no `docker inspect`. Se a aplicação souber ler de um **arquivo**, use os `secrets` do Compose, que montam o valor em `/run/secrets`.

> [!nao] Um erro comum
>
> Construir a imagem **no servidor de produção**, com `docker build`. Consome a memória da aplicação, exige o código-fonte lá e cada servidor gera a **sua** imagem. Construa uma vez, no CI, envie ao registro e use a mesma em todos.

> [!atencao] A migração do banco roda uma vez
>
> Com dois servidores, a tarefa que altera o banco precisa de `run_once: true`, e **antes** da troca. Com `serial`, ela rodaria uma vez por lote: ponha-a num play próprio, no começo do arquivo.
