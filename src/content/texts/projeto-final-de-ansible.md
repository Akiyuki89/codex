> [!definicao]
>
> O projeto junta a trilha inteira: uma **loja** com site em Next.js, API em NestJS e banco Postgres, em quatro máquinas na AWS. Esta parte **constrói**. A [segunda parte](/conceitos/operacao-do-projeto-final-de-ansible) cuida do **dia a dia**: observar, guardar cópias, publicar e atender o telefone de madrugada.

> [!analogia] A inauguração do restaurante
>
> Primeiro vem a obra: paredes, luz, gás. Depois as cozinhas, todas iguais. Depois o cofre, os fornecedores e, por último, a **porta da rua** se abre. Quem abre a porta antes de testar o fogão atende o primeiro cliente com pão frio.

```animacao
inauguracao-do-restaurante-ansible
```

## O mapa

**O caminho de uma visita**

```fluxo
Cliente, por HTTPS
borda: nginx com o certificado
app-1 e app-2: site (Next.js) e API (NestJS), em contêineres
banco: Postgres, sem porta para a rua
```

```arvore
loja-infra
├── terraform
│   └── main.tf
├── inventarios
│   └── producao
│       ├── loja.aws_ec2.yml
│       └── group_vars
│           └── all.yml
├── roles
│   ├── base
│   ├── docker
│   ├── banco
│   ├── loja
│   └── borda
├── site.yml
├── requirements.yml
└── requirements.txt
```

## 1. O terreno, com Terraform

```hcl terraform/main.tf
terraform {
  required_version = ">= 1.10"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
}

provider "aws" {
  region = "sa-east-1"
  default_tags {
    tags = { projeto = "loja", ambiente = "producao" }
  }
}

variable "imagem" { type = string }
variable "meu_ip" { type = string }

locals {
  maquinas = {
    borda = { papel = "borda", tipo = "t3.micro" }
    app-1 = { papel = "app", tipo = "t3.small" }
    app-2 = { papel = "app", tipo = "t3.small" }
    banco = { papel = "banco", tipo = "t3.small" }
  }
  regras = {
    http  = { porta = 80, origem = "0.0.0.0/0" }
    https = { porta = 443, origem = "0.0.0.0/0" }
    ssh   = { porta = 22, origem = "${var.meu_ip}/32" }
  }
}

resource "aws_security_group" "loja" {
  name        = "loja"
  description = "Loja: rua na borda, SSH so do escritorio"
}

resource "aws_vpc_security_group_ingress_rule" "de_fora" {
  for_each          = local.regras
  security_group_id = aws_security_group.loja.id
  ip_protocol       = "tcp"
  from_port         = each.value.porta
  to_port           = each.value.porta
  cidr_ipv4         = each.value.origem
}

resource "aws_vpc_security_group_ingress_rule" "entre_nos" {
  security_group_id            = aws_security_group.loja.id
  ip_protocol                  = "-1"
  referenced_security_group_id = aws_security_group.loja.id
}

resource "aws_vpc_security_group_egress_rule" "para_fora" {
  security_group_id = aws_security_group.loja.id
  ip_protocol       = "-1"
  cidr_ipv4         = "0.0.0.0/0"
}

resource "aws_instance" "loja" {
  for_each               = local.maquinas
  ami                    = var.imagem
  instance_type          = each.value.tipo
  key_name               = "loja"
  vpc_security_group_ids = [aws_security_group.loja.id]
  tags                   = { Name = each.key, papel = each.value.papel }

  metadata_options { http_tokens = "required" }
  root_block_device { encrypted = true }
}
```

O que liga as duas ferramentas é a etiqueta **`papel`**. O Terraform a escreve, e o Ansible a lê. A imagem é a oficial do Debian 13, cujo usuário inicial é `admin`.

As máquinas do mesmo grupo de segurança conversam entre si. Da rua, só passam as portas 80 e 443, e o SSH só entra do seu endereço. Num projeto maior, o banco e as aplicações ficam em sub-redes privadas, e o SSH passa por um *bastion* ou pelo Session Manager.

## 2. O inventário que se escreve sozinho

```yaml inventarios/producao/loja.aws_ec2.yml
plugin: amazon.aws.aws_ec2
regions: [sa-east-1]
filters:
  tag:projeto: loja
  tag:ambiente: producao
  instance-state-name: running
hostnames: [tag:Name]
keyed_groups:
  - { key: ec2_tags.papel, prefix: "", separator: "" }
compose:
  ansible_host: public_ip_address
  ansible_user: "'admin'"
```

Uma `app-3` no Terraform entra no grupo `app` na próxima execução, sem ninguém editar lista. As aspas dentro das aspas em `'admin'` são de propósito: ali cabe uma **expressão**, e o texto fixo precisa das próprias aspas.

## 3. Os segredos ficam fora

```yaml inventarios/producao/group_vars/all.yml
loja_dominio: loja.exemplo.com
loja_registro: ghcr.io/cantina
loja_versao: 1.4.0
banco_endereco: "{{ hostvars[groups['banco'][0]].private_ip_address }}"
banco_senha: "{{ lookup('amazon.aws.secretsmanager_secret', 'loja/producao/banco', region='sa-east-1') }}"
```

O repositório guarda só o **endereço** do segredo. Quem roda precisa de permissão na nuvem para lê-lo, e a leitura fica registrada.

## 4. A história em ordem

```yaml site.yml
- name: Toda máquina começa igual
  hosts: all
  become: true
  gather_facts: false
  pre_tasks:
    - name: Esperar a máquina ligar
      ansible.builtin.wait_for_connection:
        timeout: 300

    - name: Colher a ficha
      ansible.builtin.setup:
  roles:
    - base

- name: O Docker, onde há contêiner
  hosts: app:banco
  become: true
  roles:
    - docker

- name: O banco
  hosts: banco
  become: true
  roles:
    - banco

- name: A mudança no banco, uma vez só
  hosts: app[0]
  become: true
  gather_facts: false
  tasks:
    - name: Preparar as tabelas
      ansible.builtin.import_role:
        name: loja
        tasks_from: migrar

- name: A loja, uma máquina por vez
  hosts: app
  become: true
  gather_facts: false
  serial: 1
  max_fail_percentage: 0
  roles:
    - loja

- name: A porta da rua, por último
  hosts: borda
  become: true
  gather_facts: false
  roles:
    - borda
```

| Role | De onde vem |
| --- | --- |
| `base` | Usuários, SSH, firewall e atualizações: o [hardening](/conceitos/hardening-com-ansible) da trilha. Troque `AllowUsers` pelo seu usuário |
| `docker` | A receita de [instalar o Docker](/conceitos/docker-com-ansible) |
| `banco` e `loja` | Logo abaixo |
| `borda` | A [portaria com nginx e TLS](/conceitos/nginx-e-tls-com-ansible), apontando para as duas `app` |

## 5. O banco

```yaml roles/banco/tasks/main.yml
- name: O Postgres está no ar e saudável
  community.docker.docker_container:
    name: banco
    image: postgres:18-alpine
    state: healthy
    healthy_wait_timeout: 120
    restart_policy: unless-stopped
    published_ports: ["{{ private_ip_address }}:5432:5432"]
    volumes: ["banco_dados:/var/lib/postgresql"]
    env:
      POSTGRES_USER: loja
      POSTGRES_DB: loja
      POSTGRES_PASSWORD: "{{ banco_senha }}"
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "loja"]
      interval: 5s
      retries: 20
  no_log: true
```

O volume `banco_dados` guarda os dados fora do contêiner. Num negócio de verdade, um banco gerenciado, como o RDS, tira esse peso das suas costas.

## 6. A API e o site

```yaml roles/loja/templates/compose.yml.j2
name: loja

services:
  api:
    image: {{ loja_registro }}/loja-api:{{ loja_versao }}
    env_file: api.env
    ports: ["{{ private_ip_address }}:3001:3001"]
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:3001/saude').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
      interval: 5s
      retries: 12

  site:
    image: {{ loja_registro }}/loja-site:{{ loja_versao }}
    environment:
      API_URL: http://api:3001
    ports: ["{{ private_ip_address }}:3000:3000"]
    restart: unless-stopped
    depends_on:
      api: { condition: service_healthy }
```

```jinja roles/loja/templates/api.env.j2
NODE_ENV=production
DATABASE_URL=postgresql://loja:{{ banco_senha | urlencode }}@{{ banco_endereco }}:5432/loja
```

```yaml roles/loja/tasks/arquivos.yml
- name: A pasta da loja existe
  ansible.builtin.file:
    path: /opt/loja
    state: directory
    mode: "0750"

- name: As variáveis da API estão no lugar, só para o root
  ansible.builtin.template:
    src: api.env.j2
    dest: /opt/loja/api.env
    mode: "0600"
  no_log: true

- name: O conjunto está descrito
  ansible.builtin.template:
    src: compose.yml.j2
    dest: /opt/loja/compose.yml
    mode: "0644"
```

```yaml roles/loja/tasks/migrar.yml
- name: Os arquivos estão no lugar
  ansible.builtin.import_tasks: arquivos.yml

- name: As tabelas estão atualizadas
  community.docker.docker_compose_v2_run:
    project_src: /opt/loja
    service: api
    command: npm run migrar
    cleanup: true
    no_deps: true
```

```yaml roles/loja/tasks/main.yml
- name: Os arquivos estão no lugar
  ansible.builtin.import_tasks: arquivos.yml

- name: A loja está no ar e saudável
  community.docker.docker_compose_v2:
    project_src: /opt/loja
    wait: true
    wait_timeout: 120
    remove_orphans: true
```

As imagens vêm prontas do registro. Os Dockerfiles estão em [Node.js](/conceitos/dockerfile-para-nodejs), para a API, e em [Next.js](/conceitos/dockerfile-para-nextjs), para o site. O comando `migrar` é o da sua ferramenta de banco.

As portas ficam presas ao **endereço privado**. Um `3001:3001` puro abriria a API em todos os endereços da máquina, e o Docker passa **por cima** do `ufw`.

## 7. A porta da rua

```jinja roles/borda/templates/loja.conf.j2
upstream site {
{% for nome in groups['app'] | sort %}
    server {{ hostvars[nome].private_ip_address }}:3000 max_fails=2 fail_timeout=10s;
{% endfor %}
}

upstream api {
{% for nome in groups['app'] | sort %}
    server {{ hostvars[nome].private_ip_address }}:3001 max_fails=2 fail_timeout=10s;
{% endfor %}
}

server {
    listen 443 ssl;
    http2 on;
    server_name {{ loja_dominio }};

    ssl_certificate     /etc/letsencrypt/live/{{ loja_dominio }}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/{{ loja_dominio }}/privkey.pem;

    location /api/ { proxy_pass http://api/; }
    location /     { proxy_pass http://site; }

    proxy_set_header Host              $host;
    proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

A parte da porta 80, com o redirecionamento e a prova do Let's Encrypt, é a do artigo da portaria. Enquanto a `app-1` troca de versão, o nginx percebe que ela não responde e manda a visita para a `app-2`. Mais uma máquina no Terraform, mais uma linha aqui.

## Levantar

```bash
terraform -chdir=terraform init
terraform -chdir=terraform apply
ansible-inventory -i inventarios/producao --graph
ansible-playbook -i inventarios/producao site.yml
ansible-playbook -i inventarios/producao site.yml   # de novo: changed=0
```

Aponte o domínio para o endereço da `borda` **antes** do último passo: o certificado só sai depois que o nome responde.

## Está pronto quando

- [ ] a segunda execução termina sem mudanças;
- [ ] `https://loja.exemplo.com` abre com cadeado, e o `http://` redireciona;
- [ ] as portas 3000, 3001 e 5432 **não** respondem de fora;
- [ ] não há senha no Git, nem no histórico;
- [ ] apagar uma `app` e rodar tudo de novo devolve a loja inteira.

> [!nao] Custa dinheiro
>
> Quatro máquinas ligadas geram conta, mesmo paradas de visitas. Terminou o estudo? `terraform destroy`. E crie um **alerta de orçamento** antes do primeiro `apply`.

> [!atencao] Comece sem a nuvem
>
> Todas as roles rodam no [laboratório](/conceitos/laboratorio-do-ansible) ou em máquinas virtuais: troque só o inventário e defina `private_ip_address` à mão. Acerte ali, de graça, e leve à AWS o que já funciona.
