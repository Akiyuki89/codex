> [!definicao]
>
> Mais quatro **exercícios**, agora com peças que se juntam. Aqui o pedido é maior, e o gabarito mostra só o que é **novo**. O resto você já tem nas trilhas anteriores.

> [!analogia] A primeira volta na rua
>
> No pátio, o cone não anda. Na rua, há ônibus, buraco e pedestre, tudo ao mesmo tempo. O instrutor vai no banco do lado, com um pedal de freio só dele. O freio, aqui, são os **testes**.

```animacao
primeira-volta-na-rua-ansible
```

## 5. Um template que conhece os vizinhos

**Pedido.** Gere um arquivo `enderecos.conf` com uma linha por servidor do grupo `web`, em ordem alfabética, mais uma linha para o banco. Se alguém entrar no inventário, o arquivo se atualiza sozinho.

**Prova.** O arquivo lista todos. Um servidor sem `porta` definida usa `8080`.

**Gabarito:**

```yaml lab5-inventario.yml
all:
  children:
    web:
      hosts:
        web1:
        web2: { porta: 9090 }
    banco:
      hosts:
        db1: { porta: 5432 }
  vars:
    ansible_connection: local
```

```jinja templates/enderecos.conf.j2
# {{ ansible_managed }}
{% for nome in groups['web'] | sort %}
web {{ nome }}:{{ hostvars[nome].porta | default(8080) }}
{% endfor %}
{% for nome in groups['banco'] | default([]) %}
banco {{ nome }}:{{ hostvars[nome].porta }}
{% endfor %}
```

```yaml lab5.yml
- name: A lista de vizinhos
  hosts: web1
  gather_facts: false
  tasks:
    - name: Os endereços estão no arquivo
      ansible.builtin.template:
        src: enderecos.conf.j2
        dest: ~/enderecos.conf
        mode: "0644"
```

```bash
ansible-playbook -i lab5-inventario.yml lab5.yml > /dev/null
cat ~/enderecos.conf
```

```text
# Ansible managed
web web1:8080
web web2:9090
banco db1:5432
```

O `ansible_connection: local` faz tudo na própria máquina de controle, sem SSH. Para estudar template, basta.

**Vá além.** Use `validate` para recusar um arquivo sem nenhuma linha `web`.

## 6. Publicar um contêiner

**Pedido.** No `web1`, com o [Docker já instalado](/conceitos/docker-com-ansible), publique o `nginx:1.30-alpine` na porta 8080. A receita só termina bem se a página responder **de fora** do servidor.

**Prova.** Trocar a versão recria o contêiner. Repetir a mesma versão não muda nada.

**Gabarito:**

```yaml lab6.yml
- name: Publicar a loja
  hosts: web1
  become: true
  gather_facts: false
  vars:
    loja_versao: 1.30-alpine
  tasks:
    - name: O contêiner está no ar e saudável
      community.docker.docker_container:
        name: loja
        image: "nginx:{{ loja_versao }}"
        state: healthy
        restart_policy: unless-stopped
        published_ports: ["8080:80"]
        healthcheck:
          test: ["CMD", "wget", "-q", "-O", "/dev/null", "http://127.0.0.1"]
          interval: 2s
          retries: 10

    - name: A página responde para quem está de fora
      ansible.builtin.uri:
        url: "http://{{ inventory_hostname }}:8080"
      delegate_to: localhost
      become: false
```

```bash
ansible-playbook lab6.yml | grep ok=
ansible-playbook lab6.yml | grep ok=
ansible-playbook lab6.yml -e loja_versao=1.29-alpine | grep ok=
```

```text
web1                       : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=2    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

O `changed` conta a história: um na primeira vez, zero na repetição, um na troca de versão. O `state: healthy` espera o teste de saúde do Docker. O `delegate_to: localhost` faz a visita **a partir da sua máquina**, o que prova também a porta publicada e o firewall.

## 7. Trocar sem derrubar

**Pedido.** Leve a versão nova aos dois servidores, um por vez. Se o primeiro falhar, o segundo **não pode** ser tocado.

**Prova.** Publique a versão `nao-existe`. O `web2` tem de seguir com a antiga.

**Gabarito.** São três linhas no play do exercício 6:

```yaml
- name: Publicar a loja, sem pressa
  hosts: web
  serial: 1
  max_fail_percentage: 0
```

Salve o play inteiro como `lab7.yml` e faça a prova:

```bash
ansible-playbook lab7.yml | grep ok=
ansible-playbook lab7.yml -e loja_versao=nao-existe > saida.txt || grep ok= saida.txt
ansible web -b -a "docker ps --format '{% raw %}{{ .Image }}{% endraw %}'"
```

```text
web1                       : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web2                       : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=0    changed=0    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0
web1 | CHANGED | rc=0 >>
nginx:1.30-alpine
web2 | CHANGED | rc=0 >>
nginx:1.30-alpine
```

Na segunda rodada, o `web2` nem aparece no resumo. Com `serial: 1`, cada servidor é um lote. A falha do `web1` encerra o playbook antes de o lote seguinte começar. O [artigo do rolling update](/conceitos/rolling-update-com-ansible) mostra também como tirar o servidor do balanceador durante a troca.

**Vá além.** Numa segunda janela, visite as duas páginas em laço, uma vez por segundo, durante a troca. Conte quantas visitas falham em cada servidor. Com um balanceador na frente, esse número deveria ser zero para quem está de fora.

## 8. Testes com Molecule

**Pedido.** Teste a role `vitrine` do [exercício 3](/conceitos/laboratorios-de-ansible). O teste deve criar um servidor, aplicar a role, provar a idempotência e conferir o **título** da página.

**Prova.** O `molecule test` passa. Depois, sabote a role com um `command: date` e veja o teste **falhar**. Teste que nunca falhou não prova nada.

**Gabarito.** Os arquivos `molecule.yml`, `create.yml` e `destroy.yml` são os do [artigo do Molecule](/conceitos/molecule). O que muda é a conferência:

```yaml roles/vitrine/molecule/default/verify.yml
- name: Conferir como um cliente
  hosts: all
  gather_facts: false
  tasks:
    - name: Abrir a vitrine
      ansible.builtin.uri:
        url: http://localhost
        return_content: true
      register: vitrine

    - name: O título está lá
      ansible.builtin.assert:
        that: vitrine.content is search('<h1>Cantina da Ana</h1>')
        fail_msg: A página abriu, mas sem o título
```

```bash
cd roles/vitrine && molecule test 2>&1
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

Agora, a sabotagem:

```bash
cd roles/vitrine
printf -- '\n- name: Olhar a data\n  ansible.builtin.command: date\n' >> tasks/main.yml
molecule test 2>&1
```

```text
CRITICAL Idempotence test failed because of the following tasks:
*  => vitrine : Olhar a data
ERROR    [default > idempotence] Executed: Failed
```

O `date` diz “mudou” a cada execução, e o teste não perdoa.

## O desafio que junta tudo

Num repositório só, sem olhar os gabaritos:

- [ ] um inventário de teste e um de produção;
- [ ] as roles `base`, `docker` e `loja`, cada uma com teste;
- [ ] um segredo no Vault, usado num template;
- [ ] um deploy com `serial: 1` e volta automática;
- [ ] `ansible-lint` limpo no perfil `safety`;
- [ ] um pipeline que rode os testes a cada mudança.

Quando ele passar, você está pronto para o [projeto final](/conceitos/projeto-final-de-ansible).

> [!atencao] Peça a alguém para rodar
>
> Entregue o repositório a um colega, sem explicar nada, só com o README. Fique calado e anote cada pergunta dele. Cada uma é uma linha que faltou no README ou um valor que só existia na sua cabeça.
