> [!definicao]
>
> O módulo **`uri`** faz **requisições HTTP**: ele pede uma página, manda um JSON e lê a resposta. Com ele, o Ansible configura qualquer sistema que tenha uma **API**, um balcão de atendimento feito para programas.

> [!analogia] O balcão do cartório
>
> Você preenche um formulário, entrega no balcão e recebe um carimbo: “feito”, “não existe”, “sem permissão”. O carimbo é o **código da resposta**. E, antes de pedir uma certidão nova, vale perguntar: “já não existe uma no meu nome?”.

```animacao
balcao-do-cartorio-ansible
```

## Uma API de brinquedo

Para praticar, esta API guarda pratos na memória. Rode-a na máquina de controle, com `python3 api.py &`:

```py api.py
import json
from http.server import BaseHTTPRequestHandler, HTTPServer

pratos = {}

class Balcao(BaseHTTPRequestHandler):
    def responde(self, codigo, corpo):
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(corpo).encode())

    def do_GET(self):
        nome = self.path.removeprefix("/pratos/")
        achou = nome in pratos
        self.responde(200 if achou else 404, pratos.get(nome, {"erro": "não existe"}))

    def do_POST(self):
        if self.headers.get("Authorization") != "Bearer abc123":
            return self.responde(401, {"erro": "sem permissão"})
        prato = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        pratos[prato["nome"]] = prato
        self.responde(201, prato)

    def log_message(self, *args):
        pass

HTTPServer(("127.0.0.1", 8000), Balcao).serve_forever()
```

## Perguntar, depois criar

```yaml prato.yml
- name: Cadastrar o prato pela API
  hosts: localhost
  gather_facts: false
  vars:
    api: http://127.0.0.1:8000
    api_token: abc123 # numa receita de verdade, vem do cofre
  tasks:
    - name: Já existe?
      ansible.builtin.uri:
        url: "{{ api }}/pratos/moqueca"
        status_code: [200, 404]
      register: consulta

    - name: Criar só se faltar
      ansible.builtin.uri:
        url: "{{ api }}/pratos"
        method: POST
        headers:
          Authorization: "Bearer {{ api_token }}"
        body_format: json
        body:
          nome: moqueca
          preco: 48
        status_code: 201
      no_log: true
      changed_when: true
      when: consulta.status == 404

    - name: Conferir o que ficou gravado
      ansible.builtin.uri:
        url: "{{ api }}/pratos/moqueca"
      register: prato

    - name: Mostrar
      ansible.builtin.debug:
        msg: "{{ prato.json.nome }} custa {{ prato.json.preco }}"
```

```bash
ansible-playbook prato.yml
echo "--- segunda vez ---"
ansible-playbook prato.yml
```

```text
TASK [Já existe?] ***
ok: [localhost]
TASK [Criar só se faltar] ***
changed: [localhost]
TASK [Conferir o que ficou gravado] ***
ok: [localhost]
TASK [Mostrar] ***
ok: [localhost] =>
    msg: moqueca custa 48
localhost                  : ok=4    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
--- segunda vez ---
TASK [Já existe?] ***
ok: [localhost]
TASK [Criar só se faltar] ***
skipping: [localhost]
TASK [Conferir o que ficou gravado] ***
ok: [localhost]
TASK [Mostrar] ***
ok: [localhost] =>
    msg: moqueca custa 48
localhost                  : ok=3    changed=0    unreachable=0    failed=0    skipped=1    rescued=0    ignored=0
```

- **`status_code`** — a lista do que é aceitável. O 404 aqui é uma resposta útil, e não um erro.
- **`body_format: json`** — transforma o `body` em JSON e põe o cabeçalho certo.
- **`prato.json`** — a resposta já aberta, pronta para usar.
- **`changed_when: true`** — o `uri` diz `ok` mesmo quando cria algo. Aqui você corrige.
- **`no_log: true`** — o [token](/conceitos/segredos-fora-dos-logs) não aparece na saída.

Quando a API tem **PUT**, que quer dizer “deixe assim”, prefira-o ao POST. Repetir um PUT não cria outro prato.

## A porta certa: módulo antes do uri

Antes de escrever três tarefas com `uri`, veja se há um módulo pronto. Ele já pergunta antes de criar:

| Sistema | Módulo |
| --- | --- |
| DNS na AWS | `amazon.aws.route53` |
| DNS na Cloudflare | `community.general.cloudflare_dns` |
| Servidor DNS próprio | `community.general.nsupdate` |
| GitHub | `community.general.github_repo` |
| Grafana | `community.grafana.grafana_dashboard` |

```yaml dns.yml
- name: Apontar o domínio para o servidor
  hosts: localhost
  gather_facts: false
  tasks:
    - name: O registro existe
      community.general.cloudflare_dns:
        zone: exemplo.com
        record: loja
        type: A
        value: 203.0.113.10
        api_token: "{{ cloudflare_token }}"
        state: present
```

## Firewall

O firewall decide quais portas o servidor abre para a rede. Há um módulo para cada família:

```yaml firewall.yml
- name: Abrir só o necessário
  hosts: web
  become: true
  tasks:
    - name: No Debian e no Ubuntu, com ufw
      community.general.ufw:
        rule: allow
        port: "443"
        proto: tcp
      when: ansible_facts['os_family'] == 'Debian'

    - name: Na família Red Hat, com firewalld
      ansible.posix.firewalld:
        service: https
        state: enabled
        permanent: true
        immediate: true
      when: ansible_facts['os_family'] == 'RedHat'
```

No `firewalld`, **`permanent`** vale depois do boot, e **`immediate`** vale agora. Ponha os dois, ou a porta some quando o servidor reiniciar. O [hardening](/conceitos/hardening-com-ansible) mostra a ordem certa para não se trancar para fora.

> [!nao] Um erro comum
>
> Rodar o `uri` com `hosts: web`, para uma API externa, sem `run_once`. Com dez servidores, são dez cadastros iguais. Ou o play roda no `localhost`, ou a tarefa leva `run_once: true`.

> [!atencao] De onde sai o pedido?
>
> A requisição parte **do servidor alvo**, e não da sua máquina. Isso é ótimo para testar “este servidor alcança o banco?”. Se quem deve perguntar é você, use `delegate_to: localhost`.
