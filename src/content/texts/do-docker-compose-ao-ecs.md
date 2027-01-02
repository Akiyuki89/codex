> [!definicao]
>
> No seu computador, `docker compose up` liga a loja, o banco e o cache de uma vez. Na AWS não há um "compose up" oficial. O arquivo [compose](/conceitos/docker-compose) continua ótimo como **lista do que existe**. O que muda é onde cada coisa mora.

> [!analogia] A lista da mudança
>
> Para mudar de casa, você escreve tudo o que há na atual: cama, geladeira, a água do poço, o cachorro. Nem tudo entra no caminhão. A cama vai. A **água** não: na casa nova ela vem da rua, tratada, e você paga a conta. O quadro na parede precisa de outro prego. A lista vale ouro. Carregar **tudo igual** é o erro.

```animacao
lista-da-mudanca-aws
```

## Linha por linha

| No compose | Na AWS |
| --- | --- |
| `build: .` | Uma imagem no [ECR](/conceitos/enviar-e-baixar-imagens-no-ecr), montada pelo CI |
| `services: api` | Uma task definition e um serviço |
| `services: banco` com `postgres` | [RDS](/conceitos/criar-um-banco-gerenciado-no-rds) |
| `services: cache` com `redis` | ElastiCache |
| `ports: "80:8080"` | Um balanceador. Só a porta de dentro vai na receita |
| `environment` | `environment` |
| Senhas no `.env` | [`secrets`](/conceitos/segredos-e-variaveis-de-ambiente-na-task-no-ecs), com o valor no Secrets Manager |
| `http://estoque:8080` | [Service Connect](/conceitos/service-connect-e-descoberta-de-servicos-no-ecs) |
| `volumes: ./dados` | S3, ou [EFS](/conceitos/efs-um-disco-para-varios-servidores) se for pasta mesmo |
| `depends_on` | Não existe entre serviços. O programa precisa tentar de novo |

## Um conversor pequeno

```yaml compose.yaml
services:
  api:
    build: .
    ports: ["80:8080"]
    environment:
      DB_HOST: banco
      CACHE_URL: redis://cache:6379
      DB_SENHA: troque-me
    depends_on: [banco, cache]
  painel:
    build: ./painel
    ports: ["3000:3000"]
    environment:
      API_URL: http://api:8080
    volumes: ["./relatorios:/app/relatorios"]
  banco:
    image: postgres:18
    volumes: ["dados:/var/lib/postgresql"]
  cache:
    image: valkey/valkey:9
volumes:
  dados:
```

O próprio Docker lê o arquivo e o entrega em JSON, com tudo resolvido. O conversor trabalha em cima disso:

```py converter.py
import json, re, subprocess
compose = json.loads(subprocess.check_output(["docker", "compose", "config", "--format", "json"]))
GERENCIADO = {"postgres": "RDS", "mysql": "RDS", "valkey": "ElastiCache", "redis": "ElastiCache",
              "rabbitmq": "Amazon MQ ou SQS", "minio": "S3"}
ECR = "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda"
servicos = compose["services"]
trocados = {n for n, s in servicos.items()
            if any(g in s.get("image", "") for g in GERENCIADO)}

for nome, s in servicos.items():
    if nome in trocados:
        alvo = next(v for g, v in GERENCIADO.items() if g in s["image"])
        print(f"{nome}: não vira contêiner. Use {alvo}")
        continue
    ambiente, segredos = [], []
    for chave, valor in sorted((s.get("environment") or {}).items()):
        if re.search("SENHA|SECRET|TOKEN|PASSWORD|KEY", chave):
            segredos.append({"name": chave, "valueFrom":
                f"arn:aws:ssm:sa-east-1:123456789012:parameter/quitanda/{nome}/{chave}"})
        else:
            ambiente.append({"name": chave, "value": valor})
            for outro in servicos:
                if re.search(rf"(^|//){outro}(:|$)", valor):
                    print(f"{nome}: {chave} aponta para '{outro}'. Troque pelo endereço novo")
    for v in s.get("volumes", []):
        print(f"{nome}: a pasta {v['target']} se perde a cada publicação. S3 ou EFS?")
    tarefa = {
        "family": f"quitanda-{nome}", "networkMode": "awsvpc",
        "requiresCompatibilities": ["FARGATE"], "cpu": "256", "memory": "512",
        "executionRoleArn": "arn:aws:iam::123456789012:role/quitanda-execucao",
        "containerDefinitions": [{
            "name": nome, "image": s.get("image") or f"{ECR}/{nome}:1.0.0", "essential": True,
            "portMappings": [{"name": "http", "containerPort": p["target"]} for p in s.get("ports", [])],
            "environment": ambiente, "secrets": segredos,
            "logConfiguration": {"logDriver": "awslogs", "options": {
                "awslogs-group": f"/quitanda/{nome}", "awslogs-region": "sa-east-1",
                "awslogs-stream-prefix": nome}}}]}
    json.dump(tarefa, open(f"{nome}.task.json", "w"), indent=2)
    print(f"{nome}: escrevi {nome}.task.json")
```

O resultado:

```text saída
api: CACHE_URL aponta para 'cache'. Troque pelo endereço novo
api: DB_HOST aponta para 'banco'. Troque pelo endereço novo
api: escrevi api.task.json
banco: não vira contêiner. Use RDS
cache: não vira contêiner. Use ElastiCache
painel: API_URL aponta para 'api'. Troque pelo endereço novo
painel: a pasta /app/relatorios se perde a cada publicação. S3 ou EFS?
painel: escrevi painel.task.json
```

O valor está nas **linhas de aviso**. Um conversor que não pergunta nada leva para a nuvem um banco em contêiner, sem disco e sem backup.

As receitas geradas passam na conferência da AWS:

```bash registrar.sh
for r in *.task.json; do
  aws ecs register-task-definition --cli-input-json file://$r \
    --query 'taskDefinition.[family,revision,containerDefinitions[0].secrets[0].name]' --output text
done
```

```text saída, de um emulador
quitanda-api	1	DB_SENHA
quitanda-painel	1	None
```

A terceira coluna é o primeiro segredo de cada uma. O painel não tem nenhum.

## A ordem da mudança

**Uma coisa de cada vez**

```fluxo
Banco | criar o RDS, e apontar o compose local para uma cópia
Imagens | o CI monta e envia ao ECR
Segredos | Parameter Store ou Secrets Manager
Um serviço | o menos importante, com balanceador
Os outros | com nomes do Service Connect
Dados e DNS | cópia final e virada, em horário calmo
```

O primeiro passo é o que mais ensina. Com o banco fora do compose, metade das surpresas aparece ainda no seu computador.

## Duas diferenças que pegam

**Não há ordem de início.** Seu `depends_on` fazia a API esperar o banco. No ECS, ela liga quando quer. Se a conexão falhar, tente de novo, com espera crescente:

```js conectar.mjs
let falhas = 2;                                      // o banco demora a responder
const banco = async () => { if (falhas-- > 0) throw new Error("ECONNREFUSED"); return "conectado"; };

export async function comEspera(tentar, vezes = 5, ms = 100) {
  for (let i = 1; ; i++) {
    try { return await tentar(); } catch (erro) {
      if (i === vezes) throw erro;
      console.log(`tentativa ${i}: ${erro.message}. Espero ${ms * 2 ** (i - 1)} ms`);
      await new Promise((ok) => setTimeout(ok, ms * 2 ** (i - 1)));
    }
  }
}
console.log(await comEspera(banco));
```

O resultado:

```text saída
tentativa 1: ECONNREFUSED. Espero 100 ms
tentativa 2: ECONNREFUSED. Espero 200 ms
conectado
```

Entre contêineres da **mesma** tarefa, existe o `dependsOn`, com a condição `HEALTHY`.

**O disco é de cada tarefa, e some.** Arquivo enviado pelo cliente para `./uploads` aparece em uma cópia e não na outra, e desaparece na publicação seguinte. Mande ao S3.

## Quanto custa

O mesmo sistema, pequeno, com duas cópias da API:

```text Fargate, balanceador, banco e cache
Fargate, CPU (x86)                  547,50 vCPU-hora  US$     38,11
Fargate, memória (x86)                 1.095 GB-hora  US$      8,32
Application Load Balancer, ligado          730 horas  US$     24,82
RDS PostgreSQL db.t4g.micro                730 horas  US$     24,82
RDS, disco gp3                                 20 GB  US$      4,38
ElastiCache Valkey cache.t4g.micro         730 horas  US$     17,52
-------------------------------------------------------------------
Total do mês                                          US$    117,97
```

Uma máquina só, com o compose inteiro dentro, custa bem menos:

```text Uma EC2 com tudo
EC2 t4g.medium         730 horas  US$     39,13
Disco EBS gp3              60 GB  US$      9,12
Endereço IPv4 público  730 horas  US$      3,65
-----------------------------------------------
Total do mês                      US$     51,90
```

Preços de São Paulo em 1º de janeiro de 2027. A segunda é uma escolha honesta para projeto pequeno: uma [EC2](/conceitos/criar-a-primeira-instancia-no-ec2) ou um [Lightsail](/conceitos/amazon-lightsail), com backup do disco. O que se compra com a primeira é não parar quando a máquina falha, publicar sem queda e um banco com cópia de segurança.

> [!nao] O comando que sumiu
>
> Muitos tutoriais mandam usar `docker context create ecs` e `docker compose up`. Essa integração foi aposentada pelo Docker. O `ecs-cli compose` também parou no tempo. Hoje o caminho é Terraform, CDK ou CloudFormation.

> [!atencao] O compose continua
>
> Não jogue o arquivo fora. Ele segue sendo o ambiente de cada pessoa do time, com banco e cache locais. Mantenha a mesma **versão** do banco nos dois lados.
