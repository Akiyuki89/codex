> [!definicao]
>
> Um **disco** no Compute Engine é um armazenamento em **bloco**, ligado à VM pela rede. Ele tem vida própria: a máquina pode ser apagada, e o disco continua.

> [!analogia] Armário, armário sob medida e a bancada
>
> **Persistent Disk** é o armário de loja: maior significa também mais portas. **Hyperdisk** é o armário **sob medida**: você escolhe tamanho e número de portas separados. **Local SSD** é a **bancada** da cozinha: rapidíssima, e limpa no fim do dia.

```animacao
armario-sob-medida
```

## Qual escolher

| Tipo | Velocidade | Sobrevive à VM? | Para |
| --- | --- | --- | --- |
| **Hyperdisk Balanced** | Você define | Sim | Quase tudo, com máquinas novas |
| **Hyperdisk Balanced HA** | Você define | Sim, em **duas zonas** | Banco que não pode perder nada |
| **Hyperdisk Extreme** | Até 350 mil operações por segundo | Sim | SAP HANA, Oracle grande |
| **Hyperdisk Throughput** | Muito volume, poucas operações | Sim | Kafka, Hadoop |
| **Hyperdisk ML** | Leitura por até 2.500 máquinas ao mesmo tempo | Sim | Distribuir modelos de IA |
| **PD Balanced** e **PD SSD** | Cresce com o tamanho | Sim | Séries antigas, como E2 |
| **Local SSD** | A maior, com o menor atraso | **Não** | Cache, arquivos temporários |

## IOPS e vazão

Duas palavras que decidem a escolha:

- **IOPS** é **quantas** operações por segundo. Um banco faz muitas, pequenas.
- **Vazão** é **quantos MB** por segundo. Um vídeo faz poucas, enormes.

O limite é o **menor** entre o disco e a máquina. Um disco de 100 mil IOPS em uma VM pequena entrega o que a VM aguenta.

## Um disco de dados

```hcl disco.tf
resource "google_compute_disk" "banco" {
  name = "banco-dados"
  zone = "southamerica-east1-a"
  type = "hyperdisk-balanced"
  size = 200 # GB

  # tamanho e velocidade são escolhas separadas
  provisioned_iops       = 6000
  provisioned_throughput = 300

  lifecycle {
    prevent_destroy = true
  }
}

resource "google_compute_attached_disk" "banco" {
  disk     = google_compute_disk.banco.id
  instance = google_compute_instance.web.id
}
```

Dados em um disco **separado** do sistema: dá para refazer a máquina sem tocar neles.

## Aumentar com tudo ligado

```bash
# 1. aumenta o disco
gcloud compute disks resize banco-dados \
  --zone=southamerica-east1-a --size=300GB

# 2. dentro da VM, avisa o sistema de arquivos
sudo resize2fs /dev/disk/by-id/google-banco-dados
```

> [!atencao] O passo 2 é esquecido por todos
>
> O disco cresceu, a fatura cresceu, e o `df` mostra o tamanho antigo. Falta estender o sistema de arquivos: `resize2fs` para ext4, `xfs_growfs` para XFS.

## Quem guarda a chave

Tudo é cifrado, sempre, com chave do Google. Duas opções vão além:

| Opção | Quem controla a chave |
| --- | --- |
| Padrão | O Google |
| **CMEK** | Você, no [Cloud KMS](/conceitos/cloud-kms). Desativou a chave, ninguém lê o disco |

> [!dominio]
>
> Disco **zonal** cai com a zona. O **regional**, ou o Hyperdisk Balanced HA, grava em duas zonas antes de confirmar. Se a zona a cair, você liga o disco em uma VM da zona b, com perda zero. Quem faz essa troca é você, ou o seu programa: ela não é automática.

> [!nao] Guardar algo importante no Local SSD
>
> Parar a VM apaga o conteúdo. Não é defeito, é a definição do produto.
