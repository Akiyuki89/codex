> [!definicao]
>
> Uma **região** é uma cidade onde a DigitalOcean tem computadores. Um **datacenter** é o prédio em si. Cada um tem um código curto, o ***slug***: `nyc3` é o terceiro de Nova York.

> [!analogia] Em qual praia abrir o quiosque
>
> O suco pode ser o mesmo, mas ninguém dirige três horas por ele. Você abre o quiosque **perto de quem compra**, e deixa o depósito **ao lado** do quiosque, não em outra cidade. Região é isso: distância até o cliente e distância entre as suas peças.

```animacao
quiosque-perto-do-cliente-digitalocean
```

## Os lugares

Em dezembro de 2026, a documentação lista **16 datacenters abertos** para criar recursos:

| Lugar | Slugs |
| --- | --- |
| Nova York | `nyc1`, `nyc2`, `nyc3` |
| Atlanta | `atl1` |
| Richmond, Kansas City, Memphis | `ric1`, `mkc1`, `mem1` |
| São Francisco | `sfo2`, `sfo3` |
| Toronto | `tor1` |
| Londres, Amsterdã, Frankfurt | `lon1`, `ams3`, `fra1` |
| Bangalore, Singapura, Sydney | `blr1`, `sgp1`, `syd1` |

Os mais novos, como `mem1`, foram pensados para IA e não têm o catálogo inteiro.

## E o Brasil?

**Não existe datacenter da DigitalOcean no Brasil.** Quem atende público brasileiro costuma usar Nova York ou Atlanta. O pedido viaja mais, e o tempo dessa viagem se chama **latência**.

Isso pesa pouco num blog e pesa bastante num jogo em tempo real. Três cuidados diminuem o efeito:

- entregar fotos e scripts por uma [CDN](/conceitos/cdn-do-spaces), que guarda cópias perto do visitante;
- fazer menos idas e voltas entre a tela e o servidor;
- deixar o banco **colado** na aplicação, no mesmo datacenter.

Se um contrato ou uma regra exige os dados dentro do país, a DigitalOcean não serve para eles.

## Ver pela linha de comando

```bash
doctl compute region list
```

A lista mostra o nome, o slug e se a região aceita criação para a sua conta. O provider do Terraform tem a mesma consulta:

```hcl regioes.tf
data "digitalocean_regions" "abertas" {
  filter {
    key    = "available"
    values = ["true"]
  }
}

output "slugs" {
  value = data.digitalocean_regions.abertas.regions[*].slug
}
```

## Como escolher, em ordem

1. **O serviço existe lá?** Veja a página *Regional Availability* na documentação. GPUs, por exemplo, só há em alguns prédios.
2. **Está perto do público?** Meça do seu lugar, com um teste real.
3. **Tudo cabe junto?** Servidor, banco e disco no mesmo datacenter conversam pela rede privada.

> [!nao] Peças espalhadas
>
> Aplicação em `nyc3` e banco em `fra1` significa atravessar o oceano a cada consulta. Uma tela com trinta consultas fica lenta, e nenhum servidor maior conserta isso.

> [!atencao] Região não se troca com um botão
>
> O Droplet fica onde nasceu. Para mudar, você copia um [snapshot](/conceitos/snapshots-na-digitalocean) para outra região e cria um novo lá. Escolha com calma no primeiro dia. E lembre: aqui não há *zonas de disponibilidade* para escolher, como na AWS. Dentro de um datacenter, a proteção vem de ter mais de uma máquina.
