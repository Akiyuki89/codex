Os dois ficam entre o disco e o filesystem, mas resolvem problemas diferentes.

## LVM — espaço flexível

O **LVM** junta discos em um grupo e corta dele volumes do tamanho que você quiser. Faltou espaço? Aumente o volume sem desmontar.

```fluxo
Volume físico (PV): cada disco ou partição
Grupo de volumes (VG): a soma dos discos
Volume lógico (LV): um pedaço do grupo
Filesystem: ext4 ou XFS sobre o volume
```

```bash
sudo pvcreate /dev/sdb /dev/sdc          # prepara os discos
sudo vgcreate dados /dev/sdb /dev/sdc    # junta em um grupo
sudo lvcreate -n banco -L 50G dados      # corta um volume de 50 GB
sudo mkfs.ext4 /dev/dados/banco
```

Para aumentar depois, com o volume em uso:

```bash
sudo lvextend -r -L +20G /dev/dados/banco   # -r aumenta também o filesystem
sudo vgs                                    # quanto ainda sobra no grupo
```

> [!atencao] Diminuir é outra história
>
> Aumentar é seguro. Reduzir um ext4 exige desmontar, e o XFS não reduz. Comece com volumes menores e deixe espaço livre no grupo.

## RAID — continuar funcionando quando um disco morre

| Nível | Discos | O que faz | Aguenta perder |
| --- | --- | --- | --- |
| **0** | 2 ou mais | Divide os dados. Rápido, sem proteção | Nenhum |
| **1** | 2 ou mais | Copia tudo em cada disco | Todos menos um |
| **5** | 3 ou mais | Divide e guarda paridade | 1 |
| **6** | 4 ou mais | Divide e guarda paridade dupla | 2 |
| **10** | 4 ou mais | Espelha e divide | 1 de cada par |

No Linux, o RAID por software é feito com o `mdadm`, e o estado aparece em `/proc/mdstat`.

> [!nao] RAID não é backup
>
> Ele protege contra a morte de um **disco**. Se alguém apaga uma tabela ou um ransomware criptografa os arquivos, o RAID copia o estrago para todos os discos na mesma hora.

## Na nuvem

O provedor já replica o volume por baixo, então RAID 1 raramente faz sentido. Para crescer, aumente o volume no painel e depois a partição e o filesystem:

```bash
sudo growpart /dev/nvme0n1 1     # aumenta a partição 1
sudo resize2fs /dev/nvme0n1p1    # ext4; no XFS, use xfs_growfs
```
