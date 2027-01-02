> [!definicao]
>
> Código que fala com a AWS depende de rede, credencial e de um serviço de outra empresa. Se todo teste depender disso, eles ficam lentos e falham sem motivo. A saída é testar em **alturas** diferentes: muita coisa sem AWS nenhuma, um pouco contra uma imitação e quase nada na conta real.

> [!analogia] O boneco do treino
>
> No curso de primeiros socorros, treina-se em um **boneco**. Ele não respira, mas ensina a posição das mãos e o ritmo, e pode ser usado cem vezes. Depois há um simulado com ator. Só no fim vem a ambulância de verdade. Quem começa pela ambulância aprende pouco e arrisca muito.

```animacao
boneco-do-treino-aws
```

## As quatro alturas

| Altura | O que confere | Tempo | Precisa de |
|---|---|---|---|
| Regra pura | a conta, a decisão, o texto | milissegundos | nada |
| Cliente de mentira | **que** pedido o código faz e como trata erro | milissegundos | nada |
| Emulador | se o pedido é válido e o fluxo funciona | segundos | um programa local |
| Conta de teste | permissão, limite, rede, configuração | minutos | uma conta separada |

## Separar a regra

O erro de origem é uma função que calcula **e** grava. Aqui, as duas estão separadas, e o cliente **entra por parâmetro**:

```js recibo.js
export function montar(pedido) {
  const total = pedido.itens.reduce((s, i) => s + i.centavos * i.qtd, 0);
  if (total <= 0) throw new Error("pedido sem valor");
  return { chave: `recibos/${pedido.id}.json`, corpo: JSON.stringify({ id: pedido.id, total }) };
}

export async function guardar(pedido, s3, Comando) {
  const { chave, corpo } = montar(pedido);
  try {
    await s3.send(new Comando({ Bucket: "quitanda-recibos", Key: chave, Body: corpo, IfNoneMatch: "*" }));
    return "novo";
  } catch (e) {
    if (e.name === "PreconditionFailed") return "repetido";
    throw e;
  }
}
```

O `IfNoneMatch: "*"` pede ao S3 que **recuse** se o arquivo já existir.

## Regra pura e cliente de mentira

O Node tem executor de testes próprio. Nada a instalar:

```js recibo.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { montar, guardar } from "./recibo.js";

const pedido = { id: "812", itens: [{ centavos: 900, qtd: 2 }, { centavos: 550, qtd: 1 }] };

test("soma os itens em centavos", () => {
  assert.equal(JSON.parse(montar(pedido).corpo).total, 2350);
});

test("recusa pedido sem valor", () => {
  assert.throws(() => montar({ id: "1", itens: [] }), /sem valor/);
});

test("pede ao S3 que não escreva por cima", async () => {
  const pedidos = [];
  const s3 = { send: async (c) => { pedidos.push(c.input); } };
  assert.equal(await guardar(pedido, s3, PutObjectCommand), "novo");
  assert.equal(pedidos[0].Key, "recibos/812.json");
  assert.equal(pedidos[0].IfNoneMatch, "*");
});

test("recibo que já existe não é erro", async () => {
  const s3 = { send: async () => { throw Object.assign(new Error(), { name: "PreconditionFailed" }); } };
  assert.equal(await guardar(pedido, s3, PutObjectCommand), "repetido");
});

test("falta de permissão sobe", async () => {
  const s3 = { send: async () => { throw Object.assign(new Error("negado"), { name: "AccessDenied" }); } };
  await assert.rejects(guardar(pedido, s3, PutObjectCommand), /negado/);
});
```

```text saída de node --test
ok 1 - soma os itens em centavos
ok 2 - recusa pedido sem valor
ok 3 - pede ao S3 que não escreva por cima
ok 4 - recibo que já existe não é erro
ok 5 - falta de permissão sobe
# pass 5
# fail 0
```

Dois desses casos são **erros da AWS**, que você não consegue provocar de propósito na conta real. É aqui que o cliente de mentira ganha de todos. Em projetos grandes, a biblioteca `aws-sdk-client-mock` faz o mesmo com menos linhas.

## Em Python, com conferência

O `Stubber` já vem com o Boto3. Ele responde o que você mandar **e** confere se os parâmetros existem na API:

```py teste_fila.py
import unittest, boto3
from botocore.stub import Stubber

def avisar(sqs, fila, pedido):
    return sqs.send_message(QueueUrl=fila, MessageBody=pedido)["MessageId"]

class Aviso(unittest.TestCase):
    def setUp(self):
        self.sqs = boto3.client("sqs", region_name="sa-east-1")
        self.falso = Stubber(self.sqs)

    def test_manda_o_pedido(self):
        self.falso.add_response("send_message", {"MessageId": "m-1"},
                                {"QueueUrl": "fila", "MessageBody": "812"})
        with self.falso:
            self.assertEqual(avisar(self.sqs, "fila", "812"), "m-1")

    def test_fila_apagada(self):
        self.falso.add_client_error("send_message", "QueueDoesNotExist")
        with self.falso, self.assertRaises(self.sqs.exceptions.QueueDoesNotExist):
            avisar(self.sqs, "fila", "812")

if __name__ == "__main__":
    unittest.main(verbosity=2)
```

O resultado:

```text saída de python3 teste_fila.py
test_fila_apagada (__main__.Aviso.test_fila_apagada) ... ok
test_manda_o_pedido (__main__.Aviso.test_manda_o_pedido) ... ok
OK
```

## Contra o emulador

O cliente de mentira aceita qualquer coisa que **você** imaginou. O emulador recusa o que a AWS recusaria. O mesmo código, agora sem imitação:

```js real.js
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { guardar } from "./recibo.js";

const s3 = new S3Client({});
const pedido = { id: "812", itens: [{ centavos: 900, qtd: 2 }] };
console.log(await guardar(pedido, s3, PutObjectCommand));
console.log(await guardar(pedido, s3, PutObjectCommand));
```

```text saída de node real.js
novo
repetido
```

O segundo `guardar` provou que o pedido condicional funciona. Para montar esse ambiente, veja [emular a AWS no computador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## O que só a conta real mostra

- **Permissão**: o emulador costuma deixar tudo passar. Na conta, falta uma ação na política.
- **Limite**: 1.000 por segundo no emulador não é 1.000 por segundo na AWS.
- **Rede**: a função na VPC que não alcança o serviço.
- **Detalhe recente**: recurso lançado no mês passado ainda não foi imitado.

Por isso a esteira termina com um teste curto em uma **conta de teste**: cria com um nome sorteado, usa, confere e apaga. Cinco minutos, alguns centavos.

```ramos
Que teste escrever?
É conta, texto ou decisão -> regra pura
É o que fazer quando a AWS devolve erro -> cliente de mentira
É um fluxo com dois ou três serviços -> emulador
É permissão, rede ou limite -> conta de teste
```

> [!atencao] O teste que alcança a produção
>
> Um teste sem cliente de mentira e com o perfil errado exportado grava na tabela verdadeira. Na configuração dos testes, ponha credencial inventada e um endereço local: `AWS_ACCESS_KEY_ID=teste` e `AWS_ENDPOINT_URL=http://localhost:4566`. Se algo escapar, falha em vez de apagar.
