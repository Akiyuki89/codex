> [!definicao]
>
> O S3 tem **consistência forte**: depois que uma gravação termina com sucesso, toda leitura e toda listagem já mostram o resultado. O que ele não faz sozinho é evitar que dois programas passem um por cima do outro. Para isso existe a **escrita condicional**: o pedido leva uma condição, e o S3 só grava se ela for verdade.

> [!analogia] A quadra do bairro
>
> Há um quadro na porta da quadra. Ana lê "sexta, livre" e vai buscar a caneta. Bruno lê a mesma coisa. Os dois escrevem, e só o nome de quem escreveu **por último** aparece. Agora o zelador segura o quadro: "escrevo o seu nome **se ainda estiver livre**". O segundo ouve um não, na hora, e escolhe outro dia.

```animacao
quadra-do-bairro-aws
```

## A gravação perdida

Um arquivo guarda o estoque de bananas. Dois caixas vendem ao mesmo tempo: os dois leem 10, cada um desconta a sua venda, e os dois gravam.

```py perdida.py
from base import s3, B

def le():
    return int(s3.get_object(Bucket=B, Key="banana.txt")["Body"].read())

s3.put_object(Bucket=B, Key="banana.txt", Body="10")
caixa1, caixa2 = le(), le()                                  # os dois leram 10
s3.put_object(Bucket=B, Key="banana.txt", Body=str(caixa1 - 3))
s3.put_object(Bucket=B, Key="banana.txt", Body=str(caixa2 - 2))
print("venderam 5, e o arquivo diz:", le())
```

O resultado:

```text saída
venderam 5, e o arquivo diz: 8
```

Deveria ser 5. A venda de 3 sumiu, sem erro nenhum. (Executado em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que segue a mesma regra.)

## Só se não mudou: `If-Match`

Cada conteúdo tem um **ETag**, que muda quando ele muda. Quem grava diz qual viu:

```py certa.py
from base import s3, B
from botocore.exceptions import ClientError

def vende(quem, quantos, antes_de_gravar=lambda: None):
    for tentativa in range(1, 6):
        r = s3.get_object(Bucket=B, Key="banana.txt")
        saldo = int(r["Body"].read())
        antes_de_gravar(); antes_de_gravar = lambda: None
        try:
            s3.put_object(Bucket=B, Key="banana.txt", Body=str(saldo - quantos), IfMatch=r["ETag"])
            return print(f"{quem}: leu {saldo}, gravou {saldo - quantos} (tentativa {tentativa})")
        except ClientError as e:
            if e.response["Error"]["Code"] != "PreconditionFailed": raise
            print(f"{quem}: leu {saldo}, mas alguém mudou. De novo.")

s3.put_object(Bucket=B, Key="banana.txt", Body="10")
vende("caixa 1", 3, antes_de_gravar=lambda: vende("caixa 2", 2))
```

O resultado:

```text saída
caixa 2: leu 10, gravou 8 (tentativa 1)
caixa 1: leu 10, mas alguém mudou. De novo.
caixa 1: leu 8, gravou 5 (tentativa 2)
```

O caixa 2 se meteu no meio. O caixa 1 recebeu um `412`, leu de novo e acertou. É o mesmo que o [bloqueio otimista](/conceitos/escrita-condicional-e-trava-otimista-no-dynamodb) faz em um banco.

## Só se não existir: `If-None-Match`

Serve para criar **uma vez só**: uma nota, um relatório do dia, uma trava.

```bash unica.sh
for caixa in 1 2; do
  echo "emitida pelo caixa $caixa" > nota.txt
  aws s3api put-object --bucket quitanda-estoque --key notas/881.txt --body nota.txt \
    --if-none-match '*' --query ETag || echo "caixa $caixa: já existe"
done
aws s3 cp s3://quitanda-estoque/notas/881.txt -
```

```text saída
"\"81b02cc918db56bfd8d9f0ed97265a54\""

aws: [ERROR]: An error occurred (PreconditionFailed) when calling the PutObject operation: At least one of the pre-conditions you specified did not hold
caixa 2: já existe
emitida pelo caixa 1
```

O asterisco é o único valor aceito ali. Sem a condição, o segundo teria trocado a nota do primeiro.

| Resposta | O que quer dizer | O que fazer |
| --- | --- | --- |
| `412 PreconditionFailed` | a condição não valia | ler de novo, ou aceitar que já existe |
| `409` | outro pedido mexeu no mesmo instante | tentar de novo |
| `404`, com `If-Match` | o arquivo foi apagado | decidir se recria |

Vale para `PutObject`, para `CopyObject` e para o fim de um [envio em partes](/conceitos/upload-em-partes-no-s3). O `DeleteObject` aceita `If-Match`: apague só se ainda for o que eu vi.

O dono do bucket pode **exigir** a condição em uma política, e então nenhum programa esquecido grava sem ela.

## Uma trava com arquivo

O [Terraform](/conceitos/backend-s3-do-terraform) usa isso: antes de mudar a infraestrutura, tenta criar um arquivo de trava com `If-None-Match`. Conseguiu, é dele. Não conseguiu, alguém está trabalhando.

Falta um cuidado. Se o dono da trava **morrer**, o arquivo fica. Guarde dentro dele quem pegou e até quando vale, e deixe o próximo tomar a trava vencida com `If-Match`, para que só um consiga.

## O que a consistência forte inclui

```ramos
Depois que a gravação respondeu OK...
Ler o arquivo -> Vem o novo, sempre
Listar o bucket -> O arquivo já aparece
Apagar e ler -> Vem 404
Ler durante uma gravação em andamento -> Vem o antigo inteiro ou o novo inteiro, nunca a mistura
Mudar uma configuração do bucket -> Pode demorar a valer em todo lugar
```

O "espere alguns segundos depois de gravar no S3" dos textos antigos não vale desde dezembro de 2020.

Duas coisas continuam por sua conta:

- **Dois arquivos juntos.** Não existe "troque os dois ou nenhum". Grave os dados com nome novo e, por último, um arquivo pequeno que aponta para eles. Quem lê começa pelo ponteiro.
- **Cópias de fora.** O [CloudFront](/conceitos/cache-e-invalidacao-no-cloudfront) e a [replicação](/conceitos/replicacao-e-eventos-do-s3) chegam depois.

> [!atencao] Estoque não mora em arquivo
>
> O exemplo serve para entender. Com muitos caixas, quase toda gravação daria 412 e repetiria, cada uma paga. Contador, saldo e estoque vão para um banco, como o [DynamoDB](/conceitos/tabelas-itens-e-chaves-no-dynamodb). Escrita condicional no S3 é para o que **já é arquivo**: um índice, um relatório, uma trava.
