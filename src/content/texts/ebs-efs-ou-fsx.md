> [!definicao]
>
> A AWS tem três jeitos de guardar bytes. **Bloco** é um disco, e pertence a uma máquina: EBS. **Arquivo** é uma pasta de rede, dividida por várias: EFS e FSx. **Objeto** é um depósito de arquivos inteiros, pedidos pelo nome: S3. Esta página ajuda a escolher sem decorar catálogo.

> [!analogia] Mochila, armário e depósito
>
> A **mochila** está nas suas costas: rápida, e só sua. O **armário da sala** é de toda a turma: qualquer um abre, e é preciso andar até ele. O **depósito da escola** guarda tudo, de todos os anos. Você pede pelo número e recebe a caixa fechada. Ninguém escreve no caderno **dentro** do depósito.

```animacao
mochila-e-armario-aws
```

## A tabela

| | [EBS](/conceitos/tipos-de-volume-do-ebs) | [EFS](/conceitos/efs-um-disco-para-varios-servidores) | [FSx](/conceitos/fsx-para-windows-lustre-ontap-e-openzfs) | [S3](/conceitos/amazon-s3) |
| --- | --- | --- | --- | --- |
| Aparece como | disco | pasta | pasta | endereço na internet |
| Quantos usam | uma máquina | milhares | milhares | sem limite prático |
| Alcance | uma zona | a região | uma ou duas zonas | a região, e a internet |
| Demora | menos de 1 ms a poucos ms | de 1 ms para cima | menos de 1 ms | dezenas de ms |
| Mudar um byte no meio | sim | sim | sim | não: troca o objeto |
| Tamanho | você contrata | cresce sozinho | você contrata | cresce sozinho |
| Paga por | GB contratado | GB guardado, mais o uso | GB e vazão contratados | GB guardado, mais pedidos |

Fora da tabela está o [instance store](/conceitos/instance-store), que é rascunho.

## As perguntas, em ordem

```ramos
Comece por cima e pare na primeira que servir
É um arquivo inteiro, que o meu código envia e lê? -> S3
É o disco do sistema, ou de um banco de dados? -> EBS
Vários Linux precisam da mesma pasta? -> EFS
É Windows, NetApp, ZFS ou supercomputação? -> FSx
Os dados estão no S3, e o programa só sabe ler pasta? -> S3 Files
É temporário, e pode sumir? -> Instance store
```

O [S3 Files](/conceitos/s3-files-o-bucket-como-pasta-de-rede) é o mais novo da lista: mostra um bucket como pasta.

## A conta de 200 GB

O cenário: 200 GB de arquivos de clientes, lidos por dois servidores.

```text EBS: um disco em cada servidor, com 30% de folga
Disco EBS gp3  520 GB  US$     79,04
------------------------------------
Total do mês           US$     79,04
```

```text EFS: uma pasta só, com 160 GB já frios
EFS Standard         40 GB  US$     22,80
EFS de acesso raro  160 GB  US$      7,04
-----------------------------------------
Total do mês                US$     29,84
```

```text S3: um bucket
S3 Standard, guardar                200 GB  US$      8,10
S3, envios e listagens       50.000 envios  US$      0,35
S3, leituras            1.000.000 leituras  US$      0,56
---------------------------------------------------------
Total do mês                                US$      9,01
```

Preços de São Paulo em 1º de janeiro de 2027. No EFS falta o valor por GB movimentado, que depende do uso. Repare que o EBS é o mais caro **neste** caso, embora o GB dele custe menos que o do EFS comum: são duas cópias, com folga. E ainda falta escrever o programa que mantém as duas iguais.

## Três enganos comuns

**"Vou pôr o banco no EFS para ter cópia em três zonas."** O banco fica lento e pode se corromper. Alta disponibilidade de banco se compra pronta: [Multi-AZ no RDS](/conceitos/multi-az-e-replicas-de-leitura-no-rds).

**"Vou pôr as fotos no EBS, é mais rápido."** O navegador do cliente não sente a diferença de 20 ms, e você ganhou um disco para encher, copiar e aumentar. Fotos vão para o S3, com o [CloudFront](/conceitos/amazon-cloudfront) na frente.

**"S3 é um disco barato."** O S3 não abre arquivo, não acrescenta uma linha no fim e não renomeia pasta. Um programa que grava um log linha a linha direto no S3 cria um objeto por linha, e paga por cada um.

## Combinar é o normal

```arvore
quitanda
├── ec2
│   ├── ebs-gp3 # sistema e programa
│   └── instance-store # miniaturas em preparo
├── rds # o banco, no disco dele
├── efs # a pasta do sistema antigo de notas
└── s3
    ├── fotos # entregues pelo CloudFront
    └── backups # snapshots e exportações
```

Cada um no que faz bem. A dúvida costuma ser só entre EFS e S3, e a resposta é: se o **código é seu**, S3.

## Mudar depois

| De | Para | Como |
| --- | --- | --- |
| EBS | EFS ou FSx | [DataSync](/conceitos/copiar-arquivos-em-grande-volume-com-datasync) ou `rsync`, e troca do ponto de montagem |
| EFS | S3 | DataSync, e mudança no código |
| EBS em outra zona | EBS | [snapshot](/conceitos/snapshots-do-ebs) |
| Disco próprio | S3 | `aws s3 sync` |

Trocar o lugar dos bytes é a parte curta. A longa é o código que supõe uma pasta. Por isso vale esconder "guardar arquivo" atrás de uma função sua desde o começo.

> [!atencao] A cópia não vem de brinde
>
> EBS, EFS e FSx **não** substituem backup. Três zonas protegem contra disco queimado, e não contra um `rm` na pasta errada nem contra [sequestro de dados](/conceitos/backup-a-prova-de-sequestro-de-dados-na-aws). Cada um deles precisa de uma regra no [AWS Backup](/conceitos/aws-backup).
