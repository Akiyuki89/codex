> [!definicao]
>
> A função [Lambda](/conceitos/gatilhos-da-lambda) precisa receber o seu código **e as bibliotecas que ele usa**. Há três embalagens: um arquivo **zip**, um zip com **layers** (camadas compartilhadas) ou uma **imagem de contêiner**. Mudam o tamanho permitido e o trabalho de manter.

> [!analogia] Os temperos do prédio
>
> Cada cozinha do prédio tem a própria comida. Mas sal, óleo e louro são iguais em todas. Em vez de cada uma comprar, há uma **prateleira no corredor**, e todas pegam dali. Economiza espaço. Só que alguém troca a marca do óleo na prateleira nova, e cada cozinha decide **quando** passa a usar. E quem tem muita tralha leva logo a cozinha montada, em um contêiner.

```animacao
prateleira-do-corredor-aws
```

## Comparando

| | Zip | Zip com layers | Imagem |
| --- | --- | --- | --- |
| Tamanho | 50 MB enviado direto, 250 MB aberto | Os mesmos 250 MB, **somados** | 10 GB |
| Onde fica | Na Lambda | Na Lambda | No [ECR](/conceitos/enviar-e-baixar-imagens-no-ecr) |
| Quem atualiza a linguagem | A AWS | A AWS | **Você**, refazendo a imagem |
| SnapStart | Sim | Sim | Sim, com as imagens base da AWS |
| Bom para | Quase tudo | Algo comum a muitas funções | Bibliotecas enormes, ou time que já vive de Docker |

Passar de zip para imagem exige criar **outra** função. A embalagem não muda depois.

## O erro clássico

A função usa uma biblioteca chamada `dinheiro`. O zip levou só o código:

```py funcao.py
from dinheiro import em_centavos

def handler(evento, contexto):
    return em_centavos(evento["valor"])
```

```bash criar.sh
zip -q funcao.zip funcao.py
aws lambda create-function --function-name quitanda-caixa \
  --runtime python3.13 --handler funcao.handler \
  --role arn:aws:iam::123456789012:role/quitanda-lambda \
  --zip-file fileb://funcao.zip --query Runtime --output text
aws lambda wait function-active-v2 --function-name quitanda-caixa

aws lambda invoke --function-name quitanda-caixa \
  --cli-binary-format raw-in-base64-out --payload '{"valor": 12.5}' r.json >/dev/null
python3 -m json.tool --no-ensure-ascii r.json
```

```text saída
python3.13
1250
```

No computador funcionava, porque a biblioteca estava instalada nele. O conserto mais direto é **mandar junto**: a biblioteca vai para dentro do zip, na mesma pasta do código.

```bash empacotar.sh
mkdir -p pacote && cp python/dinheiro.py funcao.py pacote/
(cd pacote && zip -qr ../funcao.zip .)
aws lambda update-function-code --function-name quitanda-caixa \
  --zip-file fileb://funcao.zip --query LastUpdateStatus --output text
aws lambda wait function-updated-v2 --function-name quitanda-caixa
aws lambda invoke --function-name quitanda-caixa \
  --cli-binary-format raw-in-base64-out --payload '{"valor": 12.5}' r.json >/dev/null
cat r.json
```

```text saída
InProgress
1250
```

Com bibliotecas da internet, o `cp` vira `pip install -r requirements.txt -t pacote/`.

## A mesma coisa com layer

Uma layer é um zip com uma **pasta de nome certo**. Ela é aberta em `/opt`, e cada linguagem procura em um lugar:

```arvore
/opt
├── python # bibliotecas do Python
├── nodejs # com node_modules dentro
├── lib # bibliotecas do sistema
└── bin # programas
```

```bash camada.sh
zip -qr camada.zip python
aws lambda publish-layer-version --layer-name quitanda-dinheiro \
  --zip-file fileb://camada.zip --compatible-runtimes python3.13 \
  --query LayerVersionArn --output text
```

```text saída
arn:aws:lambda:sa-east-1:123456789012:layer:quitanda-dinheiro:1
```

O número no fim é a **versão**. Ela nunca muda. Publicar de novo cria a 2, e cada função continua na que escolheu. Para usar: `aws lambda update-function-configuration --function-name quitanda-caixa --layers ARN_COM_VERSAO`. O [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) registra a layer, e não a abre na função. Este passo é para testar na AWS.

Zip feito sem a pasta `python` no topo é o erro número dois: a layer é aceita, e o módulo continua sem aparecer.

## Layer demais atrapalha

- São no máximo **5** por função.
- Não economiza o limite de 250 MB. O peso das camadas conta.
- O código e a biblioteca passam a viver em lugares diferentes, e o teste local fica mais difícil.

Para código comum do time, um pacote instalado normalmente em cada função costuma dar menos trabalho. Layer brilha em ferramenta de **fora**: o coletor de um serviço de monitoramento, um FFmpeg.

## Imagem de contêiner

```dockerfile Dockerfile
FROM public.ecr.aws/lambda/python:3.13-arm64

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY funcao.py .
CMD ["funcao.handler"]
```

```bash
docker build --platform linux/arm64 --provenance=false -t quitanda/caixa:1.0.0 .
docker run -p 9000:8080 quitanda/caixa:1.0.0        # a imagem base traz um simulador
curl -s localhost:9000/2015-03-31/functions/function/invocations -d '{"valor": 12.5}'
```

O `--provenance=false` evita uma recusa comum. Sem ele, o Docker novo cria um índice com mais de um item, e a Lambda responde que o **tipo de mídia não é aceito**. Ela quer uma imagem de **uma** arquitetura só.

A imagem precisa continuar existindo no ECR. Se uma [regra de limpeza](/conceitos/analise-de-vulnerabilidades-e-limpeza-no-ecr) apagar a versão em uso, a função passa ao estado `Failed`.

## A biblioteca do computador errado

`invalid ELF header` ou `cannot open shared object file` querem dizer: a biblioteca tem uma parte compilada, e veio a do macOS, do Windows ou da outra arquitetura. Peça a certa:

```bash
pip install --platform manylinux2014_aarch64 --only-binary=:all: \
  --python-version 3.13 -t pacote/ pillow
```

Troque por `manylinux2014_x86_64` se a função for x86.

```ramos
Qual embalagem?
Até 250 MB com tudo dentro -> Zip
Uma ferramenta de terceiros em 30 funções -> Layer
Modelo ou biblioteca acima de 250 MB -> Imagem
Precisa de um programa do sistema instalado -> Imagem
```

> [!nao] Deixe a ferramenta empacotar
>
> O [SAM](/conceitos/aws-sam) e o CDK fazem o zip, baixam a biblioteca da arquitetura certa e publicam. Montar à mão serve para entender, e cansa no segundo dia.

> [!atencao] Não confie no SDK que já vem
>
> As linguagens da Lambda trazem uma versão do SDK da AWS, e ela muda sem aviso. Para produção, leve a sua versão no pacote.
