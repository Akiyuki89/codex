> [!definicao]
>
> Esta é a **cola** para escrever: qual **módulo** faz o quê, que **palavras** acompanham uma tarefa e os **filtros** que mais aparecem.

> [!analogia] A parede de ferramentas
>
> Na oficina arrumada, cada ferramenta tem o contorno desenhado na parede. Você não procura: olha o **desenho** e estende a mão.

## O modelo de uma tarefa

```yaml
- name: O arquivo de ajustes está no lugar   # o estado, e não a ação
  ansible.builtin.template:                  # o módulo, com nome completo
    src: ajustes.conf.j2
    dest: /etc/loja/ajustes.conf
    mode: "0644"
  become: true                               # como administrador
  when: loja_ativa | bool                    # só se
  register: ajustes                          # guardar o resultado
  notify: Reiniciar a loja                   # avisar um handler, se mudou
  tags: [config]                             # etiqueta
```

## Módulos embutidos

Todos começam com `ansible.builtin.`.

| Quero | Módulo |
| --- | --- |
| Instalar pacote | `apt`, `dnf`, `package`, `pip` |
| Cadastrar repositório | `deb822_repository`, `yum_repository` |
| Cuidar de serviço | `systemd_service`, `service` |
| Usuário e grupo | `user`, `group` |
| Copiar arquivo pronto | `copy` |
| Gerar arquivo com variáveis | `template` |
| Criar pasta, link, mudar permissão, apagar | `file` |
| Mudar **uma linha** | `lineinfile` |
| Pôr um **bloco** num arquivo | `blockinfile` |
| Trocar um texto por outro | `replace` |
| Trazer arquivo do servidor | `fetch` |
| Ler um arquivo do servidor | `slurp` |
| Um arquivo existe? | `stat` |
| Achar arquivos | `find` |
| Baixar da internet | `get_url` |
| Descompactar | `unarchive` |
| Clonar repositório | `git` |
| Falar com uma API | `uri` |
| Agendar | `cron` |
| Rodar um programa | `command` |
| Rodar com `\|`, `>` ou `*` | `shell` |
| Reiniciar a máquina | `reboot` |

## Módulos que controlam a receita

| Quero | Módulo |
| --- | --- |
| Mostrar um valor | `debug` |
| Parar se algo não for verdade | `assert`, `fail` |
| Criar uma variável agora | `set_fact` |
| Carregar variáveis de um arquivo | `include_vars` |
| Esperar uma porta ou um arquivo | `wait_for` |
| Esperar a máquina voltar | `wait_for_connection` |
| Conferir uma tarefa em segundo plano | `async_status` |
| Pôr um servidor no inventário | `add_host`, `group_by` |
| Incluir tarefas ou roles | `import_tasks`, `include_tasks`, `import_role`, `include_role` |
| Rodar os handlers já | `meta: flush_handlers` |

## De outras collections

| Quero | Módulo |
| --- | --- |
| Contêiner, Compose | `community.docker.docker_container`, `docker_compose_v2` |
| Kubernetes, Helm | `kubernetes.core.k8s`, `kubernetes.core.helm` |
| Firewall | `community.general.ufw`, `ansible.posix.firewalld` |
| Ajuste do kernel, disco | `ansible.posix.sysctl`, `ansible.posix.mount` |
| Chave SSH autorizada | `ansible.posix.authorized_key` |
| Certificado | `community.crypto.x509_certificate`, `community.crypto.acme_certificate` |
| Postgres | `community.postgresql.postgresql_db`, `postgresql_user` |
| AWS | `amazon.aws.ec2_instance`, `amazon.aws.s3_object` |
| Windows | `ansible.windows.win_package`, `ansible.windows.win_service` |

## Palavras que acompanham a tarefa

| Palavra | Faz |
| --- | --- |
| `when` | [Só se](/conceitos/when-no-ansible) for verdade |
| `loop` | [Repete](/conceitos/loops-no-ansible). O valor da vez é `item` |
| `until`, `retries`, `delay` | Tenta de novo até dar certo |
| `register` | Guarda o resultado |
| `changed_when`, `failed_when` | [Você define](/conceitos/erros-no-ansible) o que é mudança e o que é falha |
| `block`, `rescue`, `always` | Tenta, trata, faz de qualquer jeito |
| `notify`, `listen` | Chama um [handler](/conceitos/handlers-no-ansible) |
| `delegate_to`, `run_once` | [Em outro lugar](/conceitos/delegate-to-e-run-once), ou uma vez só |
| `async`, `poll` | Em [segundo plano](/conceitos/paralelismo-no-ansible) |
| `no_log` | [Esconde](/conceitos/segredos-fora-dos-logs) a saída |
| `check_mode`, `diff` | Força ou desliga o [ensaio](/conceitos/check-mode-no-ansible) |
| `environment` | Variáveis de ambiente daquela tarefa |

No play, as principais são `hosts`, `become`, `gather_facts`, `vars`, `vars_files`, `serial`, `max_fail_percentage`, `strategy` e `module_defaults`.

## Filtros que mais aparecem

```yaml filtros.yml
- name: Uma volta pelos filtros
  hosts: localhost
  gather_facts: false
  vars:
    pratos:
      - { nome: moqueca, preco: 52, ativo: true }
      - { nome: feijoada, preco: 45, ativo: false }
      - { nome: baião, preco: 38, ativo: true }
  tasks:
    - name: Mostrar cada um
      ansible.builtin.debug:
        msg:
          - "default: {{ mesa | default('balcão') }}"
          - "int:     {{ '8080' | int + 1 }}"
          - "map:     {{ pratos | map(attribute='nome') | join(', ') }}"
          - "select:  {{ pratos | selectattr('ativo') | map(attribute='nome') | list }}"
          - "sum:     {{ pratos | sum(attribute='preco') }}"
          - "sort:    {{ (pratos | sort(attribute='preco') | first).nome }}"
          - "combine: {{ {'a': 1} | combine({'b': 2}) }}"
          - "base:    {{ '/srv/loja/app.conf' | basename }}"
          - "regex:   {{ 'loja-1.4.0' | regex_replace('^loja-', '') }}"
          - "ternary: {{ true | ternary('aberto', 'fechado') }}"
```

```bash
ansible-playbook filtros.yml
```

```text
msg:
- 'default: balcão'
- 'int:     8081'
- 'map:     moqueca, feijoada, baião'
- 'select:  [''moqueca'', ''baião'']'
- 'sum:     135'
- 'sort:    baião'
- 'combine: {''a'': 1, ''b'': 2}'
- 'base:    app.conf'
- 'regex:   1.4.0'
- 'ternary: aberto'
```

E mais: `to_json`, `to_nice_yaml`, `from_json`, `unique`, `union`, `difference`, `dict2items`, `items2dict`, `password_hash`, `b64encode`, `quote`. Os exemplos estão em [filtros de dados](/conceitos/filtros-de-dados-no-ansible).

## Variáveis que já existem

| Variável | Traz |
| --- | --- |
| `inventory_hostname` | O nome deste servidor no inventário |
| `groups['web']` | Os nomes do grupo |
| `hostvars['db1']` | As variáveis de outro servidor |
| `group_names` | Os grupos deste servidor |
| `ansible_facts['distribution']` | O sistema. É preciso ter colhido os [facts](/conceitos/facts-do-ansible) |
| `ansible_play_hosts` | Quem ainda está de pé neste play |
| `role_path`, `playbook_dir` | Onde estão os arquivos |

## Pegadinhas de escrita

| Escreveu | Escreva | Por quê |
| --- | --- | --- |
| `msg: {{ nome }}` | `msg: "{{ nome }}"` | Sem aspas, o YAML vê um dicionário |
| `mode: 644` | `mode: "0644"` | O número seria lido em outra base |
| `when: "{{ x }}"` | `when: x` | O `when` já é uma expressão |
| `when: vagas` | `when: vagas \| int > 0` | Precisa dar sim ou não |
| `versao: 1.10` | `versao: "1.10"` | Vira o número 1.1 |
| `ansible_hostname` | `ansible_facts['hostname']` | A forma curta está de saída |

> [!atencao] Na dúvida, pergunte ao terminal
>
> `ansible-doc -s ansible.builtin.systemd_service` imprime a tarefa com todos os parâmetros comentados, prontos para colar. É mais rápido que procurar na internet, e é sempre a versão que **você** tem instalada.
