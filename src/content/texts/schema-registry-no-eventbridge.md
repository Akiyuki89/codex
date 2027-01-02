> [!definicao]
>
> Um **esquema** (*schema*) descreve a forma de um evento: que campos ele tem, de que tipo é cada um e quais são obrigatórios. O **schema registry** do EventBridge é o catálogo desses esquemas, com versões. Ele pode até **descobrir** o esquema sozinho, olhando os eventos que passam.

> [!analogia] O modelo de nota fiscal
>
> Toda nota fiscal tem os mesmos campos, nos mesmos lugares. Quem recebe não liga para perguntar "onde está o valor?". Existe um **modelo**, com número de versão. O modelo não impede alguém de **preencher errado**: para isso há quem confira. Mas sem ele, cada fornecedor mandaria um papel diferente.

```animacao
modelo-de-nota-aws
```

## O problema

O time de entregas quer usar o evento `PedidoPago`. Que campos ele tem? O total é número ou texto? O bairro vem sempre? Sem catálogo, as opções são ler o código do outro time ou perguntar no corredor.

## Três catálogos

| Registro | O que tem |
|---|---|
| `aws.events` | os eventos que a própria AWS envia, já prontos |
| `discovered-schemas` | os que a descoberta encontrou |
| os seus | os que você escreveu e publicou |

Os esquemas seguem **OpenAPI 3** ou **JSON Schema Draft 4**.

## Escrever um

```json pedido-pago.json
{
  "$schema": "http://json-schema.org/draft-04/schema#",
  "title": "PedidoPago",
  "type": "object",
  "required": ["pedido", "total", "pago_em"],
  "properties": {
    "pedido": { "type": "string", "pattern": "^P-[0-9]+$" },
    "total": { "type": "number", "minimum": 0 },
    "pago_em": { "type": "string", "format": "date-time" },
    "cliente": {
      "type": "object",
      "properties": { "bairro": { "type": "string" } }
    }
  }
}
```

Os campos `pedido`, `total` e `pago_em` são promessas. O `cliente` é opcional: quem usa precisa aguentar a falta dele.

Para publicar no registro, na sua conta:

```bash
aws schemas create-registry --registry-name loja
aws schemas create-schema --registry-name loja \
  --schema-name loja.pedidos@PedidoPago \
  --type JSONSchemaDraft4 --content file://pedido-pago.json
```

O nome segue o costume `origem@tipo`. Uma mudança vira outra **versão**, com `update-schema`, e a antiga continua lá. (Esses dois comandos não foram executados aqui: o emulador que usamos não tem o registro.)

## Deixar que ele descubra

```bash
aws schemas create-discoverer \
  --source-arn arn:aws:events:sa-east-1:123456789012:event-bus/loja
```

A partir daí, cada forma nova de evento vira um esquema em `discovered-schemas`. Um campo novo apareceu? Nova versão. É ótimo para **começar**, com um sistema que já existe e ninguém documentou.

O descoberto conta o que **passou**, e não o que foi combinado. Ele não sabe que o total nunca é negativo, e pode achar obrigatório um campo que só faltou na semana passada. Use como rascunho. A descoberta é cobrada por evento examinado: ligue, colha e **desligue**.

## Quem confere

Aqui mora o engano mais comum: o registro **não valida** o que passa no barramento. Você pode publicar o esquema e, no minuto seguinte, mandar um evento sem o total. O EventBridge entrega.

A conferência é do seu código, em dois lugares. Ao **publicar**, e nos **testes**:

```py conferir.py
import json
from jsonschema import Draft4Validator

validador = Draft4Validator(json.load(open("pedido-pago.json")))

exemplos = {
    "certo":         {"pedido": "P-1042", "total": 64.9, "pago_em": "2027-01-02T13:00:00Z"},
    "campo a mais":  {"pedido": "P-1042", "total": 64.9, "pago_em": "2027-01-02T13:00:00Z", "cupom": "NATAL"},
    "total é texto": {"pedido": "P-1042", "total": "64,90", "pago_em": "2027-01-02T13:00:00Z"},
    "sem a data":    {"pedido": "1042", "total": 64.9},
}
for nome, evento in exemplos.items():
    erros = sorted(validador.iter_errors(evento), key=lambda e: e.message)
    print(f"{nome:14}", "passou" if not erros else "")
    for e in erros:
        print("   -", ".".join(map(str, e.path)) or "(evento)", "|", e.message)
```

O resultado:

```text saída
certo          passou
campo a mais   passou
total é texto  
   - total | '64,90' is not of type 'number'
sem a data     
   - pedido | '1042' does not match '^P-[0-9]+$'
   - (evento) | 'pago_em' is a required property
```

O campo a mais **passou**, e isso é bom: é o que deixa o evento crescer sem quebrar quem já o usa. As regras dessa convivência estão em [contratos de evento](/conceitos/contratos-de-evento-que-nao-quebram-na-aws).

## Código pronto

Com um esquema no registro, a AWS gera classes para Java, Python, TypeScript e Go. O editor passa a completar `evento.detail.total`, e um nome errado aparece antes de rodar.

```bash
aws schemas put-code-binding --registry-name aws.events \
  --schema-name aws.ec2@EC2InstanceStateChangeNotification --language Python36
```

O nome `Python36` é só o rótulo da opção: o código gerado roda em versões novas.

## Quanto custa

Guardar e consultar esquemas não é cobrado. A **descoberta** é, por evento examinado, com uma cota gratuita mensal: veja a [página de preços](https://aws.amazon.com/eventbridge/pricing/).

## Quando não usar

Com dois eventos e um time, um arquivo `eventos/` no repositório, com um JSON de exemplo e o esquema de cada um, resolve. Ele passa por revisão junto com o código, o que o registro não faz. Muita empresa mantém os dois: o repositório é o dono, e a esteira publica no registro.

> [!atencao] Dado pessoal no exemplo
>
> A descoberta lê eventos **de verdade**. E os exemplos que as pessoas colam na documentação também costumam ser. O evento precisa mesmo do CPF e do telefone? Mande o **número do pedido**, e quem puder ver o resto que busque. O dado que não viaja não vaza.
