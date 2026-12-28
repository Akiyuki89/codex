> [!definicao]
>
> Num conjunto de contêineres, a **arquitetura limpa** aparece nas ligações. Cada serviço tem um trabalho e conhece o mínimo de vizinhos. A diferença para o código é que aqui a regra **é imposta**: sem uma rede em comum, o pacote não chega.

> [!analogia] O castelo e os fossos
>
> O visitante fala com o guarda do portão. O guarda leva o recado ao salão. Do salão, só o tesoureiro desce ao **cofre**. Tomar o portão não dá a chave do cofre: há um fosso no meio, e o guarda **nem sabe onde ele fica**.

```animacao
castelo-e-fossos-docker
```

## Quem alcança quem

| Rede | Quem está nela | Tem saída para a internet? |
| --- | --- | --- |
| `rua` | proxy | Sim |
| `salao` | proxy e portaria | Não |
| `cofre` | portaria, avisador, migração e banco | Não |
| `saida` | avisador | Sim, para mandar mensagens |

A palavra que fecha a porta é `internal: true`. Se alguém invadir a portaria, não consegue baixar um programa da internet nem mandar os dados para fora por conta própria.

## A planta

```yaml compose.yaml
name: ${PROJETO:-condominio}

# Vale para todo programa nosso: disco só de leitura, nenhum poder e um teto de gasto.
x-trancado: &trancado
  read_only: true
  cap_drop: [ALL]
  security_opt: ["no-new-privileges:true"]
  pids_limit: 100
  mem_limit: 192m
  restart: unless-stopped
  logging: { driver: json-file, options: { max-size: 10m, max-file: "3" } }

# Azul e verde são a mesma portaria, em versões diferentes.
x-portaria: &portaria
  <<: *trancado
  environment:
    BANCO_URL: postgres://portaria@banco:5432/condominio
    BANCO_SENHA_ARQUIVO: /run/secrets/senha_portaria
  secrets: [senha_portaria]
  networks: [salao, cofre]
  stop_grace_period: 20s
  depends_on:
    migrar: { condition: service_completed_successfully }
  healthcheck: &pergunta
    test: [CMD, node, src/pronto.ts]
    interval: 10s
    timeout: 3s
    start_period: 30s
    start_interval: 500ms

services:
  proxy:
    <<: *trancado
    image: nginx:1.30-alpine
    user: "101:101"
    ports: ["${ENDERECO:-127.0.0.1:8080}:8080"]
    volumes:
      - ./proxy/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./proxy/ativo:/etc/nginx/ativo:ro
    tmpfs: ["/tmp:uid=101,gid=101"]
    networks: [rua, salao]
    depends_on:
      portaria-azul: { condition: service_healthy, required: false }
      portaria-verde: { condition: service_healthy, required: false }

  portaria-azul:
    <<: *portaria
    image: ${PROJETO:-condominio}-portaria:${VERSAO_AZUL:-1}
    build: { context: ./portaria, args: { VERSAO: "${VERSAO_AZUL:-1}" } }
    profiles: [azul]

  portaria-verde:
    <<: *portaria
    image: ${PROJETO:-condominio}-portaria:${VERSAO_VERDE:-1}
    build: { context: ./portaria, args: { VERSAO: "${VERSAO_VERDE:-1}" } }
    profiles: [verde]

  avisador:
    <<: *trancado
    build: ./avisador
    image: ${PROJETO:-condominio}-avisador:${VERSAO_AVISADOR:-1}
    environment:
      BANCO_URL: postgres://avisador@banco:5432/condominio
      BANCO_SENHA_ARQUIVO: /run/secrets/senha_avisador
      MENSAGENS_URL: ${MENSAGENS_URL:-http://carteiro:9000/mensagens}
    secrets: [senha_avisador]
    networks: [cofre, saida]
    mem_limit: 48m
    depends_on:
      migrar: { condition: service_completed_successfully }
    healthcheck:
      <<: *pergunta
      test: [CMD, /avisador, -pronto]

  migrar:
    image: postgres:17-alpine
    user: postgres
    entrypoint: [sh, /banco/migrar.sh]
    volumes: ["./banco:/banco:ro"]
    secrets: [senha_dono, senha_portaria, senha_avisador]
    networks: [cofre]
    depends_on:
      banco: { condition: service_healthy }

  banco:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: dono
      POSTGRES_DB: condominio
      POSTGRES_PASSWORD_FILE: /run/secrets/senha_dono
    secrets: [senha_dono]
    volumes: ["dados:/var/lib/postgresql/data"]
    networks: [cofre]
    mem_limit: 512m
    shm_size: 128m
    stop_grace_period: 60s
    restart: unless-stopped
    healthcheck:
      <<: *pergunta
      # Por TCP: durante a primeira instalação, o PostgreSQL só atende pelo soquete.
      test: [CMD, pg_isready, -h, 127.0.0.1, -U, dono, -d, condominio]

networks:
  rua: {}
  salao: { internal: true }
  cofre: { internal: true }
  saida: {}

volumes:
  dados: {}

secrets:
  senha_dono: { file: ./segredos/senha_dono }
  senha_portaria: { file: ./segredos/senha_portaria }
  senha_avisador: { file: ./segredos/senha_avisador }
```

É longo, e dá para ler em blocos:

- **`x-trancado`** vale para os programas nossos. Disco só de leitura, nenhum poder especial, um teto de processos e de memória. Se o invasor não pode gravar, instalar nem ganhar poderes, sobra pouco para fazer.
- **`x-portaria`** é o molde das duas cores. O que muda entre elas é uma linha: a versão.
- **`secrets`** põe a senha num arquivo em `/run/secrets`, dentro do contêiner. Variável de ambiente aparece no `docker inspect` e costuma vazar em registro de erro.
- **`profiles`** deixa a segunda cor desligada. O `.env` diz qual é a da vez.

## A ordem de partida

`depends_on` sozinho espera o contêiner **ligar**, e não o programa **atender**. As condições é que contam a história:

**Do nada ao portão aberto**

```fluxo
banco liga e responde ao pg_isready
migrar cria tabelas e permissões, e termina com 0
portaria e avisador ligam
a portaria consegue consultar o banco
proxy abre a porta
```

`start_interval: 500ms` faz a primeira checagem ser frequente. Sem ele, o proxy esperaria os dez segundos do intervalo normal, mesmo com tudo pronto.

Há uma pegadinha no `pg_isready`. Na primeira vez, o PostgreSQL liga, cria o banco, desliga e liga de novo. Nesse meio-tempo ele só atende por um soquete local. Perguntar **por TCP**, com `-h 127.0.0.1`, evita que a migração comece cedo demais.

## O banco e quem pode o quê

```sql banco/001-encomendas.sql
SET client_min_messages = warning;
CREATE TABLE IF NOT EXISTS encomendas (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  apto        text NOT NULL,
  descricao   text NOT NULL,
  codigo      text NOT NULL,
  chegou_em   timestamptz NOT NULL DEFAULT now(),
  retirada_em timestamptz,
  avisada_em  timestamptz,
  tentativas  int NOT NULL DEFAULT 0,
  tentar_em   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS encomendas_a_avisar ON encomendas (tentar_em) WHERE avisada_em IS NULL;

SELECT format('CREATE ROLE %I LOGIN', nome) FROM unnest(ARRAY['portaria', 'avisador']) nome
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = nome) \gexec
ALTER ROLE portaria PASSWORD :'senha_portaria';
ALTER ROLE avisador PASSWORD :'senha_avisador';

-- Cada programa recebe só o que usa. Nenhum dos dois pode apagar.
GRANT SELECT, INSERT (apto, descricao, codigo), UPDATE (retirada_em) ON encomendas TO portaria;
GRANT SELECT, UPDATE (avisada_em, tentativas, tentar_em) ON encomendas TO avisador;
```

```bash banco/migrar.sh
#!/bin/sh
# Roda antes de toda subida. Cada arquivo .sql pode ser aplicado de novo sem estrago.
set -eu
PGPASSWORD=$(cat /run/secrets/senha_dono)
export PGPASSWORD
for arquivo in /banco/*.sql; do
  psql -h banco -U dono -d condominio -q -v ON_ERROR_STOP=1 --single-transaction \
    -v senha_portaria="$(cat /run/secrets/senha_portaria)" \
    -v senha_avisador="$(cat /run/secrets/senha_avisador)" -f "$arquivo"
  echo "aplicado: $arquivo"
done
```

| Usuário | Lê | Escreve | Apaga |
| --- | --- | --- | --- |
| `portaria` | Encomendas | Encomenda nova e a hora da retirada | Nunca |
| `avisador` | Encomendas | Só os campos do aviso | Nunca |
| `dono` | Tudo | Tudo | Sim, e só a migração o usa |

Se alguém achar uma brecha na portaria, o pior comando que consegue rodar no banco é o que está nessa tabela. As senhas são três, sorteadas pelo `preparar.sh`.

O contêiner `migrar` roda, termina e sai da memória. As aplicações só partem se ele terminar **com sucesso**: tabela faltando vira uma subida interrompida, e não um erro para o morador. Migrar dentro da portaria exigiria dar a ela a senha de dono.

> [!nao] Montar o docker.sock no proxy
>
> Alguns proxies descobrem os serviços lendo `/var/run/docker.sock`. Quem controla esse arquivo **controla a máquina inteira**. Aqui o único programa virado para a rua não recebe nem perto disso: a troca é feita de fora, por um [script](/conceitos/condominio-com-docker-atualizacao).

> [!atencao] Isto não é um firewall completo
>
> O avisador pode falar com qualquer endereço da internet, embora só precise de um. O compose não filtra por destino. Se isso for importante, ponha um proxy de saída com lista de endereços permitidos.
