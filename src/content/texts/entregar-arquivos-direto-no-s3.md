> [!definicao]
>
> **Entrega direta** é tirar o seu servidor do meio do caminho do arquivo. Ele confere quem é a pessoa, assina uma **autorização curta**, e o envio vai do computador dela ao S3.

> [!analogia] A vaga marcada na doca
>
> O caminhão do fornecedor não passa pelo balcão da loja. Ele liga, e a Jandira manda um papel: "doca 3, das duas às duas e quinze, só caixas de até 30 quilos". O vigia da doca lê o papel e deixa descarregar. O balcão nem viu o caminhão, e continuou atendendo.

```animacao
vaga-na-doca-aws
```

## O que se ganha

**Pelo servidor**

```fluxo
Navegador envia 200 MB ao servidor
Servidor segura memória e conexão por minutos
Servidor envia os mesmos 200 MB ao S3 | o arquivo viajou duas vezes
```

**Direto**

```fluxo
Navegador pede permissão | um pedido de poucos bytes
Servidor confere quem é, e assina | milissegundos
Navegador envia 200 MB ao S3
S3 avisa que chegou | uma Lambda confere e registra
```

Há limites que forçam a mudança: uma API no API Gateway aceita 10 MB por pedido, e uma Lambda recebe 6 MB.

## Link ou formulário?

| | Link assinado (PUT) | Formulário assinado (POST) |
| --- | --- | --- |
| Um arquivo, com nome definido | Sim | Sim |
| Limitar o **tamanho** | Não | Sim, com mínimo e máximo |
| Exigir o tipo | Sim, se assinado | Sim |
| Deixar o nome por conta da pessoa, dentro de uma pasta | Não | Sim |
| Arquivo acima de 5 GB | [Em partes](/conceitos/upload-em-partes-no-s3) | Não |

Os links estão em [presigned URLs](/conceitos/links-temporarios-presigned-urls-no-s3). Para receber de desconhecidos, prefira o formulário, por causa do tamanho. Um link de PUT aceita um arquivo de 5 GB onde você esperava uma foto.

## Assinar o formulário

```py assinar.py
import base64, json
import boto3
from botocore.config import Config

s3 = boto3.client("s3", region_name="sa-east-1", config=Config(signature_version="s3v4"))

def autoriza(pedido, usuario):
    return s3.generate_presigned_post(
        Bucket="quitanda-recebidos",
        Key=f"comprovantes/{usuario}/{pedido}.pdf",       # o nome é nosso, e não da pessoa
        Fields={"Content-Type": "application/pdf"},
        Conditions=[{"Content-Type": "application/pdf"}, ["content-length-range", 1, 5_000_000]],
        ExpiresIn=300,
    )

ficha = autoriza(pedido=4812, usuario="u77")
print("campos que o navegador envia:", ", ".join(k for k in ficha["fields"]))
print("o que foi assinado:")
for regra in json.loads(base64.b64decode(ficha["fields"]["policy"]))["conditions"][:3]:
    print("  ", json.dumps(regra))
```

```bash
python3 assinar.py
```

```text saída
campos que o navegador envia: Content-Type, key, x-amz-algorithm, x-amz-credential, x-amz-date, policy, x-amz-signature
o que foi assinado:
   {"Content-Type": "application/pdf"}
   ["content-length-range", 1, 5000000]
   {"bucket": "quitanda-recebidos"}
```

A assinatura acontece **no seu servidor**, sem falar com a AWS. Mudar qualquer condição no navegador invalida tudo, e o S3 responde `403`. Um arquivo grande demais recebe `EntityTooLarge`.

O nome montado pelo servidor evita dois problemas: uma pessoa gravar por cima do arquivo de outra, e nomes estranhos como `../../index.html`.

## No navegador

```html envio.html
<input type="file" id="arquivo" accept="application/pdf">
<script>
document.querySelector("#arquivo").addEventListener("change", async (e) => {
  const ficha = await (await fetch("/api/comprovante", { method: "POST" })).json();
  const corpo = new FormData();
  for (const [campo, valor] of Object.entries(ficha.fields)) corpo.append(campo, valor);
  corpo.append("file", e.target.files[0]); // tem de ser o último
  const r = await fetch(ficha.url, { method: "POST", body: corpo });
  alert(r.ok ? "Recebido" : "Não foi aceito: " + r.status);
});
</script>
```

O bucket precisa liberar o seu site no [CORS](/conceitos/cors-com-s3-cloudfront-e-api-gateway). Sem isso, o navegador bloqueia e mostra um erro genérico de rede.

## Chegou. E agora?

O arquivo está lá, e ninguém conferiu o **conteúdo**. O tipo declarado é só o que a pessoa disse.

**Quarentena**

```fluxo
Chega em recebidos/ | nenhum sistema lê daqui
Evento do S3 dispara a conferência | assinatura de PDF, tamanho, antivírus
Aprovado: copia para aceitos/ | e marca o pedido
Recusado: apaga e avisa
Nada aconteceu em um dia | a regra de ciclo de vida limpa
```

Os primeiros bytes denunciam o tipo de verdade. Todo PDF começa com `%PDF`, e todo programa do Windows, com `MZ`:

```bash
printf '%%PDF-1.7 conteúdo' > nota.pdf; printf 'MZ\220\000 programa' > foto.pdf
for a in nota.pdf foto.pdf; do
  [ "$(head -c 2 $a)" = "%P" ] && echo "$a: é PDF" || echo "$a: o nome diz PDF, e o conteúdo não"
done
```

```text saída
nota.pdf: é PDF
foto.pdf: o nome diz PDF, e o conteúdo não
```

## E para outra empresa?

```ramos
Quem entrega?
Cliente no site -> Formulário assinado
Parceiro com programador, sem AWS -> API sua que devolve um link por arquivo
Parceiro com conta na AWS -> Papel do IAM com ExternalId, ou ponto de acesso do S3
Parceiro que só sabe SFTP -> Transfer Family
Muitos arquivos, todo dia, de uma máquina fixa -> aws s3 sync, com IAM Roles Anywhere
```

**Nunca** mande chave de acesso permanente por e-mail ou mensagem. Ela vale para sempre, vaza, e ninguém sabe onde está guardada.

## Quanto custa

Receber é de graça. Paga-se US$ 7,00 por milhão de envios e o que fica guardado. Mil comprovantes de 300 KB por dia, em São Paulo, em 1º de janeiro de 2027, no fim do primeiro mês:

```text Conta do mês
S3, envios e listagens  30.000 envios  US$      0,21
S3 Standard, guardar             9 GB  US$      0,36
----------------------------------------------------
Total do mês                           US$      0,57
```

> [!nao] Pergunte pelo progresso
>
> `fetch` não informa quanto já foi enviado. Para uma barra de progresso, use `XMLHttpRequest`, com o evento `upload.onprogress`.

> [!atencao] O link é uma credencial
>
> Quem tem o link, tem a permissão, até ele vencer. Não o grave em registro, não o ponha em página guardada em cache, e use o menor prazo que ainda deixa um celular lento terminar.
