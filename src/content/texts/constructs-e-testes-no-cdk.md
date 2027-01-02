> [!definicao]
>
> Tudo no [CDK](/conceitos/aws-cdk) é um **construct**: uma peça que pode conter outras. Você usa as prontas e também faz as suas. Como a peça é código, ela pode ter **teste**: gera-se o modelo no computador e confere-se o resultado, sem conta nem internet.

> [!analogia] Os blocos de montar
>
> Há o **bloco solto**, que encaixa em tudo e exige paciência. Há a **porta pronta**, com dobradiça e maçaneta. E há o **posto de gasolina** inteiro na caixa. A Jandira montou a própria peça, a barraca com toldo e balança, e agora repete a barraca em toda feira. Antes de sair de casa, ela sacode para ver se nada cai.

```animacao
blocos-de-montar-aws
```

## Os três níveis

| Nível | Exemplo | Você escreve |
|---|---|---|
| L1 | `CfnQueue` | tudo, igual ao CloudFormation |
| L2 | `Queue` | a intenção. Padrões e `grant` vêm juntos |
| L3 | `ApplicationLoadBalancedFargateService` | quase nada: balanceador, serviço e rede de uma vez |

Use o L2. Desça ao L1 quando o recurso for novo demais. Suba ao L3 quando o arranjo pronto for **exatamente** o seu: mudar um detalhe dele custa caro.

## A sua peça

A quitanda quer que toda fila tenha outra fila para as mensagens que falham, exija conexão segura e avise quando algo der errado. Em vez de um texto na wiki, uma classe:

```ts fila-segura.ts
import { Construct } from "constructs";
import { Duration } from "aws-cdk-lib";
import { Queue } from "aws-cdk-lib/aws-sqs";
import { Alarm, ComparisonOperator, TreatMissingData } from "aws-cdk-lib/aws-cloudwatch";

export class FilaSegura extends Construct {
  readonly fila: Queue;
  readonly mortas: Queue;

  constructor(pai: Construct, id: string, props: { espera: Duration; tentativas?: number }) {
    super(pai, id);
    if (props.espera.toSeconds() < 30) throw new Error("espera menor que 30 segundos");

    this.mortas = new Queue(this, "Mortas", { retentionPeriod: Duration.days(14), enforceSSL: true });
    this.fila = new Queue(this, "Fila", {
      visibilityTimeout: props.espera,
      enforceSSL: true,
      deadLetterQueue: { queue: this.mortas, maxReceiveCount: props.tentativas ?? 3 },
    });

    new Alarm(this, "AlgoFalhou", {
      metric: this.mortas.metricApproximateNumberOfMessagesVisible(),
      threshold: 1,
      evaluationPeriods: 1,
      comparisonOperator: ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      treatMissingData: TreatMissingData.NOT_BREACHING,
    });
  }
}
```

Quem usa escreve uma linha: `new FilaSegura(this, "Recibos", { espera: Duration.seconds(60) })`. A regra muda em **um** lugar e chega a todos na próxima publicação.

Três bons hábitos: expor as peças de dentro (`fila`, `mortas`), recusar valor errado com mensagem clara e **não** receber configuração por variável de ambiente.

## O teste

```ts fila-segura.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { App, Duration, Stack } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { FilaSegura } from "./fila-segura.ts";

const gerar = (segundos = 60) => {
  const pilha = new Stack(new App(), "Teste");
  new FilaSegura(pilha, "Recibos", { espera: Duration.seconds(segundos) });
  return Template.fromStack(pilha);
};

test("mensagem que falha 3 vezes vai para outra fila", () => {
  gerar().hasResourceProperties("AWS::SQS::Queue", {
    VisibilityTimeout: 60,
    RedrivePolicy: { maxReceiveCount: 3, deadLetterTargetArn: Match.anyValue() },
  });
});

test("há um alarme, e um só", () => {
  gerar().resourceCountIs("AWS::CloudWatch::Alarm", 1);
});

test("recusa espera curta", () => {
  assert.throws(() => gerar(5), /menor que 30/);
});
```

```text saída de node --test
ok 1 - mensagem que falha 3 vezes vai para outra fila
ok 2 - há um alarme, e um só
ok 3 - recusa espera curta
# pass 3
# fail 0
```

Nenhum recurso foi criado. O `hasResourceProperties` confere **os campos que você citou** e ignora o resto.

Agora, alguém baixa as tentativas de 3 para 1, com pressa:

```text o teste reclama
not ok 1 - mensagem que falha 3 vezes vai para outra fila
Template has 2 resources with type AWS::SQS::Queue, but none match as expected.
The 2 closest matches:
!!     Expected 3 but received 1
```

A mensagem aponta o valor esperado e o encontrado. A mudança não passa da revisão.

## Dois tipos de teste

| Tipo | Confere | Cuidado |
|---|---|---|
| Por regra, como acima | o que não pode mudar | escreva para regras, e não para cada linha |
| Retrato (*snapshot*) | o modelo inteiro contra uma cópia guardada | qualquer versão nova do CDK muda o retrato, e a equipe aprova sem ler |

Comece pelas regras de **segurança e dado**: balde fechado, tabela com `Retain`, fila com destino para falhas. O `cdk-nag`, de código aberto, traz centenas de regras desse tipo prontas.

## Mixins: acrescentar sem refazer

Desde março de 2026, um comportamento pode ser encaixado em qualquer nível com `.with()`, até no recurso cru:

```ts balde.ts
import { App, Stack } from "aws-cdk-lib";
import * as s3 from "aws-cdk-lib/aws-s3";
import { Template } from "aws-cdk-lib/assertions";

const pilha = new Stack(new App(), "Notas");
new s3.CfnBucket(pilha, "Notas")
  .with(new s3.mixins.BucketVersioning(), new s3.mixins.BucketBlockPublicAccess());

const [balde] = Object.values(Template.fromStack(pilha).findResources("AWS::S3::Bucket"));
console.log(balde.Properties);
```

O resultado:

```text saída de node balde.ts
{
  PublicAccessBlockConfiguration: {
    BlockPublicAcls: true,
    BlockPublicPolicy: true,
    IgnorePublicAcls: true,
    RestrictPublicBuckets: true
  },
  VersioningConfiguration: { Status: 'Enabled' }
}
```

Em novembro de 2026 chegaram também os **CDK Blocks**: peças que trazem a infraestrutura **e** o código que a usa, com repetição e teste local.

## Dividir a peça com outras equipes

Publique como pacote comum do npm, ou do Python, com versão. Serve o CodeArtifact, da AWS, ou outro registro privado. Peça compartilhada é contrato: mudar o nome interno de um recurso nela **recria** o recurso em todas as equipes.

## Custo e quando não fazer

Testar não custa nada. Não faça uma peça para uso único: espere a **terceira** repetição. E não esconda tudo: uma peça com trinta opções é mais difícil que os recursos crus.

> [!atencao] O teste que só repete o código
>
> `VisibilityTimeout: 60` no código e no teste, sem motivo escrito, obriga a mudar os dois sempre e não protege de nada. Teste uma **regra** com nome: "mensagem que falha 3 vezes vai para outra fila". Se o nome do teste não diz por que importa, apague.
