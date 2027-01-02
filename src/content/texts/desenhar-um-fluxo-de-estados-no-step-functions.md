> [!definicao]
>
> O **AWS Step Functions** executa um **fluxo de passos**: faça isto, depois aquilo; se for grande, vá por aqui; espere dois dias; em caso de erro, volte. Você descreve o caminho em JSON, e ele cuida de andar, esperar, tentar de novo e **lembrar** onde cada execução parou. O nome técnico desse desenho é **máquina de estados**.

> [!analogia] O jogo de tabuleiro
>
> O tabuleiro tem **casas** e setas. Em uma, você faz uma tarefa. Em outra, tira uma carta e escolhe o caminho. Em outra, fica uma rodada sem jogar. Se a luz acabar no meio, ninguém perde nada: o **peão** continua na casa onde estava. Cem famílias podem jogar o mesmo tabuleiro, cada uma com o seu peão.

```animacao
jogo-de-tabuleiro-aws
```

## O problema

Um pedido passa por quatro etapas: conferir, cobrar, separar, entregar. Dá para escrever tudo em uma função, uma linha depois da outra. Até que a função cai depois de cobrar e antes de separar. Em que passo estava? Cobra de novo?

O Step Functions tira essa memória do seu código. A posição de cada pedido fica **do lado de fora**, guardada pela AWS.

## Um fluxo pequeno

A entrega da quitanda: pedidos acima de R$ 100 têm frete grátis, os outros pagam. No fim, o pedido é gravado na tabela.

```json entrega.asl.json
{
  "QueryLanguage": "JSONata",
  "StartAt": "TemFreteGratis",
  "States": {
    "TemFreteGratis": {
      "Type": "Choice",
      "Choices": [
        { "Condition": "{% $states.input.total >= 100 %}", "Next": "Gratis" }
      ],
      "Default": "Cobrar"
    },
    "Gratis": {
      "Type": "Pass",
      "Assign": { "frete": 0 },
      "Next": "Guardar"
    },
    "Cobrar": {
      "Type": "Pass",
      "Assign": { "frete": 12.5 },
      "Next": "Guardar"
    },
    "Guardar": {
      "Type": "Task",
      "Resource": "arn:aws:states:::dynamodb:putItem",
      "Arguments": {
        "TableName": "entregas",
        "Item": {
          "pedido": { "S": "{% $states.input.pedido %}" },
          "frete": { "N": "{% $string($frete) %}" }
        }
      },
      "Output": "{% { 'pedido': $states.input.pedido, 'a_pagar': $states.input.total + $frete } %}",
      "End": true
    }
  }
}
```

Leia como um tabuleiro. `StartAt` é a casa inicial, e cada `Next`, uma seta. O que está entre `{% %}` é **JSONata**, uma língua pequena para calcular e montar JSON. `$states.input` é o que chegou naquele passo. O `Assign` guarda um valor em uma **variável**, `$frete`, que os passos seguintes enxergam.

O passo `Guardar` fala **direto** com o DynamoDB. Não há função Lambda nesse fluxo.

Este programa cria a máquina, começa uma execução e mostra por onde ela passou:

```py rodar.py
import boto3, json, sys, time
sfn = boto3.client("stepfunctions")
nome, entrada = sys.argv[1], sys.argv[2]
papel = "arn:aws:iam::123456789012:role/fluxo"

arn = sfn.create_state_machine(name=nome, roleArn=papel,
        definition=open(f"{nome}.asl.json").read())["stateMachineArn"]
exe = sfn.start_execution(stateMachineArn=arn, input=entrada)["executionArn"]
while (d := sfn.describe_execution(executionArn=exe))["status"] == "RUNNING":
    time.sleep(0.3)

passos = [e["stateEnteredEventDetails"]["name"]
          for e in sfn.get_execution_history(executionArn=exe, maxResults=1000)["events"]
          if "stateEnteredEventDetails" in e]
print(" -> ".join(passos))
print(d["status"], d.get("output") or f'{d.get("error")}: {d.get("cause")}')
```

```bash
python3 rodar.py entrega '{"pedido": "P-1042", "total": 64.9}'
python3 rodar.py entrega '{"pedido": "P-1043", "total": 250}'
```

```text saída
TemFreteGratis -> Cobrar -> Guardar
SUCCEEDED {"pedido":"P-1042","a_pagar":77.4}
TemFreteGratis -> Gratis -> Guardar
SUCCEEDED {"pedido":"P-1043","a_pagar":250}
```

O mesmo desenho, dois caminhos. (Rodou em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## As casas do tabuleiro

| Tipo | O que faz |
|---|---|
| `Task` | trabalha: chama uma função ou qualquer serviço |
| `Choice` | escolhe o caminho |
| `Wait` | espera segundos, ou até uma data |
| `Parallel` | segue vários caminhos ao mesmo tempo |
| `Map` | repete os passos para cada item de uma lista |
| `Pass` | só monta ou muda dados |
| `Succeed`, `Fail` | termina bem ou mal |

O `Wait` pode esperar **dias**, e não há servidor ligado nesse tempo. Você também não paga pela espera.

## Como ele fala com os outros serviços

| Jeito | O fluxo espera | Exemplo |
|---|---|---|
| pedido e resposta | só o "recebido" | gravar no DynamoDB, mandar para a fila |
| `.sync` | o trabalho **terminar** | uma tarefa no [Fargate](/conceitos/workers-na-aws-escalar-pelo-tamanho-da-fila), um job no Glue |
| `.waitForTaskToken` | **alguém** devolver a senha | [aprovação de uma pessoa](/conceitos/esperar-uma-pessoa-aprovar-no-step-functions) |

Há integração com mais de 200 serviços. Antes de escrever uma Lambda de três linhas que chama a AWS, veja se o passo não faz isso sozinho.

## Números

- até **256 KB** entre os passos. Maior que isso, guarde no S3 e passe o endereço;
- até **1 ano** por execução no tipo padrão;
- até **25.000 eventos** no histórico. Um laço longo estoura: veja o [mapa distribuído](/conceitos/mapa-distribuido-milhoes-de-itens-no-step-functions).

## Quanto custa

No tipo padrão, paga-se por **passo andado** (transição), contando as novas tentativas. Cem mil pedidos por mês, com seis transições cada:

```text 100 mil pedidos, 6 transições
Step Functions Standard  600.000 transições  US$     22,50
----------------------------------------------------------
Total do mês                                 US$     22,50
```

Compare com a Lambda: o mesmo trabalho, em uma função de 300 ms, custaria centavos. O que você compra é a memória, as tentativas e o desenho. Para volumes altos e fluxos rápidos, existe o [tipo Express](/conceitos/standard-e-express-no-step-functions).

## O painel que se explica

Na tela da AWS, a execução aparece **desenhada**, com as casas em verde e a que falhou em vermelho. Clicar nela mostra o que entrou, o que saiu e o erro. Para quem atende o cliente às nove da noite, isso vale mais que mil linhas de registro.

O **Workflow Studio**, no mesmo painel, permite montar o fluxo arrastando as casas. O resultado é o mesmo JSON. Guarde-o no repositório.

## Quando não usar

- **Dois passos**, sem espera e sem erro delicado: uma função resolve.
- **Milhares de execuções por segundo** no tipo padrão: a conta cresce rápido.
- **Regra de negócio cheia de contas**: escreva em código, teste em código, e deixe o fluxo só **chamar**.

> [!atencao] O fluxo que virou programa
>
> Com JSONata e vinte escolhas, dá para fazer de tudo no JSON. Seis meses depois, ninguém entende, e não há como testar um pedaço. O desenho deve contar a **história do negócio**: conferir, cobrar, entregar. O "como" de cada casa mora no código.
