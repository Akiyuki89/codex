> [!definicao]
>
> **AWS Storage Gateway** é um programa que roda **dentro da empresa** e traduz: de um lado, pasta de rede, disco ou fita; do outro, armazenamento na AWS. Os sistemas antigos não percebem.

> [!analogia] O armário com o depósito atrás
>
> No escritório há um armário de arquivo comum. Abre-se a gaveta, pega-se a pasta. O que ninguém vê é que o fundo do armário dá para um **depósito enorme**. As pastas da semana ficam na gaveta; as antigas, lá atrás. Pediu uma antiga? O armário demora uns segundos, e ela aparece.

```animacao
armario-com-fundo-falso-aws
```

## Os três

| | S3 File Gateway | Volume Gateway | Tape Gateway |
| --- | --- | --- | --- |
| Aparece como | Pasta de rede (NFS ou SMB) | Disco (iSCSI) | Biblioteca de fitas |
| Guarda em | S3, um arquivo por objeto | Snapshots do EBS | S3 e Glacier |
| Você enxerga os arquivos no S3 | Sim | Não: é um disco fechado | Não: é uma fita |
| Quem usa | Scanner, sistema antigo, exportações | Servidor que só grava em disco | Programa de backup com fitas |

Havia um quarto, o **FSx File Gateway**, para pastas do Windows. Ele fechou para clientes novos em 28 de outubro de 2024.

## Como o de arquivos funciona

**Alguém salva nota.pdf na pasta da rede**

```fluxo
Computador grava em \\gateway\notas | resposta na velocidade da rede local
O arquivo entra no cache do gateway | um disco de verdade, na empresa
O gateway envia ao S3, em segundo plano | quitanda-notas/nota.pdf
Leitura logo depois | sai do cache
Leitura de um arquivo de dois anos atrás | vem do S3, e fica no cache
```

O **cache** é a peça que decide se vai ser bom. Pequeno demais, toda leitura vai à internet. Uma simulação de quem abre arquivos recentes com mais frequência:

```py cache.py
import random
from collections import OrderedDict
random.seed(11)

arquivos = 10_000                                 # de 10 MB cada, 100 GB no total
def pede():                                       # os mais novos são muito mais pedidos
    return int(arquivos * random.random() ** 6)

def acerto(cabe):
    cache, ok = OrderedDict(), 0
    for _ in range(60_000):
        a = pede()
        if a in cache: ok += 1; cache.move_to_end(a)
        else:
            cache[a] = True
            if len(cache) > cabe: cache.popitem(last=False)
    return 100 * ok / 60_000

for gb in (5, 20, 50):
    print(f"cache de {gb:>2} GB para 100 GB de arquivos: {acerto(gb * 100):.0f}% lidos na rede local")
```

```bash
python3 cache.py
```

```text saída
cache de  5 GB para 100 GB de arquivos: 50% lidos na rede local
cache de 20 GB para 100 GB de arquivos: 67% lidos na rede local
cache de 50 GB para 100 GB de arquivos: 81% lidos na rede local
```

Os números dependem de como a sua equipe trabalha. O formato da curva é o que importa: um cache de um quinto dos dados já atende a maior parte.

## Os outros dois por dentro

- **Volume em modo cache**: os dados moram na AWS, e só os usados ficam na empresa.
- **Volume em modo armazenado** (*stored*): o disco inteiro fica na empresa, e a AWS guarda cópias periódicas.
- **Fita**: o programa de backup "grava" e "ejeta" fitas que não existem. Ejetada, a fita vai para o Glacier, que é bem mais barato e leva horas para devolver.

## Onde ele roda

Numa máquina virtual (VMware, Hyper-V, KVM), num servidor físico dedicado, ou no EC2. Pede ao menos 4 processadores virtuais, 16 GB de memória e um disco de cache **separado** do disco do sistema, com 150 GB no mínimo. E um link de ao menos 100 Mbps.

## Quanto custa

Para o de arquivos, cobra-se por GB **gravado**, conforme a região. Os primeiros 100 GB do mês por conta são livres, e há um teto de US$ 125 por gateway por mês. Some o [S3](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3) e, na leitura, a saída de dados da AWS para a empresa. Este último é o que costuma surpreender:

```text Conta do mês
1 TB guardado                         1.000 GB  US$     40,50
300 GB lidos de volta, fora do cache    200 GB  US$     30,00
-------------------------------------------------------------
Total do mês                                    US$     70,50
```

## Cuidados do dia a dia

- **Escreva só por um lado.** Se alguém põe um arquivo direto no bucket, o gateway não sabe. É preciso mandar atualizar (`RefreshCache`).
- **Dois gateways gravando na mesma pasta** se atropelam. Um grava, os outros leem.
- **Renomear uma pasta** com cem mil arquivos copia cem mil objetos no S3. Demora e custa.
- **Internet caída:** grava-se no cache enquanto houver espaço. Leitura do que não está nele falha.

```ramos
Qual dos três?
O sistema grava arquivos numa pasta -> S3 File Gateway
O sistema exige um disco, e não uma pasta -> Volume Gateway
O programa de backup só conhece fitas -> Tape Gateway
Os servidores já estão na AWS -> Nenhum. Use EFS, FSx ou S3 Files
É só copiar uma vez -> DataSync
```

> [!nao] Alarmes que importam
>
> `CachePercentDirty` é o que está no cache e ainda não chegou ao S3. Se fica acima de 80%, o link não dá conta, e perder aquela máquina é perder dados.

> [!atencao] O cache não é descartável
>
> Quem formata a máquina do gateway com envio pendente perde o que só existia ali. Antes de mexer nela, espere `CachePercentDirty` chegar a zero.
