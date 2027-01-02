> [!definicao]
>
> Um **pedido** passa por sistemas que falham em momentos diferentes. O **Step Functions** executa os passos, repete os que falharam e, se não der, **desfaz** o que já foi feito. Esse desenho se chama saga.

> [!analogia] O envelope com canhoto
>
> O atendente prende a reserva em um envelope e entrega à cliente um **canhoto numerado**. Ele não fica parado olhando para ela: guarda o envelope e atende outros. Quando alguém volta com o canhoto pago, ele abre o envelope **certo** e continua. Deu o horário e ninguém voltou? Devolve a cesta e rasga.

```animacao
envelope-com-canhoto-aws
```

## O fluxo

```ramos
Depois de reservar, o que acontece?
Pagou a tempo -> confirma o pedido e publica o evento
Provedor recusou -> devolve o estoque e encerra com CobrancaRecusada
Passaram 15 minutos -> devolve o estoque e encerra com PrazoVencido
Não havia estoque -> nada foi baixado; encerra com SemEstoque
```

O passo que espera é o centro de tudo:

```json pedido.asl.json, esperar o pagamento
"EsperarPagamento": {
  "Type": "Task",
  "Resource": "arn:aws:states:::lambda:invoke.waitForTaskToken",
  "TimeoutSeconds": 900,
  "Parameters": {
    "FunctionName": "${cobrar}",
    "Payload": { "pedido.$": "$.pedido", "total_centavos.$": "$.reserva.total_centavos", "ficha.$": "$$.Task.Token" }
  },
  "ResultPath": "$.cobranca",
  "Catch": [
    { "ErrorEquals": ["States.Timeout"], "ResultPath": "$.erro", "Next": "PrazoVencido" },
    { "ErrorEquals": ["States.ALL"], "ResultPath": "$.erro", "Next": "Liberar" }
  ],
  "Next": "Confirmar"
}
```

`.waitForTaskToken` faz o fluxo **parar** até alguém devolver a ficha. A função `cobrar` guarda essa ficha e pede a cobrança ao provedor:

```py funcoes/passos.py, cobrar
def cobrar(evento, _):
    """Pede a cobrança e guarda a ficha: quem continua a execução é o aviso do provedor."""
    boto3.client("dynamodb").put_item(TableName=os.environ["FICHAS"], Item={
        "pedido": {"S": evento["pedido"]}, "ficha": {"S": evento["ficha"]}, "vence": {"N": str(int(time.time()) + 3600)}})
    # aqui entra a chamada ao provedor, com a chave de idempotência igual ao número do pedido
```

O fluxo padrão cobra por **mudança de passo**, e não por tempo. Dez segundos ou quinze minutos de espera custam igual.

## Quem devolve a ficha

Quando a pessoa paga, o provedor chama um endereço nosso. Esse endereço é **público**: qualquer um pode chamar e dizer "o pedido 812 foi pago". Por isso, a primeira coisa é conferir a assinatura:

```py funcoes/aviso.py
def confere(corpo: str, cabecalho: str, segredo: str, agora: float) -> bool:
    """Assinatura no formato t=<hora>,v1=<hmac>. Recusa aviso velho ou alterado."""
    try:
        partes = dict(p.split("=", 1) for p in cabecalho.split(","))
        recente = abs(agora - int(partes["t"])) < 300
    except (KeyError, ValueError):
        return False
    certa = hmac.new(segredo.encode(), f"{partes['t']}.{corpo}".encode(), hashlib.sha256).hexdigest()
    return recente and hmac.compare_digest(certa, partes.get("v1", ""))

def receber(evento, _):
    corpo = evento["body"]
    if not confere(corpo, evento["headers"].get("x-assinatura", ""), segredo(), time.time()):
        return {"statusCode": 401}
    aviso = json.loads(corpo)
    achado = tabela.get_item(TableName=os.environ["FICHAS"], Key={"pedido": {"S": aviso["pedido"]}}).get("Item")
    if not achado:
        return {"statusCode": 404}
    ficha = achado["ficha"]["S"]
    try:
        if aviso["situacao"] == "paga":
            fluxos.send_task_success(taskToken=ficha, output=json.dumps({"codigo": aviso["cobranca"]}))
        else:
            fluxos.send_task_failure(taskToken=ficha, error="CobrancaRecusada", cause=aviso.get("motivo", ""))
    except (fluxos.exceptions.TaskTimedOut, fluxos.exceptions.TaskDoesNotExist, fluxos.exceptions.InvalidToken):
        # a ficha venceu ou já foi usada: se a pessoa pagou tarde, alguém precisa devolver
        print(json.dumps({"nivel": "aviso", "mensagem": "aviso fora de hora", "pedido": aviso["pedido"], "situacao": aviso["situacao"]}))
    return {"statusCode": 200}
```

- **HMAC**: só quem tem o segredo consegue produzir aquela assinatura para aquele corpo.
- **Hora**: um aviso verdadeiro, copiado e reenviado amanhã, é recusado.
- **`compare_digest`**: compara sem revelar, pelo tempo de resposta, quantas letras acertaram.

O formato exato muda de provedor para provedor: siga a documentação do seu.

```text saída
aviso verdadeiro:           aceito
corpo trocado:              recusado
reenviado uma hora depois:  recusado
assinado com outra chave:   recusado
sem assinatura:             recusado
```

## O teste completo

Quatro clientes no emulador, com PostgreSQL de verdade e prazo encurtado para 30 segundos. Bia paga, o cartão do Rui é recusado, Caio some e Duda pede mais do que há:

```text Como cada execução terminou
bia   pago              Reservar → EsperarPagamento → Confirmar → AvisarQuePagou
rui   CobrancaRecusada  Reservar → EsperarPagamento → Liberar → NaoDeu
caio  PrazoVencido      Reservar → EsperarPagamento → PrazoVencido → Liberar → NaoDeu
duda  SemEstoque        Reservar → Liberar → NaoDeu
```

No fim, o estoque da cesta de Natal foi de 25 para 24: saiu **uma**, a da Bia.

Um aviso de pagamento repetido para a Bia foi mandado depois. A ficha já estava usada, a função registrou "aviso fora de hora" e respondeu 200, para o provedor parar de insistir.

## E se pagar atrasado?

O Pix do Caio chega no minuto 16. O estoque já voltou. O dinheiro dele entrou. A função registra o caso, e alguém (ou outro fluxo) precisa **devolver o dinheiro** ou tentar reservar de novo. Dois cuidados reduzem isso: dê à cobrança no provedor um prazo **menor** que o do fluxo, e tenha um alarme nesse registro.

## Cobrar uma vez só

Ao pedir a cobrança, envie o **número do pedido** como chave de idempotência. Se a rede cair depois do pedido e antes da resposta, o passo repete, e o provedor reconhece a mesma chave. Sem isso, o cliente paga duas vezes, e com razão reclama.

Repare que `EsperarPagamento` não tem `Retry`. Repetir uma cobrança só é seguro com essa chave. `Confirmar` e `Liberar` repetem até oito vezes, porque são seguros de repetir e **precisam** acontecer.

## Ver um pedido

O console mostra o desenho com o passo em verde ou vermelho, a entrada e a saída. Usando o número do pedido como nome da execução, o atendimento acha o caso da Bia em segundos. E a AWS recusa outra execução com o **mesmo nome** e dados diferentes, o que já evita abrir o pedido duas vezes.

A seguir, [os avisos por e-mail](/conceitos/loja-na-aws-avisos-por-e-mail-e-eventos).

> [!atencao] Guardar o cartão
>
> Número de cartão não passa pelo seu servidor nem pelo seu log. O provedor fornece um campo próprio, que entrega a você uma **ficha** no lugar do número. Com isso, a loja fica fora da parte mais pesada das regras do cartão (PCI DSS).
