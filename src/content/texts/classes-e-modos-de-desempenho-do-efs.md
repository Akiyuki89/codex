> [!definicao]
>
> O [EFS](/conceitos/efs-um-disco-para-varios-servidores) tem dois grupos de escolhas. As **classes de armazenamento** decidem quanto custa guardar e quanto demora o primeiro byte. O **modo de vazão** decide quanto dá para ler e gravar por segundo, e como isso é cobrado. Errar aqui é a causa de quase toda conta alta e quase todo "EFS lento".

> [!analogia] As roupas de inverno
>
> No verão, o casaco ocupa o melhor lugar do armário. Você o põe no **alto**, e depois, em um saco embaixo da **cama**. Na porta do armário fica o que se usa toda semana. Buscar o casaco dá um pouco mais de trabalho, e acontece duas vezes por ano. Ruim é guardar o **uniforme da escola** embaixo da cama.

```animacao
roupas-de-inverno-aws
```

## As classes

| Classe | Primeiro byte | Para quê | Ler custa a mais? |
| --- | --- | --- | --- |
| **Standard** | cerca de 1 ms | o que se usa toda hora | não |
| **Infrequent Access** (IA) | dezenas de ms | algumas vezes por trimestre | sim, por GB |
| **Archive** | dezenas de ms | poucas vezes por ano | sim, por GB |

Ninguém move arquivo à mão. Você escreve uma regra, e o EFS olha a data do **último acesso**:

```bash regra.sh
aws efs put-lifecycle-configuration --file-system-id $EFS \
  --lifecycle-policies TransitionToIA=AFTER_30_DAYS \
    TransitionToArchive=AFTER_90_DAYS \
    TransitionToPrimaryStorageClass=AFTER_1_ACCESS \
  --query 'LifecyclePolicies[]' --output json
```

```json saída
[
    {
        "TransitionToIA": "AFTER_30_DAYS"
    },
    {
        "TransitionToArchive": "AFTER_90_DAYS"
    },
    {
        "TransitionToPrimaryStorageClass": "AFTER_1_ACCESS"
    }
]
```

A terceira regra é opcional e traz o arquivo **de volta** para a classe rápida na primeira leitura. Ligue quando um arquivo antigo costuma ser lido muitas vezes depois que alguém o redescobre. Sem ela, ele fica na fria, e cada leitura paga.

O nome do arquivo e a pasta não mudam. O programa não percebe nada, fora a demora. (Resposta de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## Quanto economiza

Em pastas de empresa, é comum que só uns 20% dos arquivos tenham sido abertos no último mês. Um EFS de 500 GB, sem e com a regra:

```text Tudo na classe comum
EFS Standard  500 GB  US$    285,00
-----------------------------------
Total do mês          US$    285,00
```

```text Com 400 GB no acesso raro
EFS Standard        100 GB  US$     57,00
EFS de acesso raro  400 GB  US$     17,60
-----------------------------------------
Total do mês                US$     74,60
```

Preços de São Paulo em 1º de janeiro de 2027. Faltam duas parcelas, com valor na página de preços: **mover** para a classe fria e **ler** dela, por GB. Elas mudam a resposta em um caso: um programa que **varre tudo** com frequência, como antivírus, indexador ou uma cópia com `rsync`. Cada varredura lê os 400 GB.

Nas classes frias, todo arquivo é cobrado como se tivesse ao menos **128 KiB**. Um milhão de arquivos de 4 KiB ocupa 4 GB de verdade e paga por 122.

Para ver onde estão os seus dados, olhe a métrica `StorageBytes`, separada por classe, ou:

```bash
aws efs describe-file-systems --query 'FileSystems[].SizeInBytes'
```

## Uma zona ou três

O tipo **Regional** guarda em várias zonas. O **One Zone** guarda em uma, custa menos, e perde os dados se aquela zona for destruída. Use para desenvolvimento e para o que dá para refazer. Máquina de outra zona consegue montar, pagando o tráfego entre zonas. Confira se a zona escolhida oferece esse tipo.

## Modos de vazão

| Modo | Como funciona | Como cobra |
| --- | --- | --- |
| **Elastic** | sobe e desce com o uso | por GB lido e gravado |
| **Provisioned** | você fixa um número de MiB/s | pelo número, usado ou não |
| **Bursting** | cresce com o tamanho guardado, com uma conta de créditos | nada à parte |

O Bursting é o que mais surpreende. A velocidade sustentada é de **50 KiB/s por GiB** guardado na classe comum. Um sistema de arquivos pequeno quase não tem velocidade própria:

```py creditos.py
for gib in (10, 100, 1000):
    base = gib * 50 / 1024                   # MiB/s que se sustentam o dia todo
    horas = 24 * base / 100                  # a 100 MiB/s, quantas horas por dia
    print(f"{gib:>5} GiB guardados: {base:>5.1f} MiB/s sempre, ou 100 MiB/s por {horas:>4.1f} h ao dia"
          .replace(".", ","))
```

O resultado:

```text saída
   10 GiB guardados:   0,5 MiB/s sempre, ou 100 MiB/s por  0,1 h ao dia
  100 GiB guardados:   4,9 MiB/s sempre, ou 100 MiB/s por  1,2 h ao dia
 1000 GiB guardados:  48,8 MiB/s sempre, ou 100 MiB/s por 11,7 h ao dia
```

Com 10 GiB, são **7 minutos** de velocidade por dia. O site voa de manhã, e à tarde cada página leva dez segundos. O retrato é sempre esse: a métrica `BurstCreditBalance` descendo até zero. E há uma ironia: mover arquivos para a classe fria **reduz** a velocidade nesse modo, porque só a comum conta.

```ramos
Qual modo de vazão?
Uso irregular, ou não sei -> Elastic
Movimento alto e constante, o dia todo -> Provisioned, depois de medir
Muito dado guardado e pouco uso -> Bursting
Já estou no Bursting e ficou lento -> Troque para Elastic, sem parar nada
```

A troca é na hora:

```bash
aws efs update-file-system --file-system-id $EFS --throughput-mode elastic
```

Ao passar para Provisioned, ou ao aumentar o valor dele, são **24 horas** de espera para poder baixar ou trocar de novo.

## O modo de desempenho

Há ainda uma opção antiga, escolhida na criação e sem volta: *General Purpose* ou *Max I/O*. A segunda prometia mais operações, com mais demora em cada uma. A própria AWS recomenda **General Purpose para todos**, e o Max I/O nem existe junto com o modo elástico.

## Lento mesmo assim

O EFS responde em milésimos, e isso **não melhora** com mais vazão. Se o programa abre 2.000 arquivinhos para montar uma página, nenhum modo salva. Guarde o que se repete na memória do servidor ou em um [cache](/conceitos/padroes-de-cache-no-elasticache). No PHP, ligue o OPcache.

Para muita vazão, abra várias operações em paralelo, com arquivos diferentes, em pastas diferentes. Uma tarefa só, arquivo por arquivo, usa uma fração do que o serviço dá.

> [!atencao] Elastic e um programa em laço
>
> O modo elástico cobra por GB que passa. Um processo que relê um arquivo de 2 GB a cada minuto transfere **quase 3 TB por dia**, e a fatura aparece no mês seguinte. Crie um alarme em `MeteredIOBytes` no mesmo dia em que criar o sistema de arquivos.
