> [!definicao]
>
> O **SageMaker AI** é o serviço da AWS para criar os **seus** modelos, a partir dos seus dados. No treino, ele liga as máquinas que você pediu, roda o seu programa, guarda o resultado no S3 e desliga tudo. Você paga pelos segundos de treino.

> [!analogia] O forno da padaria depois do expediente
>
> Você não compra um forno industrial para um único casamento. Aluga o da padaria **por uma noite**: leva a massa, deixa a receita, volta cedo e encontra os bolos na bancada. O forno já está frio, e a conta é a das horas acesas. E a receita, claro, você testou **em casa**, com um bolinho.

```animacao
forno-da-padaria-alugado-aws
```

## Preciso mesmo treinar?

```ramos
O que você tem na mão?
Texto, conversa, resumo -> um modelo pronto do Bedrock
Documento, rosto, voz -> Textract, Rekognition, Transcribe
Números e tabelas do seu negócio -> treinar costuma compensar
Poucas centenas de linhas -> regra simples ou planilha, por enquanto
```

Previsão de venda, risco de cancelamento e preço de entrega são os casos clássicos. Os dados são seus, e ninguém vende esse modelo pronto.

## O combinado das pastas

O SageMaker roda o seu programa dentro de um contêiner. O acordo é de pastas: os dados aparecem em uma, o modelo deve ser deixado em outra, e o que estiver lá no fim vira um `model.tar.gz` no S3. Este programa prevê se a entrega vai atrasar, e respeita o acordo:

```py treinar.py
import csv, json, math, os
dados = os.environ.get("SM_CHANNEL_TREINO", "entrada")
saida = os.environ.get("SM_MODEL_DIR", "saida")
voltas, passo = int(os.environ.get("SM_HP_VOLTAS", 300)), 5

def ler(nome):
    with open(f"{dados}/{nome}.csv") as f:
        return [((float(l["km"]) / 12, int(l["chuva"])), int(l["atrasou"])) for l in csv.DictReader(f)]

def prever(p, x): return 1 / (1 + math.exp(-(p[0] + p[1] * x[0] + p[2] * x[1])))
def acerto(p, linhas): return sum((prever(p, x) > .5) == y for x, y in linhas) / len(linhas)

if __name__ == "__main__":
    treino, teste = ler("treino"), ler("teste")
    p = [0.0, 0.0, 0.0]
    for volta in range(1, voltas + 1):
        erros = [(prever(p, x) - y, x) for x, y in treino]
        puxo = [sum(e for e, _ in erros), sum(e * x[0] for e, x in erros), sum(e * x[1] for e, x in erros)]
        p = [a - passo * b / len(treino) for a, b in zip(p, puxo)]
    sempre_nao = sum(y == 0 for _, y in teste) / len(teste)
    print(f"treino: {acerto(p, treino):.1%}   teste: {acerto(p, teste):.1%}   chutando 'não atrasa': {sempre_nao:.1%}")
    json.dump(p, open(f"{saida}/modelo.json", "w"))
```

```text O mesmo programa, aqui no computador
treino: 80.8%   teste: 80.5%   chutando 'não atrasa': 66.5%
modelo.json
```

Três hábitos bons aparecem aí: teste com linhas que o treino **não viu**; compare com o **chute mais bobo**; e rode pequeno em casa antes de pagar máquina.

## Mandar para a AWS

```json treino.json
{
  "TrainingJobName": "atraso-2027-01-02",
  "RoleArn": "arn:aws:iam::123456789012:role/quitanda-sagemaker",
  "AlgorithmSpecification": {
    "TrainingImage": "123456789012.dkr.ecr.sa-east-1.amazonaws.com/quitanda-treino:1",
    "TrainingInputMode": "File"
  },
  "InputDataConfig": [{
    "ChannelName": "treino",
    "DataSource": { "S3DataSource": {
      "S3DataType": "S3Prefix", "S3Uri": "s3://quitanda-ml/atraso/2027-01/", "S3DataDistributionType": "FullyReplicated" } }
  }],
  "HyperParameters": { "voltas": "300" },
  "OutputDataConfig": { "S3OutputPath": "s3://quitanda-ml/modelos/" },
  "ResourceConfig": { "InstanceType": "ml.m7i.large", "InstanceCount": 1, "VolumeSizeInGB": 10 },
  "EnableManagedSpotTraining": true,
  "StoppingCondition": { "MaxRuntimeInSeconds": 3600, "MaxWaitTimeInSeconds": 7200 }
}
```

```bash
aws sagemaker create-training-job --cli-input-json file://treino.json --query TrainingJobArn --output text

aws sagemaker describe-training-job --training-job-name atraso-2027-01-02 \
  --query '[ResourceConfig.InstanceType, EnableManagedSpotTraining, ModelArtifacts.S3ModelArtifacts]'
```

```text saída
arn:aws:sagemaker:sa-east-1:123456789012:training-job/atraso-2027-01-02
[
    "ml.m7i.large",
    true,
    "s3://quitanda-ml/modelos/atraso-2027-01-02/output/model.tar.gz"
]
```

(Saída do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): ele registra o pedido e **não treina**.) O nome do canal, `treino`, vira a variável `SM_CHANNEL_TREINO` nas imagens feitas com as ferramentas do SageMaker. O **`MaxRuntimeInSeconds`** é o seu cinto de segurança: sem um limite curto, um programa travado fica ligado o dia inteiro.

Em Python, a biblioteca `sagemaker` faz o mesmo com menos linhas. A **versão 3** trocou o antigo `Estimator` pelo `ModelTrainer`. Exemplo velho da internet não roda nela.

## Spot: mais barato, com interrupção

Com `EnableManagedSpotTraining`, o treino usa máquinas que a AWS pode tomar de volta. Ele **não** passa sozinho para a máquina comum: se não houver Spot, espera até `MaxWaitTimeInSeconds` e para. Para não perder o trabalho, grave [pontos de retomada](/conceitos/checkpoints) numa pasta que o serviço copia para o S3.

A economia aparece na resposta do próprio treino. Com os números do exemplo da documentação:

```text Quanto se economizou
80%
```

## Onde escrever o código

- **Studio** e **JupyterLab**: caderno na nuvem. Cobra por hora **enquanto está aberto**, e é a maior fonte de conta esquecida.
- **Canvas**: telas sem código, com cobrança por sessão. Saia da sessão, não só da aba.
- **Seu computador**: escreve aqui, treina lá.

O antigo *Studio Lab* gratuito não aceita mais contas novas.

> [!atencao] 92% de acerto que não serviam para nada
>
> De cem entregas, oito atrasam. Um modelo que responde **sempre** "não atrasa" acerta 92% e não avisa de nenhum atraso. Compare com o chute bobo e olhe quantos atrasos ele pegou, como em [precisão e cobertura](/conceitos/matriz-de-confusao-precisao-e-recall).
