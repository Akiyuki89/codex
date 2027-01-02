> [!definicao]
>
> **Um servidor só** é uma máquina com tudo dentro: entrada, programa e banco. Feito com cuidado, atende muitos negócios por anos, custa pouco e cabe na cabeça de uma pessoa.

> [!analogia] A barraca bem montada
>
> Antes da loja, Jandira tinha **uma barraca**. Mas a lona era boa, o dinheiro ia para o cofre de casa toda noite, e havia uma barraca reserva dobrada na garagem. Quando o vento levou a primeira, em meia hora a segunda estava de pé. Pequeno não quer dizer descuidado.

```animacao
barraca-bem-montada-aws
```

## O que há na máquina

**Uma visita**

```fluxo
Caddy | porta 443, com certificado que se renova sozinho
Aplicativo | o seu programa, em um contêiner
PostgreSQL | os dados, em um disco separado
```

```yaml compose.yaml
name: quitanda

services:
  porta:
    image: caddy:2-alpine
    restart: unless-stopped
    ports: ["80:80", "443:443"]
    volumes: ["./Caddyfile:/etc/caddy/Caddyfile:ro", "/dados/caddy:/data"]
    depends_on: [app]

  app:
    image: 123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda/app:${VERSAO:?diga a versão}
    restart: unless-stopped
    environment:
      BANCO_HOST: banco
      BANCO_SENHA_ARQUIVO: /run/secrets/banco
    secrets: [banco]
    depends_on: { banco: { condition: service_healthy } }
    mem_limit: 700m
    stop_grace_period: 20s
    logging: &registro { driver: json-file, options: { max-size: 10m, max-file: "5" } }

  banco:
    image: postgres:17-alpine
    restart: unless-stopped
    environment: { POSTGRES_USER: dona, POSTGRES_DB: loja, POSTGRES_PASSWORD_FILE: /run/secrets/banco }
    secrets: [banco]
    volumes: ["/dados/postgres:/var/lib/postgresql/data"]
    command: postgres -c shared_buffers=256MB -c log_min_duration_statement=500
    healthcheck: { test: "pg_isready -U dona -d loja", interval: 5s, retries: 10 }
    mem_limit: 700m
    logging: *registro

secrets:
  banco: { file: /dados/segredos/banco }
```

Os limites de memória existem por um motivo. Em uma máquina de 2 GB, um vazamento no aplicativo faz o sistema escolher **alguém** para matar, e ele costuma escolher o maior: o banco. Com limite, quem cai é o culpado.

O registro tem tamanho máximo. O disco cheio de log é a morte mais comum do servidor único.

## Os cuidados, um por um

```hcl principal.tf, o disco de dados
# os dados moram em outro disco: a máquina pode ser trocada sem levá-los junto
resource "aws_ebs_volume" "dados" {
  availability_zone = aws_instance.servidor.availability_zone
  size              = 20
  type              = "gp3"
  encrypted         = true
  tags              = { Name = "quitanda-dados", copiar = "sim" }
  lifecycle { prevent_destroy = true }
}
```

| Cuidado | O que evita |
|---|---|
| Disco de dados separado, com `prevent_destroy` | perder o banco ao trocar a máquina |
| Cópia diária do disco, por 14 dias | erro humano, disco corrompido |
| Porta 22 **fechada** | milhares de tentativas de senha por dia; entre pelo Session Manager |
| Endereço fixo (Elastic IP) | mudar o DNS quando a máquina for trocada |
| Alarme que religa em outro hardware | defeito na máquina física, de madrugada |
| 2 GB de memória de reserva | um pico derrubar o banco |
| Orçamento de US$ 50 | susto na fatura |

O Terraform completo planeja 19 recursos.

## Trocar de versão sem parar

```bash trocar.sh
#!/usr/bin/env bash
# troca a versão da aplicação e volta sozinho se a nova não responder
set -euo pipefail
cd "$(dirname "$0")"
nova=${1:?uso: ./trocar.sh <versão>}
atual=$(cat versao 2>/dev/null || echo "$nova")

subir() { export VERSAO=$1; docker compose up -d --no-deps --pull missing app; }
responde() { for _ in $(seq 15); do docker compose exec -T porta wget -qO- http://app:3000/saude 2> /dev/null && return; sleep 1; done; return 1; }

subir "$nova"
if responde > /dev/null; then
  echo "$nova" > versao
  echo "no ar: $nova"
else
  subir "$atual"
  responde > /dev/null
  echo "a $nova não respondeu; voltei para a $atual" >&2
  exit 1
fi
```

Ensaiado com contêineres de verdade: da versão 41 para a 43, que é boa, e da 43 para a 42, que foi feita com defeito:

```text saída
$ ./trocar.sh 43
no ar: 43
$ ./trocar.sh 42
a 42 não respondeu; voltei para a 43
```

Durante as trocas, um programa pediu a página sem parar e **não recebeu nenhum erro**. O `lb_try_duration` faz o Caddy segurar a visita por alguns segundos enquanto o contêiner novo sobe:

```text Caddyfile, o trecho
reverse_proxy app:3000 {
	lb_try_duration 20s # durante a troca de versão, espera em vez de dar erro
}
```

O mesmo ensaio mostrou o limite do método: por uns 15 segundos, quem visitou recebeu a versão **com defeito**, até o roteiro desistir dela. Com duas máquinas e um balanceador, isso não aconteceria.

O primeiro rascunho deste roteiro tinha um erro que recusava **todas** as versões, até as boas. Só o ensaio mostrou. Ensaie o seu.

## A cópia que prova que funciona

A cópia do disco volta a máquina inteira. Falta uma do **banco**, que se possa abrir em qualquer lugar:

```bash copia.sh
#!/usr/bin/env bash
# todo dia: uma cópia do banco no S3, e uma prova de que ela abre
set -euo pipefail
: "${BUCKET:?}"
cd "$(dirname "$0")"
export VERSAO=$(cat versao) # o compose.yaml exige
dia=$(date +%F); arquivo=/dados/copias/loja-$dia.dump
mkdir -p /dados/copias

docker compose exec -T banco pg_dump -U dona -Fc loja > "$arquivo"

# restaura em um banco à parte e conta; cópia que ninguém abriu não é cópia
docker compose exec -T banco dropdb -U dona --if-exists prova
docker compose exec -T banco createdb -U dona prova
docker compose exec -T banco pg_restore -U dona -d prova --exit-on-error < "$arquivo"
antes=$(docker compose exec -T banco psql -U dona -d loja -Atc 'SELECT count(*) FROM pedidos')
depois=$(docker compose exec -T banco psql -U dona -d prova -Atc 'SELECT count(*) FROM pedidos')
[ "$depois" -gt 0 ] && [ "$antes" -ge "$depois" ]
docker compose exec -T banco dropdb -U dona prova

aws s3 cp "$arquivo" "s3://$BUCKET/banco/$dia.dump" --only-show-errors
find /dados/copias -name '*.dump' -mtime +3 -delete
echo "cópia de $dia: $depois pedidos, $(du -h "$arquivo" | cut -f1)"
```

```text saída
cópia de 2027-01-02: 60000 pedidos, 148K
```

Ela restaura a cópia em um banco à parte e conta os pedidos **antes** de mandar para o S3. Se um dia a cópia sair vazia, o roteiro falha, e você fica sabendo **naquele** dia.

Crie o bucket com versões ligadas e dê à máquina só a permissão de **gravar**, nunca a de apagar. Assim, quem invadir o servidor não consegue destruir as cópias.

## Quanto custa

```text Preços de São Paulo, janeiro de 2027
EC2 t4g.small             730 horas  US$     19,56
Disco EBS gp3                 40 GB  US$      6,08
Snapshot do EBS               15 GB  US$      1,02
Endereço IPv4 público     730 horas  US$      3,65
S3 Standard, guardar           5 GB  US$      0,20
CloudWatch Logs, receber       1 GB  US$      0,90
Saída para a internet         30 GB  US$      4,50
--------------------------------------------------
Total do mês                         US$     35,92
```

## Até onde vai

Uma máquina assim costuma atender dezenas de pedidos por segundo sem esforço. O limite quase nunca é o processador: é uma consulta sem índice. Antes de crescer, olhe o registro de consultas lentas, que já está ligado (`log_min_duration_statement=500`).

E o que ela **não** dá: se a máquina parar, o site para. Com tudo pronto, a volta leva de dez minutos a uma hora. Muitos negócios convivem bem com isso. Pergunte ao seu.

A seguir, [quando e como separar](/conceitos/crescer-na-aws-quando-e-como-separar-as-partes).

> [!atencao] A senha no compose.yaml
>
> O arquivo vai para o repositório, e a senha vai junto. Aqui ela mora em `/dados/segredos/banco`, fora do repositório, lida como arquivo. O aplicativo recebe o **caminho**, e não o valor.
