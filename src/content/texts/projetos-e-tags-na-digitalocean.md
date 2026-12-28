> [!definicao]
>
> Um **projeto** (*project*) é uma **pasta** para agrupar recursos no painel. Uma **tag** é uma **etiqueta** que você cola nos recursos para tratar todos de uma vez.

> [!analogia] A mudança de casa
>
> Cada objeto vai em **uma caixa** só: cozinha, quarto, sala. É o projeto. E em cada objeto dá para colar **várias etiquetas**: “frágil”, “abrir primeiro”. Quem carrega nem olha a caixa: grita “tudo o que é **frágil** vai no banco da frente”, e resolve. É a tag.

```animacao
caixas-e-etiquetas-digitalocean
```

## Qual usar

| | Projeto | Tag |
| --- | --- | --- |
| Um recurso pode ter | **Um** | Várias |
| Serve para | Achar, somar gasto, organizar | **Agir em grupo** |
| Outro serviço usa? | Não | Firewall, balanceador, alerta |
| Exemplo | `Quiosque - produção` | `web`, `banco`, `producao` |

Tudo nasce num projeto **padrão** (*default*). Regras de firewall, VPCs e tags não pertencem a projeto nenhum.

## Pelo terminal

```bash
doctl projects create \
  --name "Quiosque - producao" \
  --purpose "Web Application" \
  --environment Production

doctl projects list --format ID,Name

# mover um Droplet para o projeto; o endereço começa com do:tipo:
doctl projects resources assign <id-do-projeto> --resource=do:droplet:<id-do-droplet>

doctl compute tag create web
doctl compute droplet tag <id-do-droplet> --tag-name web
```

## Com Terraform

```hcl organizacao.tf
resource "digitalocean_tag" "web" {
  name = "web"
}

resource "digitalocean_droplet" "loja" {
  count  = 2
  name   = "loja-${count.index + 1}"
  image  = "ubuntu-26-04-x64"
  region = "nyc3"
  size   = "s-1vcpu-1gb"
  tags   = [digitalocean_tag.web.id]
}

resource "digitalocean_project" "quiosque" {
  name        = "Quiosque - produção"
  purpose     = "Web Application"
  environment = "Production"
  resources   = digitalocean_droplet.loja[*].urn
}
```

O `urn` é o endereço completo do recurso, no formato `do:droplet:123`. É ele que o projeto entende.

## A tag que trabalha por você

Um [firewall](/conceitos/cloud-firewalls) ligado à tag `web` protege **todo** Droplet com essa etiqueta. Criou o terceiro servidor já com a tag? Ele nasce protegido. O [balanceador](/conceitos/balanceadores-da-digitalocean) também: passa a mandar visitas para ele sem ninguém editar a lista.

> [!sim] Combine nomes curtos
>
> Três tipos de etiqueta resolvem quase tudo: a **função** (`web`), o **ambiente** (`producao`) e o **dono** (`time-pagamentos`). Escreva a lista num lugar que o time leia.

> [!nao] Projeto como cofre
>
> Quem é membro do time vê e mexe em **todos** os projetos. E dois Droplets em projetos diferentes podem estar na mesma rede. Para separar de verdade, use outro [time](/conceitos/times-e-papeis-na-digitalocean).

> [!atencao] Tag errada também age
>
> Uma etiqueta `web` colada no servidor do banco abre nele as portas do site, porque o firewall soma as regras de todas as tags. Antes de etiquetar, veja quem usa aquela tag.
