> [!definicao]
>
> Toda chamada à AWS leva uma **assinatura**: um número calculado a partir do pedido e da sua chave secreta. A AWS refaz a conta do lado dela. Se der igual, é você, e ninguém mexeu no pedido. O método se chama **SigV4**. O SDK faz isso sozinho; entender ajuda quando ele reclama.

> [!analogia] O lacre de cera
>
> O rei não manda o anel junto com a carta. Ele **aperta o anel** na cera, e manda a carta lacrada. Quem recebe compara com o desenho que conhece. Se alguém trocar uma palavra e fechar de novo, o lacre não bate. E cada lacre traz a data: carta velha não serve.

```animacao
lacre-de-cera-do-backup-aws
```

## Os quatro passos

**Do pedido à assinatura**

```fluxo
1. Formato único | método, caminho, parâmetros e cabeçalhos, em ordem fixa
2. Texto a assinar | a hora, o escopo e o resumo do passo 1
3. Chave do dia | a secreta, misturada com data, região e serviço
4. Assinatura | o texto do passo 2, misturado com a chave do passo 3
```

## Fazendo a conta à mão

As chaves abaixo são as de exemplo da documentação da AWS. O programa calcula do zero e compara com a biblioteca oficial:

```py assina.py
import hashlib, hmac
from botocore.auth import SigV4Auth
from botocore.awsrequest import AWSRequest
from botocore.credentials import Credentials

CHAVE, SECRETA = "AKIDEXAMPLE", "wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY"
REGIAO, SERVICO, HOST = "sa-east-1", "sqs", "sqs.sa-east-1.amazonaws.com"
resumo = lambda t: hashlib.sha256(t.encode()).hexdigest()
mistura = lambda chave, texto: hmac.new(chave, texto.encode(), hashlib.sha256).digest()

# a biblioteca oficial assina primeiro, e dela aproveitamos só a hora
oficial = AWSRequest("GET", f"https://{HOST}/", params={"Action": "ListQueues"}, headers={"Host": HOST})
SigV4Auth(Credentials(CHAVE, SECRETA), SERVICO, REGIAO).add_auth(oficial)
HORA = oficial.headers["X-Amz-Date"]
DIA = HORA[:8]

# 1. formato único: uma coisa por linha
canonico = "\n".join(["GET", "/", "Action=ListQueues", f"host:{HOST}", f"x-amz-date:{HORA}", "", "host;x-amz-date", resumo("")])
# 2. texto a assinar
escopo = f"{DIA}/{REGIAO}/{SERVICO}/aws4_request"
texto = "\n".join(["AWS4-HMAC-SHA256", HORA, escopo, resumo(canonico)])
# 3. chave do dia
k = ("AWS4" + SECRETA).encode()
for parte in (DIA, REGIAO, SERVICO, "aws4_request"):
    k = mistura(k, parte)
# 4. assinatura
minha = hmac.new(k, texto.encode(), hashlib.sha256).hexdigest()

print("pedido em formato único:")
print("\n".join("  | " + l for l in canonico.replace(HORA, "<hora>").split("\n")))
print("tamanho da assinatura:", len(minha), "letras")
print("igual à da biblioteca oficial:", oficial.headers["Authorization"].endswith("Signature=" + minha))
outro = hmac.new(k, texto.replace(resumo(canonico), resumo(canonico.replace("List", "Lixt"))).encode(), hashlib.sha256).hexdigest()
iguais = sum(a == b for a, b in zip(minha, outro))
print("com uma letra trocada no pedido, a assinatura muda quase toda:", iguais < 20)
```

O resultado:

```text saída
pedido em formato único:
  | GET
  | /
  | Action=ListQueues
  | host:sqs.sa-east-1.amazonaws.com
  | x-amz-date:<hora>
  | 
  | host;x-amz-date
  | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
tamanho da assinatura: 64 letras
igual à da biblioteca oficial: True
com uma letra trocada no pedido, a assinatura muda quase toda: True
```

A última linha do formato único é o resumo do **corpo**. Aqui ele está vazio, e um corpo vazio também tem resumo.

## Por que a chave do dia

Ela vale para uma data, uma região e um serviço. Se um servidor do SQS em São Paulo fosse invadido, a chave derivada que ele conhece não abriria o S3, nem a Virgínia, nem amanhã. A secreta original não está lá.

## Tudo isso tem prazo

A hora do pedido precisa estar a poucos minutos da hora da AWS. Isso impede que alguém grave um pedido seu e o repita na semana que vem. E explica por que um computador com o **relógio errado** não consegue fazer nada.

## Lendo os erros

| Mensagem | O que costuma ser |
|---|---|
| `SignatureDoesNotMatch` | chave secreta errada, ou algo mudou o pedido no caminho |
| `RequestTimeTooSkewed`, `Signature expired` | relógio do computador errado |
| `InvalidClientTokenId` | a chave não existe, foi apagada, ou faltou o token da sessão |
| `Credential should be scoped to a valid region` | região errada no escopo |
| `MissingAuthenticationToken` | o pedido foi sem assinatura, ou o endereço não existe no API Gateway |

```ramos
A assinatura não confere?
Funciona no seu computador, e não no servidor -> compare as horas e as chaves
Só falha com certos nomes de arquivo -> espaço, `+` e acento no caminho, codificados duas vezes
Só falha atrás de um proxy -> ele trocou o cabeçalho `Host` ou outro que estava assinado
Link temporário falha no envio -> o navegador mandou um `Content-Type` diferente do assinado
```

## A mesma conta no endereço

O [link temporário](/conceitos/links-temporarios-presigned-urls-no-s3) do S3 é isso: a assinatura vai na própria URL, com um prazo. Quem tem o link tem o acesso, sem ter credencial.

Existe também a **SigV4A**, com outro tipo de chave, que vale para várias regiões ao mesmo tempo. Ela aparece em endereços que atendem por mais de uma região.

> [!atencao] Não assine à mão em produção
>
> Este programa serve para entender. Os casos reais têm codificação de caracteres, cabeçalhos repetidos, corpo em pedaços. Use o SDK, ou uma biblioteca mantida. E nunca registre no log o cabeçalho `Authorization` junto com o token da sessão.
