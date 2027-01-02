> [!definicao]
>
> Alguns passos dependem de **gente**: aprovar um desconto, conferir um documento. Outros, de um sistema que responde quando quiser. Com `waitForTaskToken`, o Step Functions cria uma **senha** (*task token*), entrega para quem vai decidir e **para**. Quando a senha volta com a resposta, o fluxo segue de onde estava.

> [!analogia] O bilhete para a diretora
>
> A professora precisa de autorização para o passeio. Ela manda um **bilhete** com um **canhoto numerado** e vai dar aula. Não fica na porta da diretoria esperando. Na quinta, o canhoto volta assinado: "pode". Ela vê o número, sabe de qual passeio se trata e **continua**. Se até sexta ninguém assinar, o passeio é cancelado.

```animacao
bilhete-da-diretora-aws
```

## O fluxo

Descontos acima de R$ 50 precisam do sim da Jandira:

```json desconto.asl.json
{
  "QueryLanguage": "JSONata",
  "StartAt": "PedirAprovacao",
  "States": {
    "PedirAprovacao": {
      "Type": "Task",
      "Resource": "arn:aws:states:::sqs:sendMessage.waitForTaskToken",
      "Arguments": {
        "QueueUrl": "{% $states.input.fila %}",
        "MessageBody": {
          "pergunta": "{% 'Desconto de R$ ' & $string($states.input.desconto) & ' no ' & $states.input.pedido & '?' %}",
          "senha": "{% $states.context.Task.Token %}"
        }
      },
      "TimeoutSeconds": 6,
      "Catch": [
        { "ErrorEquals": ["States.Timeout"], "Next": "NinguemRespondeu" },
        { "ErrorEquals": ["Recusado"], "Next": "SemDesconto" }
      ],
      "Output": "{% { 'aprovado_por': $states.result.quem } %}",
      "Next": "Aplicar"
    },
    "Aplicar": { "Type": "Succeed" },
    "SemDesconto": { "Type": "Succeed" },
    "NinguemRespondeu": { "Type": "Succeed" }
  }
}
```

A senha vem de `$states.context.Task.Token`. Aqui, ela vai para uma fila. Poderia ir para uma Lambda que manda um e-mail com dois botões. O prazo do exemplo é de **seis segundos**, para o teste. Na vida real, seriam dois dias: `172800`.

## Responder

Quem decide chama uma de duas ações, com a senha na mão:

```py responder.py
import boto3, json
sfn = boto3.client("stepfunctions")

def aprovar(senha, quem):
    sfn.send_task_success(taskToken=senha, output=json.dumps({"quem": quem}))

def recusar(senha, motivo):
    sfn.send_task_failure(taskToken=senha, error="Recusado", cause=motivo)
```

Três pedidos: um aprovado, um recusado e um que ninguém respondeu.

```text saída
Desconto de R$ 60 no P-1?
  enquanto isso: RUNNING
  aprova: foi para Aplicar
Desconto de R$ 60 no P-2?
  enquanto isso: RUNNING
  recusa: foi para SemDesconto
Desconto de R$ 60 no P-3?
  enquanto isso: RUNNING
  esquece: foi para NinguemRespondeu, depois de 6 s
resposta atrasada: InvalidToken
```

Durante a espera, a execução fica `RUNNING`, sem nenhum servidor ligado. No terceiro, o prazo venceu e o fluxo escolheu sozinho o caminho. A resposta que chegou **depois** foi recusada: aquela senha não vale mais. (Rodou em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## O botão no e-mail

O caminho completo de uma aprovação por e-mail:

**Do fluxo ao clique**

```fluxo
Fluxo | chama uma Lambda com a senha e para
Lambda | guarda a senha na tabela, com um código curto
E-mail | dois links: /aprovar/8f3c e /recusar/8f3c
Página | mostra o pedido e pede a confirmação em um botão
API | acha a senha pelo código e chama send_task_success
```

Dois cuidados que o desenho já traz:

- a senha é **longa**, com centenas de letras. Não caberia bem em um link, e quem a tem **decide**. Guarde-a na tabela e mande só o código;
- o link abre uma **página**, e não aprova direto. Programas de e-mail visitam os links para procurar vírus. Um link que aprova ao ser aberto seria aprovado pelo **antivírus**.

## Com prazo, sempre

| Campo | Serve para |
|---|---|
| `TimeoutSeconds` | o prazo total da resposta |
| `HeartbeatSeconds` | o outro lado precisa dar sinal com `send_task_heartbeat` |

Sem prazo, um e-mail perdido deixa a execução parada por até **um ano**. Ninguém percebe, porque nada falhou.

Se o passo for repetido por um `Retry`, ele cria uma senha **nova**. A do primeiro e-mail deixa de valer.

## Não é só para pessoas

O mesmo passo espera qualquer coisa que responda depois: a empresa do cartão que avisa por um endereço da web, um fornecedor que manda um arquivo, um programa na sua loja. No projeto da loja, é assim que o pedido [espera o pagamento](/conceitos/loja-na-aws-pedido-e-pagamento-com-step-functions).

## Quanto custa

Só as transições. Esperar dois minutos ou dois meses dá no mesmo:

```text 10 mil aprovações por mês, 4 transições cada
Step Functions Standard  40.000 transições  US$      1,50
---------------------------------------------------------
Total do mês                                US$      1,50
```

## Quando não usar

- No tipo **Express**: ele não espera senha.
- **Muitas pessoas, muitas telas, prazos por cargo**: isso é um sistema de aprovações. O fluxo pode começar e terminar nele, mas não substitui a tela.

> [!atencao] Aprovar sem dizer quem
>
> A senha prova que alguém **tinha o link**, e não quem era. Repassou o e-mail, qualquer um aprova. Peça o login na página, confira se a pessoa **pode** aprovar aquele valor e grave o nome e a hora. No dia da dúvida, "o sistema aprovou" não é resposta.
