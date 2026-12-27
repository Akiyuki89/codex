> [!definicao]
>
> Uma **VPC** (Virtual Private Cloud) é a sua rede privada dentro do Google Cloud. Ela isola os seus recursos dos outros clientes e define quem conversa com quem.

> [!analogia] A rua interna do condomínio
>
> Imagine um condomínio com blocos em São Paulo, Nova York e Tóquio, ligados por uma **rua interna**. O morador vai de um bloco ao outro sem pisar na rua pública.
>
> Nas outras nuvens, cada cidade tem o seu condomínio, e você constrói a ponte entre eles. No Google Cloud, a rua já é uma só.

```animacao
rua-interna-global
```

## O que é global e o que não é

| Peça | Alcance |
| --- | --- |
| Rede VPC | **Global** |
| Regras de firewall | Global, para a rede inteira |
| Rotas | Global |
| Sub-rede | **Regional**, cobre todas as zonas |
| VM | Zonal |

Na prática, uma VM em São Paulo fala com outra em Iowa pelo **IP interno**, pela rede do Google, sem VPN e sem nada para configurar além do firewall.

> [!atencao] Global não quer dizer perto nem grátis
>
> A viagem São Paulo–Iowa ainda leva mais de 100 ms, e o tráfego entre regiões é cobrado por GB.

## Criar a rede da Loja

```hcl rede.tf
resource "google_compute_network" "loja" {
  name = "loja-vpc"

  # modo personalizado: nenhuma sub-rede nasce sozinha
  auto_create_subnetworks = false

  # rotas aprendidas por VPN valem em todas as regiões
  routing_mode = "GLOBAL"
}

resource "google_compute_subnetwork" "app" {
  name          = "loja-app"
  region        = "southamerica-east1"
  network       = google_compute_network.loja.id
  ip_cidr_range = "10.10.0.0/20"

  # VM sem IP externo consegue falar com as APIs do Google
  private_ip_google_access = true
}
```

## Automático ou personalizado

| | Automático | Personalizado |
| --- | --- | --- |
| Sub-redes | Uma por região, criadas sozinhas | Só as que você cria |
| Faixas de IP | Sempre as mesmas, dentro de `10.128.0.0/9` | As que você escolhe |
| Ligar a outra VPC automática | **Impossível**: as faixas são iguais | Sem problema |
| Bom para | Um teste | Todo o resto |

Dá para converter de automático para personalizado. O caminho de volta não existe.

## Como um pacote decide para onde ir

**O caminho de um pacote**

```fluxo
O destino é uma sub-rede da VPC? Vai direto
Há uma rota mais específica? Segue por ela
Sobrou a rota padrão? Vai para a internet
O firewall permite? Só então passa
```

Existe uma rota padrão, `0.0.0.0/0`, para a internet. Mas ela só funciona para quem tem **IP externo** ou passa pelo [Cloud NAT](/conceitos/cloud-nat).

> [!dominio]
>
> Não existe um roteador de verdade no meio do caminho. A rede é programada **em cada máquina física**, por um sistema chamado Andromeda. Por isso o tráfego entre duas VMs não passa por um gargalo central, e o firewall age na própria máquina de origem e de destino.

> [!sim] Uma VPC por ambiente
>
> Produção e desenvolvimento em redes separadas. Times que dividem a mesma rede de produção usam a [Shared VPC](/conceitos/shared-vpc), em vez de uma rede para cada um.
