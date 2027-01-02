> [!definicao]
>
> O código da API tem acesso a todos os clientes. Se alguém esquece um filtro, ela devolve tudo. O **IAM** pode ser a segunda trava: para cada cliente, a API pede uma **credencial temporária** que só alcança os dados dele. O erro no código vira `AccessDenied`, e não vazamento.

> [!analogia] A chave do camareiro
>
> O camareiro não anda com a chave-mestra. Na recepção, ele pega o **cartão do 304**, que abre o 304 e vale por uma hora. Se ele errar o corredor e tentar o 305, a porta não abre. O engano continua existindo, e deixa de ter consequência.

```animacao
cartao-do-304-aws
```

## As peças

**Em cada chamada**

```fluxo
Token | a API lê a empresa, já conferida
AssumeRole | pede ao STS o papel "dados", com a etiqueta empresa=sol
Credencial | vale 15 minutos, e carrega a etiqueta
Acesso | o S3 e o DynamoDB comparam a etiqueta com o endereço pedido
```

## Uma política para todos

O nome do cliente não aparece. No lugar dele, há uma **variável**, trocada na hora pela etiqueta da sessão:

```json por-cliente.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ArquivosDaPropriaPasta",
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::quitanda-arquivos/${aws:PrincipalTag/empresa}/*"
    },
    {
      "Sid": "LinhasDaPropriaEmpresa",
      "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:Query", "dynamodb:PutItem", "dynamodb:UpdateItem"],
      "Resource": "arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos",
      "Condition": {
        "ForAllValues:StringEquals": {
          "dynamodb:LeadingKeys": ["${aws:PrincipalTag/empresa}"]
        }
      }
    }
  ]
}
```

`dynamodb:LeadingKeys` é a **chave de partição** do que foi pedido. Por isso, a empresa precisa ser a chave de partição, ou o começo dela.

## Conferindo

O emulador não avalia essas variáveis. A prova usa a calculadora do artigo [como a AWS decide](/conceitos/como-a-aws-decide-permitir-ou-negar), que segue a regra da documentação:

```bash
SOL="--identidade por-cliente.json --contexto aws:PrincipalTag/empresa=sol"
A=arn:aws:s3:::quitanda-arquivos
T=arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos
python3 decide.py s3:GetObject $A/sol/nota-7.pdf $SOL
python3 decide.py s3:GetObject $A/lua/nota-9.pdf $SOL
python3 decide.py dynamodb:Query $T $SOL --contexto dynamodb:LeadingKeys=sol
python3 decide.py dynamodb:Query $T $SOL --contexto dynamodb:LeadingKeys=lua
python3 decide.py dynamodb:Scan $T $SOL
python3 decide.py s3:GetObject $A/sol/nota-7.pdf --identidade por-cliente.json
```

```text saída
PERMITIDO  s3:GetObject em arn:aws:s3:::quitanda-arquivos/sol/nota-7.pdf
NEGADO     s3:GetObject em arn:aws:s3:::quitanda-arquivos/lua/nota-9.pdf
           ninguém permitiu (negação implícita)
PERMITIDO  dynamodb:Query em arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos
NEGADO     dynamodb:Query em arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos
           ninguém permitiu (negação implícita)
NEGADO     dynamodb:Scan em arn:aws:dynamodb:sa-east-1:123456789012:table/pedidos
           ninguém permitiu (negação implícita)
NEGADO     s3:GetObject em arn:aws:s3:::quitanda-arquivos/sol/nota-7.pdf
           ninguém permitiu (negação implícita)
```

As duas últimas linhas importam. O `Scan` lê a tabela inteira, e não está na lista. E uma sessão **sem etiqueta** não alcança nada: a variável não tem com o que ser trocada.

## Cuidado com o ForAllValues

Ele quer dizer "todos os valores enviados precisam bater". Se **nenhum** for enviado, a frase vale. É assim que a documentação define, e é o furo clássico: um `Scan` não manda chave. Por isso, liste as ações uma a uma, e nunca escreva `dynamodb:*` com essa condição.

## Pedir a credencial

```js credencial.mjs
import { STSClient, AssumeRoleCommand } from "@aws-sdk/client-sts";

const sts = new STSClient({});
const guardadas = new Map();

export async function credencialDe(empresa) {
  const g = guardadas.get(empresa);
  if (g && g.Expiration - Date.now() > 5 * 60_000) return g;
  const { Credentials } = await sts.send(new AssumeRoleCommand({
    RoleArn: process.env.PAPEL_DADOS,
    RoleSessionName: `api-${empresa}`,
    DurationSeconds: 900,
    Tags: [{ Key: "empresa", Value: empresa }],
  }));
  guardadas.set(empresa, Credentials);
  return Credentials;
}
```

A reserva em memória é necessária. Sem ela, cada chamada faz uma ida ao STS, soma atraso, e em um dia cheio esbarra no limite de chamadas dele. A chave do mapa é a empresa, e um erro ali entregaria a credencial de outro: teste esse pedaço.

O papel `dados` precisa aceitar a API na política de confiança com **duas** ações: `sts:AssumeRole` e `sts:TagSession`. Sem a segunda, o pedido com etiqueta é negado.

## Até onde isso vai

| Onde | Funciona? |
|---|---|
| DynamoDB | sim, pela chave de partição |
| S3 | sim, pela pasta |
| SQS, SNS, Secrets Manager | sim, com um recurso por cliente ou etiqueta no recurso |
| Dentro do PostgreSQL | não: o IAM só decide quem entra; use [regra por linha](/conceitos/saas-na-aws-dados-separados-no-mesmo-banco) |
| OpenSearch, Valkey | em geral não por linha; separe por índice, prefixo e usuário |

## Vale o trabalho?

```ramos
Quem seria atingido por um vazamento?
Dados de saúde, dinheiro ou contratos -> sim, desde o começo
Dezenas de pessoas mexendo no código -> sim; alguém vai esquecer um filtro
Ferramenta interna de uma empresa só -> o filtro e um teste resolvem
```

> [!atencao] Política por cliente não escala
>
> Criar um papel para cada cliente parece mais claro. Com mil clientes, você esbarra na cota de papéis da conta, e cada mudança vira mil mudanças. A etiqueta existe para haver **uma** política, revisada uma vez.
