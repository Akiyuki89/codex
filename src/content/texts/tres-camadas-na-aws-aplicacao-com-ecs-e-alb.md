> [!definicao]
>
> A segunda camada é o programa. Ele roda em **contêineres no Fargate**, com duas cópias iguais em zonas diferentes, e o **balanceador** reparte os pedidos entre elas.

> [!analogia] O reserva que aquece
>
> No vôlei, o técnico não tira o jogador cansado e depois procura outro. O reserva **aquece na lateral**, entra, e só então o primeiro senta. A torcida nem percebe a troca. É assim que uma versão nova entra no ar.

```animacao
reserva-aquecido-aws
```

## As partes do programa

```arvore
app/
├── painel.py # as páginas e os botões
├── entregas.py # as regras, sem nada de web
├── banco.py # conexões com o PostgreSQL
├── login.py # confere o crachá do balanceador
├── migrar.py # muda as tabelas
└── Dockerfile # a receita da imagem
```

## A regra que evita a briga

Dois entregadores tocam em "saiu" na mesma caixa, no mesmo segundo. Quem leva?

```py entregas.py
def mudar(numero, de, para, quem):
    if para not in PODE_IR.get(de, ()):
        raise ValueError(f"uma entrega {de} não pode virar {para}")
    with transacao() as sql:
        sql.execute("UPDATE entregas SET situacao = %s, entregador = %s, mudou_em = now() "
                    "WHERE id = %s AND situacao = %s", (para, quem, numero, de))
        if sql.rowcount == 0:
            raise Conflito("alguém mudou esta entrega antes de você; atualize a página")
        sql.execute("INSERT INTO historico (entrega, de, para, quem) VALUES (%s, %s, %s, %s)",
                    (numero, de, para, quem))
```

O segredo está no fim do `UPDATE`: `AND situacao = %s`. A mudança só acontece se a entrega **ainda estiver como a pessoa viu na tela**. O banco atende um de cada vez, e o segundo encontra zero linhas.

Vinte pessoas no mesmo botão, ao mesmo tempo, em um PostgreSQL de verdade:

```text saída
aceitas: 1   recusadas com 409: 19   outras: 0
```

E uma entrega do começo ao fim. O número é o código da resposta:

```text saída
ana: separada → saiu      303
rui: separada → saiu      409  alguém mudou esta entrega antes de você; atualize a página
ana: saiu → entregue      303
rui: entregue → falhou    400  uma entrega entregue não pode virar falhou
```

O histórico é gravado na **mesma transação**. Não existe mudança sem registro de quem fez.

## O crachá

O login acontece no balanceador, com o [Cognito](/conceitos/user-pools-cadastro-e-login-no-cognito). Depois, cada pedido chega ao programa com o cabeçalho `x-amzn-oidc-data`: os dados da pessoa, **assinados** pelo balanceador.

```py login.py
def quem(cracha):
    """Devolve o e-mail de quem entrou, ou recusa."""
    try:
        cabeca, corpo, assinatura = cracha.split(".")
        topo, dados = (json.loads(base64.urlsafe_b64decode(p + "==")) for p in (cabeca, corpo))
        selo = base64.urlsafe_b64decode(assinatura + "==")
        if topo["alg"] != "ES256" or topo["signer"] != BALANCEADOR:
            raise Recusado("crachá de outro lugar")
        r, s = int.from_bytes(selo[:32]), int.from_bytes(selo[32:])
        chave(topo["kid"]).verify(utils.encode_dss_signature(r, s), f"{cabeca}.{corpo}".encode(),
                                  ec.ECDSA(hashes.SHA256()))
    except (ValueError, KeyError, InvalidSignature) as erro:
        raise Recusado("crachá inválido") from erro
    if topo["exp"] < time.time():
        raise Recusado("crachá vencido")
    return dados["email"]
```

O teste com uma chave criada só para isso:

```text saída
sem crachá                 401  crachá inválido
crachá do balanceador      200
assinado por outra chave   401  crachá inválido
de outro balanceador       401  crachá de outro lugar
vencido                    401  crachá vencido
```

Repare no quarto caso. A assinatura é boa, e mesmo assim ele é recusado: qualquer pessoa pode criar um balanceador na própria conta e ganhar crachás assinados pela AWS. Por isso a [documentação](/conceitos/regras-redirecionamentos-e-login-no-alb) manda conferir o `signer`. Os cabeçalhos `x-amzn-oidc-identity` e `x-amzn-oidc-accesstoken` **não** são assinados: não decida nada com eles.

## A imagem

```dockerfile Dockerfile
FROM public.ecr.aws/docker/library/python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
# os certificados com que o RDS prova quem é
ADD --chmod=644 https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem .
COPY . .
USER nobody
EXPOSE 8080
CMD ["gunicorn", "--bind=0.0.0.0:8080", "--workers=2", "--threads=8", "--timeout=30", "--keep-alive=75", "--worker-tmp-dir=/dev/shm", "painel:app"]
```

- `USER nobody`: se alguém invadir o programa, não é administrador do contêiner.
- `--keep-alive=75`: o balanceador reaproveita conexões por 60 segundos. Se o programa desligasse antes, o balanceador usaria uma conexão morta, e a pessoa veria um [502](/conceitos/502-503-e-504-no-balanceador-na-aws) sem explicação.
- `--worker-tmp-dir=/dev/shm`: o disco do contêiner é só de leitura, e o Gunicorn precisa de um cantinho para escrever.

Nos testes, o programa rodou com o servidor de testes do Flask. A imagem não foi construída aqui. Antes de publicar, fixe as versões do `requirements.txt`.

## O serviço

```hcl programa.tf
resource "aws_ecs_service" "painel" {
  name                               = "painel"
  cluster                            = aws_ecs_cluster.painel.id
  task_definition                    = aws_ecs_task_definition.tarefa["painel"].arn
  desired_count                      = 2
  launch_type                        = "FARGATE"
  health_check_grace_period_seconds  = 60
  availability_zone_rebalancing      = "ENABLED"
  deployment_minimum_healthy_percent = 100
  deployment_maximum_percent         = 200

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }
  network_configuration {
    subnets         = [for s in aws_subnet.programa : s.id]
    security_groups = [aws_security_group.camada["programa"].id]
  }
  load_balancer {
    target_group_arn = aws_lb_target_group.painel.arn
    container_name   = "painel"
    container_port   = 8080
  }
  lifecycle { ignore_changes = [desired_count] }
  depends_on = [aws_lb_listener.https]
}
```

`100` e `200` são a regra do reserva: nunca menos que as duas tarefas, e até quatro durante a troca. O `circuit_breaker` volta à versão anterior se a nova não ficar de pé.

## Publicar pela primeira vez

```bash a ordem importa
cd infra
terraform apply -target=aws_ecr_repository.painel      # a casa da imagem vem antes
R=123456789012.dkr.ecr.sa-east-1.amazonaws.com
aws ecr get-login-password | docker login --username AWS --password-stdin $R
docker build --platform linux/arm64 -t $R/quitanda/painel:1.0.0 ../app
docker push $R/quitanda/painel:1.0.0
terraform apply
aws ecs run-task --cluster painel --launch-type FARGATE --task-definition painel-migrar \
  --network-configuration "awsvpcConfiguration={subnets=[$SUBREDE],securityGroups=[$GRUPO]}"
```

O último comando cria as tabelas. Até ele terminar, `/saude` responde e a lista dá erro: `/saude` **não** consulta o banco, de propósito. Se consultasse, uma queda de um minuto do banco faria o ECS matar todas as tarefas.

Nas próximas versões: imagem nova, migração, e `terraform apply -var versao=1.1.0`. A migração precisa servir às **duas** versões, porque elas convivem por alguns minutos. Para automatizar: [publicar com GitHub Actions](/conceitos/web-no-ecs-publicar-com-github-actions).

A seguir, [banco, segredos e backup](/conceitos/tres-camadas-na-aws-banco-segredos-e-backup).

> [!atencao] Confiar no cabeçalho sem conferir
>
> Enquanto só o balanceador alcança o programa, parece que o cabeçalho sempre é verdadeiro. Um dia alguém abre a porta 8080 para testar, e qualquer pessoa manda `x-amzn-oidc-data` com o e-mail da Jandira. A conferência da assinatura são vinte linhas. Escreva-as no primeiro dia.
