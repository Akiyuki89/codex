> [!definicao]
>
> O **nginx** fica na porta do servidor: recebe a visita, cuida do **TLS** (o cadeado do navegador) e repassa o pedido para a aplicação, que escuta só por dentro. O Ansible escreve a configuração, cria ou busca o certificado e recarrega sem derrubar ninguém.

> [!analogia] A recepção do prédio
>
> Quem chega fala com a **recepcionista**, que confere o documento, fala baixo para ninguém ouvir e leva a pessoa até a sala certa. As salas não têm porta para a rua. O **crachá** dela tem validade, e alguém precisa renovar antes de vencer.

```animacao
recepcao-do-predio-ansible
```

## Uma role com cadeado

```yaml roles/portaria/defaults/main.yml
portaria_dominio: loja.exemplo.com
portaria_aplicacao: http://127.0.0.1:3000
portaria_certificado: "/etc/ssl/{{ portaria_dominio }}.crt"
portaria_chave: "/etc/ssl/private/{{ portaria_dominio }}.key"
```

```jinja roles/portaria/templates/site.conf.j2
server {
    listen 80;
    server_name {{ portaria_dominio }};
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    http2 on;
    server_name {{ portaria_dominio }};

    ssl_certificate     {{ portaria_certificado }};
    ssl_certificate_key {{ portaria_chave }};
    ssl_protocols       TLSv1.2 TLSv1.3;

    add_header Strict-Transport-Security "max-age=31536000" always;

    location / {
        proxy_pass {{ portaria_aplicacao }};
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```yaml roles/portaria/tasks/main.yml
- name: O nginx e a biblioteca de certificados estão instalados
  ansible.builtin.apt:
    name: [nginx, python3-cryptography]
    update_cache: true
    cache_valid_time: 3600

- name: A chave privada existe
  community.crypto.openssl_privatekey:
    path: "{{ portaria_chave }}"
    type: ECC
    curve: secp256r1
    mode: "0600"

- name: O pedido de certificado existe
  community.crypto.openssl_csr:
    path: "/etc/ssl/{{ portaria_dominio }}.csr"
    privatekey_path: "{{ portaria_chave }}"
    common_name: "{{ portaria_dominio }}"
    subject_alt_name: "DNS:{{ portaria_dominio }}"
    mode: "0644"

- name: O certificado de teste existe
  community.crypto.x509_certificate:
    path: "{{ portaria_certificado }}"
    csr_path: "/etc/ssl/{{ portaria_dominio }}.csr"
    privatekey_path: "{{ portaria_chave }}"
    provider: selfsigned
    selfsigned_not_after: +90d
    mode: "0644"
  notify: Recarregar o nginx

- name: O site está descrito
  ansible.builtin.template:
    src: site.conf.j2
    dest: "/etc/nginx/sites-available/{{ portaria_dominio }}"
    mode: "0644"
  notify: Recarregar o nginx

- name: O site está ligado
  ansible.builtin.file:
    src: "/etc/nginx/sites-available/{{ portaria_dominio }}"
    dest: "/etc/nginx/sites-enabled/{{ portaria_dominio }}"
    state: link
  notify: Recarregar o nginx

- name: O serviço está no ar
  ansible.builtin.systemd_service:
    name: nginx
    state: started
    enabled: true
```

```yaml roles/portaria/handlers/main.yml
- name: Testar a configuração
  ansible.builtin.command: nginx -t
  changed_when: false
  listen: Recarregar o nginx

- name: Recarregar de verdade
  ansible.builtin.systemd_service:
    name: nginx
    state: reloaded
  listen: Recarregar o nginx
```

São dois handlers ouvindo o mesmo aviso, na ordem da lista. Se o teste falha, a recarga não acontece, e o nginx segue no ar com a configuração antiga na memória.

```yaml site.yml
- name: Montar a portaria
  hosts: web1
  become: true
  gather_facts: false
  roles:
    - portaria
```

```bash
ansible-playbook site.yml | grep ok=
ansible-playbook site.yml | grep ok=
curl -sk --resolve loja.exemplo.com:443:$(getent hosts web1 | cut -d' ' -f1) https://loja.exemplo.com
```

```text
web1                       : ok=9    changed=8    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=7    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
Cantina aberta
```

O teste supõe uma aplicação já respondendo na porta 3000 do servidor. O `-k` do `curl` aceita o certificado de teste, que ninguém de fora assinou.

## O certificado de verdade

O **Let's Encrypt** assina de graça, com validade curta, e a renovação precisa ser automática. Há dois caminhos:

| Caminho | Como | Bom para |
| --- | --- | --- |
| **certbot** no servidor | O Ansible instala, pede uma vez, e um *timer* do sistema renova | Um servidor, um site |
| `community.crypto.acme_certificate` | O Ansible faz o pedido e a prova | Vários servidores com o mesmo certificado, prova por DNS |

O primeiro, em tarefas:

```yaml
- name: O certbot está instalado
  ansible.builtin.apt:
    name: [certbot, python3-certbot-nginx]

- name: O certificado foi pedido
  ansible.builtin.command:
    argv:
      - certbot
      - certonly
      - --webroot
      - --webroot-path=/var/www/html
      - --domain={{ portaria_dominio }}
      - --email={{ portaria_email }}
      - --agree-tos
      - --non-interactive
      - --deploy-hook=systemctl reload nginx
    creates: "/etc/letsencrypt/live/{{ portaria_dominio }}/fullchain.pem"
```

O `creates` faz o pedido acontecer uma vez só. O `--deploy-hook` recarrega o nginx a cada renovação. Sem ele, o arquivo é novo, e o nginx continua mostrando o velho.

Para testar, acrescente `--staging`. O serviço de verdade limita quantos certificados você pede por semana.

## Vigiar o vencimento

```yaml validade.yml
- name: Quanto falta para vencer
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: Ler o certificado
      community.crypto.x509_certificate_info:
        path: /etc/ssl/loja.exemplo.com.crt
        valid_at:
          daqui_a_30_dias: +30d
      register: certificado

    - name: Ainda vale daqui a 30 dias
      ansible.builtin.assert:
        that: certificado.valid_at.daqui_a_30_dias
        fail_msg: O certificado vence em menos de 30 dias
        success_msg: Válido por mais de 30 dias
```

```bash
ansible-playbook validade.yml
```

```text
    msg: Válido por mais de 30 dias
```

> [!nao] Um erro comum
>
> Pôr `validate: nginx -t -c %s` no template do site. O arquivo do site é só um **pedaço** da configuração, e o `nginx -t` reclama de tudo o que falta. Teste o conjunto inteiro, no handler, como aqui.

> [!atencao] Vários servidores, um certificado
>
> Com um balanceador na frente, o melhor é o cadeado ficar **nele**. Se precisar ficar em cada servidor, peça o certificado uma vez, com `run_once`, e distribua com `no_log` na tarefa da chave privada.
