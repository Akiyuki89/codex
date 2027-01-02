> [!definicao]
>
> **IOPS** é quantas operações de leitura e gravação o disco faz por segundo. **Vazão** (*throughput*) é quantos megabytes passam por segundo. Um disco pode ter sobra em um e estar esgotado no outro. Saber qual dos dois trava o seu sistema evita pagar pelo lado errado.

> [!analogia] Os pães e o saco de farinha
>
> Entregar 300 pãezinhos, um em cada casa, são **300 viagens** com quase nada nas mãos. Levar um saco de 50 quilos a uma casa é **uma viagem**, pesada. O entregador rápido nas escadas não é o que aguenta peso. Banco de dados é pãozinho. Vídeo e backup são saco de farinha.

```animacao
paes-e-saco-de-farinha-aws
```

## A conta que liga os dois

```text Vazão
vazão = operações por segundo × tamanho de cada operação
```

Um gp3 comum tem **3.000 IOPS** e **125 MiB/s**. Qual acaba primeiro depende do tamanho:

```py limite.py
IOPS, VAZAO = 3000, 125                       # gp3 sem nada a mais

print("cada leitura   operações/s   MiB/s   quem trava")
for kib in (4, 16, 32, 64, 256):
    pelo_iops = IOPS * kib / 1024
    vazao = min(pelo_iops, VAZAO)
    quem = "IOPS" if pelo_iops < VAZAO else "vazão"
    print(f"{kib:>8} KiB   {vazao * 1024 / kib:>11.0f}   {vazao:>5.0f}   {quem}")
```

O resultado:

```text saída
cada leitura   operações/s   MiB/s   quem trava
       4 KiB          3000      12   IOPS
      16 KiB          3000      47   IOPS
      32 KiB          3000      94   IOPS
      64 KiB          2000     125   vazão
     256 KiB           500     125   vazão
```

Perto de **43 KiB** por operação os dois limites se encontram. Abaixo disso, comprar vazão não muda nada. Acima, comprar IOPS não muda nada. O PostgreSQL lê de 8 em 8 KiB, e o MySQL, de 16 em 16.

Uma operação de SSD conta até 256 KiB. Leitura maior é dividida, e leituras pequenas **em sequência** são juntadas em uma só.

## Medir

Este programa lê um arquivo direto do disco, pulando a memória do sistema (`O_DIRECT`), primeiro em pedaços pequenos e espalhados, depois em pedaços grandes:

```py medir.py
import mmap, os, random, time

TAMANHO = 128 * 1024 * 1024
with open("teste.bin", "wb") as f:
    f.write(os.urandom(1024 * 1024) * 128)
    f.flush(); os.fsync(f.fileno())

def medir(nome, bloco, sorteado, segundos=2):
    fd = os.open("teste.bin", os.O_RDONLY | os.O_DIRECT)
    area = mmap.mmap(-1, bloco)               # memória alinhada, exigida pelo O_DIRECT
    feitas, lugar, fim = 0, 0, time.perf_counter() + segundos
    while time.perf_counter() < fim:
        lugar = random.randrange(TAMANHO // bloco) if sorteado else (lugar + 1) % (TAMANHO // bloco)
        os.preadv(fd, [area], lugar * bloco)
        feitas += 1
    os.close(fd)
    print(f"{nome}: {feitas / segundos:>6.0f} operações/s, {feitas * bloco / segundos / 2**20:>5.0f} MiB/s")

medir("16 KiB, espalhado ", 16 * 1024, True)
medir("1 MiB, em sequência", 1024 * 1024, False)
```

```text Um SSD de computador comum
16 KiB, espalhado :   3356 operações/s,    52 MiB/s
1 MiB, em sequência:   1601 operações/s,  1601 MiB/s
```

Os números são **deste** computador, e não da AWS. Servem para ver o formato: muitas operações com poucos megabytes, ou o contrário. E há um detalhe honesto aqui: o programa faz **uma leitura por vez**. Um disco de rede mostra o que vale só com várias ao mesmo tempo.

Por isso, na máquina de verdade, use o **fio**, que é a ferramenta do ramo:

```bash
sudo dnf install -y fio
fio --name=banco --filename=/dados/teste --size=2G --direct=1 --ioengine=libaio \
    --rw=randread --bs=16k --iodepth=32 --runtime=60 --time_based --group_reporting
```

`--iodepth=32` mantém 32 pedidos na fila. Rode por um minuto ou mais, em um volume já [inicializado](/conceitos/snapshots-do-ebs), e apague o arquivo depois. Não rode no disco de produção em horário de movimento.

## O teto da instância

O disco se liga à máquina pela rede, e cada tamanho de máquina tem a **própria** mangueira:

```bash
aws ec2 describe-instance-types \
  --instance-types t4g.micro m7g.large m7g.4xlarge --output table \
  --query 'sort_by(InstanceTypes,&EbsInfo.EbsOptimizedInfo.BaselineIops)[].{tipo:InstanceType,
    IOPS_sempre:EbsInfo.EbsOptimizedInfo.BaselineIops,
    IOPS_no_pico:EbsInfo.EbsOptimizedInfo.MaximumIops,
    MB_s_sempre:EbsInfo.EbsOptimizedInfo.BaselineThroughputInMBps}'
```

```text saída
---------------------------------------------------------------
|                    DescribeInstanceTypes                    |
+---------------+--------------+--------------+---------------+
| IOPS_no_pico  | IOPS_sempre  | MB_s_sempre  |     tipo      |
+---------------+--------------+--------------+---------------+
|  11800        |  500         |  10.875      |  t4g.micro    |
|  40000        |  3600        |  78.75       |  m7g.large    |
|  40000        |  20000       |  625.0       |  m7g.4xlarge  |
+---------------+--------------+--------------+---------------+
```

Leia a primeira linha com calma. A `t4g.micro` sustenta **500** IOPS. O pico vale por cerca de 30 minutos ao dia nas máquinas pequenas. Um gp3 de 3.000 IOPS nela vai parecer lento, e trocar o disco por um de 10.000 não muda nada. A tabela é a descrição oficial dos tipos, lida por um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

Vale o **menor** dos dois limites. E, com vários volumes, o teto da máquina é dividido entre eles.

## Achar o culpado

| Sinal no CloudWatch | O que quer dizer |
| --- | --- |
| `VolumeQueueLength` alta e sem descer | há mais pedidos do que o disco entrega |
| `VolumeReadOps` + `VolumeWriteOps`, divididos pelos segundos, perto do contratado | bateu no IOPS |
| `VolumeReadBytes` + `VolumeWriteBytes` perto do contratado | bateu na vazão |
| `BurstBalance` chegando a zero, em gp2, st1 e sc1 | acabou o crédito; o disco caiu ao ritmo básico |
| `EBSIOBalance%` ou `EBSByteBalance%` da instância em queda | quem bateu foi a **máquina** |

Dentro do Linux, `iostat -x 1` mostra o mesmo na hora: `r/s` e `w/s` são as operações, e `r_await` e `w_await`, a espera em milésimos.

## Antes de comprar mais disco

```ramos
O banco está lendo muito do disco. Por quê?
Uma consulta varre a tabela inteira -> Crie um índice: corta 99% das leituras
Os dados quentes não cabem na memória -> Mais memória costuma render mais que mais IOPS
Gravações pequenas, uma a uma -> Junte em transações maiores
Nada disso, o volume é mesmo alto -> Aumente o que bateu no limite, e só ele
```

Um índice que faltava é a causa mais comum, e a mais barata de resolver. Comece por [achar as consultas lentas](/conceitos/ajustar-parametros-e-achar-consultas-lentas-no-rds).

> [!atencao] Número alto na caixa, latência alta na prática
>
> "80.000 IOPS" só existe com dezenas de pedidos ao mesmo tempo. Um programa que lê, espera e lê de novo depende da **latência**. Com 1 ms por leitura, são no máximo 1.000 por segundo, em qualquer disco. Para esse programa, a saída é ler em paralelo ou usar [io2](/conceitos/tipos-de-volume-do-ebs), que responde em menos de meio milésimo, em média.
