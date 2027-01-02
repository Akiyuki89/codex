> [!definicao]
>
> No **API Gateway WebSocket**, a AWS mantém as ligações abertas e chama uma função em três momentos: quando alguém **entra**, **fala** ou **sai**. Entre um e outro, não há nada seu rodando.

> [!analogia] A pulseira da festa
>
> Na bilheteria, você mostra o documento e recebe uma **pulseira** que vale para entrar agora. Na porta do salão, o segurança corta a pulseira e anota o seu nome na lista de quem está dentro. Achou uma pulseira usada no chão? Não serve. E tem gente que vai embora pela janela: a lista ainda mostra o nome, até alguém chamar e não ouvir resposta.

```animacao
pulseira-cortada-aws
```

## O ingresso

No navegador, `new WebSocket(...)` não aceita cabeçalho `Authorization`. Muita gente põe o token do login no endereço. Endereços ficam gravados em logs, e um token vale por uma hora ou mais.

A troca: o aparelho pede um **ingresso** com o token no lugar certo, e usa o ingresso no endereço.

```py funcoes/entrada.py
def ingresso(evento, _):
    """POST /ingresso, com o token do login. Vale 30 segundos e uma entrada."""
    pessoa = evento["requestContext"]["authorizer"]["jwt"]["claims"]["sub"]
    codigo = secrets.token_urlsafe(24)
    tabela.put_item(Item={"pk": f"INGRESSO#{codigo}", "sk": "-", "pessoa": pessoa, "vence": int(time.time()) + 30})
    return {"statusCode": 201, "body": json.dumps({"ingresso": codigo})}

def autorizar(evento, _):
    codigo = evento.get("queryStringParameters", {}).get("ingresso", "")
    usado = tabela.delete_item(Key={"pk": f"INGRESSO#{codigo}", "sk": "-"}, ReturnValues="ALL_OLD").get("Attributes")
    vale = bool(usado) and usado["vence"] > time.time()
    return {
        "principalId": usado["pessoa"] if vale else "ninguem",
        "policyDocument": {"Version": "2012-10-17", "Statement": [
            {"Action": "execute-api:Invoke", "Effect": "Allow" if vale else "Deny", "Resource": evento["methodArn"]}]},
        "context": {"pessoa": usado["pessoa"]} if vale else {},
    }
```

O `delete_item` com `ALL_OLD` lê e apaga em um gesto. Duas pessoas com o mesmo código? Só uma o encontra.

```text O mesmo ingresso, testado de quatro jeitos
primeira vez:   Allow
segunda vez:    Deny
depois de 30 s: Deny
inventado:      Deny
```

A conferência de `vence` é feita no código porque o [TTL](/conceitos/streams-e-ttl-no-dynamodb) pode demorar dias para apagar.

## Entrar e sair

```py funcoes/conexoes.py
def conectar(evento, _):
    c = evento["requestContext"]
    pessoa = c["authorizer"]["pessoa"]  # quem conferiu foi o autorizador
    sala = evento.get("queryStringParameters", {}).get("sala", "")
    if not pode_entrar(pessoa, sala):
        return {"statusCode": 403}
    tabela.put_item(Item={"pk": f"SALA#{sala}", "sk": f"LIGACAO#{c['connectionId']}", "gsi1pk": f"LIGACAO#{c['connectionId']}",
                          "pessoa": pessoa, "vence": int(time.time()) + 3 * 3600})
    return {"statusCode": 200}

def desconectar(evento, _):
    # pode não ser chamada: celular sem sinal some sem avisar. O TTL e o 410 limpam o resto
    achados = tabela.query(IndexName="gsi1", KeyConditionExpression=Key("gsi1pk").eq(f"LIGACAO#{evento['requestContext']['connectionId']}"))
    for item in achados["Items"]:
        tabela.delete_item(Key={"pk": item["pk"], "sk": item["sk"]})
    return {"statusCode": 200}
```

O resultado:

```text saída
bia entra em receitas:  200
rui, que não é da sala: 403
ligações depois de sair: 0
```

O Rui foi recusado porque não está na lista da sala de receitas. Resposta diferente de 200 na entrada derruba a ligação antes de ela existir.

Cada ligação vira um item, com a sala na frente e um índice pelo número da ligação. Assim a tabela responde às duas perguntas: "quem está nesta sala?" e "de quem é esta ligação?".

## As rotas

```hcl infra/portas.tf, as três rotas
resource "aws_apigatewayv2_api" "ws" {
  name                       = "quitanda-chat"
  protocol_type              = "WEBSOCKET"
  route_selection_expression = "$request.body.acao"
}

rotas = { "$connect" = "conectar", "$disconnect" = "desconectar", "falar" = "receber" }

resource "aws_apigatewayv2_route" "ws" {
  for_each                            = local.rotas
  api_id                              = aws_apigatewayv2_api.ws.id
  route_key                           = each.key
  target                              = "integrations/${aws_apigatewayv2_integration.ws[each.key].id}"
  authorization_type                  = each.key == "$connect" ? "CUSTOM" : "NONE"
  authorizer_id                       = each.key == "$connect" ? aws_apigatewayv2_authorizer.ingresso.id : null
  route_response_selection_expression = each.key == "falar" ? "$default" : null
}

# sem isto, o que a função devolve na rota `falar` não volta para o celular
resource "aws_apigatewayv2_route_response" "falar" {
  api_id             = aws_apigatewayv2_api.ws.id
  route_id           = aws_apigatewayv2_route.ws["falar"].id
  route_response_key = "$default"
}
```

O corpo `{"acao":"falar", …}` vai para a função `receber`, por causa da `route_selection_expression`. O autorizador roda **só na entrada**: quem foi bloqueado depois continua ligado até cair. Para expulsar na hora, apague o item e feche a ligação pelo `@connections`.

## Os limites que moldam o projeto

| Limite | Valor | O que fazer |
|---|---|---|
| Tempo de uma ligação | 2 horas | o aparelho religa |
| Ligação parada | 10 minutos | mandar um toque a cada 5 |
| Tamanho da mensagem | 128 KB, em quadros de 32 KB | foto vai pelo S3, e o chat leva o endereço |
| Novas ligações por segundo | 500 por conta e região, ajustável | religar espalhado |

O último assusta em dia de queda. Cinco mil aparelhos caem juntos e tentam voltar no mesmo segundo.

## O aparelho que religa

```js cliente.js
export function ligar(endereco, { aoReceber, aoReligar }) {
  let tentativa = 0, fechado = false, ws;
  const abrir = () => {
    ws = new WebSocket(endereco);
    ws.onopen = () => { if (tentativa) aoReligar?.(); tentativa = 0; };
    ws.onmessage = (e) => aoReceber(JSON.parse(e.data));
    ws.onclose = () => {
      if (fechado) return;
      const teto = Math.min(30_000, 500 * 2 ** tentativa++);
      setTimeout(abrir, Math.random() * teto);
    };
  };
  abrir();
  return { enviar: (m) => ws.readyState === 1 && ws.send(JSON.stringify(m)), fechar: () => { fechado = true; ws.close(); } };
}
```

A espera dobra a cada falha, até 30 segundos, e é **sorteada** dentro desse teto. Ao voltar, `aoReligar` busca o que foi perdido. O chat nunca supõe que a ligação entregou tudo.

Peça um **ingresso novo** a cada tentativa: o anterior já foi gasto. Na prática, `endereco` vira uma função que busca o ingresso e monta o endereço.

## Quem saiu pela janela

Túnel, bateria, aplicativo fechado à força. A rota `$disconnect` é chamada "na medida do possível", segundo a documentação. Duas redes de proteção:

- o **TTL** de três horas no item, maior que as duas horas da ligação;
- o erro **410** na hora de entregar, tratado [dois artigos à frente](/conceitos/chat-na-aws-entregar-para-milhares-ao-mesmo-tempo).

A seguir, [guardar as conversas](/conceitos/chat-na-aws-guardar-conversas-no-dynamodb).

> [!atencao] Confiar no nome que veio na mensagem
>
> `{"acao":"falar","pessoa":"Jandira", …}`: qualquer um escreve isso. A função `receber` ignora o que o aparelho diz sobre identidade e sala, e usa o que foi gravado na entrada.
