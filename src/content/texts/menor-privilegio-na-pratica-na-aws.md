> [!definicao]
>
> **[Menor privilégio](/conceitos/menor-privilegio)** é dar a cada pessoa e programa só o que o trabalho pede. Na prática, ninguém sabe a lista de cabeça. O que funciona é um **ciclo**: dar com folga em testes, **medir** o que foi usado, apertar e repetir.

> [!analogia] A barra da calça
>
> A costureira não corta a calça pelo tamanho que o cliente **diz** ter. Ela deixa comprida, põe no corpo, marca com alfinetes e só então corta. Cortar antes de provar dá calça curta. Nunca provar dá gente tropeçando na barra.

```animacao
barra-da-calca-aws
```

## O ciclo

**Quatro passos que se repetem**

```fluxo
Dar com folga | Em testes, com o serviço certo e as ações prováveis
Medir | CloudTrail: o que foi chamado de verdade
Apertar | Só as ações e os recursos usados
Revisar | A cada três meses, tirar o que ninguém usou
```

## Medir e escrever a política

O [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail) guarda cada chamada. Com um mês de registros, um pequeno programa escreve o rascunho. Estes são os eventos do papel que gera os recibos:

```json eventos.json
[
  {"eventSource": "s3.amazonaws.com", "eventName": "GetObject", "recurso": "arn:aws:s3:::quitanda-notas/2026/12/7.pdf"},
  {"eventSource": "s3.amazonaws.com", "eventName": "GetObject", "recurso": "arn:aws:s3:::quitanda-notas/2026/12/8.pdf"},
  {"eventSource": "s3.amazonaws.com", "eventName": "PutObject", "recurso": "arn:aws:s3:::quitanda-recibos/8.pdf"},
  {"eventSource": "s3.amazonaws.com", "eventName": "ListObjectsV2", "recurso": "arn:aws:s3:::quitanda-notas"}
]
```

```py rascunho.py
import json, sys
from collections import defaultdict

# o nome do evento nem sempre é o nome da permissão
TROCA = {"ListObjectsV2": "ListBucket", "ListObjects": "ListBucket", "HeadObject": "GetObject"}

usos = defaultdict(set)
for e in json.load(open("eventos.json")):
    servico = e["eventSource"].split(".")[0]
    acao = f"{servico}:{TROCA.get(e['eventName'], e['eventName'])}"
    balde, barra, _ = e["recurso"].partition("/")
    usos[balde + ("/*" if barra else "")].add(acao)

print(json.dumps({"Version": "2012-10-17", "Statement": [
    {"Effect": "Allow", "Action": sorted(a), "Resource": r} for r, a in sorted(usos.items())]}, indent=2))
```

```bash
python3 rascunho.py | tee justa.json
```

```json saída
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket"
      ],
      "Resource": "arn:aws:s3:::quitanda-notas"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject"
      ],
      "Resource": "arn:aws:s3:::quitanda-notas/*"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject"
      ],
      "Resource": "arn:aws:s3:::quitanda-recibos/*"
    }
  ]
}
```

A linha do `TROCA` é a pegadinha. Quem lista um bucket chama `ListObjectsV2`, e a permissão se chama `s3:ListBucket`. Quem copia o nome do evento para a política recebe uma permissão que **não existe**.

## Vestir e conferir

```bash
aws s3 cp s3://quitanda-notas/7.pdf . --no-progress --profile recibos
aws s3 cp 7.pdf s3://quitanda-recibos/7.pdf --no-progress --profile recibos
aws s3 rm s3://quitanda-notas/7.pdf --profile recibos
```

```text saída
download: s3://quitanda-notas/7.pdf to ./7.pdf
upload: ./7.pdf to s3://quitanda-recibos/7.pdf
delete failed: s3://quitanda-notas/7.pdf An error occurred (AccessDenied) when calling the DeleteObject operation: Access Denied
```

O trabalho acontece, e a nota não se apaga. A recusa vem da checagem de permissões do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), com a mesma política.

## As ferramentas que fazem isso por você

| Ferramenta | O que entrega | Custo |
| --- | --- | --- |
| Última vez usado (*last accessed*) | Por papel: cada serviço e a data do último uso | Gratuito |
| Geração de política do [Access Analyzer](/conceitos/iam-access-analyzer) | O rascunho acima, feito pela AWS a partir de até 90 dias de trilha | Gratuito |
| Achados de acesso **não usado** | Papéis, chaves e ações paradas | Pago por papel e usuário |

```bash trecho: rode na sua conta
aws iam generate-service-last-accessed-details --arn arn:aws:iam::123456789012:role/quitanda-recibos \
  --granularity ACTION_LEVEL
```

## O que medir não mostra

- **O raro**: o fechamento anual, a restauração do backup, o caminho de erro. Some essas ações à mão.
- **Leitura de dados**: `GetObject` e `GetItem` só aparecem se a trilha gravar *eventos de dados*, que são pagos. Sem eles, o rascunho sai sem essas ações, e o programa para.
- **`iam:PassRole`**: não vira evento. É a ausência [que mais derruba publicações](/conceitos/iam-passrole-a-permissao-que-pouca-gente-entende).

## Por onde começar em uma conta bagunçada

Apertar tudo ao mesmo tempo é parar a empresa. A ordem é pelo **estrago possível**:

**Do que mais dói para o que menos dói**

```fluxo
Quem mexe no IAM | Pode se dar o resto
Quem apaga dado e backup | Não tem volta
Quem abre para fora | Políticas de bucket, chave, compartilhamento
Quem lê dado pessoal | Estrago com nome e sobrenome
O resto | Um serviço por semana
```

E apague, antes de apertar: papel parado há 90 dias não precisa de política melhor.

## Até onde ir

Para gente, ação por ação costuma ser exagero: a equipe de dados precisa explorar. Dê o serviço inteiro em **testes** e leitura em produção. Para **programas**, vale ir até o recurso: eles fazem sempre a mesma coisa.

Uma política de 200 linhas que só uma pessoa entende também é um risco. Três ações a mais em um bucket próprio custam menos do que isso.

> [!nao] Separe antes de apertar
>
> Um papel usado por cinco programas nunca fica justo: ele soma as cinco necessidades. Um papel por programa resolve metade do problema sem mexer em nenhuma ação.

> [!atencao] Aperte com a volta na mão
>
> O IAM guarda até cinco versões de uma política gerenciada. Publique a apertada como versão nova; se algo parar, `set-default-policy-version` volta em segundos. Com política escrita direto no papel, não há volta.
