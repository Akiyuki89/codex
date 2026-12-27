> [!definicao]
>
> Uma **role** (papel) é uma **pasta com nomes combinados** que junta tudo de um assunto: as tarefas, os modelos, os handlers e os valores padrão. Em vez de copiar trinta linhas de um projeto para outro, você leva a pasta.

> [!analogia] O kit de pintura
>
> Quem pinta casas não carrega cada pincel solto. Tem uma **caixa** com lugares marcados: aqui os rolos, ali a fita, naquele canto as lixas. Chegou à casa nova, abre a caixa e tudo está onde sempre esteve. Outro pintor abre a mesma caixa e também se acha.

```animacao
kit-de-pintura-ansible
```

## As pastas

```arvore
roles
└── nginx
    ├── defaults
    │   └── main.yml
    ├── files
    ├── handlers
    │   └── main.yml
    ├── meta
    │   └── argument_specs.yml
    ├── tasks
    │   └── main.yml
    ├── templates
    │   └── site.conf.j2
    └── vars
        └── main.yml
```

| Pasta | Guarda |
| --- | --- |
| `tasks` | Os passos. É a única indispensável |
| `defaults` | Valores **sugeridos**, que quem usa pode trocar |
| `vars` | Valores internos, que **não** são para trocar |
| `templates` | Arquivos com [lacunas](/conceitos/templates-do-ansible) |
| `files` | Arquivos prontos, copiados como estão |
| `handlers` | O que fazer [se algo mudar](/conceitos/handlers-no-ansible) |
| `meta` | Dependências e a ficha dos [parâmetros](/conceitos/parametros-e-dependencias-de-roles) |

Crie só as que for usar. O comando `ansible-galaxy role init roles/nginx` monta o esqueleto.

## Uma role de verdade

```yaml roles/nginx/defaults/main.yml
nginx_porta: 80
nginx_titulo: Olá
```

```yaml roles/nginx/tasks/main.yml
- name: O pacote está instalado
  ansible.builtin.apt:
    name: nginx
    update_cache: true
    cache_valid_time: 3600

- name: O site está configurado
  ansible.builtin.template:
    src: site.conf.j2
    dest: /etc/nginx/sites-available/default
    mode: "0644"
  notify: Recarregar o nginx

- name: O serviço está ligado
  ansible.builtin.systemd_service:
    name: nginx
    state: started
    enabled: true
```

```jinja roles/nginx/templates/site.conf.j2
server {
    listen {{ nginx_porta }};
    location / {
        default_type text/plain;
        return 200 "{{ nginx_titulo }}\n";
    }
}
```

```yaml roles/nginx/handlers/main.yml
- name: Recarregar o nginx
  ansible.builtin.systemd_service:
    name: nginx
    state: reloaded
```

Repare no `src: site.conf.j2`, sem caminho. A role procura na própria pasta `templates`.

O playbook fica assim:

```yaml site.yml
- name: Servidores web
  hosts: web
  become: true
  roles:
    - role: nginx
      vars:
        nginx_titulo: Cantina da Ana
```

```bash
ansible-playbook site.yml
```

```text
TASK [Gathering Facts] ***
ok: [web1]
ok: [web2]
TASK [nginx : O pacote está instalado] ***
changed: [web1]
changed: [web2]
TASK [nginx : O site está configurado] ***
changed: [web1]
changed: [web2]
TASK [nginx : O serviço está ligado] ***
changed: [web2]
changed: [web1]
RUNNING HANDLER [nginx : Recarregar o nginx] ***
changed: [web1]
changed: [web2]
```

Na saída, o nome da role vem antes do nome da tarefa: `nginx : O pacote está instalado`. E a página responde:

```bash
ansible web1 -m ansible.builtin.command -a "python3 -c 'import urllib.request as u; print(u.urlopen(\"http://localhost\").read().decode())'"
```

```text
web1 | CHANGED | rc=0 >>
Cantina da Ana
```

## Três jeitos de chamar

| Jeito | Quando é lida | Use quando |
| --- | --- | --- |
| `roles:` no play | Antes, e roda **antes** das `tasks` | O caso comum |
| `import_role` numa tarefa | Antes, e roda **naquele ponto** | A ordem com outras tarefas importa |
| `include_role` numa tarefa | Na hora | Há `loop`, ou a escolha depende de um valor |

```yaml
tasks:
  - name: Preparar o disco antes
    ansible.builtin.debug:
      msg: disco pronto

  - name: Agora o nginx
    ansible.builtin.import_role:
      name: nginx

  - name: Um site por cliente
    ansible.builtin.include_role:
      name: site
    loop: [ana, bia]
    loop_control:
      loop_var: site_cliente
```

## O tamanho certo

- **Um assunto por role.** `nginx`, `usuarios`, `backup`. Uma role chamada `servidor` vira um depósito.
- **Prefixo nas variáveis.** `nginx_porta`, e não `porta`. As variáveis das roles **se misturam**, e o prefixo evita brigas.
- **Funciona sem configurar nada.** Os `defaults` devem bastar para um primeiro teste.

> [!sim] Quando criar uma
>
> Na **segunda** vez em que você copiar as mesmas tarefas. Na primeira, um playbook basta. Role criada por antecipação costuma acertar o problema errado.

> [!nao] Um erro comum
>
> Escrever `tasks:` dentro de `roles/nginx/tasks/main.yml`. O arquivo já **é** a lista de tarefas: começa direto no hífen. O mesmo vale para `handlers/main.yml`.

> [!atencao] Onde o Ansible procura
>
> Primeiro na pasta `roles` ao lado do playbook, depois nos caminhos de `roles_path`. Se duas roles têm o mesmo nome, vale a primeira encontrada. Aplicar a mesma role duas vezes no mesmo play, com os mesmos valores, roda **uma vez só**.
