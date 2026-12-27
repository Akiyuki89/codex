> [!definicao]
>
> Quase todo playbook lento perde tempo em **três lugares**: idas e voltas pela rede, informação coletada sem uso e tarefas que fazem fila sem precisar. Cada um tem o seu ajuste. O primeiro passo é **medir**, para saber qual dos três é o seu caso.

> [!analogia] O entregador e o cronômetro
>
> O dono da pizzaria acha que a moto é lenta. O entregador anota o tempo de cada parada e descobre: a moto vai bem, mas ele volta à loja **a cada pizza**. Levar quatro na mesma viagem resolveu. Trocar de moto não teria mudado nada.

```animacao
entregador-com-cronometro-ansible
```

## Medir

```ini ansible.cfg
[defaults]
inventory = inventario.yml
remote_user = chef
interpreter_python = auto_silent
callbacks_enabled = ansible.posix.profile_tasks
```

```yaml lento.yml
- name: Onde o tempo vai embora
  hosts: web
  tasks:
    - name: Baixar o cardápio
      ansible.builtin.command: sleep 2
      changed_when: false

    - name: Conferir as mesas
      ansible.builtin.command: sleep 1
      changed_when: false

    - name: Dar bom dia
      ansible.builtin.debug:
        msg: Bom dia
```

```bash
ansible-playbook lento.yml
```

```text
Baixar o cardápio ------------------------------------------------------- 2.36s
Conferir as mesas ------------------------------------------------------- 1.30s
Gathering Facts --------------------------------------------------------- 0.99s
Dar bom dia ------------------------------------------------------------- 0.03s
```

O **`profile_tasks`** é um [callback](/conceitos/criar-plugins-do-ansible) que põe o tempo ao lado de cada tarefa, da mais lenta para a mais rápida. Comece sempre pela primeira linha da lista. O `Gathering Facts` costuma aparecer lá em cima, e muita gente nem sabe que ele roda.

## Cortar viagens

Sem ajuste, cada tarefa faz várias viagens por SSH: cria uma pasta temporária, copia o módulo, executa, apaga. O **pipelining** manda o módulo **pela própria conexão** já aberta e dispensa a cópia:

```ini
[defaults]
forks = 20

[ssh_connection]
pipelining = true
ssh_args = -C -o ControlMaster=auto -o ControlPersist=10m
```

| Ajuste | O que muda | Cuidado |
| --- | --- | --- |
| `pipelining` | Menos viagens por tarefa | Falha se o `sudo` do servidor exigir terminal (`requiretty`) |
| `ControlPersist` | A conexão fica aberta entre as tarefas. O padrão é 60 segundos | Conexões paradas ocupam o servidor |
| `forks` | Mais [servidores ao mesmo tempo](/conceitos/paralelismo-no-ansible). O padrão é 5 | Cada fork gasta memória da **sua** máquina |

## A ficha que ninguém leu

Antes de cada play, o Ansible coleta os [facts](/conceitos/facts-do-ansible), a ficha de cada servidor. Você tem três saídas:

| Situação | Faça |
| --- | --- |
| O play não usa nenhum fact | `gather_facts: false` |
| Usa só alguns | `gather_subset: [min, network]`, por exemplo |
| Vários playbooks usam os mesmos | Guarde em **cache** |

O cache é ligado no `ansible.cfg`:

```ini
[defaults]
gathering = smart
fact_caching = ansible.builtin.jsonfile
fact_caching_connection = .cache/fatos
fact_caching_timeout = 7200
```

Com `smart`, o Ansible só coleta de quem ainda não tem ficha guardada. O prazo, em segundos, evita usar informação velha: sem ele, um servidor que ganhou memória hoje segue “com pouca” até amanhã. O padrão é um dia.

## Pedir tudo de uma vez

```yaml
# lento: abre o gerenciador de pacotes três vezes
- name: Os pacotes estão instalados
  ansible.builtin.apt:
    name: "{{ item }}"
  loop: [curl, git, jq]

# rápido: uma vez só
- name: Os pacotes estão instalados
  ansible.builtin.apt:
    name: [curl, git, jq]
```

O mesmo raciocínio vale para muitos arquivos pequenos. Um `copy` por arquivo faz uma viagem para cada um. Para uma pasta com centenas, compacte e use o [`unarchive`](/conceitos/arquivos-no-ansible), ou o `ansible.posix.synchronize`, que usa o `rsync`.

Tarefa demorada e independente vai para o fundo com [`async`](/conceitos/paralelismo-no-ansible).

## Quando o freio é bom

Com nuvem, o gargalo troca de lugar: a **API** aceita um número limitado de pedidos e recusa o excesso (*rate limit*).

- **Guarde o inventário dinâmico.** `cache: true` e `cache_timeout: 300` no arquivo do [inventário](/conceitos/inventario-dinamico) evitam perguntar de novo a cada comando.
- **Limite a tarefa que chama a API** com `throttle: 2`.
- **Tente de novo com calma**: `retries` e `delay` na tarefa.
- **Pergunte uma vez** e reparta a resposta, com [`run_once`](/conceitos/delegate-to-e-run-once).

E num [rolling update](/conceitos/rolling-update-com-ansible), o `serial` deixa tudo mais lento **de propósito**. Não o aumente só para ganhar minutos: ele limita quantos servidores uma versão ruim derruba.

> [!nao] Um erro comum
>
> Subir o `forks` para 200 e parar por aí. Se o problema é uma tarefa que baixa o mesmo arquivo em cem servidores, mais braços só entopem a rede. Leia o cronômetro, mude **uma** coisa e meça de novo.

> [!atencao] Muito servidor, pouco tempo
>
> Acima de algumas centenas de servidores, vale inverter o caminho: o **`ansible-pull`** faz cada um buscar o repositório e aplicar a receita em si mesmo, por agendamento. Ninguém espera fila. Em troca, você perde a visão única do resultado e precisa juntar os registros em outro lugar.
