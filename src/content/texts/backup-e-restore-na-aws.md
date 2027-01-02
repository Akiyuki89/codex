> [!definicao]
>
> **Backup & Restore** é a estratégia em que a segunda região guarda apenas **cópias**: dos bancos, dos arquivos e das receitas para montar o sistema. No dia do desastre, você constrói tudo do zero e carrega as cópias.

> [!analogia] A caixa na casa da irmã
>
> A Jandira deixou na casa da irmã, em outra cidade, uma **caixa**: o caderno de receitas, a lista de fornecedores e uma cópia do fiado. Não tem fogão lá, nem freguês. Se a quitanda pegar fogo, ela aluga um ponto, compra um fogão e abre a caixa. Leva uns dias. Sem a caixa, levaria a vida.

```animacao
caixa-na-casa-da-irma-aws
```

## O que vai na caixa

| Item | Como chega lá | Se faltar |
|---|---|---|
| Banco | [cópia dos backups](/conceitos/aws-backup) para outra região, e de preferência outra conta | não há o que restaurar |
| Arquivos | [replicação do S3](/conceitos/dados-em-duas-regioes-na-aws) | fotos e notas somem |
| Imagens dos programas | replicação do ECR | será preciso compilar tudo, no meio da crise |
| Receita da infraestrutura | Terraform ou CloudFormation em um repositório **fora da AWS** | alguém refaz 300 cliques de memória |
| Segredos e chaves | réplica do segredo e chave multi-região | o sistema sobe e não entra no banco |
| Certificado e DNS | certificado já emitido na outra região | mais uma espera na pior hora |

Repare que só as duas primeiras linhas são "dados". As outras quatro são o que transforma dados em um sistema.

## O caminho da volta

**No dia**

```fluxo
Decidir | passou do prazo combinado; não há previsão de volta
Aplicar a infraestrutura | rede, balanceador, permissões, cluster
Restaurar o banco | o passo mais demorado
Subir os programas | com as imagens já replicadas
Conferir | um pedido de ponta a ponta, antes de abrir a porta
Trocar o DNS | os clientes começam a chegar
```

O banco e a infraestrutura podem andar **ao mesmo tempo**. Quem faz em fila perde uma hora à toa.

## Por que restaurar demora

Um snapshot do RDS fica "disponível" em minutos, e isso engana. Os dados ainda estão no S3 e vêm **sob demanda**: a primeira leitura de cada pedaço é lenta. A AWS chama isso de *lazy loading*. Na prática, o banco responde e o site se arrasta. Para as tabelas mais usadas, leia tudo uma vez (um `SELECT` que percorre a tabela) antes de abrir a porta.

Há uma diferença útil: ao restaurar para **um ponto no tempo**, o RDS com disco `gp3` enche o volume sozinho, a até 4 TiB por hora. Confira o seu caso no [artigo de restauração do RDS](/conceitos/backups-e-restauracao-no-rds).

## Copiar o banco para outra região

```bash
aws rds start-db-instance-automated-backups-replication --region us-east-1 \
  --source-db-instance-arn arn:aws:rds:sa-east-1:123456789012:db:quitanda \
  --backup-retention-period 7 \
  --kms-key-id alias/quitanda-copia
```

O pedido é feito na região de **destino**. A partir daí, os snapshots e o diário de mudanças vão junto, e você pode voltar a qualquer minuto dos últimos 7 dias, do outro lado. O comando foi conferido com a definição da API, e não executado.

## Quanto custa

Um banco de 100 GB e 200 GB de arquivos, com 30 GB de novidades por mês:

```text um mês, com preços de São Paulo
cópia do banco      100 GB  US$      9,50
cópia dos arquivos  200 GB  US$      8,10
travessia            30 GB  US$      4,14
imagens               5 GB  US$      0,50
-----------------------------------------
Total do mês                US$     22,24
```

Mais o que você gastar no dia: a segunda região liga, e a conta dela começa.

## Quando serve e quando não

```ramos
Backup & Restore é suficiente?
Meio dia parado é ruim, mas não quebra a empresa -> sim
Sistema interno, com papel e planilha como plano B -> sim
O contrato fala em 15 minutos -> não: veja a reserva morna
O banco tem 8 TB -> meça antes; restaurar pode levar um dia
```

Mesmo quem usa uma estratégia mais cara **precisa desta também**. As réplicas copiam o estrago junto com os dados, e só uma cópia antiga desfaz um `DELETE`.

> [!atencao] A caixa sem receita
>
> O backup está lá, perfeito, e ninguém sabe montar a rede, as regras e os papéis. A infraestrutura foi feita à mão, anos atrás, por alguém que já saiu. Uma vez por semestre, crie o ambiente inteiro em uma região vazia usando apenas o que está no repositório. O que faltar vira código naquele dia.
