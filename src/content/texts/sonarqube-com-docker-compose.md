> [!definicao]
>
> O **Docker Compose** lê um arquivo que descreve vários contêineres e sobe todos juntos. Para o SonarQube são dois: o **PostgreSQL** e o **servidor**. Desde 2026, Docker e Kubernetes são os caminhos recomendados, e o pacote ZIP está sendo aposentado.

> [!analogia] A kitnet mobiliada
>
> Alugar vazio é comprar geladeira, chamar encanador e descobrir a voltagem. A **mobiliada** vem com tudo ligado: você recebe a chave e entra. Só não confunda o que é **seu** com o que é **do prédio**: suas roupas vão em um **armário com o seu nome**. Trocou de kitnet, leve o armário.

```animacao
kitnet-mobiliada-sonar
```

## O arquivo

```yaml compose.yaml
services:
  banco:
    image: postgres:17-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: sonar
      POSTGRES_DB: sonar
      POSTGRES_PASSWORD: ${SENHA_DO_BANCO}
    volumes: ["banco:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "sonar"]
      interval: 5s

  sonarqube:
    image: sonarqube:26.12.0.136340-community
    restart: unless-stopped
    depends_on:
      banco: { condition: service_healthy }
    ports: ["127.0.0.1:9000:9000"]
    environment:
      SONAR_JDBC_URL: jdbc:postgresql://banco:5432/sonar
      SONAR_JDBC_USERNAME: sonar
      SONAR_JDBC_PASSWORD: ${SENHA_DO_BANCO}
    volumes:
      - dados:/opt/sonarqube/data
      - extensoes:/opt/sonarqube/extensions
      - logs:/opt/sonarqube/logs
    stop_grace_period: 1m

volumes: { banco: , dados: , extensoes: , logs: }
```

E a senha, fora dele:

```text .env
SENHA_DO_BANCO=uma-senha-longa-e-so-sua
```

O Compose lê o `.env` sozinho. Ponha esse nome no `.gitignore`.

## O que cada parte resolve

| Trecho | Por quê |
| --- | --- |
| `image: …:26.12.0.136340-community` | A versão exata: amanhã é a mesma |
| `depends_on` com `service_healthy` | Espera o banco **responder**, e não só ligar |
| `127.0.0.1:9000:9000` | Só esta máquina alcança. Sem o `127.0.0.1`, a rede inteira |
| `dados`, `extensoes`, `logs` | Sobrevivem à troca do contêiner |
| `stop_grace_period: 1m` | Tempo para terminar a tarefa em andamento antes de desligar |

## Suba

```bash
docker compose up -d
docker compose logs -f sonarqube | grep -m1 "SonarQube is operational"
```

```text a linha que você espera
2027.01.01 10:09:33 INFO  app[][o.s.a.SchedulerImpl] SonarQube is operational
```

Enquanto ela não aparece, o endereço responde que está **iniciando**. Não é erro. Abra `http://localhost:9000`.

## O que está rodando

```text os processos dentro do contêiner
org.elasticsearch.bootstrap.Elasticsearch
org.sonar.ce.app.CeServer
org.sonar.server.app.WebServer
sonar-application-26.12.0.136340.jar
```

Um contêiner, vários processos: o principal cuida dos outros, e reinicia se um cair.

```ramos
Preciso parar ou recomeçar
Parar por hoje -> docker compose stop
Voltar -> docker compose start
Remover os contêineres, guardando os dados -> docker compose down
Apagar TUDO, inclusive o histórico -> docker compose down -v
```

> [!sim] O -v apaga os volumes
>
> `docker compose down -v` leva embora o banco inteiro, sem perguntar. Só serve quando você quer mesmo começar do zero.

> [!nao] Por que não latest
>
> `latest` muda sem avisar. Um dia alguém reinicia a máquina, o Docker baixa a versão nova, e o servidor acorda pedindo para migrar o banco. Atualizar é uma [decisão](/conceitos/planejar-a-atualizacao-do-sonarqube), e não um acidente.

> [!atencao] Chave na mão
>
> O Compose entrega a kitnet pronta. O armário com o seu nome são os volumes: troque de contêiner à vontade, e as roupas vão junto.
