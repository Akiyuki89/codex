> [!definicao]
>
> O **Aurora Global Database** mantém uma cópia viva do banco em outras [regiões](/conceitos/regioes-da-aws). Uma região é a **principal** e grava. As demais leem, com atraso em geral **menor que um segundo**. Se a principal sair do ar, uma das outras assume.

> [!analogia] O jornal impresso em duas cidades
>
> A redação fica em São Paulo, e a página pronta vai por cabo para uma gráfica em Recife. O leitor de lá compra o jornal na esquina, sem esperar caminhão. Mas a notícia só se escreve na **redação**. Se ela pegar fogo, Recife tem a edição até a última página que **chegou pelo cabo**.

```animacao
jornal-em-duas-cidades-aws
```

## Para que serve

| Uso | Exemplo |
|---|---|
| Ler perto | a loja abre em Portugal e lê de Frankfurt em poucos milissegundos |
| Sobreviver à queda da região | São Paulo sai do ar, e a Virgínia assume |

A cópia é feita pela camada de **disco**, com equipamento separado. A máquina que atende os clientes não gasta força com isso. Por isso o atraso é pequeno mesmo com muito movimento.

## Montar

```bash global.sh
aws rds create-global-cluster --global-cluster-identifier quitanda-mundo \
  --engine aurora-postgresql --engine-version 17.5 > /dev/null

aws rds create-db-cluster --db-cluster-identifier loja-sp --global-cluster-identifier quitanda-mundo \
  --engine aurora-postgresql --engine-version 17.5 \
  --master-username dona --master-user-password "$SENHA" > /dev/null

aws rds create-db-cluster --region us-east-1 --db-cluster-identifier loja-virginia \
  --global-cluster-identifier quitanda-mundo \
  --engine aurora-postgresql --engine-version 17.5 > /dev/null
```

Depois, crie ao menos uma máquina em cada lado com `create-db-instance`. A segunda região não recebe usuário nem senha: herda tudo. O exemplo é para a sua conta.

Dá para criar o segundo lado **sem máquina nenhuma**, só com o disco. Paga-se o armazenamento e a cópia. No desastre, liga-se a máquina, e isso acrescenta minutos à volta.

## Trocar de região

```ramos
A região principal está saudável?
Sim, é manutenção ou ensaio -> switchover: espera a cópia alcançar e troca, sem perder nada
Não, ela caiu -> failover: a outra assume com o que recebeu; segundos podem faltar
```

```bash ensaio, com tudo saudável
aws rds switchover-global-cluster --global-cluster-identifier quitanda-mundo \
  --target-db-cluster-identifier arn:aws:rds:us-east-1:123456789012:cluster:loja-virginia
```

```bash emergência, aceitando perder o que não chegou
aws rds failover-global-cluster --global-cluster-identifier quitanda-mundo \
  --target-db-cluster-identifier arn:aws:rds:us-east-1:123456789012:cluster:loja-virginia \
  --allow-data-loss
```

O nome do último parâmetro é proposital: alguém precisa assumir a decisão. A documentação fala em **minutos** para voltar a funcionar e em **segundos** de dados em risco. Nada disso é automático: o [Route 53](/conceitos/amazon-route-53), a aplicação e as pessoas precisam de um [ensaio](/conceitos/testar-a-restauracao-na-aws).

Existe um endereço global de gravação, que acompanha a região principal depois da troca. Use-o na aplicação em vez do endereço regional.

## Gravar a partir da outra região

Com o **write forwarding** ligado, um `INSERT` feito em Frankfurt viaja até São Paulo, é gravado lá e volta. O código não precisa de dois endereços. A viagem existe, e cada gravação paga a [distância](/conceitos/latencia-entre-regioes-e-azs-na-aws): bom para quem lê muito e grava pouco.

Você escolhe o que fazer com a leitura logo depois: aceitar o atraso, garantir que **a sua sessão** veja o que acabou de gravar, ou esperar o banco todo ficar em dia.

## Quanto custa

Cada região tem máquinas e disco próprios, e as gravações copiadas são cobradas à parte. Uma estimativa só com o que temos na calculadora, usando preço de São Paulo nos dois lados:

```text Duas regiões, uma máquina em cada, 100 GB
uma máquina por região    1.460 horas  US$    640,71
disco nos dois lados           200 GB  US$     38,00
cópia, 30 GB de mudanças        30 GB  US$      4,14
----------------------------------------------------
Total do mês                           US$    682,85
```

Faltam as operações de disco e a cobrança por gravação replicada. Na Virgínia, a máquina custa menos que em São Paulo.

## Quando não usar

- O risco é uma **zona** cair, e não a região: o Aurora comum já cobre.
- Dá para ficar algumas horas fora: [copiar backups para outra região](/conceitos/backup-e-restore-na-aws) custa uma fração.
- As duas regiões precisam **gravar** ao mesmo tempo: veja o [Aurora DSQL](/conceitos/aurora-dsql) ou as [tabelas globais](/conceitos/tabelas-globais-no-dynamodb).
- Os dados não podem sair do país: confira a lei antes de escolher a segunda região.

> [!atencao] O banco trocou e o sistema não
>
> A equipe ensaia a troca do banco e esquece o resto: filas, arquivos no S3, segredos e funções continuam na região que caiu. Um banco vivo sem aplicação não vende nada. Ensaie o **sistema inteiro**, com a [troca de região](/conceitos/duas-regioes-na-aws-ensaiar-a-troca-de-regiao).
