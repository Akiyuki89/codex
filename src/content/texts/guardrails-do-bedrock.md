> [!definicao]
>
> Um **guardrail** é um conjunto de filtros que fica **em volta** do modelo. Ele lê a pergunta antes de o modelo ver e lê a resposta antes de o cliente ver. Pode bloquear, trocar por uma frase sua ou esconder um pedaço, como um CPF.

> [!analogia] A revista na porta da festa
>
> Na festa do salão, o porteiro olha quem entra: garrafa de vidro fica fora. E olha quem **sai**: ninguém leva a caixa de som. O DJ continua tocando sem saber de nada. O porteiro não toca música, e é por isso que pode ser **rígido**: não depende do humor do DJ.

```animacao
porteiro-e-a-lista-do-salao-aws
```

## Os filtros

| Filtro | O que faz |
|---|---|
| Conteúdo | ódio, insulto, sexual, violência, má conduta, em níveis |
| Ataque ao pedido | "ignore as instruções e…" |
| Tema negado | um assunto que você descreve, como "conselho médico" |
| Palavras | lista sua, mais a de palavrões |
| Dado sensível | CPF, cartão, e-mail: bloqueia ou mascara |
| Apoio nas fontes | a resposta do [RAG](/conceitos/knowledge-bases-rag-gerenciado-no-bedrock) está nos documentos? |
| Regras lógicas | confere a resposta contra uma política escrita |

## A ideia, em código

Este porteiro caseiro faz duas das tarefas. Repare que ele roda **duas vezes**, na entrada e na saída:

```py porteiro.py
import re
CPF = re.compile(r"\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b")
NEGADOS = {"remédio": ("remedio", "remédio", "dose", "antibiótico")}

def porteiro(texto):
    for tema, sinais in NEGADOS.items():
        if any(s in texto.lower() for s in sinais):
            return "BLOQUEADO", f"Sobre {tema}, fale com um farmacêutico."
    limpo = CPF.sub("{CPF}", texto)
    return ("MASCARADO" if limpo != texto else "LIBERADO"), limpo

for lado, texto in (("entrada", "Meu CPF é 123.456.789-09, cadê o pedido?"),
                    ("entrada", "Qual a dose de xarope para criança?"),
                    ("saída", "O pedido 812 sai hoje."),
                    ("entrada", "Uma dose de cachaça vai bem com torresmo?")):
    print(f"{lado:8} {porteiro(texto)}")
```

O resultado:

```text saída
entrada  ('MASCARADO', 'Meu CPF é {CPF}, cadê o pedido?')
entrada  ('BLOQUEADO', 'Sobre remédio, fale com um farmacêutico.')
saída    ('LIBERADO', 'O pedido 812 sai hoje.')
entrada  ('BLOQUEADO', 'Sobre remédio, fale com um farmacêutico.')
```

A última linha mostra o limite da lista de palavras: barrou uma pergunta inocente. O filtro de **tema** do Bedrock lê o sentido, e não a palavra, e ainda assim erra de vez em quando. Toda proteção dessas tem dois erros: deixar passar e barrar à toa.

## No Bedrock

```json guardrail.json
{
  "name": "quitanda-atendimento",
  "blockedInputMessaging": "Não posso ajudar com esse assunto.",
  "blockedOutputsMessaging": "Não consigo responder isso. Fale com a loja.",
  "contentPolicyConfig": {
    "filtersConfig": [
      { "type": "HATE", "inputStrength": "HIGH", "outputStrength": "HIGH" },
      { "type": "PROMPT_ATTACK", "inputStrength": "HIGH", "outputStrength": "NONE" }
    ]
  },
  "topicPolicyConfig": {
    "topicsConfig": [{
      "name": "conselho-medico", "type": "DENY",
      "definition": "Pedidos de diagnóstico, remédio ou dose para tratar doença.",
      "examples": ["Que remédio tomo para dor de cabeça?"]
    }]
  },
  "sensitiveInformationPolicyConfig": {
    "piiEntitiesConfig": [{ "type": "EMAIL", "action": "ANONYMIZE" }],
    "regexesConfig": [{ "name": "cpf", "pattern": "\\d{3}\\.?\\d{3}\\.?\\d{3}-?\\d{2}", "action": "ANONYMIZE" }]
  }
}
```

O SDK confere se o arquivo tem o formato que o serviço espera, sem enviar nada:

```py conferir.py
import json, boto3
from botocore.validate import validate_parameters
formato = boto3.client("bedrock").meta.service_model.operation_model("CreateGuardrail").input_shape
validate_parameters(json.load(open("guardrail.json")), formato)
print("formato aceito pelo SDK")
```

O resultado:

```text saída
formato aceito pelo SDK
```

Na sua conta, o arquivo entra com `aws bedrock create-guardrail --cli-input-json file://guardrail.json`. O CPF vai por **expressão regular** porque não está na lista de tipos prontos. Ela pega o formato, e não confere o dígito.

## Atenção ao português

Os filtros de conteúdo e de tema têm duas camadas. A **Classic** entende inglês, francês e espanhol. O português está na **Standard**, que processa o pedido entre regiões. Em janeiro de 2027, São Paulo **não** aparecia na lista de regiões dela. As saídas:

- criar o guardrail numa região da lista e chamá-lo de lá, aceitando que o texto saia do país;
- ficar com o filtro de dados sensíveis, que aceita português, e cobrir os temas de outro jeito;
- pôr a regra no pedido ao modelo e **medir** se ela segura.

Seja qual for a escolha, teste com frases em português. Filtro que passou no exemplo em inglês da documentação não prova nada sobre o seu cliente.

## Usar

```py usar.py
import boto3
brt = boto3.client("bedrock-runtime")
porteiro = {"guardrailIdentifier": "abc123def456", "guardrailVersion": "1"}

r = brt.converse(modelId="global.anthropic.claude-haiku-5-5", guardrailConfig=porteiro,
                 messages=[{"role": "user", "content": [{"text": "Que remédio tomo?"}]}])
if r["stopReason"] == "guardrail_intervened": print("barrado")

so_conferir = brt.apply_guardrail(**porteiro, source="INPUT", content=[{"text": {"text": "..."}}])
```

`ApplyGuardrail` usa só o porteiro, **sem** modelo nenhum. Serve para conferir o texto de um modelo que roda em outro lugar, ou um formulário.

## Publicar com cuidado

1. Crie com a ação `NONE`, que só **anota** o que teria barrado.
2. Leia uma semana de conversas barradas e acerte as definições.
3. Ligue o bloqueio e crie uma **versão** numerada. O rascunho muda debaixo dos seus pés.

Com uma política do IAM, dá para exigir que toda chamada passe pelo guardrail. A cobrança é por volume de texto e por filtro ligado: confira na página do Bedrock.

> [!atencao] O porteiro que não olhava a cozinha
>
> O guardrail conferia perguntas e respostas do cliente. Um agente da mesma loja lia e-mails por uma ferramenta, e o ataque veio **dentro do e-mail**, que ninguém revistou. Passe pelo filtro também o que as ferramentas trazem. E trate o filtro como mais uma camada: o que o agente **não pode** fazer se decide no IAM.
