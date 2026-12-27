> [!definicao]
>
> O Ansible cuida de vários servidores **ao mesmo tempo**. **`forks`** diz quantos. A **estratégia** (*strategy*) diz se um espera o outro. E o **`async`** solta uma tarefa longa e segue sem ficar parado olhando.

> [!analogia] A cozinha com cinco cozinheiros
>
> São vinte pedidos e **cinco cozinheiros**: atendem cinco por vez (forks). O chef pode exigir que todos terminem a entrada antes de começar o prato principal (linear) ou deixar cada um correr (free). O assado de três horas vai para o **forno com alarme**: ninguém fica olhando para ele (async).

```animacao
cinco-cozinheiros-ansible
```

## Forks

```ini
[defaults]
forks = 20
```

Com 100 servidores e `forks = 5`, cada tarefa faz 20 rodadas. Com 50, faz duas. O limite é a **sua** máquina: cada fork é um processo, com memória e conexão próprias. Suba aos poucos, de 20 em 20, e observe a memória.

## Linear ou free

```yaml corrida.yml
- name: Uma corrida
  hosts: web
  gather_facts: false
  strategy: "{{ modo }}"
  tasks:
    - name: Passo 1, lento no web1
      ansible.builtin.command: "sleep {{ 3 if inventory_hostname == 'web1' else 0 }}"
      changed_when: false

    - name: Passo 2
      ansible.builtin.command: "true"
      changed_when: false
```

```bash
echo "== linear =="; ansible-playbook corrida.yml -e modo=linear | grep -E 'TASK|^ok'
echo "== free ==";   ansible-playbook corrida.yml -e modo=free | grep -E 'TASK|^ok'
```

```text
== linear ==
TASK [Passo 1, lento no web1]
ok: [web2]
ok: [web1]
TASK [Passo 2]
ok: [web1]
ok: [web2]
== free ==
TASK [Passo 1, lento no web1]
ok: [web2]
TASK [Passo 2]
ok: [web2]
TASK [Passo 1, lento no web1]
ok: [web1]
TASK [Passo 2]
ok: [web1]
```

No **linear**, o `web2` terminou logo e esperou. No **free**, ele fez os dois passos sem esperar ninguém.

| Estratégia | Boa para |
| --- | --- |
| `linear` | Quase tudo. A saída é legível, e a ordem, previsível |
| `free` | Servidores que não dependem uns dos outros, como uma atualização geral |
| `host_pinned` | Terminar um servidor inteiro antes de pegar o próximo da fila |

## Um freio só numa tarefa

Uma tarefa chama uma API que aguenta poucos pedidos, enquanto o resto pode correr. O **`throttle`** freia **aquela** tarefa:

```yaml
- name: Registrar no sistema de licenças
  ansible.builtin.uri:
    url: https://licencas.exemplo.com/registrar
    method: POST
  throttle: 2
```

Ele só diminui: um `throttle` maior que o `forks` não faz efeito.

## O forno com alarme

Uma tarefa de meia hora segura a conexão SSH aberta, e uma oscilação da rede põe tudo a perder. O **`async`** a solta no servidor e pergunta de tempos em tempos:

```yaml forno.yml
- name: Assar sem ficar olhando
  hosts: web1
  gather_facts: false
  tasks:
    - name: Pôr o assado no forno
      ansible.builtin.command: sleep 6
      async: 60
      poll: 0
      register: assado
      changed_when: true

    - name: Fazer a salada enquanto isso
      ansible.builtin.debug:
        msg: salada pronta

    - name: Esperar o alarme
      ansible.builtin.async_status:
        jid: "{{ assado.ansible_job_id }}"
      register: forno
      until: forno is finished
      retries: 10
      delay: 2
```

```bash
ansible-playbook forno.yml
```

```text
TASK [Pôr o assado no forno] ***
changed: [web1]
TASK [Fazer a salada enquanto isso] ***
ok: [web1] =>
    msg: salada pronta
TASK [Esperar o alarme] ***
FAILED - RETRYING: [web1]: Esperar o alarme (9 retries left).
FAILED - RETRYING: [web1]: Esperar o alarme (8 retries left).
FAILED - RETRYING: [web1]: Esperar o alarme (7 retries left).
changed: [web1]
```

- **`async: 60`** — o tempo máximo, em segundos. Passou disso, é interrompida.
- **`poll: 0`** — solta e segue. Você confere depois.
- **`poll: 10`** — fica na tarefa, mas pergunta a cada 10 segundos, sem depender de uma conexão aberta o tempo todo.
- **`async_status`** — pergunta “acabou?” pelo número do serviço, o `ansible_job_id`.

## Vários assados juntos

Um `loop` normal faz um item por vez. Com `async` e `poll: 0`, todos começam juntos:

```yaml juntos.yml
- name: Três de uma vez
  hosts: web1
  gather_facts: false
  tasks:
    - name: Começar os três
      ansible.builtin.command: "sleep {{ item }}"
      loop: [3, 3, 3]
      async: 30
      poll: 0
      register: fornadas
      changed_when: true

    - name: Esperar os três
      ansible.builtin.async_status:
        jid: "{{ item.ansible_job_id }}"
      loop: "{{ fornadas.results }}"
      loop_control:
        label: "{{ item.item }}s"
      register: fim
      until: fim is finished
      retries: 20
      delay: 1
```

```bash
TIMEFORMAT='levou %0R segundos'; time ansible-playbook juntos.yml > /dev/null
```

```text
levou 5 segundos
```

Um atrás do outro, só os `sleep` já somariam 9 segundos.

> [!nao] Um erro comum
>
> Soltar com `poll: 0` e **nunca conferir**. Se o trabalho falhar, ninguém fica sabendo: a tarefa apareceu verde só porque **começou**. Todo `poll: 0` pede um `async_status` mais adiante.

> [!atencao] Nem tudo pode ir para o fundo
>
> O gerenciador de pacotes tranca um arquivo enquanto trabalha. Dois `apt` em segundo plano no mesmo servidor brigam pela tranca. O `async` serve para tarefas **independentes**: downloads, backups, compilações.
