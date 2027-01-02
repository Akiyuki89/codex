> [!definicao]
>
> O **Amazon Rekognition** olha uma foto ou um vídeo e responde em palavras: "tomate, 98%", "texto: PROMOÇÃO", "há um rosto aqui". Também diz se a imagem é imprópria e se dois rostos se parecem. Existe em São Paulo.

> [!analogia] A tia do álbum
>
> A tia abre o álbum antigo: "Isto é praia. Aqui é um fusca. Este menino **parece** o Zeca". Em praia e fusca, pode confiar. No menino, ela acha parecido, e já chamou o primo de Zeca uma vez. Para montar o álbum, serve. Para provar na Justiça **quem estava** na festa, não.

```animacao
tia-do-album-aws
```

## O que ele faz

| Pedido | Para quê |
|---|---|
| `DetectLabels` | o que há na foto: objetos, cenas |
| `DetectText` | placas e rótulos, até 100 palavras |
| `DetectModerationLabels` | nudez, violência e afins |
| `DetectProtectiveEquipment` | capacete, máscara, luva |
| `CompareFaces` | estes dois rostos se parecem? |
| `SearchFacesByImage` | parece com alguém desta coleção? |
| Custom Labels | treinar com as suas fotos: "goiaba machucada" |

Foto direta na chamada: até 5 MB. Vinda do S3: até 15 MB. Formatos JPEG e PNG.

## O corte é uma decisão

Cada resposta vem com um número. Você escolhe a partir de quanto aceita. Vinte fotos de clientes, com a nota de "imprópria" que um modelo deu e o que elas eram de fato (dados inventados):

```py corte.py
fotos = [(99, 1), (97, 1), (93, 1), (91, 0), (84, 1), (78, 0), (71, 1), (66, 0), (58, 0), (52, 1)] + [(n, 0) for n in range(5, 45, 4)]

print("corte   boas barradas   ruins publicadas")
for corte in (50, 75, 90, 98):
    boas = sum(n >= corte and not ruim for n, ruim in fotos)
    ruins = sum(n < corte and ruim for n, ruim in fotos)
    print(f"{corte:>5}   {boas:>13}   {ruins:>16}")
```

O resultado:

```text saída
corte   boas barradas   ruins publicadas
   50               4                  0
   75               2                  2
   90               1                  3
   98               0                  5
```

Não há linha com zero nas duas. Subir o corte troca um erro pelo outro. Por isso se usam **dois**:

```ramos
A nota de imprópria foi
Acima de 95 -> barra sozinho
Entre 50 e 95 -> uma pessoa olha
Abaixo de 50 -> publica
```

Os números saem das **suas** fotos, medidos como em [precisão e cobertura](/conceitos/matriz-de-confusao-precisao-e-recall).

## Chamar

```py foto.py
import boto3
rek = boto3.client("rekognition")
r = rek.detect_labels(
    Image={"S3Object": {"Bucket": "quitanda-fotos", "Name": "produtos/tomate.jpg"}},
    MaxLabels=10, MinConfidence=80,
)
for l in r["Labels"]:
    print(l["Name"], round(l["Confidence"]), [p["Name"] for p in l["Parents"]])
```

(Para a sua conta. O emulador devolve sempre a mesma resposta pronta, que não depende da foto, e por isso não a mostramos.) Os nomes vêm em **inglês**: mantenha uma tabela de tradução do que interessa.

O desenho comum: a foto cai no S3, o evento chama uma Lambda, ela pergunta ao Rekognition e grava o resultado. Vídeo guardado funciona por trabalho, com aviso no SNS.

## Rostos: a conta que assusta

Comparar **um com um** (o dono do celular é ele mesmo?) é uma coisa. Procurar **um entre muitos** é outra. Suponha que o sistema erre uma vez em 10 mil comparações de pessoas diferentes:

```text Falsos alarmes por dia, com 2.000 pessoas na porta
lista com     1 rostos:    0.2 pessoas apontadas por engano
lista com   100 rostos:   19.9 pessoas apontadas por engano
lista com  5000 rostos:  787.0 pessoas apontadas por engano
```

O mesmo sistema "99,99% certo", com uma lista grande, aponta centenas de inocentes por dia. A própria AWS recomenda corte de **99%** ou mais quando o resultado afeta pessoas, revisão humana treinada, e nunca usar a semelhança como única prova.

## Antes de ligar qualquer coisa com rosto

1. Pela [LGPD](/conceitos/lgpd), biometria é **dado sensível**. Precisa de base legal própria, e "está na placa da entrada" raramente resolve.
2. Existe jeito sem rosto? Crachá, código no celular, senha?
3. Guarde só o vetor, com validade, e apague de verdade quando pedirem.
4. Ofereça um caminho igual a quem não quiser.

Idade, gênero e emoção que o serviço estima são **palpites sobre a aparência**. Não decida nada sobre uma pessoa com eles.

Para conferir que há alguém vivo diante da câmera, e não uma foto impressa, existe o *Face Liveness*.

## O que fechou

Desde 30 de abril de 2026, contas novas não usam mais a análise de vídeo **ao vivo** nem a moderação de imagens **em lote** do Rekognition. O restante continua. Para fotos em quantidade, chame uma por uma a partir de uma fila.

## Rekognition ou modelo do Bedrock

Para etiqueta padrão, moderação e volume, o Rekognition responde rápido, cobra por imagem e dá nota de confiança. Para pergunta aberta ("a prateleira está arrumada?"), um modelo que enxerga responde em português, sem nota confiável. O Custom Labels cobra por **hora ligada**, com ou sem foto: desligue quando não usar. Preços na página do serviço.

> [!atencao] O porteiro eletrônico do condomínio
>
> Instalaram rosto na portaria com corte de 80%, para "não incomodar os moradores". Dois irmãos passaram a abrir o apartamento um do outro, e um estranho parecido entrou. Use corte alto, peça um **segundo fator** em porta de casa e registre quem autorizou.
