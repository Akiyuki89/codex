> [!definicao]
>
> Muitas empresas trocam dados do jeito antigo: um **arquivo por dia**, mandado por SFTP. Não é moderno, e funciona há trinta anos. O desafio é o que vem dentro: linha cortada, data impossível, arquivo repetido e acento quebrado.

> [!analogia] A portaria de mercadorias
>
> O caminhão encosta, e o conferente tem a **nota** na mão: "20 caixas". Conta as caixas. Se vieram 19, ele não guarda 19 e torce: **devolve** com o motivo escrito. Se o motorista volta com a mesma nota, ele reconhece o número e não recebe duas vezes.

```animacao
portaria-de-mercadorias-aws
```

## O caso

A transportadora manda, toda madrugada, as entregas do dia:

```text dia02.csv
pedido;data;valor
A1;02/01/2027;1.250,90
A2;02/01/2027;80,00
TOTAL;2;1.330,90
```

A última linha é a **nota do caminhão**: quantas linhas e qual a soma. Sem ela, um arquivo cortado no meio parece um dia fraco. Combine isso com o parceiro antes de escrever qualquer código.

## O desenho

**Uma entrega**

```fluxo
Parceiro | envia por SFTP, com a chave dele
Transfer Family | grava na pasta do parceiro, no S3
EventBridge e SQS | avisam que chegou
Função | confere tudo, antes de gravar qualquer linha
Banco | recebe, pelo número do pedido
Resposta | um arquivo na pasta "respostas" do parceiro
```

## A entrada

```hcl sftp.tf, quem grava onde
# cada parceiro grava na entrada dele e lê as respostas dele
resource "aws_iam_role_policy" "parceiro" {
  for_each = var.parceiros
  role     = aws_iam_role.parceiro[each.key].id
  policy = jsonencode({ Version = "2012-10-17", Statement = [
    { Effect = "Allow", Action = "s3:PutObject", Resource = "${aws_s3_bucket.parceiros.arn}/parceiros/${each.key}/entrada/*" },
    { Effect = "Allow", Action = "s3:GetObject", Resource = "${aws_s3_bucket.parceiros.arn}/parceiros/${each.key}/respostas/*" },
    { Effect = "Allow", Action = "s3:ListBucket", Resource = aws_s3_bucket.parceiros.arn, Condition = { StringLike = { "s3:prefix" = ["parceiros/${each.key}/*"] } } },
  ] })
}
```

O parceiro grava em `entrada` e lê em `respostas`. Ele não lista as pastas dos outros, e nem sabe que existem. Três portas ainda ficam na frente:

- a **chave pública** dele, sem senha para vazar;
- o **endereço** de onde ele fala, liberado no grupo de segurança;
- um endereço fixo do nosso lado, porque a rede dele também tem uma lista.

## Conferir antes de gravar

```py arquivo.py
def ler(bruto):
    """A última linha é TOTAL;quantidade;soma. Ela prova que o arquivo não veio cortado."""
    linhas = list(csv.reader(io.StringIO(abrir(bruto)), delimiter=";"))
    if not linhas or [c.strip().lower() for c in linhas[0]] != COLUNAS:
        return [], ["linha 1: cabeçalho diferente do combinado"]
    if linhas[-1][:1] != ["TOTAL"]:
        return [], ["falta a linha TOTAL: o arquivo pode ter vindo cortado"]
    boas, erros, vistos = [], [], set()
    for n, l in enumerate(linhas[1:-1], 2):
        try:
            pedido, dia, valor = (c.strip() for c in l)
            item = (pedido, date.fromisoformat("-".join(reversed(dia.split("/")))), dinheiro(valor))
            if not pedido or pedido in vistos:
                raise ValueError("pedido vazio ou repetido")
            vistos.add(pedido)
            boas.append(item)
        except (ValueError, InvalidOperation) as e:
            erros.append(f"linha {n}: {'valor ilegível' if isinstance(e, InvalidOperation) else e}")
    quantos, soma = int(linhas[-1][1]), dinheiro(linhas[-1][2])
    if not erros and (quantos != len(boas) or soma != sum(i[2] for i in boas)):
        erros.append(f"TOTAL diz {quantos} linhas e {soma}; contamos {len(boas)} e {sum(i[2] for i in boas)}")
    return (boas, []) if not erros else ([], erros)

def dinheiro(t):
    v = Decimal(t.replace(".", "").replace(",", "."))
    if not v.is_finite() or v < 0:
        raise ValueError("valor fora do esperado")
    return v
```

- O dinheiro usa `Decimal`. Com número comum, `0,1 + 0,2` não dá `0,3`, e a soma não bateria por um centavo.
- Os erros são **juntados**: o parceiro recebe a lista inteira de uma vez, e não um por dia.
- Uma linha ruim recusa o arquivo todo. Receber metade deixaria alguém a tarde inteira descobrindo qual metade.

Esse último ponto é uma escolha. Se os arquivos têm milhões de linhas, pode ser melhor aceitar as boas e separar as ruins, como na [camada prata](/conceitos/vendas-na-aws-camadas-qualidade-e-tabelas-iceberg).

## O acento quebrado

```py arquivo.py
def abrir(bruto):
    try:
        return bruto.decode("utf-8-sig")
    except UnicodeDecodeError:
        return bruto.decode("cp1252")  # o padrão das planilhas antigas do Windows
```

Planilhas antigas do Windows gravam "ç" de outro jeito. A função tenta o formato moderno, e cai no antigo se ele não couber. O contrário daria `Ã§` no lugar do "ç", sem erro nenhum.

## O mesmo arquivo, de novo

```py receber.py
def receber(balde, chave, carregar):
    """Arquivo igual não entra duas vezes, mesmo com outro nome."""
    parceiro = chave.split("/")[1]
    bruto = s3.get_object(Bucket=balde, Key=chave)["Body"].read()
    marca = f"{parceiro}#{hashlib.sha256(bruto).hexdigest()}"
    if ficha.get_item(Key={"arquivo": marca}).get("Item"):
        return devolver(balde, parceiro, chave, {"situacao": "repetido"})
    itens, erros = ler(bruto)
    if erros:
        return devolver(balde, parceiro, chave, {"situacao": "recusado", "erros": erros[:50]})
    carregar(parceiro, itens)  # grava por (parceiro, pedido): repetir não duplica
    ficha.put_item(Item={"arquivo": marca, "chave": chave, "linhas": len(itens)})
    return devolver(balde, parceiro, chave, {"situacao": "aceito", "linhas": len(itens)})
```

A marca é um resumo do **conteúdo**, e não do nome: o parceiro reenvia como `dia02-de-novo.csv`, e ela é igual. A ordem também foi pensada. Primeiro carrega, depois marca. Se a função morrer entre os dois, o arquivo é lido outra vez, e a gravação pelo número do pedido não duplica nada.

```text seis arquivos, no emulador
dia02.csv           aceito     2 linhas
dia02-de-novo.csv   repetido   
cortado.csv         recusado   falta a linha TOTAL: o arquivo pode ter vindo cortado
soma.csv            recusado   TOTAL diz 2 linhas e 1330.90; contamos 2 e 1340.90
ruim.csv            recusado   linha 3: day 31 must be in range 1..28 for month 2 in year 2027
antigo.csv          aceito     2 linhas
pedidos no banco: ['A1', 'A2', 'AÇ1']
```

O `cortado.csv` foi pego pela falta da última linha, e o `soma.csv`, pela conta. Os dois passariam em uma leitura distraída.

## O arquivo que não veio

O pior caso não gera aviso: o parceiro esqueceu, e **nada** acontece. Um agendamento às 7h pergunta: "chegou algo de cada parceiro hoje?". Se não, avisa a Bia, e manda um e-mail ao contato do parceiro. Sem isso, a falta aparece na quinta-feira, pelo telefone.

## Quanto custa

```text um mês
Transfer Family, endereço SFTP ligado   730 horas  US$    219,00
Transfer Family, arquivos                    2 GB  US$      0,08
Lambda, tempo (ARM)                    3.000 GB-s  US$      0,04
S3 Standard, guardar                         5 GB  US$      0,20
CloudWatch Logs, receber                     1 GB  US$      0,90
----------------------------------------------------------------
Total do mês                                       US$    220,22
```

O servidor de SFTP é cobrado **por hora ligado**, mesmo sem arquivo nenhum. Um servidor atende todos os parceiros, então nunca crie um para cada. Com um parceiro só e poucos arquivos, pergunte se ele aceita outra forma: um [link assinado do S3](/conceitos/links-temporarios-presigned-urls-no-s3) custa centavos. Preços de janeiro de 2027.

## Parceiro novo

1. Ele manda a chave pública e os endereços da rede dele.
2. Entram no Terraform: duas linhas.
3. Ele envia um arquivo de teste, e lê a resposta.
4. Combinam a hora limite e o contato de quem resolve.

## O que foi testado

Os seis arquivos rodaram com S3 e DynamoDB em um emulador. O servidor SFTP só foi planejado pelo Terraform, com dez recursos.

> [!atencao] O arquivo ainda está chegando
>
> Alguns programas gravam aos pedaços. Com o Transfer Family, o objeto aparece no S3 quando o envio termina. Mas, se a conexão cair no meio, pode sobrar um arquivo parcial. É a linha TOTAL que protege você, e não a sorte.
