> [!definicao]
>
> Um **endpoint** é o endereço onde o seu modelo responde. Você manda os dados de uma entrega, e ele devolve "62% de chance de atrasar". O SageMaker oferece quatro jeitos de fazer isso, e escolher errado é o que mais pesa na conta.

> [!analogia] A costureira do bairro
>
> Ela pode ficar na loja **de portas abertas** o dia todo, com ou sem freguês. Pode morar em cima e **descer quando tocam** a campainha, com um minuto de espera. Pode aceitar a sacola e **avisar quando ficar pronto**. Ou pode fazer **tudo no domingo**. A costura é a mesma. O aluguel da loja, não.

```animacao
costureira-do-bairro-aws
```

## Os quatro jeitos

| | Tempo real | Sem servidor | Assíncrono | Lote |
|---|---|---|---|---|
| Ligado | sempre | quando chamam | fila, pode ir a zero | só durante o trabalho |
| Tamanho do pedido | 25 MB | 4 MB | 1 GB | muitos GB |
| Tempo por pedido | 60 segundos | 60 segundos | 1 hora | dias |
| Placa de vídeo | sim | não | sim | sim |
| Serve para | tela que espera | uso picado | vídeo, documento grande | nota de todos, de madrugada |

(Limites da documentação, em janeiro de 2027. O sem servidor tem até 6 GB de memória.)

```ramos
Quem está esperando a resposta?
Ninguém: o resultado é usado amanhã -> lote
Uma pessoa, poucas vezes por dia -> sem servidor
Uma pessoa, o dia inteiro -> tempo real
Um sistema, com arquivo pesado -> assíncrono
```

## A conta do "sempre ligado"

Um modelo pequeno responde em 50 milissegundos. Com 2.000 pedidos por dia:

```text Quanto do mês a máquina trabalha
trabalhando: 0.8 horas de 730  (0.11%)
com duas máquinas, por segurança: 1460 horas cobradas
```

É esse 0,1% que empurra para o sem servidor ou para o lote. Muitas vezes, o resultado pode ser calculado **à noite para todos** e guardado numa tabela: a tela lê a tabela, e não existe endpoint.

## O contêiner

O acordo é parecido com o do treino: responder `GET /ping` e `POST /invocations`, na porta 8080, e achar o modelo em `/opt/ml/model`. A parte que é sua:

```py responder.py
import json, math, os
pesos = json.load(open(os.path.join(os.environ.get("PASTA_MODELO", "modelo"), "modelo.json")))

def invocar(corpo):
    d = json.loads(corpo)
    faltam = [c for c in ("km", "chuva") if c not in d]
    if faltam: return 400, {"erro": f"faltou: {', '.join(faltam)}"}
    if not 0 <= d["km"] <= 50: return 400, {"erro": "km fora do que o modelo conhece"}
    z = pesos[0] + pesos[1] * d["km"] / 12 + pesos[2] * d["chuva"]
    return 200, {"chance_de_atraso": round(1 / (1 + math.exp(-z)), 2), "modelo": "atraso-1"}
```

O resultado:

```text saída
(200, {'chance_de_atraso': 0.82, 'modelo': 'atraso-1'})
(400, {'erro': 'faltou: chuva'})
(400, {'erro': 'km fora do que o modelo conhece'})
```

Duas coisas ajudam muito depois: **recusar** o que está fora do que o modelo viu, e devolver a **versão** junto com a resposta.

## Três peças para subir

```bash
aws sagemaker create-model --model-name atraso-1 \
  --execution-role-arn arn:aws:iam::123456789012:role/quitanda-sagemaker \
  --primary-container Image=123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda-prever:1,ModelDataUrl=s3://quitanda-ml/modelos/atraso-1.tar.gz \
  --query ModelArn --output text

aws sagemaker create-endpoint-config --endpoint-config-name atraso-sem-servidor-1 \
  --production-variants '[{"VariantName": "principal", "ModelName": "atraso-1",
    "ServerlessConfig": {"MemorySizeInMB": 2048, "MaxConcurrency": 5}}]' \
  --query EndpointConfigArn --output text

aws sagemaker create-endpoint --endpoint-name atraso --endpoint-config-name atraso-sem-servidor-1 \
  --query EndpointArn --output text
```

```text saída
arn:aws:sagemaker:sa-east-1:123456789012:model/atraso-1
arn:aws:sagemaker:sa-east-1:123456789012:endpoint-config/atraso-sem-servidor-1
arn:aws:sagemaker:sa-east-1:123456789012:endpoint/atraso
```

(Saída do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que não roda o modelo.) O endereço `atraso` fica; a **configuração** é que troca. Para mudar de modelo, crie outra configuração e chame `update-endpoint`. O antigo continua atendendo até o novo ficar pronto.

Atenção: um endpoint comum **não vira** sem servidor por atualização. O contrário funciona, e não tem volta.

## Trocar de versão sem susto

- **Canário**: 10% dos pedidos vão para a nova. Se um alarme do CloudWatch tocar, volta sozinho.
- **Aos poucos**: de 10 em 10, no ritmo que você marcar.
- **Sombra**: a nova recebe uma **cópia** dos pedidos e ninguém vê a resposta dela. Ótimo para comparar antes.

As duas primeiras valem para tempo real e assíncrono. São as mesmas ideias de [canary](/conceitos/canary-deployments).

## Crescer e encolher

O tempo real aumenta máquinas pelo número de pedidos por máquina. Com as opções mais novas, pode até chegar a **zero**. O preço: os pedidos dão **erro** por alguns minutos, até a máquina subir, e quem chama precisa tentar de novo. No sem servidor, a demora inicial também existe; a *concorrência provisionada* a evita, cobrando por isso.

> [!atencao] O endpoint do teste de março
>
> Alguém publicou um modelo para uma demonstração, mostrou e foi embora. Em setembro, a máquina com placa de vídeo ainda estava ligada, sem um único pedido. Ponha etiqueta com dono e validade, crie alarme de `Invocations` igual a **zero** por três dias e liste os endpoints toda semana, em todas as regiões.
