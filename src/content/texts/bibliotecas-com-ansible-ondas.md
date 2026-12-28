> [!definicao]
>
> Uma **onda** (*serial*) é um grupo de servidores atualizado junto. O Ansible só começa a próxima onda se a anterior terminou bem. O estrago possível de uma versão ruim fica do tamanho da **primeira onda**.

> [!analogia] O caldeirão da sopa
>
> A cozinheira nova não joga o sal no caldeirão de cem pratos. Ela tempera **uma concha**, prova, e só depois tempera a panela média e o caldeirão. Se a concha ficou salgada, perdeu-se uma concha.

```animacao
caldeirao-da-sopa-ansible
```

## As ondas

```yaml atualizar.yml
# ansible-playbook -i inventarios/producao atualizar.yml -e catalogo_versao=1.1.0
- name: Trocar a versão do catálogo em ondas
  hosts: catalogo
  become: true
  # Uma cobaia, depois três, depois o resto. Uma falha impede a onda seguinte.
  serial: "{{ ondas | default([1, 3, '100%']) }}"
  max_fail_percentage: 0
  vars:
    porta: "{{ groups['balanceador'][0] }}"
  tasks:
    - name: Trocar este servidor, com volta
      block:
        - name: Ver qual versão está no ar
          ansible.builtin.stat:
            path: /opt/catalogo/atual
          register: antes

        - name: Parar de receber gente nova
          ansible.builtin.include_tasks: tarefas/balanceador.yml
          vars: { estado: drain }

        - name: Instalar a versão {{ catalogo_versao }}
          ansible.builtin.include_role:
            name: catalogo

      rescue:
        - name: Voltar para a versão anterior
          ansible.builtin.file:
            src: "{{ antes.stat.lnk_target }}"
            dest: /opt/catalogo/atual
            state: link

        - name: Ligar a versão anterior
          ansible.builtin.systemd_service:
            name: catalogo
            state: restarted

        - name: A anterior está respondendo
          ansible.builtin.uri:
            url: http://127.0.0.1:8000/saude
          register: volta
          until: volta.status == 200
          retries: 10
          delay: 1

        - name: Interromper as próximas ondas
          ansible.builtin.fail:
            msg: >-
              {{ catalogo_versao }} não respondeu em {{ inventory_hostname }}.
              O servidor voltou para {{ antes.stat.lnk_target | basename }}.

      always:
        - name: Voltar a receber gente
          ansible.builtin.include_tasks: tarefas/balanceador.yml
          vars: { estado: ready }
```

O desenho está nos três blocos:

| Bloco | Quando roda | O que faz |
| --- | --- | --- |
| `block` | Sempre | Sai da porta, instala e confere |
| `rescue` | Só se algo falhou | Volta para a versão anterior e **falha de propósito** |
| `always` | Nos dois casos | Volta para a porta |

O `fail` no fim do `rescue` parece estranho. O servidor já está bem, então por que falhar? Porque, para o Ansible, um `rescue` bem-sucedido **apaga o erro**. Sem o `fail`, a segunda onda começaria com a mesma versão ruim.

`max_fail_percentage: 0` completa: uma falha na onda, e a troca inteira para.

A variável `antes` merece um olhar. Ela guarda para onde o link apontava **antes** da mudança. A volta não depende de alguém lembrar qual era a versão.

## A porta de entrada

```yaml roles/balanceador/tasks/main.yml
- name: Pacotes da porta de entrada
  ansible.builtin.apt:
    name: [haproxy, socat]
    install_recommends: false

- name: Quem está atrás da porta
  ansible.builtin.template:
    src: haproxy.cfg.j2
    dest: /etc/haproxy/haproxy.cfg
    mode: "0644"
    validate: /usr/sbin/haproxy -c -f %s
  notify: Recarregar o HAProxy

- name: Porta de entrada ligada
  ansible.builtin.systemd_service:
    name: haproxy
    enabled: true
    state: started
```

```yaml roles/balanceador/handlers/main.yml
- name: Recarregar o HAProxy
  ansible.builtin.systemd_service:
    name: haproxy
    state: reloaded
```

```yaml roles/balanceador/defaults/main.yml
balanceador_porta: 8080
balanceador_catalogo_porta: 8000
```

```jinja roles/balanceador/templates/haproxy.cfg.j2
global
  stats socket /run/haproxy/admin.sock mode 600 level admin
  user haproxy
  group haproxy
  log /dev/log local0 warning

defaults
  mode http
  log global
  timeout connect 2s
  timeout client 30s
  timeout server 10s
  option redispatch
  retries 2

frontend rua
  bind :{{ balanceador_porta }}
  default_backend catalogo

backend catalogo
  balance leastconn
  option httpchk GET /saude
  default-server check inter 1s fall 2 rise 2
{% for servidor in groups['catalogo'] | sort %}
  server {{ servidor }} {{ hostvars[servidor].ansible_host | default(servidor) }}:{{ balanceador_catalogo_porta }}
{% endfor %}
```

O laço do final lê o grupo `catalogo` do inventário. Servidor novo no inventário vira linha nova no HAProxy, sem ninguém lembrar de avisar a porta.

## Sair da porta com educação

```yaml tarefas/balanceador.yml
# Fala com o HAProxy pelo soquete de administração. estado: drain ou ready.
- name: Pedir a situação {{ estado }}
  ansible.builtin.command:
    cmd: socat stdio /run/haproxy/admin.sock
    stdin: set server catalogo/{{ inventory_hostname }} state {{ estado }}
  delegate_to: "{{ porta }}"
  changed_when: false

- name: Esperar a situação mudar
  ansible.builtin.command:
    cmd: socat stdio /run/haproxy/admin.sock
    stdin: show stat catalogo 4 -1
  delegate_to: "{{ porta }}"
  changed_when: false
  register: placar
  vars:
    linha: "{{ placar.stdout_lines | default([]) | select('search', ',' ~ inventory_hostname ~ ',') | first | default('') }}"
    # Coluna 5: pedidos em andamento. Coluna 18: situação.
    pronto: "{{ linha.split(',')[4] == '0' if estado == 'drain' else linha.split(',')[17] == 'UP' }}"
  until: linha != "" and pronto
  retries: 30
  delay: 1
```

`delegate_to` faz a tarefa rodar em **outro** servidor: quem conversa com o HAProxy é a `porta-1`, em nome de cada catálogo.

`drain` quer dizer “não mande gente nova, e deixe terminar quem está aí”. A segunda tarefa espera a conta de pedidos em andamento chegar a **zero**. Na volta, espera a situação virar `UP`, que só acontece depois de duas checagens de saúde boas.

**Uma volta completa, por servidor**

```fluxo
drain: ninguém novo entra
Os pedidos em andamento terminam
A pasta nova chega, e o link vira
O serviço reinicia e responde com a versão certa
ready: a porta confere a saúde e volta a mandar gente
```

## A versão que não funciona

A 1.2.0 lê uma configuração nova, que **ninguém criou** nos servidores. É um clássico: funciona no computador de quem programou.

```py versoes/1.2.0/catalogo.py
VERSAO = "1.2.0"
LIVROS = ["Vidas Secas", "Quarto de Despejo", "A Hora da Estrela"]
ACERVO = os.environ["ACERVO_URL"]  # novidade desta versão, que ninguém configurou
```

Ela morre ao ligar. Fim da execução, com os oito em produção:

```text
fatal: [catalogo-01]: FAILED! =>
    changed: false
    msg: 1.2.0 não respondeu em catalogo-01. O servidor voltou para 1.1.0.

PLAY RECAP *********************************************************************
catalogo-01                : ok=20   changed=4    unreachable=0    failed=1    skipped=0    rescued=1    ignored=0
```

Os servidores 2 a 8 nem aparecem no placar: a onda deles **nunca começou**.

## Rodar

```bash
ansible-playbook -i inventarios/producao atualizar.yml -e catalogo_versao=1.1.0
```

A troca boa, nos oito, levou 14 segundos. O `-e` vence qualquer outra definição da variável. Depois que a versão se provar boa, grave o número em `geral.yml`. Senão, o próximo `site.yml` **traz a versão antiga de volta**, porque é ela que o inventário descreve.

> [!nao] Atualizar com o site.yml
>
> Mudar o número no inventário e rodar `site.yml` reinicia os oito ao mesmo tempo. O `site.yml` serve para conferir e para servidores novos. Troca de versão tem dono: `atualizar.yml`.

> [!atencao] Ondas não acham todo defeito
>
> A cobaia prova que a versão **liga e responde**. Um cálculo errado, ou uma lentidão que só aparece com movimento, passa por ela. Quem quiser mais segurança põe uma pausa depois da primeira onda e compara os erros da cobaia com os dos outros, com [métricas](/tecnologias/prometheus-grafana).
