Entre o disco e o seu arquivo há algumas camadas:

```fluxo
Disco: /dev/sdb
Partição: /dev/sdb1, uma divisão do disco
Filesystem: ext4, que organiza os arquivos
Montagem: a pasta /data
Arquivo: /data/relatorio.csv
```

## Ver os discos

```bash
lsblk -f
```

```text Resultado resumido
NAME        FSTYPE  UUID        MOUNTPOINTS
sda
├─sda1      vfat    7C1A-22F0   /boot/efi
└─sda2      ext4    a1b2...     /
nvme0n1
└─nvme0n1p1 xfs     c3d4...     /data
```

Discos comuns aparecem como `sda`, `sdb`. Os NVMe, como `nvme0n1`, com partições `p1`, `p2`.

## Filesystems comuns

- **ext4:** o padrão de muitas distribuições. Estável e conhecido.
- **XFS:** padrão no RHEL. Bom com volumes e arquivos grandes, mas não diminui de tamanho.
- **Btrfs:** tem snapshots, compressão e verificação dos dados.
- **exFAT:** para pen drives usados também no Windows e no macOS.
- **tmpfs:** fica na memória. Some ao desligar.

```bash
sudo mkfs.ext4 /dev/sdb1    # formata a partição
```

> [!nao] Formatar o disco errado
>
> O `mkfs` apaga o que havia na partição, um pequeno detalhe que costuma deixar o dia mais emocionante. Rode `lsblk -f` antes e confira o nome **duas vezes**.

## Quanto espaço tenho?

```bash
df -h                          # por filesystem
df -i                          # inodes: quantos arquivos ainda cabem
du -sh /var/log                # tamanho de uma pasta
sudo du -xhd1 /var | sort -h   # subpastas, da menor para a maior
```

> [!atencao] Disco "cheio" com espaço sobrando
>
> Cada arquivo gasta um **inode**, e no ext4 a quantidade é definida na formatação. Milhões de arquivos pequenos podem acabar com os inodes antes do espaço. O `df -h` parece normal, e o `df -i` mostra 100%.

## Três medidas de velocidade

- **IOPS:** operações por segundo. Pesa em bancos de dados.
- **Vazão:** bytes por segundo. Pesa em backups e vídeos.
- **Latência:** o tempo de cada operação.

Na nuvem, o volume tem limites próprios de IOPS e de vazão. Trocar o filesystem não muda esses limites.

O Linux ainda usa a RAM livre como cache do disco. A segunda leitura do mesmo arquivo costuma ser muito mais rápida, e isso engana quem está medindo.
