> [!definicao]
>
> O **custo por cliente** é a conta do mês dividida por quem paga. Num SaaS barato, esse número decide se a empresa existe. Ele é uma medida de **desenho**, tanto quanto a velocidade.

> [!analogia] O frete dividido
>
> Doze feirantes trazem verdura do mesmo sítio. Um caminhão custa o mesmo levando três caixas ou sessenta. Sozinho, cada um pagaria uma viagem inteira por três caixas. Juntos, o frete some no preço do tomate. Só é preciso combinar o horário e escrever o nome na caixa.

```animacao
frete-dividido-digitalocean
```

## Três desenhos, uma conta

```ts medir/custo.ts
// A conta de um mês, em dólar. Preços das páginas oficiais da DigitalOcean, lidos em 28/12/2026.
const PRECO = {
  web05: 5, // apps-s-1vcpu-0.5gb
  web1: 12, // apps-s-1vcpu-1gb
  banco1: 15, // PostgreSQL de 1 GiB
  banco2: 30, // PostgreSQL de 2 GiB
  valkey1: 15, // Valkey de 1 GiB
  spaces: 5,
}
const MINUTOS_DO_MES = 28 * 24 * 60 // a mensalidade corresponde a 28 dias

/** Tarefa agendada: cobrada por segundo, com mínimo de um minuto a cada vez. */
const tarefa = (vezesPorDia: number, minutos = 1) => (PRECO.web05 / MINUTOS_DO_MES) * minutos * vezesPorDia * 31

const desenhos: Record<string, (clientes: number) => number> = {
  'um app e um banco por cliente': (n) => n * (PRECO.web05 + PRECO.banco1) + PRECO.spaces,
  'tudo separado desde o começo': () =>
    2 * PRECO.web1 + PRECO.web05 /* trabalhador */ + 2 * PRECO.banco2 /* com reserva */ + PRECO.valkey1 + PRECO.spaces,
  'o nosso': () => 2 * PRECO.web1 + tarefa(96) + PRECO.banco1 + PRECO.spaces,
}

console.log(`tarefa a cada 15 minutos: ${tarefa(96).toFixed(2)}; trabalhador sempre ligado: ${PRECO.web05.toFixed(2)}`)
for (const [nome, conta] of Object.entries(desenhos)) {
  const linha = [10, 100, 300].map((n) => `${conta(n).toFixed(2)} (${(conta(n) / n).toFixed(2)} por cliente)`)
  console.log(`${nome}: ${linha.join(' | ')}`)
}
```

| Desenho | 10 clientes | 100 clientes | 300 clientes |
| --- | --- | --- | --- |
| Um app e um banco para cada | US$ 205,00 | US$ 2.005,00 | US$ 6.005,00 |
| Tudo separado desde o começo | US$ 109,00 | US$ 109,00 | US$ 109,00 |
| **O nosso** | **US$ 44,37** | **US$ 44,37** | **US$ 44,37** |
| O nosso, por cliente | US$ 4,44 | US$ 0,44 | US$ 0,15 |

Os preços vêm das páginas oficiais, lidas em 28 de dezembro de 2026. São em dólar, sem imposto nem câmbio, e supõem que o tráfego cabe na franquia: 150 GiB por mês em cada cópia do programa.

A nossa conta, item por item:

| Item | Por mês |
| --- | --- |
| Programa web, 2 contêineres de 1 GiB | US$ 24,00 |
| Banco PostgreSQL de 1 GiB | US$ 15,00 |
| Spaces | US$ 5,00 |
| Tarefa agendada | US$ 0,37 |

## O que não contratamos

| Ficou de fora | Economia | O risco | Hora de contratar |
| --- | --- | --- | --- |
| Valkey para cache | US$ 15 | O cálculo se repete em cada cópia | Mais de quatro ou cinco cópias |
| Trabalhador ligado | US$ 4,63 | Lembrete até 15 minutos atrasado | Se algo precisar sair em segundos |
| Banco com reserva | US$ 45 | Minutos parado se a máquina cair | Quando a parada custar mais que isso |
| Banco por cliente | US$ 15 cada | Um vizinho pode incomodar | Um cliente que pague por isso |

O que **não** cortamos: a segunda cópia do programa. Ela custa US$ 12 e permite publicar uma versão nova ou perder um contêiner com a página no ar.

## E um Droplet de US$ 6?

Daria para pôr tudo num servidor só, com o banco dentro. A conta cairia a um sétimo. Em troca, você passa a cuidar de atualização, cópia de segurança, certificado, disco cheio e das madrugadas. Para aprender, é ótimo. Para guardar a agenda de trezentas empresas, o banco gerenciado com cópia diária é a parte que **não** vale economizar.

## A base, em Terraform

```hcl infra/main.tf
terraform {
  required_version = ">= 1.17"
  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "~> 2.115"
    }
  }
}

variable "plano_do_banco" {
  type    = string
  default = "db-s-1vcpu-1gb"
}

variable "tamanho_do_pool" {
  type    = number
  default = 15
  validation {
    condition     = var.tamanho_do_pool <= 18
    error_message = "O plano de 1 GiB aceita 22 conexões. Deixe pelo menos 4 para a migração e para você."
  }
}

variable "enderecos_do_app" {
  type        = list(string)
  default     = []
  description = "IPs privados do app, que só existem depois da primeira publicação"
}

variable "endereco_publico" {
  type        = string
  default     = null
  description = "Endereço que a vigia visita, como https://encaixe.example/saude"
}

variable "avisar" {
  type    = list(string)
  default = []
}

resource "digitalocean_vpc" "privada" {
  name     = "encaixe"
  region   = "nyc1"
  ip_range = "10.60.0.0/20"
}

resource "digitalocean_database_cluster" "banco" {
  name                 = "encaixe"
  engine               = "pg"
  version              = "18"
  size                 = var.plano_do_banco
  region               = "nyc1"
  node_count           = 1
  private_network_uuid = digitalocean_vpc.privada.id
  maintenance_window {
    day  = "monday" # o dia em que quase todo salão fecha
    hour = "07:00:00"
  }
  storage_autoscale {
    enabled           = true
    threshold_percent = 80
    increment_gib     = 10
  }
  lifecycle {
    prevent_destroy = true
  }
}

resource "digitalocean_database_db" "encaixe" {
  cluster_id = digitalocean_database_cluster.banco.id
  name       = "encaixe"
}

resource "digitalocean_database_user" "web" {
  cluster_id = digitalocean_database_cluster.banco.id
  name       = "web"
}

resource "digitalocean_database_connection_pool" "web" {
  cluster_id = digitalocean_database_cluster.banco.id
  name       = "web"
  mode       = "transaction"
  size       = var.tamanho_do_pool
  db_name    = digitalocean_database_db.encaixe.name
  user       = digitalocean_database_user.web.name
}

# Esta lista é a inteira: quem não está nela não entra.
resource "digitalocean_database_firewall" "so_o_app" {
  count      = length(var.enderecos_do_app) > 0 ? 1 : 0
  cluster_id = digitalocean_database_cluster.banco.id
  dynamic "rule" {
    for_each = var.enderecos_do_app
    content {
      type  = "ip_addr"
      value = rule.value
    }
  }
}

resource "digitalocean_spaces_bucket" "planilhas" {
  name   = "encaixe-planilhas"
  region = "nyc3"
  acl    = "private"
  lifecycle_rule {
    enabled = true
    prefix  = "exportacoes/"
    expiration {
      days = 2 # o link vale minutos; o arquivo, com dados de clientes, não precisa ficar
    }
  }
}

resource "digitalocean_spaces_key" "web" {
  name = "encaixe-web"
  grant {
    bucket     = digitalocean_spaces_bucket.planilhas.name
    permission = "readwrite"
  }
}

resource "digitalocean_uptime_check" "site" {
  count   = var.endereco_publico == null ? 0 : 1
  name    = "encaixe"
  type    = "https"
  target  = var.endereco_publico
  regions = ["us_east", "eu_west"]
}

resource "digitalocean_uptime_alert" "fora_do_ar" {
  count    = var.endereco_publico == null ? 0 : 1
  name     = "encaixe fora do ar"
  check_id = digitalocean_uptime_check.site[0].id
  type     = "down_global"
  period   = "2m"
  notifications {
    email = var.avisar
  }
}

output "rede" {
  value = digitalocean_vpc.privada.id
}

output "chave_do_spaces" {
  value     = { chave = digitalocean_spaces_key.web.access_key, segredo = digitalocean_spaces_key.web.secret_key }
  sensitive = true
}
```

Três pontos:

- **O limite do pool está escrito como regra.** Quem tentar pôr 22 recebe o motivo na hora do plano.
- **`prevent_destroy` no banco.** Um nome trocado não apaga a agenda de ninguém.
- **A segunda-feira.** É quando a manutenção acontece, e quando quase todo salão fecha.

A lista de quem entra no banco nasce **vazia**, porque o endereço privado do app só existe depois da primeira publicação. Até lá, o banco aceita qualquer origem que tenha a senha. Essa janela precisa ser curta, e o [artigo seguinte](/conceitos/agenda-de-bairro-na-digitalocean-testes-e-entrega) mostra como fechá-la.

A chave do Spaces vai parar no [estado do Terraform](/conceitos/estado-do-terraform), e não há como evitar com este recurso. Guarde o estado como se guarda uma senha.

## O app, no app spec

```yaml .do/app.yaml
name: encaixe
region: nyc # conversa só com redes privadas de nyc1, onde está o banco
vpc:
  id: 00000000-0000-0000-0000-000000000000 # troque pela saída "rede" do Terraform

databases:
  - name: banco
    engine: PG
    production: true
    cluster_name: encaixe
    db_name: encaixe

envs: # valem para todas as peças
  - key: DATABASE_URL
    scope: RUN_TIME
    value: ${banco.web.DATABASE_PRIVATE_URL} # o pool, com o usuário que não mexe em tabelas
  - key: CA_DO_BANCO
    scope: RUN_TIME
    value: ${banco.CA_CERT}

services:
  - name: web
    github: { repo: exemplo/encaixe, branch: main, deploy_on_push: false }
    environment_slug: node-js
    run_command: npm start
    http_port: 8080
    instance_size_slug: apps-s-1vcpu-1gb
    instance_count: 2
    health_check:
      http_path: /saude
    termination:
      grace_period_seconds: 30
    envs:
      - key: SPACES_ENDERECO
        scope: RUN_TIME
        value: https://nyc3.digitaloceanspaces.com
      - key: SPACES_BALDE
        scope: RUN_TIME
        value: encaixe-planilhas
      - key: SPACES_CHAVE
        scope: RUN_TIME
        type: SECRET
      - key: SPACES_SEGREDO
        scope: RUN_TIME
        type: SECRET

jobs:
  - name: migrar
    kind: PRE_DEPLOY
    github: { repo: exemplo/encaixe, branch: main, deploy_on_push: false }
    environment_slug: node-js
    run_command: npm run migrar
    instance_size_slug: apps-s-1vcpu-0.5gb
    envs:
      - key: DATABASE_URL_DIRETA
        scope: RUN_TIME
        value: ${banco.DATABASE_PRIVATE_URL} # sem db_user, é o doadmin, dono das tabelas

  - name: lembrar
    kind: SCHEDULED
    schedule:
      cron: "*/15 * * * *"
      time_zone: America/Sao_Paulo
    github: { repo: exemplo/encaixe, branch: main, deploy_on_push: false }
    environment_slug: node-js
    run_command: npm run lembrar
    instance_size_slug: apps-s-1vcpu-0.5gb
    envs:
      - key: MENSAGEIRO_ENDERECO
        scope: RUN_TIME
        value: https://mensagens.example/v1/enviar
      - key: MENSAGEIRO_SENHA
        scope: RUN_TIME
        type: SECRET

alerts:
  - rule: DEPLOYMENT_FAILED
  - rule: DOMAIN_FAILED
```

Por que não pôr o app no Terraform também? O provedor atual não tem o campo de agendamento das tarefas, e o app spec tem. Então cada um cuida do seu: o Terraform, do que quase nunca muda, e o app spec, do que muda toda semana.

Repare em `banco.web`. É o **pool** chamado `web`, com o usuário limitado. Só a migração recebe o endereço direto.

> [!nao] Economizar antes de medir
>
> Alguém troca os contêineres de US$ 12 pelos de US$ 5 e comemora catorze dólares. Só que o plano de US$ 5 **não aceita** segunda cópia. A economia virou uma página fora do ar a cada publicação. Leia a tabela inteira, e não só a coluna do preço.

> [!atencao] A conta é fixa até deixar de ser
>
> "O mesmo com dez ou com trezentos" vale enquanto tudo couber num processador de banco. Nós medimos com trezentos negócios num computador, e não na DigitalOcean. O primeiro degrau é o banco de 2 GiB, por mais US$ 15. Vigie o processador do banco: quando passar de 70% por vários dias, suba **antes** do Natal.
