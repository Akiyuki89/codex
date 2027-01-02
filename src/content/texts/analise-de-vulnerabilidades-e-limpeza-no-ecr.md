> [!definicao]
>
> Duas tarefas de manutenção do [ECR](/conceitos/enviar-e-baixar-imagens-no-ecr). A **análise** compara o que há dentro da imagem com a lista pública de falhas conhecidas, as **CVEs**. A **política de ciclo de vida** apaga ou arquiva imagens velhas, por regra, sem ninguém lembrar.

> [!analogia] O recall e a prateleira
>
> Um aviso chega: o lote 12 do molho de tomate foi recolhido pela fábrica. O pote na prateleira não mudou desde ontem. Mudou o que **se sabe** sobre ele. Quem anotou os lotes acha o pote em um minuto. E, a cada semana, alguém passa tirando os vencidos, com uma regra: **nunca esvaziar** a prateleira do que está à venda.

```animacao
recall-e-prateleira-aws
```

## Dois níveis de análise

| | Básica | Avançada |
| --- | --- | --- |
| Quem faz | O próprio ECR | [Amazon Inspector](/conceitos/amazon-inspector) |
| O que olha | Pacotes do sistema | Sistema **e** bibliotecas: npm, pip, Maven, Go… |
| Quando | No envio, ou quando você pede | O tempo todo: falha nova reavalia imagens antigas |
| Preço | Grátis | Por imagem analisada |

A diferença da segunda linha é grande. A falha mais comum em um projeto de Node está em uma dependência do `package.json`, e a análise básica **não a vê**.

A terceira linha é o recall: a imagem de três meses atrás, que passou limpa no dia, aparece na lista quando a falha é descoberta.

## Ligar

```bash
aws ecr put-registry-scanning-configuration --scan-type BASIC \
  --rules '[{"scanFrequency":"SCAN_ON_PUSH","repositoryFilters":[{"filter":"quitanda/*","filterType":"WILDCARD"}]}]' \
  --query 'registryScanningConfiguration.[scanType,rules[0].scanFrequency]' --output text
```

```text saída
BASIC	SCAN_ON_PUSH
```

Trocar `BASIC` por `ENHANCED`, com a frequência `CONTINUOUS_SCAN`, liga a avançada. O resultado aparece com:

```bash
aws ecr describe-image-scan-findings --repository-name quitanda/api \
  --image-id imageTag=1.4.0 --query imageScanFindings.findingSeverityCounts
```

O [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) aceitou a configuração. Ele não analisa imagem nenhuma, então o segundo comando fica para a sua conta.

## O que fazer com a lista

A primeira análise assusta: cinquenta itens. Siga uma ordem.

```ramos
Por onde começar?
Crítica, com correção disponível, no que está no ar -> Hoje
Está em um pacote do sistema -> Reconstrua com a imagem base atualizada
Está em um pacote que o programa nem usa -> Troque para uma base menor
Ainda não há correção -> Anote, veja se o caminho é alcançável e acompanhe
```

Duas das quatro respostas são "refaça a imagem". Reconstruir toda semana, mesmo sem mudar o código, resolve a maior parte sozinho. E uma [imagem pequena](/conceitos/imagem-pequena-segura-e-para-arm-na-aws) tem menos do que reclamar.

Para barrar antes do ar, o CI lê a contagem e falha se houver crítica. Mais adiante, a **assinatura** de imagens, que o ECR faz no envio, permite recusar o que não saiu do seu CI.

## A regra de limpeza

Três versões por dia são mil por ano. Esta política resolve:

```json limpeza.json
{
  "rules": [
    {
      "rulePriority": 1,
      "description": "guarda as 20 últimas versões publicadas",
      "selection": {
        "tagStatus": "tagged",
        "tagPrefixList": ["v"],
        "countType": "imageCountMoreThan",
        "countNumber": 20
      },
      "action": { "type": "expire" }
    },
    {
      "rulePriority": 2,
      "description": "testes de pull request somem em 7 dias",
      "selection": {
        "tagStatus": "tagged",
        "tagPrefixList": ["pr-"],
        "countType": "sinceImagePushed",
        "countUnit": "days",
        "countNumber": 7
      },
      "action": { "type": "expire" }
    },
    {
      "rulePriority": 3,
      "description": "sem etiqueta, 1 dia",
      "selection": {
        "tagStatus": "untagged",
        "countType": "sinceImagePushed",
        "countUnit": "days",
        "countNumber": 1
      },
      "action": { "type": "expire" }
    }
  ]
}
```

```bash
aws ecr put-lifecycle-policy --repository-name quitanda/api \
  --lifecycle-policy-text file://limpeza.json --query repositoryName --output text
aws ecr get-lifecycle-policy --repository-name quitanda/api \
  --query lifecyclePolicyText --output text | python3 -c \
  'import json,sys; [print(r["rulePriority"], r["description"]) for r in json.load(sys.stdin)["rules"]]'
```

```text saída
quitanda/api
1 guarda as 20 últimas versões publicadas
2 testes de pull request somem em 7 dias
3 sem etiqueta, 1 dia
```

Cada imagem é decidida por **uma** regra só, a de menor número que a alcança. A aplicação acontece em até 24 horas.

## Ensaie antes

A política não sabe o que está rodando. Ela conta versões. Se a produção ficou parada na `v12` enquanto vieram vinte outras, a regra 1 apaga a `v12`. O serviço continua de pé até a primeira tarefa precisar **baixar de novo**, talvez de madrugada, na hora de escalar. Aí aparece `CannotPullContainerError: … not found`.

```bash
aws ecr start-lifecycle-policy-preview --repository-name quitanda/api \
  --lifecycle-policy-text file://limpeza.json
aws ecr get-lifecycle-policy-preview --repository-name quitanda/api \
  --query 'previewResults[].imageTags'
```

Essa prévia, na sua conta, lista o que **seria** apagado. E um hábito protege melhor que qualquer número: o CI põe a etiqueta `em-producao` na versão que foi ao ar, e uma regra de prioridade 1 guarda essa etiqueta.

## Arquivar em vez de apagar

Quem precisa guardar versões por anos, por exigência de auditoria, pode **arquivar**. Em São Paulo, em 1º de janeiro de 2027: US$ 0,04 por GB no arquivo, contra US$ 0,10 no normal. Retirar custa US$ 0,03 por GB, e há permanência mínima de 90 dias. A ação na política é `transition`, no lugar de `expire`.

```text 300 GB esquecidos no depósito normal, por mês
ECR, imagens  300 GB  US$     30,00
-----------------------------------
Total do mês          US$     30,00
```

> [!nao] Lista de manifestos confunde
>
> Uma imagem feita para ARM e x86 aparece como três itens: um índice com etiqueta e duas imagens **sem etiqueta**. Não se assuste: a regra de "sem etiqueta" não apaga as que um índice ainda usa.

> [!atencao] Zero falhas não é a meta
>
> Perseguir as cinquenta gera cansaço, e a lista passa a ser ignorada. Combine um prazo por gravidade, como 2 dias para crítica e 30 para alta, e cumpra.
