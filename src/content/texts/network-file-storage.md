> [!definicao]
>
> O **Network File Storage** é uma **pasta na rede**, cuidada pela DigitalOcean. Vários servidores a montam e veem os mesmos arquivos na hora. O protocolo é o **NFS**, usado no mundo Linux há décadas.

> [!analogia] O armário da sala dos professores
>
> Cada professor tem a própria mesa, mas o **armário da sala** é de todos. Um guarda a prova lá, e o outro pega em seguida. Ninguém precisa fazer cópias nem perguntar quem está com a versão certa.

```animacao
armario-dos-professores-digitalocean
```

## Quando faz sentido

- Um sistema antigo, como um CMS, que só sabe salvar em pasta e agora roda em três servidores.
- Treino de IA em que várias GPUs leem os mesmos dados.
- Contêineres no [DOKS](/conceitos/armazenamento-no-doks) que precisam de uma pasta em comum.

Se o programa é seu e novo, o [Spaces](/conceitos/spaces) costuma ser melhor: mais barato e acessível de qualquer lugar.

## As duas faixas

Preços por mês, em 27/12/2026.

| | Standard | High Performance |
| --- | --- | --- |
| Preço por GiB | US$ 0,15 | US$ 0,30 |
| Mínimo | 50 GiB | 500 GiB |
| Máximo | 32 TiB | 32 TiB |
| Para | Sites, CI, uso geral | IA, GPU e análise pesada |

## Criar e montar

```hcl nfs.tf
resource "digitalocean_vpc" "atlanta" {
  name     = "quiosque-atl"
  region   = "atl1"
  ip_range = "10.60.0.0/20"
}

resource "digitalocean_nfs" "compartilhado" {
  name             = "quiosque-arquivos"
  region           = "atl1"
  size             = 50
  vpc_id           = digitalocean_vpc.atlanta.id
  performance_tier = "standard"
}
```

Dentro de cada Droplet, instale o cliente e monte. O endereço e o caminho aparecem no painel e em `doctl nfs list --region atl1`.

```bash
sudo apt install nfs-common
sudo mkdir -p /mnt/arquivos
sudo mount -t nfs -o nconnect=8 IP_DO_NFS:/CAMINHO /mnt/arquivos
```

Para montar sozinho a cada reinício:

```text /etc/fstab
IP_DO_NFS:/CAMINHO /mnt/arquivos nfs _netdev,nofail,x-systemd.automount,nconnect=8,vers=4.1 0 0
```

O tráfego anda pela VPC sem cifra. Quem precisa cifrar pode montar com **TLS 1.3**; no Ubuntu 24.04 ou mais novo, o próprio kernel dá conta.

## Limites que decidem o projeto

- **Regiões**, em 27/12/2026: `nyc2`, `ams3`, `atl1`, `ric1`, `mkc1` e `mem1`. Não há em `nyc3`.
- Até **32** máquinas montadas ao mesmo tempo.
- Não atravessa [peering](/conceitos/vpc-peering-na-digitalocean). Para redes da mesma região, existem os **pontos de acesso** (*access points*), sem custo.
- Aumenta, não diminui. Sobe de Standard para High Performance, não volta.
- Até 5 snapshots, e **sem backup automático**.

> [!sim] Uma pasta por equipe
>
> Um ponto de acesso pode mostrar só uma subpasta, como `/projetos/equipe-a`. A equipe não enxerga nada acima dela.

> [!nao] Dois programas escrevendo no mesmo arquivo
>
> A pasta é compartilhada, mas ninguém organiza a vez. Se dois servidores gravam no mesmo arquivo, um atropela o outro. Use um arquivo por servidor, ou um banco.

> [!atencao] O preço sai do que você reservou
>
> Você paga pelo tamanho criado, e não pelo que usou. Uma pasta de 500 GiB com 20 GiB dentro custa como 500. Comece pequeno: aumentar é rápido.
