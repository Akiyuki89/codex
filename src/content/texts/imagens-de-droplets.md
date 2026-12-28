> [!definicao]
>
> Uma **imagem** é a cópia de um disco pronto para uso. O Droplet nasce dela: o conteúdo da imagem vai para o disco novo, e a máquina liga já com aquele sistema.

> [!analogia] A forma do bolo
>
> A forma define o formato, e dela saem quantos bolos você quiser, todos iguais. Mudar o recheio de um bolo **não muda a forma**. E se um deles ficou perfeito, dá para fazer uma **forma nova** a partir dele: é o [snapshot](/conceitos/snapshots-na-digitalocean).

```animacao
forma-do-bolo-digitalocean
```

## Os quatro tipos

| Tipo | De onde vem |
| --- | --- |
| **Distribuição** | Linux limpo, mantido pela DigitalOcean |
| **1-Click App** | Linux com um programa pronto, do [Marketplace](/conceitos/marketplace-da-digitalocean) |
| **Snapshot ou backup** | Cópia de um Droplet seu |
| **Personalizada** (*custom image*) | Um arquivo que você enviou |

## As distribuições

Em dezembro de 2026, a lista oficial inclui:

| Sistema | Código | Bom para |
| --- | --- | --- |
| Ubuntu 26.04 LTS | `ubuntu-26-04-x64` | Quase todo mundo |
| Ubuntu 24.04 LTS | `ubuntu-24-04-x64` | Programas que ainda não testaram o 26.04 |
| Debian 13 | `debian-13-x64` | Quem quer algo enxuto e estável |
| Rocky Linux 10, AlmaLinux 10 | `rockylinux-10-x64`, `almalinux-10-x64` | Quem vem do Red Hat |
| Fedora 45 | `fedora-45-x64` | Novidades; troca de versão com frequência |

**LTS** quer dizer *long term support*: anos de correção de segurança sem trocar de versão. Em servidor, prefira sempre LTS.

```bash
doctl compute image list-distribution --format ID,Distribution,Name,Slug
```

## Enviar a sua

Serve para trazer uma máquina de outro lugar ou manter um padrão da empresa. O arquivo precisa ser Linux ou parecido, ter o **cloud-init** instalado, usar o sistema de arquivos `ext3` ou `ext4`, e ter até **100 GB** descompactado. Formatos aceitos: `raw`, `qcow2`, `VHDX`, `VDI` e `VMDK`.

```hcl imagem.tf
resource "digitalocean_custom_image" "padrao" {
  name         = "padrao-quiosque"
  url          = "https://imagens.example.com/padrao-quiosque.qcow2"
  distribution = "Ubuntu"
  regions      = ["nyc3"]
}

resource "digitalocean_droplet" "web" {
  name   = "web-1"
  image  = digitalocean_custom_image.padrao.id
  region = "nyc3"
  size   = "s-1vcpu-1gb"
}
```

Guardar custa US$ 0,06 por GB por mês (dezembro de 2026). Não valem: Windows, arquivo ISO e máquina que só liga por UEFI. E Droplets criados assim **não usam IPv6**.

> [!sim] Imagem limpa e receita escrita
>
> Ubuntu LTS mais um [cloud-init](/conceitos/cloud-init-na-digitalocean) de vinte linhas é mais fácil de manter do que uma imagem personalizada que envelhece no armário.

> [!nao] Imagem velha
>
> Uma versão que perdeu suporte deixa de receber correção, e a DigitalOcean a retira da lista. Os Droplets antigos continuam ligados, **sem atualização de segurança**.

> [!atencao] O código aponta para um alvo que anda
>
> `ubuntu-26-04-x64` é sempre a edição mais nova do 26.04. Dois Droplets criados com três meses de diferença nascem com pacotes diferentes. Se precisa de máquinas idênticas, use o **ID** de um snapshot seu.
