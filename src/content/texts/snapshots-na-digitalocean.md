> [!definicao]
>
> Um **snapshot** é uma cópia do disco inteiro de um Droplet ou de um volume, tirada **na hora em que você pede**. Fica guardada na conta até você apagar.

> [!analogia] O álbum de fotos
>
> Antes de reformar a sala, você tira uma **foto**. Se a cor ficar horrível, a foto mostra como era. Ela não se atualiza sozinha: guarda **aquele instante**. E de uma foto dá para montar **outra sala igual**, em outro endereço.

```animacao
foto-antes-da-reforma-digitalocean
```

## Tirar a foto

Um servidor em uso tem dados ainda na memória. Para uma foto íntegra, desligue antes:

```bash
doctl compute droplet-action shutdown <id-do-droplet> --wait
doctl compute droplet-action snapshot <id-do-droplet> \
  --snapshot-name web-antes-da-atualizacao --wait
doctl compute droplet-action power-on <id-do-droplet> --wait
```

Com ele ligado também funciona, é o ***live snapshot***. Vale para um servidor web. Para um banco, a foto pode sair no meio de uma gravação.

## Usar a foto

```bash
doctl compute snapshot list --resource droplet --format ID,Name,Regions,Size

doctl compute droplet create web-2 \
  --region nyc3 \
  --image <id-do-snapshot> \
  --size s-1vcpu-1gb \
  --wait
```

O disco do novo precisa ser **igual ou maior** que o do original.

## Mudar de região

**De Nova York para Atlanta**

```fluxo
Tirar o snapshot em nyc3
Copiar o snapshot para atl1
Criar o Droplet novo em atl1
Testar e apontar o DNS para o endereço novo
Destruir o antigo
```

```bash
doctl compute image-action transfer <id-do-snapshot> --region atl1 --wait
```

## Snapshot ou backup?

| | Snapshot | [Backup](/conceitos/backups-de-droplets) |
| --- | --- | --- |
| Quem dispara | Você | O relógio |
| Dura | Até você apagar | Dias ou semanas |
| Bom para | Antes de mexer, clonar, mudar | O dia em que ninguém previu |
| Preço (dez. 2026) | US$ 0,06 por GB por mês | Parte do valor do Droplet |

Use os dois. Um não substitui o outro.

## Volumes ficam de fora

A foto do Droplet pega **só o disco dele**. Se os dados moram num [volume](/conceitos/volumes-da-digitalocean), fotografe o volume também:

```bash
doctl compute volume snapshot <id-do-volume> --snapshot-name dados-antes-da-atualizacao
```

O snapshot de volume **não muda de região**, e cada volume guarda até 25.

> [!sim] O hábito que salva
>
> Vai atualizar o sistema, trocar a versão do banco, rodar um script da internet? Foto antes, sempre com data e motivo no nome.

> [!nao] Coleção infinita
>
> Cada snapshot é um disco inteiro, e não só a diferença. Vinte fotos de 25 GB viram uma linha fixa na fatura. Apague o que já cumpriu o papel.

> [!atencao] O preço das cópias muda em 2027
>
> A partir de **1º de janeiro de 2027**, cada cópia de snapshot de Droplet em outra região é cobrada como o original, inclusive as que já existem. Fez a mudança de região? Apague as cópias que sobraram.
