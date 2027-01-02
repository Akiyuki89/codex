> [!definicao]
>
> O **representante confuso** (*confused deputy*) é um intermediário **honesto** que tem poder sobre muitos clientes e acaba usando o poder de um **a pedido de outro**. Na AWS, aparece quando um fornecedor assume papéis nas contas dos clientes. A proteção é um código por cliente: o **external ID**.

> [!analogia] A lavanderia e a retirada
>
> A lavanderia guarda a roupa de duzentas famílias. Alguém liga: "sou o cliente da rua Sete, entregue na rua Nove". A atendente é honesta e **entrega a roupa errada**, porque só perguntou o endereço. Com um **número de comanda** por cliente, o pedido sem a comanda certa é recusado, e ela nem precisa desconfiar de ninguém.

```animacao
comanda-da-lavanderia-aws
```

## Como acontece

A quitanda contrata um serviço de relatório de custos. Ele pede: "crie um papel que confia na **nossa** conta e cole o ARN aqui". Todos os clientes fazem o mesmo.

**Sem o código**

```fluxo
Cliente honesto | Cadastrou o ARN do papel dele
Outro cliente do mesmo fornecedor | Cadastra, no painel dele, o ARN da quitanda
Fornecedor | Assume o papel da quitanda, porque ela confia na conta dele
Resultado | O relatório da quitanda aparece no painel de outra pessoa
```

O fornecedor não foi invadido. O papel da quitanda funcionou como escrito. E ARN **não é segredo**: aparece em mensagem de erro, em documentação, em captura de tela.

## A política de confiança com o código

```json confianca.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "AWS": "arn:aws:iam::210987654321:role/coletor-de-custos" },
    "Action": "sts:AssumeRole",
    "Condition": { "StringEquals": { "sts:ExternalId": "quitanda-7f3a91c2" } }
  }]
}
```

Agora o papel só se abre para quem é da conta do fornecedor **e** traz o código da quitanda. Quando o pedido vem do cadastro de outro cliente, o fornecedor manda o código **daquele** cliente, e a porta não abre.

O coletor do fornecedor tenta com o código de outro cliente, e depois com o certo:

```bash
R=arn:aws:iam::123456789012:role/relatorio-de-custos
aws sts assume-role --role-arn $R --role-session-name coleta --external-id padaria-11b0 --profile coletor
aws sts assume-role --role-arn $R --role-session-name coleta --external-id quitanda-7f3a91c2 \
  --query AssumedRoleUser.Arn --output text --profile coletor
```

```text saída
aws: [ERROR]: An error occurred (AccessDenied) when calling the AssumeRole operation: User: arn:aws:iam::123456789012:user/coletor is not authorized to perform: sts:AssumeRole
arn:aws:sts::123456789012:assumed-role/relatorio-de-custos/coleta
```

## Quem gera o código

O **fornecedor**, um por cliente, e ele não deixa o cliente escolher. Se cada um digitasse o que quisesse, o mal-intencionado digitaria o código do vizinho.

O código não é uma senha. Ele aparece na política e no CloudTrail. O que protege é a **ligação** entre o código e o cadastro, mantida pelo fornecedor.

| | Senha | External ID |
| --- | --- | --- |
| Precisa ser secreto? | Sim | Não |
| Precisa ser único por cliente? | Sim | **Sim** |
| Protege contra | Quem não é o dono | O intermediário atender o cliente errado |

## Quando não precisa

Entre duas contas **suas**, não há intermediário nem outro cliente. O external ID ali só acrescenta um campo para esquecer. Confie no ARN exato do papel, e pronto.

## A versão entre serviços da AWS

O mesmo problema existe quando o intermediário é um **serviço da AWS**. O bucket de logs aceita gravação de `cloudtrail.amazonaws.com`. Só que o CloudTrail trabalha para **todos** os clientes da AWS. Sem outra conferência, a trilha de uma conta qualquer poderia gravar no seu bucket.

```json trecho da política do bucket
"Principal": { "Service": "cloudtrail.amazonaws.com" },
"Action": "s3:PutObject",
"Resource": "arn:aws:s3:::quitanda-auditoria/AWSLogs/123456789012/*",
"Condition": {
  "StringEquals": {
    "aws:SourceArn": "arn:aws:cloudtrail:sa-east-1:123456789012:trail/quitanda"
  }
}
```

| Chave | Diz |
| --- | --- |
| `aws:SourceArn` | Por causa de **qual recurso** o serviço está agindo |
| `aws:SourceAccount` | De **qual conta** |
| `aws:SourceOrgID` | De **qual organização** |

Regra: **todo** `Principal` com `Service` merece uma dessas condições. Vale também na política de confiança dos papéis usados por serviços.

> [!nao] Nem todo serviço manda a chave
>
> Alguns não enviam `aws:SourceArn` em certas operações, e a política certa passa a negar tudo. Teste, e consulte a página do serviço antes de copiar.

> [!atencao] Fornecedor que pede chave de acesso
>
> Se o cadastro pede um usuário do IAM com chave fixa, pergunte pelo papel com external ID. É o padrão do mercado há mais de dez anos. A resposta diz bastante sobre o cuidado dele com o resto.
