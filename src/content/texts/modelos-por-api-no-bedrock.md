> [!definicao]
>
> O **Amazon Bedrock** é um balcão de **modelos de linguagem**: programas que leem um texto e escrevem outro. Há modelos da Anthropic, da própria Amazon, da OpenAI, da Mistral, da Meta e de outras empresas. Você não instala nenhum. Faz uma chamada, paga pelo que usou e pode trocar de modelo mudando uma linha.

> [!analogia] O balcão de tradutores
>
> No balcão da rodoviária há vários tradutores: um rápido e barato, um caro e minucioso, um bom com figuras. O **formulário é o mesmo** para todos. Mas nenhum tem memória: a cada folha, você entrega de novo **toda a conversa** anterior, grampeada. E alguns atendem por telefone, de outra cidade.

```animacao
balcao-de-tradutores-aws
```

## Uma conversa

```py conversa.py
import boto3
bedrock = boto3.client("bedrock-runtime", region_name="sa-east-1")

resposta = bedrock.converse(
    modelId="global.anthropic.claude-haiku-5-5",
    system=[{"text": "Você atende a quitanda. Responda em até duas frases."}],
    messages=[{"role": "user", "content": [{"text": "A entrega chega no mesmo dia?"}]}],
    inferenceConfig={"maxTokens": 300},
)
print(resposta["output"]["message"]["content"][-1]["text"])
print(resposta["stopReason"], resposta["usage"])
```

(Programa para a sua conta: o laboratório não tem modelo para responder.) Três campos merecem atenção:

- **`system`** traz as regras da casa; **`messages`**, a conversa.
- **`maxTokens`** é o teto da resposta. Chegou nele, o texto é cortado no meio.
- **`stopReason`** diz por que parou. `end_turn` é fim natural; `max_tokens` é corte.

O SDK confere o formato **antes** de enviar. Trocando o 300 por texto:

```text Erro apontado sem sair da máquina
botocore.exceptions.ParamValidationError: Parameter validation failed:
Invalid type for parameter inferenceConfig.maxTokens, value: 300, type: <class 'str'>, valid types: <class 'int'>
```

## Ele não lembra de você

Cada chamada começa do zero. Para a segunda pergunta, o programa manda a primeira, a resposta e a nova:

```py memoria.py
historico = []
def perguntar(texto, resposta_do_modelo):
    historico.append({"role": "user", "content": [{"text": texto}]})
    enviado = sum(len(m["content"][0]["text"].split()) for m in historico)
    historico.append({"role": "assistant", "content": [{"text": resposta_do_modelo}]})
    print(f"mensagens enviadas: {len(historico) - 1}   palavras: {enviado}")

perguntar("Tem pão de queijo?", "Temos, congelado, em pacote de um quilo.")
perguntar("E quanto custa?", "Custa 24,90 o pacote.")
perguntar("Quero dois. Entrega hoje?", "Entregamos hoje se o pedido sair até as 15h.")
```

O resultado:

```text saída
mensagens enviadas: 1   palavras: 4
mensagens enviadas: 3   palavras: 14
mensagens enviadas: 5   palavras: 22
```

É por isso que conversa comprida fica cara. A conta está em [Custos por token](/conceitos/custos-por-token-no-bedrock).

## Onde o modelo responde

O nome do modelo diz também **onde** o pedido pode ser processado:

| Começo do nome | Onde roda |
|---|---|
| sem prefixo, como `amazon.titan-embed-text-v2:0` | na região que você chamou |
| `us.`, `eu.` e outros | em qualquer região daquela área |
| `global.` | em qualquer região comercial da AWS |

Em janeiro de 2027, a lista da documentação mostra, **dentro** de São Paulo, modelos como Mistral Large 3, Qwen3, Gemma 3, gpt-oss, DeepSeek V3.2 e os de vetores Titan V2 e Cohere. Os modelos Claude, os GPT mais novos e o Amazon Ergo atendem São Paulo **só pelo perfil global**: o texto sai do país para ser processado. Se houver dado pessoal, essa escolha é jurídica antes de ser técnica. A lista muda todo mês.

## Dois endereços, várias línguas

| Endereço | Para quê |
|---|---|
| `bedrock-runtime` | o recomendado: todas as APIs, [guardrails](/conceitos/guardrails-do-bedrock) e perfis entre regiões |
| `bedrock-mantle` | compatível com os SDKs da OpenAI e da Anthropic, com ferramentas executadas no servidor |

Quem já tem código no formato de outra empresa pode reaproveitá-lo. Para começar do zero, a **Converse** é a mais cômoda, porque serve a quase todos os modelos de conversa.

## Permissão

```json politica.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["bedrock:InvokeModel", "bedrock:InvokeModelWithResponseStream"],
    "Resource": [
      "arn:aws:bedrock:sa-east-1:123456789012:inference-profile/global.anthropic.claude-haiku-5-5",
      "arn:aws:bedrock:sa-east-1::foundation-model/anthropic.claude-haiku-5-5",
      "arn:aws:bedrock:::foundation-model/anthropic.claude-haiku-5-5"
    ]
  }]
}
```

`InvokeModel` libera também a Converse. No perfil entre regiões, é preciso permitir o perfil, o modelo na sua região e o modelo **sem região**, com o espaço vazio entre os dois-pontos. Modelos de outras empresas são vendidos pelo AWS Marketplace: na primeira chamada, a assinatura é feita sozinha, e quem chama precisa das permissões `aws-marketplace:Subscribe` e `ViewSubscriptions`. Isso pode levar até 15 minutos.

## Todo modelo tem data para acabar

Cada ficha traz a situação: **Active**, **Legacy** (com aviso de seis meses ou de 45 dias) ou **EOL**. No fim, a chamada passa a falhar. Ninguém troca por você. Guarde o nome do modelo em configuração, nunca espalhado no código, e tenha um [teste de qualidade](/conceitos/avaliar-respostas-de-um-modelo-no-bedrock) pronto para o substituto.

> [!atencao] Confiar porque soou bem
>
> O modelo escreve com a mesma segurança quando acerta e quando inventa. Perguntado sobre o horário da loja, que ninguém lhe contou, responde "das 8h às 20h". Dê a informação no pedido, mande dizer que não sabe quando faltar, e confira antes de usar o texto para decidir algo.
