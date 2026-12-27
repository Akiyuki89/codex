> [!definicao]
>
> Um **handler** é uma tarefa de plantão. Ela só roda quando outra tarefa **mudou** algo e a chamou com **`notify`**. O uso clássico: reiniciar o nginx **só se** a configuração mudou.

> [!analogia] O sino da cozinha
>
> Cada cozinheiro que termina um prato toca o sino. O garçom não sai correndo a cada toque: ele espera a rodada acabar e leva **tudo numa viagem só**. Se ninguém cozinhou nada, o sino não toca, e o garçom fica parado.

```animacao
sino-da-cozinha-ansible
```

## O sino em ação

```yaml nginx.yml
- name: Configurar o nginx
  hosts: web1
  become: true
  gather_facts: false
  vars:
    conexoes: 512
  tasks:
    - name: O nginx está instalado
      ansible.builtin.apt:
        name: nginx
        update_cache: true
        cache_valid_time: 3600

    - name: O limite de conexões está certo
      ansible.builtin.lineinfile:
        path: /etc/nginx/nginx.conf
        regexp: 'worker_connections'
        line: "    worker_connections {{ conexoes }};"
      notify: Recarregar o nginx

    - name: A página inicial está certa
      ansible.builtin.copy:
        content: "Cantina da Ana\n"
        dest: /var/www/html/index.html
        mode: "0644"
      notify: Recarregar o nginx

  handlers:
    - name: Recarregar o nginx
      ansible.builtin.systemd_service:
        name: nginx
        state: reloaded
```

```bash
ansible-playbook nginx.yml
```

```text
TASK [O nginx está instalado] ***
changed: [web1]
TASK [O limite de conexões está certo] ***
changed: [web1]
TASK [A página inicial está certa] ***
changed: [web1]
RUNNING HANDLER [Recarregar o nginx] ***
changed: [web1]
```

Duas tarefas avisaram, e o handler rodou **uma vez**, no fim. Rode de novo sem mudar nada:

```bash
ansible-playbook nginx.yml
```

```text
TASK [O nginx está instalado] ***
ok: [web1]
TASK [O limite de conexões está certo] ***
ok: [web1]
TASK [A página inicial está certa] ***
ok: [web1]
```

Nada mudou, ninguém avisou, e o nginx não foi incomodado.

## As regras do sino

1. Só avisa quem terminou em **`changed`**.
2. O handler roda no **fim da etapa**: depois de `pre_tasks`, depois de `roles` e `tasks`, depois de `post_tasks`.
3. Roda **uma vez**, por mais avisos que haja.
4. A ordem é a da **lista de handlers**, e não a dos avisos.

A regra 4 permite planejar: ponha “testar a configuração” **antes** de “recarregar”, e será sempre assim.

## Um aviso, vários ouvintes

Com **`listen`**, vários handlers respondem ao mesmo assunto:

```yaml ouvintes.yml
- name: Um assunto, dois ouvintes
  hosts: web1
  gather_facts: false
  tasks:
    - name: Algo mudou
      ansible.builtin.command: "true"
      notify: o site mudou

  handlers:
    - name: Limpar o cache
      ansible.builtin.debug:
        msg: cache limpo
      listen: o site mudou

    - name: Avisar a equipe
      ansible.builtin.debug:
        msg: equipe avisada
      listen: o site mudou
```

```bash
ansible-playbook ouvintes.yml
```

```text
TASK [Algo mudou] ***
changed: [web1]
RUNNING HANDLER [Limpar o cache] ***
ok: [web1] =>
    msg: cache limpo
RUNNING HANDLER [Avisar a equipe] ***
ok: [web1] =>
    msg: equipe avisada
```

Quem avisa não precisa saber quem escuta. Isso ajuda muito dentro de [roles](/conceitos/roles-no-ansible).

## Não dá para esperar o fim

Às vezes o próximo passo depende do reinício. Peça para tocar **já**:

```yaml
- name: Recarregar agora, antes do teste
  ansible.builtin.meta: flush_handlers

- name: Testar a página
  ansible.builtin.uri:
    url: http://localhost
```

## O handler que se perdeu

Veja a armadilha. A configuração muda, a tarefa **seguinte** falha, e o servidor sai da fila **antes** de o handler rodar. Você corrige o erro e roda de novo. Agora a configuração já está certa, a tarefa dá `ok`, ninguém avisa, e o serviço fica com a configuração **velha** na memória.

Duas defesas:

- **`force_handlers: true`** no play, ou `--force-handlers` no comando: os handlers já avisados rodam mesmo depois de uma falha.
- **`flush_handlers`** logo depois da mudança importante.

> [!sim] reloaded antes de restarted
>
> Quando o serviço aceita, prefira `reloaded`: ele relê a configuração sem derrubar quem está conectado. Guarde `restarted` para quando o programa em si mudou.

> [!nao] Um erro comum
>
> Escrever o nome do handler diferente do `notify`. Desde sempre o texto precisa ser **igual**, inclusive maiúsculas. O Ansible para com *The requested handler … was not found*, e isso é melhor que ignorar calado.

> [!atencao] Handler não é para tudo que depende de mudança
>
> Se a próxima ação precisa acontecer logo e só uma vez naquele ponto, um `when: resultado is changed` resolve. O handler vale quando **várias** tarefas podem pedir a **mesma** ação.
