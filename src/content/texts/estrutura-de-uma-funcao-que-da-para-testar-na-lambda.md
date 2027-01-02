> [!definicao]
>
> Uma função [Lambda](/conceitos/aws-lambda) difícil de testar costuma ter tudo no mesmo lugar: lê o evento, consulta o banco, faz a conta e monta a resposta. Esta página mostra como dividir esse código em **três partes**, para que a mais importante rode em milésimos de segundo, sem AWS nenhuma.

> [!analogia] O motor na bancada
>
> O mecânico não testa um motor andando com o carro na estrada. Ele põe o motor **na bancada**, liga uma mangueira de combustível e escuta. Se funciona ali, falta só parafusar no carro. Um motor soldado na lataria não sai para a bancada, e cada teste vira uma viagem.

```animacao
motor-na-bancada-aws
```

## O nó

Este é o jeito que quase todo mundo começa:

```py tudo_junto.py
import json, os, boto3

def handler(evento, contexto):
    tabela = boto3.resource("dynamodb").Table(os.environ["TABELA"])
    pedido = json.loads(evento["body"])
    total = 0
    for item in pedido["itens"]:
        cesta = tabela.get_item(Key={"id": item["id"]})["Item"]
        total += int(cesta["centavos"]) * item["quantidade"]
    if total < 10000:
        total += 990
    return {"statusCode": 200, "body": json.dumps({"total": total})}
```

Para conferir se o frete é grátis acima de R$ 100, você precisa de tabela, credencial e um evento no formato do API Gateway. A regra tem **uma linha**, e está presa a tudo isso.

## Três partes

```arvore
pedidos/
├── regra.py # a conta; não conhece AWS nem HTTP
├── estoque.py # fala com o DynamoDB
├── funcao.py # o handler: traduz evento e resposta
└── test_pedidos.py
```

**A regra** recebe números e devolve números:

```py regra.py
class PedidoInvalido(Exception):
    """O cliente mandou algo errado. Não adianta tentar de novo."""

FRETE = 990                # centavos
GRATIS_A_PARTIR_DE = 10000

def fechar(itens, precos):
    if not itens:
        raise PedidoInvalido("o pedido não tem itens")
    subtotal = 0
    for item in itens:
        if item["quantidade"] < 1:
            raise PedidoInvalido("a quantidade precisa ser 1 ou mais")
        if item["id"] not in precos:
            raise PedidoInvalido(f"não vendemos {item['id']}")
        subtotal += precos[item["id"]] * item["quantidade"]
    frete = 0 if subtotal >= GRATIS_A_PARTIR_DE else FRETE
    return {"subtotal": subtotal, "frete": frete, "total": subtotal + frete}
```

**O acesso ao banco** tem um método só, com nome do negócio:

```py estoque.py
class Estoque:
    def __init__(self, tabela):
        self.tabela = tabela

    def precos(self, ids):
        achados = {}
        for id in set(ids):
            item = self.tabela.get_item(Key={"id": id}).get("Item")
            if item:
                achados[id] = int(item["centavos"])
        return achados
```

**O handler** traduz. Ele recebe o estoque pronto de quem o monta:

```py funcao.py
import json, os
from regra import PedidoInvalido, fechar
from estoque import Estoque

def resposta(codigo, corpo):
    return {"statusCode": codigo, "headers": {"content-type": "application/json"},
            "body": json.dumps(corpo, ensure_ascii=False)}

def criar_handler(estoque):
    def handler(evento, contexto):
        try:
            itens = json.loads(evento.get("body") or "{}").get("itens", [])
            return resposta(200, fechar(itens, estoque.precos([i["id"] for i in itens])))
        except (PedidoInvalido, json.JSONDecodeError, KeyError) as erro:
            return resposta(400, {"erro": str(erro)})
    return handler

if "TABELA" in os.environ:      # na AWS; no teste, ninguém define
    import boto3
    handler = criar_handler(Estoque(boto3.resource("dynamodb").Table(os.environ["TABELA"])))
```

O erro do cliente vira **400**. Qualquer outro erro **não** é capturado de propósito: a Lambda registra, conta na métrica `Errors` e o alarme toca. Um `except Exception` que devolve 200 esconde a pane.

## Testar sem nuvem

```py test_pedidos.py
import json, unittest
from regra import PedidoInvalido, fechar
from funcao import criar_handler

PRECOS = {"media": 6490, "pequena": 3990}

class EstoqueDeMentira:
    def precos(self, ids):
        return PRECOS

class Regra(unittest.TestCase):
    def test_cobra_frete_abaixo_de_cem_reais(self):
        conta = fechar([{"id": "media", "quantidade": 1}], PRECOS)
        self.assertEqual(conta, {"subtotal": 6490, "frete": 990, "total": 7480})

    def test_frete_gratis_em_cem_reais(self):
        self.assertEqual(fechar([{"id": "x", "quantidade": 1}], {"x": 10000})["frete"], 0)

    def test_recusa_cesta_que_nao_existe(self):
        with self.assertRaises(PedidoInvalido):
            fechar([{"id": "gigante", "quantidade": 1}], PRECOS)

class Handler(unittest.TestCase):
    def chamar(self, corpo):
        r = criar_handler(EstoqueDeMentira())({"body": corpo}, None)
        return r["statusCode"], json.loads(r["body"])

    def test_pedido_bom(self):
        codigo, corpo = self.chamar('{"itens":[{"id":"media","quantidade":2}]}')
        self.assertEqual((codigo, corpo["total"]), (200, 12980))

    def test_json_quebrado_e_culpa_do_cliente(self):
        self.assertEqual(self.chamar("{itens")[0], 400)
```

```bash
python3 -m unittest -v
```

```text saída
test_json_quebrado_e_culpa_do_cliente ok
test_pedido_bom ok
test_cobra_frete_abaixo_de_cem_reais ok
test_frete_gratis_em_cem_reais ok
test_recusa_cesta_que_nao_existe ok

----------------------------------------------------------------------
Ran 5 tests in 0.0…s

OK
```

Cinco testes, nenhum contêiner. O caso de R$ 100,00 exatos, que é onde as regras de frete costumam errar, agora tem dono.

## Na Lambda, de verdade

O mesmo código, sem mudar uma linha, publicado e com uma tabela real atrás:

```bash publicar.sh
zip -q pedidos.zip regra.py estoque.py funcao.py
aws lambda create-function --function-name quitanda-pedidos \
  --runtime python3.13 --handler funcao.handler --timeout 10 --memory-size 256 \
  --environment 'Variables={TABELA=quitanda-cestas}' \
  --role arn:aws:iam::123456789012:role/quitanda-lambda \
  --zip-file fileb://pedidos.zip --query State --output text
aws lambda wait function-active-v2 --function-name quitanda-pedidos

aws lambda invoke --function-name quitanda-pedidos --cli-binary-format raw-in-base64-out \
  --payload '{"body":"{\"itens\":[{\"id\":\"media\",\"quantidade\":1}]}"}' r.json >/dev/null
cat r.json
```

```json saída
{"statusCode": 200, "headers": {"content-type": "application/json"}, "body": "{\"subtotal\": 6490, \"frete\": 990, \"total\": 7480}"}
```

A saída vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) que executa a função em um contêiner. O arquivo de teste **não** vai no zip: pacote menor [liga mais rápido](/conceitos/cold-start-da-lambda).

## Quebrar cedo

Variável de ambiente que falta deve derrubar a função **na partida**. Repare na linha `os.environ["TABELA"]`, fora do handler: se ela estourar, a publicação nova falha na primeira chamada de teste. Com `os.environ.get("TABELA", "")` lá dentro, o erro só aparece no primeiro cliente, e com uma mensagem que não fala da variável.

## Quantas partes?

```ramos
O que a função faz?
Repassa um evento para outro serviço, sem regra -> Um arquivo só, e nem sempre precisa de Lambda
Tem uma conta ou decisão que o negócio conhece pelo nome -> Separe a regra
Usa a mesma regra em duas funções -> Separe, e publique a mesma pasta nas duas
Tem dez arquivos e cinco interfaces para somar dois números -> Passou do ponto, junte de volta
```

> [!atencao] Teste com AWS de mentira não prova permissão
>
> Os testes desta página garantem a **conta**. Eles não dizem se o papel da função pode ler a tabela. Essa prova vem de uma chamada em uma conta de testes, como explica [o que o emulador não mostra](/conceitos/o-que-o-emulador-nao-mostra-na-aws).
