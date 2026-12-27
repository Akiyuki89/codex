> [!definicao]
>
> A **imagem** é o molde do disco de partida. Os **metadados** são recados que a VM consulta. O **startup script** é um desses recados: um programa que ela executa toda vez que liga.

> [!analogia] Bolo congelado ou receita
>
> Fazer tudo no script é assar o bolo **do zero** a cada visita: demora e, um dia, falta ovo. A imagem pronta é o **bolo congelado**: só descongelar.
>
> O script fica com o que muda na hora, como escrever o nome do aniversariante.

```animacao
bolo-congelado
```

## Imagem pública, família e a sua

| Forma | Exemplo | Comportamento |
| --- | --- | --- |
| **Família** | `debian-cloud/debian-13` | Sempre a mais recente |
| **Versão exata** | `debian-cloud/debian-13-trixie-v20261209` | Nunca muda |
| **Sua** | `loja-prod/loja-web` | O que você preparou |

Em produção, prefira uma família **sua**: você decide quando a versão nova entra.

```bash
gcloud compute images list --filter="family~debian"
```

## O script de partida

```bash instala.sh
#!/bin/bash
set -euo pipefail

# roda a CADA partida: por isso confere antes de instalar
if ! command -v nginx > /dev/null; then
  apt-get update
  apt-get install -y nginx
fi

# recado que mudou com a máquina
VERSAO=$(curl -sf -H "Metadata-Flavor: Google" \
  http://metadata.google.internal/computeMetadata/v1/instance/attributes/versao)

echo "Loja ${VERSAO}, em $(hostname)" > /var/www/html/index.html
systemctl enable --now nginx
```

```hcl vm-script.tf
resource "google_compute_instance" "vitrine" {
  name         = "loja-vitrine"
  zone         = "southamerica-east1-b"
  machine_type = "e2-small"

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-13"
    }
  }

  network_interface {
    subnetwork = google_compute_subnetwork.app.id
  }

  metadata = {
    versao         = "1.4.0"
    startup-script = file("${path.module}/instala.sh")
  }
}
```

> [!atencao] A VM subiu e nada funciona
>
> O resultado do script fica no diário do sistema. Entre na máquina e rode `sudo journalctl -u google-startup-scripts.service`. Sem conseguir entrar, veja a saída serial com `gcloud compute instances get-serial-port-output`.

> [!atencao] Sem saída para a internet, sem apt-get
>
> Uma VM só com IP interno precisa do Cloud NAT para baixar pacotes. É o motivo mais comum de o script parar no começo.

## O servidor de metadados

Toda VM alcança `metadata.google.internal`. Ali estão o nome, a zona, os seus recados e o **token da conta de serviço**:

```bash
curl -s -H "Metadata-Flavor: Google" \
  http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token
```

O cabeçalho `Metadata-Flavor` é obrigatório. Ele impede que um site malicioso engane o servidor e leia o token por acidente.

> [!nao] Senha do banco no metadado
>
> Qualquer um que consiga **ver** a VM no console lê os metadados, e o script fica no histórico. Guarde no [Secret Manager](/conceitos/secret-manager-do-gcp) e leia na partida.

> [!dominio]
>
> Para fazer a imagem de forma repetível, use o **Packer** dentro do Cloud Build: ele cria uma VM temporária, instala tudo, gera a imagem na família e apaga a VM. Uma máquina que nasce em 30 segundos, e não em 5 minutos, muda o comportamento do [autoscaling](/conceitos/autoscaling-de-migs).
