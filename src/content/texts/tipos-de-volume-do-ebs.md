> [!definicao]
>
> O **Amazon EBS** (*Elastic Block Store*) é o **disco** de uma instância [EC2](/conceitos/criar-a-primeira-instancia-no-ec2). Cada disco se chama **volume**. Ele fica em outro equipamento, ligado pela rede interna, e por isso **continua existindo** quando a máquina para. Há vários tipos, que mudam a velocidade e o preço.

> [!analogia] As torneiras da casa
>
> A água é a mesma na pia, no chuveiro e na mangueira do quintal. Muda **quanto sai por vez** e quão rápido ela responde ao abrir. Ninguém enche a piscina pela torneira do filtro, nem instala uma mangueira de bombeiro para lavar copo. A casa comum vive bem com **um tipo só**, e paga caro quem escolhe pela maior.

```animacao
torneiras-da-casa-aws
```

## Duas medidas

- **IOPS**: quantas leituras e gravações por segundo. Importa para banco de dados, que pega pedacinhos espalhados.
- **Vazão**: quantos MB por segundo. Importa para arquivo grande lido em sequência.

A relação entre as duas está em [IOPS e vazão](/conceitos/iops-e-vazao-do-ebs).

## Os tipos

| Tipo | Como é | Até | Para quê |
| --- | --- | --- | --- |
| **gp3** | SSD comum; 3.000 IOPS e 125 MiB/s incluídos | 80.000 IOPS, 2.000 MiB/s, 64 TiB | quase tudo |
| **gp3a** | SSD que cobra só o **usado**; desempenho à parte | os mesmos do gp3 | disco grande com muita folga |
| **gp2** | geração anterior; o desempenho cresce com o tamanho | 16.000 IOPS, 16 TiB | nada novo: migre |
| **io2** e **io2a** | SSD de alto desempenho, 99,999% de durabilidade | 256.000 IOPS, 4.000 MiB/s, 64 TiB | banco exigente |
| **st1** | disco magnético para leitura em sequência | 500 MiB/s, 16 TiB | logs e dados em massa |
| **sc1** | magnético para dado frio | 250 MiB/s, 16 TiB | arquivo que quase não se lê |

O `a` de gp3a e io2a é de *adaptive*. Você escolhe o tamanho máximo, e a conta acompanha o que está gravado. Apagou, e o sistema avisou o disco (isso se chama *TRIM*), a conta **desce**. Em troca, IOPS e vazão são cobrados desde o primeiro. A recomendação da AWS:

```ramos
Qual é o tamanho do volume?
Menos de 250 GiB -> gp3
Mais de 1,5 TiB -> gp3a
Tem mais de 250 GiB sobrando quase sempre -> gp3a
O resto -> gp3
```

st1 e sc1 não servem de disco de sistema, e o mínimo deles é 125 GiB.

## gp2 em 2027

Muito tutorial ainda cria gp2. Nele, o desempenho vem do tamanho: 3 IOPS por GiB. Por isso se via gente criando 1 TB para guardar 50 GB. No gp3, são duas escolhas separadas. E ele custa menos:

```text 500 GB por um mês, em gp2
Disco EBS gp2  500 GB  US$     95,00
------------------------------------
Total do mês           US$     95,00
```

```text Os mesmos 500 GB em gp3
Disco EBS gp3  500 GB  US$     76,00
------------------------------------
Total do mês           US$     76,00
```

Preços de São Paulo em 1º de janeiro de 2027. No gp3, IOPS acima de 3.000 e vazão acima de 125 MiB/s são cobrados à parte; veja os valores na página de preços do EBS. A troca se faz [com o disco em uso](/conceitos/aumentar-um-volume-do-ebs-sem-parar).

## Criar e ligar

```bash criar.sh
V=$(aws ec2 create-volume --availability-zone sa-east-1a \
  --size 100 --volume-type gp3 --encrypted \
  --tag-specifications 'ResourceType=volume,Tags=[{Key=Name,Value=quitanda-dados}]' \
  --query VolumeId --output text)

aws ec2 describe-volumes --volume-ids $V --output table \
  --query 'Volumes[].{zona:AvailabilityZone,tamanho:Size,tipo:VolumeType,iops:Iops,estado:State}'
```

```text saída
--------------------------------------------------------
|                    DescribeVolumes                   |
+-----------+-------+----------+-------+---------------+
|  estado   | iops  | tamanho  | tipo  |     zona      |
+-----------+-------+----------+-------+---------------+
|  available|  3000 |  100     |  gp3  |  sa-east-1a   |
+-----------+-------+----------+-------+---------------+
```

A resposta é de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): há uma ficha, e não um disco. Na sua conta, ligue o volume e prepare-o dentro da máquina:

```bash
aws ec2 attach-volume --volume-id $V --instance-id i-0abc… --device /dev/sdf

# dentro da instância
lsblk                                   # apareceu como nvme1n1
sudo mkfs -t xfs /dev/nvme1n1           # só na PRIMEIRA vez: isto apaga tudo
sudo mkdir -p /dados && sudo mount /dev/nvme1n1 /dados
```

Para montar sozinho ao ligar, ponha no `/etc/fstab` o **UUID** do disco (`sudo blkid`), com a opção `nofail`. O nome `nvme1n1` pode trocar de número, e sem `nofail` uma máquina sem aquele disco não termina de ligar.

## Três regras que pegam

**O volume mora em uma zona.** Um disco de `sa-east-1a` não liga em uma máquina de `sa-east-1b`. Para mudar, [snapshot](/conceitos/snapshots-do-ebs) e volume novo. Há uma exceção recente: gp3 e io2 podem nascer **Multi-AZ**, com uma cópia em outra zona atualizada a cada gravação. A troca é feita para levar menos de 10 segundos. Custa mais, e cada gravação espera a ida e volta entre as zonas. Só dá para escolher na criação.

**Um volume, uma máquina.** io1 e io2 aceitam ligar em várias ao mesmo tempo, e ainda assim o sistema de arquivos comum **se corrompe** com dois donos. Para dividir arquivos, use [EFS](/conceitos/efs-um-disco-para-varios-servidores).

**O disco não cresce sozinho.** Crie um [alarme de espaço](/conceitos/disco-cheio-e-banco-sem-conexao-na-aws). O CloudWatch não enxerga o espaço livre sem um agente instalado.

## Criptografia

Ligue para a região inteira, uma vez, e não pense mais nisso:

```bash
aws ec2 enable-ebs-encryption-by-default --query EbsEncryptionByDefault
```

```text saída
true
```

Não há cobrança a mais nem perda que se note. Volume antigo sem cifra não se converte no lugar: faça um snapshot, copie com `--encrypted` e crie outro.

> [!atencao] O disco que sobra cobrando
>
> Ao encerrar uma máquina, o disco **principal** vai embora, e os outros ficam, soltos e cobrados. Procure com `aws ec2 describe-volumes --filters Name=status,Values=available`, como na [faxina](/conceitos/apagar-tudo-e-conferir-que-nao-sobrou-custo-na-aws).
