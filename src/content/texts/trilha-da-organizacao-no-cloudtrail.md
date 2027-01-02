> [!definicao]
>
> Com dez contas, dez trilhas são dez chances de alguém esquecer uma. A **trilha da organização** é criada uma vez, na conta principal ou em uma conta de segurança autorizada, e vale para **todas as contas**, as de hoje e as que forem criadas amanhã.

> [!analogia] A cópia na matriz
>
> A rede tem dez lojas, cada uma com o seu livro de caixa. Se o gerente da loja 4 arrancar uma página, ninguém nota. Então a matriz manda: toda folha é feita em **duas vias**, e a segunda vai para o cofre da matriz na mesma hora. O gerente lê a própria via. A do cofre ele nem alcança.

```animacao
copia-na-matriz-aws
```

## O desenho

```arvore
organização
├── conta-principal # cria a trilha, ou delega
├── conta-de-seguranca # administra e investiga
├── conta-de-registros # dona do bucket, quase ninguém entra
├── conta-loja # gravada, e não mexe na trilha
└── conta-testes # idem, desde o primeiro minuto
```

Por que o bucket em uma conta à parte? Porque um administrador da conta principal também pode errar, ou ter a senha roubada. Separar [registros e segurança](/conceitos/logs-e-seguranca-em-contas-proprias-na-aws) é das primeiras coisas a fazer quando há mais de uma conta.

## A permissão do bucket

O CloudTrail escreve **de fora**, e o bucket precisa dizer sim. São três regras: conferir o dono, gravar os eventos da conta principal e gravar os das outras.

```json bucket.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ConferirDono",
      "Effect": "Allow",
      "Principal": { "Service": "cloudtrail.amazonaws.com" },
      "Action": "s3:GetBucketAcl",
      "Resource": "arn:aws:s3:::quitanda-auditoria",
      "Condition": { "StringEquals": { "aws:SourceArn": "arn:aws:cloudtrail:sa-east-1:123456789012:trail/organizacao" } }
    },
    {
      "Sid": "Gravar",
      "Effect": "Allow",
      "Principal": { "Service": "cloudtrail.amazonaws.com" },
      "Action": "s3:PutObject",
      "Resource": [
        "arn:aws:s3:::quitanda-auditoria/AWSLogs/123456789012/*",
        "arn:aws:s3:::quitanda-auditoria/AWSLogs/o-quitanda01/*"
      ],
      "Condition": { "StringEquals": {
        "s3:x-amz-acl": "bucket-owner-full-control",
        "aws:SourceArn": "arn:aws:cloudtrail:sa-east-1:123456789012:trail/organizacao"
      } }
    }
  ]
}
```

O `o-quitanda01` é o número da organização. Esquecer essa linha é o erro mais comum: a conta principal grava, as filhas não, e a trilha aparece como ligada. Confira em `get-trail-status`, no campo `LatestDeliveryError`.

O `aws:SourceArn` impede que outra conta da AWS use o CloudTrail dela para escrever no seu bucket.

## Criar

```bash organizacao.sh
aws s3api put-bucket-policy --bucket quitanda-auditoria --policy file://bucket.json
aws organizations enable-aws-service-access --service-principal cloudtrail.amazonaws.com
aws cloudtrail create-trail --name organizacao --s3-bucket-name quitanda-auditoria \
  --is-organization-trail --is-multi-region-trail --enable-log-file-validation \
  --query '{trilha:Name,organizacao:IsOrganizationTrail,todas_as_regioes:IsMultiRegionTrail}'
aws cloudtrail start-logging --name organizacao
```

```json saída, do emulador
{
    "trilha": "organizacao",
    "organizacao": true,
    "todas_as_regioes": true
}
```

Os arquivos caem em pastas previsíveis, que o [Athena](/conceitos/particoes-parquet-e-custo-no-athena) usa para ler só o dia que interessa:

```text
AWSLogs/o-quitanda01/210987654321/CloudTrail/sa-east-1/2027/01/02/arquivo.json.gz
```

## Ninguém alterou nada?

Ter o arquivo não prova que ele é o original. A cada hora, o CloudTrail grava um **resumo** com a impressão digital de cada arquivo daquela hora e a assinatura do resumo anterior. Mexer em um quebra a corrente dali em diante. Uma versão reduzida da ideia:

```py corrente.py
import hashlib
dig = lambda s: hashlib.sha256(s.encode()).hexdigest()[:12]

def resumir(horas):
    anterior, resumos = "", []
    for h in horas:
        anterior = dig("".join(dig(arq) for arq in h) + anterior); resumos.append(anterior)
    return resumos

horas = [["14h: rui entrou"], ["15h: rui apagou a política"], ["16h: bia criou um bucket"]]
guardado = resumir(horas)
horas[1][0] = "15h: nada aconteceu"
for n, (a, b) in enumerate(zip(guardado, resumir(horas))):
    print(f"hora {14 + n}:", "confere" if a == b else f"ALTERADO  esperado {a}, achei {b}")
```

```text alguém reescreveu as 15h
hora 14: confere
hora 15: ALTERADO  esperado 3023c051459d, achei f74bebb88296
hora 16: ALTERADO  esperado 9bc2657bd640, achei 648a63b3b8a0
```

O CloudTrail assina com uma chave que só ele tem, e por isso ninguém consegue refazer a corrente. Para conferir de verdade:

```bash
aws cloudtrail validate-logs --start-time 2027-01-01T00:00:00Z \
  --trail-arn arn:aws:cloudtrail:sa-east-1:123456789012:trail/organizacao
```

Ele também acusa arquivo **apagado**. Rode uma vez por mês. Descobrir no meio de um incidente que a validação estava desligada não tem conserto.

## Trancar e guardar

- [Object Lock](/conceitos/object-lock-arquivos-que-ninguem-apaga-no-s3) no bucket, com o prazo que a sua obrigação pedir;
- ciclo de vida para uma classe fria depois de 90 dias;
- uma [SCP](/conceitos/o-que-e-uma-scp) que nega `cloudtrail:StopLogging` e `cloudtrail:DeleteTrail`.

Dez contas pequenas geram poucos gigabytes por mês. A conta mensal, depois de um ano de arquivos acumulados:

```text por mês, com 5 GB novos a cada mês (suposição)
um ano de arquivos guardado                                          60 GB  US$      2,43
um arquivo por conta e região a cada 5 min, no pior caso  1.468.800 envios  US$     10,28
-----------------------------------------------------------------------------------------
Total do mês                                                                US$     12,71
```

A primeira cópia dos eventos é grátis. O que custa é o S3, e as **gravações** pesam mais que o espaço. O pior caso acima supõe dez contas ativas em dezessete regiões o tempo todo. Na prática, região sem uso quase não gera arquivo.

## Região opcional

As regiões que você precisa ativar só entram na trilha depois de ativadas em cada conta. Crie a trilha em uma região que já vem ligada, como São Paulo: se a casa da trilha for uma região opcional, as contas que não a ativaram ficam **de fora**.

> [!atencao] Trilha antiga cobrando dobrado
>
> Ao ligar a da organização, as trilhas velhas de cada conta continuam, e a segunda cópia dos mesmos eventos é paga. Liste com `describe-trails` em cada conta, confirme que a nova está entregando por uma semana, e só então desligue as antigas. Nessa ordem.
