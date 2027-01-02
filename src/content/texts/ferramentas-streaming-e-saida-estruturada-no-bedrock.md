> [!definicao]
>
> Três recursos mudam o que dá para construir. Com **ferramentas**, o modelo pede dados ao seu sistema. Com **streaming**, a resposta aparece enquanto é escrita. Com **saída estruturada**, vem um JSON que o programa lê sem susto.

> [!analogia] O garçom, o sushi e a comanda
>
> O garçom não cozinha: **anota e pede** à cozinha (ferramenta). No balcão de sushi, cada peça sai **assim que fica pronta**, e ninguém espera a bandeja (streaming). E a comanda tem **campos fixos**, mesa, prato, quantidade, para a cozinha não decifrar um bilhete (estrutura).

```animacao
garcom-sushi-e-comanda-aws
```

## Ferramenta: descrever bem

```json ferramentas.json
{
  "tools": [{
    "toolSpec": {
      "name": "ver_estoque",
      "description": "Diz quantas unidades de um produto há agora. Use quando perguntarem se tem ou quanto resta. Não informa preço.",
      "inputSchema": { "json": {
        "type": "object",
        "properties": { "produto": { "type": "string", "description": "nome no singular, ex.: goiabada" } },
        "required": ["produto"]
      } }
    }
  }]
}
```

O modelo escolhe lendo a **descrição**. Diga quando usar e o que ela **não** faz. O ciclo tem quatro passos:

**Uma pergunta com ferramenta**

```fluxo
Você manda | pergunta e toolConfig
O modelo pede | stopReason = tool_use, com nome e dados
Você executa | e manda de volta um toolResult com o mesmo toolUseId
O modelo responde | agora com o dado na mão
```

O laço completo está em [Agentes](/conceitos/agentes-no-bedrock). Os dados que o modelo manda são **entrada de estranho**: confira tipo, limite e permissão como em qualquer formulário.

## Streaming: montar os pedaços

`ConverseStream` devolve acontecimentos em sequência. Os daqui foram escritos à mão, no formato da documentação, com um fim por corte:

```py montar.py
eventos = [
    {"messageStart": {"role": "assistant"}},
    {"contentBlockDelta": {"delta": {"text": "Temos "}, "contentBlockIndex": 0}},
    {"contentBlockDelta": {"delta": {"text": "goiabada, "}, "contentBlockIndex": 0}},
    {"contentBlockDelta": {"delta": {"text": "e tamb"}, "contentBlockIndex": 0}},
    {"contentBlockStop": {"contentBlockIndex": 0}},
    {"messageStop": {"stopReason": "max_tokens"}},
    {"metadata": {"usage": {"inputTokens": 41, "outputTokens": 8, "totalTokens": 49}}},
]
texto, motivo, uso = "", None, None
for e in eventos:
    if "contentBlockDelta" in e:
        pedaco = e["contentBlockDelta"]["delta"].get("text", "")
        texto += pedaco; print(repr(pedaco))
    elif "messageStop" in e: motivo = e["messageStop"]["stopReason"]
    elif "metadata" in e: uso = e["metadata"]["usage"]
print(f"\n{texto!r}\nmotivo: {motivo}   tokens: {uso['totalTokens']}")
```

O resultado:

```text saída
'Temos '
'goiabada, '
'e tamb'

'Temos goiabada, e tamb'
motivo: max_tokens   tokens: 49
```

Com dados de verdade, só a primeira linha muda: `eventos = bedrock.converse_stream(...)["stream"]`. Três cuidados:

- O **tempo total** é o mesmo. O que cai é a espera pela primeira palavra.
- O motivo e o gasto só chegam **no fim**. Se a conexão cair antes, você não sabe nenhum dos dois.
- O texto já apareceu na tela quando um filtro o reprova. Com [guardrails](/conceitos/guardrails-do-bedrock), escolha entre segurar os pedaços ou conferir depois.

## Saída estruturada: exigir o formato

Pedir "responda em JSON" funciona quase sempre, e "quase" quebra programas. Com um **esquema**, o Bedrock restringe o que o modelo pode escrever:

```py extrair.py
import json
esquema = {
    "type": "object",
    "properties": {
        "produto":    {"type": "string"},
        "quantidade": {"type": "integer"},
        "urgente":    {"type": "boolean"},
    },
    "required": ["produto", "quantidade", "urgente"],
    "additionalProperties": False,
}
pedido = {
    "modelId": "global.anthropic.claude-haiku-5-5",
    "messages": [{"role": "user", "content": [{"text": "Extraia o pedido: preciso de 3 goiabadas pra hoje!"}]}],
    "outputConfig": {"textFormat": {"type": "json_schema", "structure": {"jsonSchema": {
        "name": "pedido", "schema": json.dumps(esquema)}}}},
}
```

O `additionalProperties: False` é obrigatório em todo objeto. Ficam de fora limites como `minimum` e `minLength`: esses você confere depois. O primeiro uso de um esquema pode demorar, porque ele é preparado e guardado por 24 horas.

```text Formato conferido pelo SDK, e três respostas possíveis
pedido no formato certo

aceito:  {'produto': 'goiabada', 'quantidade': 3, 'urgente': True}
aceito:  {'produto': 'goiabada', 'quantidade': 300, 'urgente': True}
cortado: Unterminated string starting at
```

(As três respostas foram escritas por nós.) A segunda é JSON perfeito com o **número errado**. A terceira foi cortada pelo `maxTokens`: olhe o `stopReason` antes de ler o texto.

Em ferramentas, o mesmo rigor se liga com `strict: true`. Nem todo modelo aceita; a ficha do modelo informa.

> [!atencao] Quantidade 300, formato impecável
>
> O pedido dizia "3 pra hoje", o JSON veio perfeito com 300, e o caminhão saiu cheio. O esquema garante **forma**, nunca **verdade**. Confira com regra de negócio (mais que 50 pede confirmação) e mostre ao cliente o que foi entendido antes de gravar.
