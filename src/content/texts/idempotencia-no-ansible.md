> [!definicao]
>
> Uma operação é **idempotente** quando repeti-la **não muda mais nada** depois da primeira vez. No Ansible isso funciona porque você descreve o **estado desejado** (*desired state*), “a mesa posta”, em vez de dar a ordem “ponha a mesa”.

> [!analogia] A mesa já está posta
>
> Peça a um robô distraído: “ponha quatro pratos na mesa”. Peça três vezes e haverá doze pratos. Agora peça a um garçom atento: “quero a mesa **com quatro pratos**”. Ele olha, vê que já estão lá e não faz nada. O Ansible é o garçom atento.

```animacao
mesa-posta-ansible
```

## Vendo acontecer

```yaml mesa.yml
- name: Deixar a mesa posta
  hosts: web1
  become: true
  tasks:
    - name: A pasta do cardápio existe
      ansible.builtin.file:
        path: /srv/cardapio
        state: directory
        mode: "0755"

    - name: O prato do dia está escrito
      ansible.builtin.copy:
        content: "Prato do dia: moqueca\n"
        dest: /srv/cardapio/hoje.txt
        mode: "0644"
```

Primeira rodada:

```bash
ansible-playbook mesa.yml
```

```text
TASK [A pasta do cardápio existe] **********************************************
changed: [web1]

TASK [O prato do dia está escrito] *********************************************
changed: [web1]

PLAY RECAP *********************************************************************
web1                       : ok=3    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Segunda rodada, sem mudar uma letra:

```bash
ansible-playbook mesa.yml
```

```text
TASK [A pasta do cardápio existe] **********************************************
ok: [web1]

TASK [O prato do dia está escrito] *********************************************
ok: [web1]

PLAY RECAP *********************************************************************
web1                       : ok=3    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

O `changed=2` virou `changed=0`. O Ansible entrou, olhou, viu tudo no lugar e saiu.

## O que cada palavra quer dizer

| Resultado | Significa |
| --- | --- |
| `ok` | Conferi, e já estava certo |
| `changed` | Estava diferente, e eu corrigi |
| `skipped` | A condição da tarefa não valeu para este servidor |
| `failed` | Tentei e deu errado |
| `unreachable` | Nem consegui entrar |

## Alguém mexeu à mão

De madrugada, um colega entra no servidor e troca o prato:

```bash
ssh chef@web1 'echo "Prato do dia: miojo" | sudo tee /srv/cardapio/hoje.txt'
```

Rode a receita de novo. Só a tarefa que saiu do lugar é refeita:

```bash
ansible-playbook mesa.yml
```

```text
TASK [A pasta do cardápio existe] **********************************************
ok: [web1]

TASK [O prato do dia está escrito] *********************************************
changed: [web1]

PLAY RECAP *********************************************************************
web1                       : ok=3    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Repare que ele corrigiu o desvio **e contou para você** onde ele estava.

## Quem quebra a idempotência

O módulo `shell` executa o que você mandar, sem conferir nada antes. Este exemplo acrescenta uma linha **a cada rodada**:

```yaml doze-pratos.yml
- name: O robô distraído
  hosts: web1
  become: true
  tasks:
    - name: Acrescentar um prato
      ansible.builtin.shell: echo "prato" >> /srv/mesa.txt
```

```bash
ansible-playbook doze-pratos.yml > /dev/null
ansible-playbook doze-pratos.yml > /dev/null
ansible-playbook doze-pratos.yml > /dev/null
ansible web1 -a "cat /srv/mesa.txt"
```

```text
web1 | CHANGED | rc=0 >>
prato
prato
prato
```

Três rodadas, três pratos. Há jeitos de consertar, e eles estão em [command ou shell](/conceitos/command-ou-shell-no-ansible).

> [!sim] Rode duas vezes, sempre
>
> Terminou de escrever? Rode a receita **duas vezes** seguidas. A segunda tem de dar `changed=0`. Se não deu, há uma tarefa que age sem olhar.

> [!atencao] Ele só cuida do que está escrito
>
> Apagar uma tarefa da receita **não desfaz** o que ela fez. Se a receita dizia “nginx presente” e você removeu a linha, o nginx continua instalado. Para tirar, escreva o contrário: `state: absent`.
