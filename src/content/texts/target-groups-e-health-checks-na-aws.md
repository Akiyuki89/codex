> [!definicao]
>
> **Target group** é a lista de quem pode atender, com um teste de saúde embutido. O balanceador pergunta a cada alvo, de tempos em tempos, "você está bem?", e só reparte os pedidos entre os que dizem que sim.

> [!analogia] A luz em cima do caixa
>
> No mercado, cada caixa tem uma luz. Verde, pode ir. O fiscal de fila passa o dia olhando as luzes e encaminhando gente. Quando o rolo de papel acaba, a luz apaga, e ninguém mais é mandado para lá. Quem já estava sendo atendido termina. Se **todas** apagarem, ele não manda a fila embora: distribui entre todos e torce.

```animacao
luz-do-caixa-aws
```

## Que tipo de alvo

| `target-type` | O que entra | Quem usa |
| --- | --- | --- |
| `instance` | O identificador de um servidor EC2 | [Auto Scaling](/conceitos/politicas-de-escala-no-auto-scaling) |
| `ip` | Um endereço privado, com porta | Fargate, pods do EKS, servidores do escritório por VPN |
| `lambda` | Uma função | Sites pequenos atrás de ALB |
| `alb` | Um ALB | NLB na frente, para ter endereço fixo |

O tipo **não muda depois**. Errar aqui obriga a criar outro grupo.

Quase nunca se registra alvo à mão: o ECS, o Auto Scaling e o EKS fazem isso sozinhos quando um contêiner nasce ou morre.

## O teste, campo por campo

```bash
TG=$(aws elbv2 create-target-group --name quitanda-api --target-type ip \
  --protocol HTTP --port 3000 --vpc-id $VPC \
  --health-check-path /saude --health-check-interval-seconds 10 \
  --health-check-timeout-seconds 5 --healthy-threshold-count 2 \
  --unhealthy-threshold-count 3 --matcher HttpCode=200 \
  --query 'TargetGroups[0].TargetGroupArn' --output text)

aws elbv2 describe-target-groups --target-group-arns $TG --query 'TargetGroups[0].
  {Rota:HealthCheckPath,ACada:HealthCheckIntervalSeconds,Espera:HealthCheckTimeoutSeconds,
   ParaEntrar:HealthyThresholdCount,ParaSair:UnhealthyThresholdCount,Aceita:Matcher.HttpCode}'
```

```json
{
    "Rota": "/saude",
    "ACada": 10,
    "Espera": 5,
    "ParaEntrar": 2,
    "ParaSair": 3,
    "Aceita": "200"
}
```

A saída é de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Com esses números, um contêiner novo começa a receber em cerca de 20 segundos, e um quebrado sai em até 30. Com o padrão (a cada 30 segundos, 5 acertos), o novo esperaria dois minutos e meio, e toda publicação ficaria lenta.

Se o programa demora a subir, não afrouxe o teste. Use a **carência** do ECS ou do Auto Scaling, que ignora as falhas do começo.

## A luz acende quando?

```py luz.py
def acompanha(respostas, entra=2, sai=3, estado="novo"):
    ok = erro = 0
    for n, codigo in enumerate(respostas, 1):
        ok, erro = (ok + 1, 0) if codigo == 200 else (0, erro + 1)
        antes = estado
        if ok >= entra: estado = "saudável"
        if erro >= sai: estado = "doente"
        if estado != antes: print(f"  teste {n}: {antes} -> {estado}")
    return estado

print("sobe, tropeça uma vez, e depois quebra:")
acompanha([503, 200, 200, 200, 500, 200, 500, 500, 500])
```

```bash
python3 luz.py
```

```text saída
sobe, tropeça uma vez, e depois quebra:
  teste 3: novo -> saudável
  teste 9: saudável -> doente
```

O tropeço do teste 5 não derrubou ninguém. É para isso que servem os limites.

## Raso ou fundo?

```ramos
O que /saude deve conferir?
Só que o processo responde -> Bom para o balanceador. Troca quem travou
Também o banco -> Cuidado. Banco lento por 30 segundos tira **todos** do ar juntos
Arquivo estático servido pelo Nginx -> Raso demais. O Nginx está vivo e o programa, morto
A página inicial inteira -> Pesada, e um erro num anúncio tira o servidor
```

Uma saída usada por muitos times: duas rotas. `/saude` leve, para o balanceador. `/pronto`, com banco e cache, para painéis e alarmes.

## Quando todos ficam doentes

O balanceador entra em modo de falha aberta: **manda para todos**, doentes ou não. A ideia é que o teste pode estar errado, e tentar é melhor que recusar. Por isso o painel pode mostrar zero saudáveis enquanto parte do site funciona.

Dá para mudar o ponto em que isso acontece, com o atributo `target_group_health`. Por exemplo: abaixo de 50% saudáveis, trate a zona como caída e desvie pelo DNS.

## Por que está "unhealthy"?

O motivo vem escrito. `describe-target-health` devolve um código e uma frase:

| Código | Frase | Onde olhar |
| --- | --- | --- |
| `Target.Timeout` | `Request timed out` | Security group do alvo não aceita o do ALB, ou programa lento |
| `Target.FailedHealthChecks` | `Health checks failed` | Porta errada, ou o programa não escuta em `0.0.0.0` |
| `Target.ResponseCodeMismatch` | `Health checks failed with these codes: [301]` | A rota redireciona para HTTPS ou para o login |
| `Target.NotInUse` | `Target group is not configured to receive traffic from the load balancer` | Nenhuma regra usa o grupo, ou a zona do alvo não está no balanceador |
| `Elb.InitialHealthChecking` | `Initial health checks in progress` | Espere |

O `[301]` é muito comum: o programa força HTTPS, e o teste chega em HTTP. Faça `/saude` responder sem redirecionar.

## Quem recebe o próximo pedido

- **`round_robin`**: um para cada, em rodízio. É o padrão.
- **`least_outstanding_requests`**: para quem tem menos pedidos em andamento. Melhor quando uns demoram muito mais que outros, como um relatório no meio de consultas rápidas.
- **`weighted_random`**: sorteio com pesos, com a detecção de anomalia, que desvia de um alvo que devolve mais erros que os irmãos.

> [!nao] Não custa
>
> Target group não tem preço. Os testes não entram na conta do balanceador, mas entram nos seus registros: filtre pelo agente `ELB-HealthChecker/2.0`.

> [!atencao] O 200 que mente
>
> Um programa que captura todo erro e devolve 200 com "algo deu errado" na tela passa em qualquer teste. O código precisa dizer a verdade: 200 só quando está bem, 503 quando não está.
