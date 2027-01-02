> [!definicao]
>
> Na **criptografia de envelope**, o dado grande é cifrado com uma **chave de dados**, nova e descartável, no próprio lugar onde ele está. Depois, **só essa chave** é cifrada pelo KMS e guardada **junto** do dado. O KMS nunca vê o arquivo.

> [!analogia] O baú e a caixinha
>
> Você tranca cem baús, cada um com a **sua** chavinha. Não dá para levar os baús ao banco. Então põe cada chavinha em uma **caixinha**, que só o gerente do banco abre, e amarra a caixinha no próprio baú. Para abrir um baú, leva-se ao banco só a caixinha.

```animacao
bau-e-caixinha-aws
```

## Por que não mandar tudo ao KMS

- O KMS aceita até **4 KB** por pedido.
- Um vídeo de 2 GB viajaria até ele e voltaria.
- Cada pedido é cobrado e conta no limite por segundo.

Cifrar no lugar é rápido: o processador faz vários gigabytes por segundo.

## O caminho de ida e de volta

**Guardar**

```fluxo
KMS | GenerateDataKey devolve a chave aberta e a cifrada
Programa | Cifra o arquivo com a aberta
Programa | Apaga a aberta da memória
Disco | Arquivo cifrado e chave cifrada, lado a lado
```

**Abrir**

```fluxo
Disco | Lê a chave cifrada
KMS | Decrypt devolve a chave aberta
Programa | Decifra o arquivo e esquece a chave
```

## Funcionando

```py envelope.py
import boto3, json, os
from base64 import b64encode, b64decode
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

kms = boto3.client("kms")

def fechar(caminho, chave, contexto):
    d = kms.generate_data_key(KeyId=chave, KeySpec="AES_256", EncryptionContext=contexto)
    marca = os.urandom(12)                                  # nunca repita com a mesma chave
    corpo = AESGCM(d["Plaintext"]).encrypt(marca, open(caminho, "rb").read(), json.dumps(contexto).encode())
    cabeca = {"chave": b64encode(d["CiphertextBlob"]).decode(), "marca": b64encode(marca).decode(), "contexto": contexto}
    with open(caminho + ".env", "wb") as f:
        f.write(json.dumps(cabeca).encode() + b"\n" + corpo)

def abrir(caminho):
    cabeca, corpo = open(caminho, "rb").read().split(b"\n", 1)
    c = json.loads(cabeca)
    aberta = kms.decrypt(CiphertextBlob=b64decode(c["chave"]), EncryptionContext=c["contexto"])["Plaintext"]
    return AESGCM(aberta).decrypt(b64decode(c["marca"]), corpo, json.dumps(c["contexto"]).encode())
```

```py usar.py
import os, time
from envelope import fechar, abrir

t = time.perf_counter()
fechar("notas.csv", "alias/quitanda-notas", {"mes": "2026-12"})
print(f"{os.path.getsize('notas.csv') / 1e6:.1f} MB cifrados")

cabeca = open("notas.csv.env", "rb").readline()
print("cabeçalho:", len(cabeca), "bytes. Aumento total:", os.path.getsize("notas.csv.env") - os.path.getsize("notas.csv"), "bytes")
print("volta igual?", abrir("notas.csv.env") == open("notas.csv", "rb").read())

mexido = bytearray(open("notas.csv.env", "rb").read()); mexido[-50] ^= 1
open("mexido.env", "wb").write(mexido)
try: abrir("mexido.env")
except Exception as e: print("um bit trocado:", type(e).__name__)
```

O resultado:

```text saída
3.3 MB cifrados
cabeçalho: 203 bytes. Aumento total: 219 bytes
volta igual? True
um bit trocado: InvalidTag
```

O envelope acrescentou poucas centenas de bytes a um arquivo de milhões. E um único bit trocado fez a abertura **falhar**, em vez de devolver dado estragado: é o papel do modo GCM, que cifra e confere. O pedido ao KMS foi ao [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## Não escreva isto em produção

O código acima ensina a ideia. Os detalhes perigosos são muitos: repetir a marca, esquecer a chave na memória, não conferir o contexto. Use o **AWS Encryption SDK**, que tem formato pronto e versões em várias linguagens, ou o **Database Encryption SDK**, para cifrar campos do DynamoDB.

## Por que isso é bom para tudo

| Situação | O que se faz |
| --- | --- |
| Trocar a chave principal | Recifrar só as **chavinhas**, e não os terabytes |
| Dar acesso a outra pessoa | Permitir `kms:Decrypt` na chave principal |
| Tirar o acesso de todos | Desativar a chave principal |
| Vazar uma chave de dados | Um arquivo exposto, e não todos |

## Muitos pedidos por segundo

Uma chave de dados por registro, com milhares de registros por segundo, bate no limite do KMS e pesa na conta. A mensagem é `ThrottlingException`, ou `KMSThrottled` dentro de outro serviço. As saídas:

- **Guardar a chave de dados** por alguns minutos ou alguns milhares de usos. O Encryption SDK tem esse cache. Em troca, uma chave cobre mais dados.
- Ligar a **bucket key** no S3, que faz isso por você.
- Pedir aumento do limite, que é por região e dividido por todas as chaves.

## Cifrar no cliente ou no serviço

```ramos
Quem não pode ver o dado?
Ladrão de disco, erro de descarte -> O serviço cifra, já vem ligado
Alguém com acesso ao bucket e sem acesso à chave -> O serviço cifra, com chave sua
Quem administra o banco ou a própria nuvem -> Você cifra antes de enviar
```

Cifrar antes de enviar tem preço: o banco não busca, não ordena nem indexa o que não lê. Reserve para os poucos campos que pedem isso, como documento e cartão.

> [!nao] O contexto de novo
>
> Repare que o contexto entrou nas duas contas, no KMS e no AES. Um arquivo de dezembro renomeado para novembro não abre. É uma conferência de graça.

> [!atencao] Nunca guarde a chave aberta
>
> `GenerateDataKey` devolve as duas versões. Gravar a aberta "só para testar" ao lado do arquivo desfaz tudo. Se você só vai cifrar mais tarde, peça `GenerateDataKeyWithoutPlaintext`, que nem a entrega.
