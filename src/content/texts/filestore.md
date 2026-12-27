> [!definicao]
>
> O **Filestore** é um **sistema de arquivos em rede**, pelo protocolo NFS. Várias máquinas montam a mesma pasta e trabalham nela ao mesmo tempo, como se fosse um disco local.

> [!analogia] O quadro branco da sala
>
> Um **disco** é o caderno: um dono de cada vez. O **Cloud Storage** é o arquivo morto: cabe tudo, mas troca-se a folha inteira. O **Filestore** é o **quadro branco**: todos veem, todos escrevem, e cada um apaga só uma linha.

```animacao
quadro-branco-gcp
```

## Bloco, arquivo ou objeto

| | Disco | Filestore | Cloud Storage |
| --- | --- | --- | --- |
| Quem usa ao mesmo tempo | Uma VM gravando | **Muitas** | Muitas |
| Muda um pedaço do arquivo | Sim | Sim | Não |
| Como se acessa | Montado | Montado, por NFS | HTTPS |
| Cobra | Espaço reservado | Espaço reservado | Espaço usado |
| Bom para | Banco, sistema | CMS, renderização, programas antigos | Fotos, backup, dados |

## Os níveis

| Nível | Tamanho | Fica de pé se a zona cair? |
| --- | --- | --- |
| **Basic HDD** | A partir de 1 TiB | Não |
| **Zonal** | De 100 GiB a 100 TiB | Não |
| **Regional** | De 100 GiB a 100 TiB | **Sim** |

Zonal e Regional aumentam **e diminuem**, e deixam escolher as operações por segundo. O Basic só aumenta.

```hcl pasta.tf
resource "google_filestore_instance" "midia" {
  name     = "loja-midia"
  location = "southamerica-east1" # região, para o nível REGIONAL
  tier     = "REGIONAL"

  file_shares {
    name        = "midia"
    capacity_gb = 1024

    nfs_export_options {
      ip_ranges   = ["10.10.0.0/20"] # só a sub-rede das aplicações
      access_mode = "READ_WRITE"
      squash_mode = "ROOT_SQUASH"
    }
  }

  networks {
    network      = google_compute_network.loja.name
    modes        = ["MODE_IPV4"]
    connect_mode = "PRIVATE_SERVICE_ACCESS"
  }

  deletion_protection_enabled = true
}
```

```bash
# dentro da VM
sudo apt-get install -y nfs-common
sudo mkdir -p /mnt/midia
sudo mount -o rw,hard,timeo=600 10.20.0.2:/midia /mnt/midia
```

No GKE, um PersistentVolumeClaim com `ReadWriteMany` e a classe do Filestore cria tudo sozinho.

> [!nao] Banco de dados em cima de NFS
>
> Bancos precisam de atraso muito baixo e de garantias de gravação que a pasta de rede não dá do mesmo jeito. Banco vai em **disco**, ou no [Cloud SQL](/conceitos/cloud-sql).

> [!atencao] NFS confia no endereço IP
>
> Não há senha: quem está na faixa permitida monta a pasta. Limite `ip_ranges` à sub-rede certa e use `ROOT_SQUASH`, para que o administrador de uma VM qualquer não vire dono dos arquivos.

> [!dominio]
>
> Antes de pagar por um Filestore, veja o **Cloud Storage FUSE**. Ele monta um bucket como pasta, com preço de bucket. Funciona bem para **ler** muito, como modelos de IA e imagens. Não serve para arquivos alterados aos poucos nem para dois programas gravando no mesmo arquivo: ali não há trava, e o último vence.
