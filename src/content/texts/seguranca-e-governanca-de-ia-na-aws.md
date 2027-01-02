> [!definicao]
>
> **Governar IA** é poder responder a quatro perguntas: **quem** usa, **que dado** entra, **para onde** ele vai e **o que** foi respondido. Na AWS, as respostas saem de peças que você já conhece, IAM, Organizations, CloudTrail e KMS, mais algumas que só existem para IA.

> [!analogia] A chave da farmácia do posto
>
> No posto de saúde, o armário de remédios tem lista de **quem** abre, caderno de **o que** saiu, e regra do que **nunca** sai do prédio. Não é desconfiança. É que, no dia da pergunta difícil, alguém abre o caderno e responde em um minuto.

```animacao
chave-da-farmacia-do-posto-aws
```

## Para onde vai o seu texto

Sobre o Bedrock, a documentação diz que as empresas que fazem os modelos **não têm acesso** às contas onde eles rodam nem recebem o seu conteúdo. Sobre guardar, há modos, que se escolhem por conta ou projeto, em **cada região**:

| Modo | O que acontece |
|---|---|
| `none` | nada é guardado, salvo suspeita de abuso sexual infantil, como prevê o contrato; modelo que exige guardar fica **bloqueado** |
| `default` | vale a regra de cada modelo; a AWS pode guardar para detectar abuso |
| `aws_review` | permite também a revisão, automática ou por gente, dentro da AWS; alguns modelos exigem |

Em janeiro de 2027, alguns modelos de ponta pedem o `aws_review`. Ou seja: trocar de modelo pode mudar a sua **política de dados**. Leia a ficha antes, e não só o preço.

O Bedrock tem dois endereços de API (`bedrock-runtime` e `bedrock-mantle`), e cada um guarda a **sua** escolha. Quem usa os dois configura os dois.

Textract, Transcribe, Comprehend e outros são outra história: podem usar o conteúdo para **melhorar o serviço**, a menos que a organização recuse. É uma política só, para todas as contas:

```json sem-melhoria.json
{ "services": { "default": { "opt_out_policy": { "@@assign": "optOut" } } } }
```

```bash
aws organizations create-policy --name ia-sem-melhoria --type AISERVICES_OPT_OUT_POLICY \
  --description "Nao usar nosso conteudo para melhorar servicos" \
  --content file://sem-melhoria.json --query 'Policy.PolicySummary.[Name, Type]' --output text
```

```text saída
ia-sem-melhoria	AISERVICES_OPT_OUT_POLICY
```

(Saída do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).) Falta ligar o tipo de política e **anexá-la** à raiz. Criada e não anexada, ela não faz nada.

## O texto pode sair do país?

O perfil `global.` processa em qualquer região comercial. Para proibir na empresa inteira, a documentação traz uma política que barra só esse desvio:

```json sem-global.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "SemPerfilGlobal",
    "Effect": "Deny",
    "Action": "bedrock:*",
    "Resource": "*",
    "Condition": {
      "StringEquals": { "aws:RequestedRegion": "unspecified" },
      "ArnLike": { "bedrock:InferenceProfileArn": "arn:aws:bedrock:*:*:inference-profile/global.*" }
    }
  }]
}
```

De São Paulo, isso corta os modelos que só existem pelo perfil global. É uma escolha de negócio, e agora ela está **escrita**. Quem ficou com o global pode conferir depois onde cada pedido rodou, no campo `inferenceRegion` do CloudTrail.

A LGPD permite enviar dados para fora em condições definidas. Quem decide se a sua se encaixa é o jurídico. O trabalho técnico é **saber** se sai.

## Quem pode o quê

- Permita **modelos pelo nome**, e não `*`. Modelo caro liberado sem querer aparece na fatura.
- Exija o [guardrail](/conceitos/guardrails-do-bedrock) com a condição `bedrock:GuardrailIdentifier`.
- Cada aplicação com a sua função do IAM. Chave compartilhada apaga o "quem".
- Agente com ferramenta que altera dados tem função **separada** da que só lê.

## Registrar sem criar um vazamento

O CloudTrail anota que houve a chamada, e não o texto. Para guardar perguntas e respostas, liga-se o registro de chamadas, com destino ao S3 ou ao CloudWatch Logs:

```bash
aws bedrock put-model-invocation-logging-configuration --logging-config '{
  "s3Config": { "bucketName": "quitanda-ia-registros", "keyPrefix": "bedrock" },
  "textDataDeliveryEnabled": true, "imageDataDeliveryEnabled": false, "embeddingDataDeliveryEnabled": false }'

aws bedrock get-model-invocation-logging-configuration --query 'loggingConfig.[s3Config.bucketName, textDataDeliveryEnabled]' --output text
```

```text saída
quitanda-ia-registros	True
```

Vale por região, e vem **desligado**. Ligado, o bucket passa a ter tudo que os clientes digitaram, CPF incluso. Ele merece chave própria, acesso a duas pessoas e validade curta. Quando o seu código grava o próprio log, esconda antes:

```py registrar.py
import re
REGRAS = [("cpf", r"\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b"), ("email", r"[\w.+-]+@[\w-]+\.[\w.]+"), ("fone", r"\(?\d{2}\)?\s?9?\d{4}-?\d{4}\b")]
def limpar(texto):
    achados = []
    for nome, regra in REGRAS:
        texto, n = re.subn(regra, f"<{nome}>", texto)
        if n: achados.append(nome)
    return texto, achados

for t in ("Meu CPF é 123.456.789-09 e o fone (11) 91234-5678", "Mande para contato@exemplo.com.br", "cpf um dois três quatro cinco..."):
    print(*limpar(t), sep="   ")
```

O resultado:

```text saída
Meu CPF é <cpf> e o fone <fone>   ['cpf', 'fone']
Mande para <email>   ['email']
cpf um dois três quatro cinco...   []
```

A última linha passou inteira. Regra de formato não pega número escrito por extenso. Por isso a limpeza **soma** com acesso restrito e prazo, e não os substitui.

## Um inventário de uma página

Muita empresa descobre na auditoria que tem nove usos de IA, e achava que eram dois. Para cada um, anote:

**Uma linha por uso**

```fluxo
Para quê | responder dúvidas de entrega
Modelo e região | qual, e se sai do país
Dados | entra dado pessoal? de quem?
Decide algo? | só sugere, ou aprova e nega
Dono | uma pessoa, com nome
Saída de emergência | como desligar em cinco minutos
```

O quarto item separa os casos. Sugestão de receita pede pouco. Negar crédito ou vaga pede **explicação**, revisão humana a quem pedir e teste de injustiça entre grupos.

## Os ataques próprios da IA

| Ataque | O que segura |
|---|---|
| Ordem escondida num documento | tratar como dado, e ferramenta com pouco poder |
| Conversa para arrancar as instruções | não pôr segredo nas instruções |
| Muita pergunta para gerar conta | limite por pessoa e alarme de tokens |
| Resposta com código malicioso | tratar a saída como texto de estranho |

O terceiro é o mais esquecido: uma tela aberta ao público, sem limite, é o cartão de crédito da empresa na calçada.

> [!atencao] A política de 40 páginas que ninguém seguiu
>
> A empresa proibiu "usar IA com dados de clientes", e as pessoas colaram planilhas num site gratuito, pelo celular. Proibição sem **alternativa** empurra para o escuro. Ofereça uma ferramenta aprovada e boa, escreva a regra em uma página com exemplos, e então cobre.
