> [!definicao]
>
> O Azure sempre guarda **pelo menos três cópias** dos seus dados. A **redundância** decide a que distância uma fica da outra.

> [!analogia] Cópias da chave de casa
>
> Três cópias **na mesma gaveta** (LRS): ajuda se uma quebrar, e não se a casa pegar fogo. Uma em cada **vizinho** (ZRS). E mais uma na **casa da sua mãe, em outra cidade** (GZRS).

```animacao
copias-da-chave
```

## As opções

| | Cópias | Resiste a | Durabilidade por ano |
| --- | --- | --- | --- |
| **LRS** | 3 no mesmo prédio | Disco e servidor | 11 noves |
| **ZRS** | 3 em prédios diferentes | Um prédio inteiro | 12 noves |
| **GRS** | 3 aqui e 3 em outra região | A região | 16 noves |
| **GZRS** | ZRS aqui e 3 em outra região | Prédio e região | 16 noves |

Com **RA-** na frente (`RAGRS`, `RAGZRS`), você pode **ler** da segunda região a qualquer hora, por um endereço com `-secondary` no nome.

```ramos
O que acontece se estes dados sumirem?
Refaço em uma hora -> LRS
A loja para de vender -> ZRS
A empresa fecha -> GZRS, mais um backup separado
Não podem sair do país -> ZRS, depois de conferir a região par
```

> [!atencao] O par da Brazil South fica nos Estados Unidos
>
> Com GRS ou GZRS na **Brazil South**, a segunda cópia vai para a **South Central US**, no Texas. Se um contrato exige dados no Brasil, isso importa. Converse com o jurídico **antes**.

## Quando a região cai

```fluxo
A Brazil South para
Você decide fazer o failover, e perde o que ainda não foi copiado
O endereço da conta passa a apontar para a outra região
A conta vira LRS lá: refaça a redundância depois
```

A cópia entre regiões é **assíncrona**. O atraso costuma ser de menos de 15 minutos, **sem garantia**, a menos que você ligue a replicação geográfica com prioridade. Veja o último ponto seguro:

```bash
az storage account show --name stlojaarquivos01 --resource-group rg-loja-prod \
  --expand geoReplicationStats --query geoReplicationStats
```

## Escolher só alguns arquivos

A **object replication** copia contêineres específicos para uma conta em **qualquer** região, com as regras que você definir. É uma boa saída para copiar só o que importa ou para ter os dados perto de outro público.

> [!nao] "Temos GRS, então temos backup"
>
> Um script apagou tudo às 14h. Às 14h05, a cópia do outro lado do continente **também** estava apagada. Redundância protege da máquina. [Lixeira, versões e backup](/conceitos/protecao-de-dados-no-blob) protegem de gente.
