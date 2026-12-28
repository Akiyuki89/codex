> [!definicao]
>
> Um **volume** é um **disco pela rede** que se comporta como disco comum. Você cria, **anexa** a um Droplet e usa. Se o Droplet for destruído, o volume continua, com tudo dentro.

> [!analogia] O HD externo
>
> Acabou o espaço do notebook. Em vez de trocar o notebook, você compra um **HD externo** e pluga. Se o notebook quebrar, você pluga o HD em outro. O que não dá é plugar o mesmo HD em dois ao mesmo tempo.

```animacao
hd-externo-digitalocean
```

## Criar e anexar

```hcl volume.tf
resource "digitalocean_volume" "dados" {
  name                    = "quiosque-dados"
  region                  = "nyc3"
  size                    = 50
  initial_filesystem_type = "ext4"
}

resource "digitalocean_volume_attachment" "dados" {
  droplet_id = digitalocean_droplet.web.id
  volume_id  = digitalocean_volume.dados.id
}
```

```bash
doctl compute volume create quiosque-dados --region nyc3 --size 50GiB --fs-type ext4
doctl compute volume-action attach ID_DO_VOLUME ID_DO_DROPLET
```

O tamanho vai de 1 GiB a 16 TiB. Volume e Droplet precisam estar na **mesma região**.

## Montar: ligar o disco a uma pasta

Anexado, o disco aparece para o Linux, mas ainda não em uma pasta. **Montar** é dizer: “o conteúdo deste disco fica aqui”.

```bash
ls -l /dev/disk/by-id/
sudo mkdir -p /mnt/dados
sudo mount -o defaults,nofail,discard,noatime \
  /dev/disk/by-id/scsi-0DO_Volume_quiosque-dados /mnt/dados
df -h /mnt/dados
```

Para montar sozinho a cada reinício, registre no `/etc/fstab`:

```text /etc/fstab
/dev/disk/by-id/scsi-0DO_Volume_quiosque-dados /mnt/dados ext4 defaults,nofail,discard,noatime 0 2
```

O `nofail` é importante: sem ele, um volume ausente pode impedir o servidor de ligar.

## Aumentar

**De 50 para 100 GiB**

```fluxo
Tire um snapshot do volume
Desmonte: sudo umount /mnt/dados
Aumente: doctl compute volume-action resize
Avise o sistema de arquivos: sudo resize2fs no disco
Monte de novo e confira com df -h
```

```bash
doctl compute volume-action resize ID_DO_VOLUME --region nyc3 --size 100 --wait
```

O `resize2fs` vale para `ext4`; em `xfs`, use `xfs_growfs`. **Diminuir não existe**: crie um menor e copie.

## Velocidade

O teto depende do tipo do Droplet, e não do tamanho do volume.

| Droplet | Operações por segundo | Vazão | Em rajada, até 60 s |
| --- | --- | --- | --- |
| Compartilhado | 7.500 | 300 MB/s | 10.000 e 450 MB/s |
| Dedicado | 10.000 | 450 MB/s | 15.000 e 525 MB/s |

O disco que vem no Droplet é mais rápido, porque está na própria máquina. Existe um tipo **High Performance**, em prévia privada (conferido em 27/12/2026).

## Limites

- Até 15 volumes por Droplet.
- Não dá para renomear.
- Os dados ficam cifrados em repouso, sem você fazer nada.

> [!sim] Separe dados de sistema
>
> Com os dados no volume, atualizar o servidor vira: criar um Droplet novo, desmontar, mover o volume, montar. O sistema vai para o lixo, e os dados ficam.

> [!nao] Formatar o disco que já tinha dados
>
> `mkfs` apaga tudo sem perguntar duas vezes. Só se formata um volume **novo**. Antes, confira com `lsblk -f` se já existe um sistema de arquivos nele.

> [!atencao] O volume esquecido
>
> Destruir o Droplet não destrói o volume, e ele continua cobrando US$ 0,10 por GiB ao mês. Rode `doctl compute volume list` de vez em quando e procure os que não têm Droplet ligado.
