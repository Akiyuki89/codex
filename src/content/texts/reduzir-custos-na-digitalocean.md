> [!definicao]
>
> **Reduzir custo** é pagar só pelo que gera valor. Na DigitalOcean, os preços são poucos e previsíveis, então o desperdício quase nunca está em uma tarifa escondida: está em coisa **esquecida** ou **grande demais**.

> [!analogia] O armário que ninguém abre
>
> Você paga um depósito todo mês. Lá dentro há uma esteira quebrada, caixas da mudança e uma bicicleta de criança que já dirige. Ninguém decidiu guardar; **ninguém decidiu jogar fora**. Uma tarde por mês com a porta aberta resolve mais do que procurar depósito mais barato.

```animacao
armario-esquecido-digitalocean
```

## A ordem

1. **Apagar** o que não se usa.
2. **Diminuir** o que é grande demais.
3. **Trocar** por algo que cobra diferente.
4. **Só então** negociar desconto por compromisso.

## 1. Procurar o esquecido

```bash
doctl compute droplet list --format ID,Name,Status,SizeSlug,Tags
doctl compute volume list --format ID,Name,Size,DropletIDs
doctl compute snapshot list --format ID,Name,Size,CreatedAt
doctl compute reserved-ip list
doctl compute load-balancer list --format ID,Name,DropletIDs
doctl databases list
doctl kubernetes cluster list
```

| Achou | Custa em 27/12/2026 |
| --- | --- |
| Droplet com status `off` | O preço cheio |
| Volume sem Droplet | US$ 0,10 por GiB ao mês |
| Snapshot de dois anos atrás | US$ 0,06 por GB ao mês |
| IPv4 reservado sem uso | US$ 5 por mês |
| Balanceador sem ninguém atrás | US$ 12 por nó |
| GPU de um teste | A partir de US$ 0,76 por **hora** |

Antes de apagar um Droplet, tire um [snapshot](/conceitos/snapshots-na-digitalocean) e marque a data de apagar o snapshot. Um volume de 100 GiB esquecido custa US$ 120 por ano.

## 2. Tamanho certo

Olhe um mês de [gráficos](/conceitos/digitalocean-insights). Se a CPU nunca passa de 20% e a memória nunca passa de 40%, o [tamanho](/conceitos/tamanhos-de-droplets) está folgado. Ao [redimensionar](/conceitos/redimensionar-droplets), mude só CPU e memória: o disco aumentado não volta.

No banco, o disco costuma encher antes da CPU. No [DOKS](/conceitos/node-pools-no-doks), veja quanto os pods **pedem** e quanto **usam**: pedido exagerado cria nó à toa.

## 3. Trocar o jeito de pagar

| Situação | Troca |
| --- | --- |
| Tarefa que roda dez minutos por dia em um Droplet | [Job](/conceitos/jobs-e-workers-no-app-platform) ou [Functions](/conceitos/digitalocean-functions) |
| Fotos em volume | [Spaces](/conceitos/spaces) |
| Cópias antigas no Spaces | Armazenamento [frio](/conceitos/ciclo-de-vida-no-spaces) ou regra de apagar |
| Muito download do mesmo arquivo | [CDN](/conceitos/cdn-do-spaces) |
| Cinco sites pequenos em cinco Droplets | Um Droplet com [Compose](/conceitos/docker-compose) |
| Ambiente de teste ligado à noite | Criar de manhã e destruir à noite pelo Terraform |

Este último corta perto de 70% do custo de um ambiente usado só no horário de trabalho. Lembre-se: destruir, e não desligar.

## 4. Compromisso

Para gastos altos e estáveis, a DigitalOcean negocia contratos com desconto. Faça isso **depois** dos passos anteriores, ou você se compromete a pagar pelo desperdício.

## Saber de quem é

```hcl etiquetas.tf
resource "digitalocean_droplet" "relatorio" {
  name     = "relatorio-01"
  region   = "nyc3"
  size     = "s-1vcpu-1gb"
  image    = "ubuntu-26-04-x64"
  vpc_uuid = digitalocean_vpc.quiosque.id
  tags     = ["dono-bia", "ambiente-teste", "apagar-2027-02"]
}
```

A fatura separa por [projeto](/conceitos/projetos-e-tags-na-digitalocean), e as tags ajudam a achar o dono. A tag com data de apagar é o melhor remédio para teste esquecido.

> [!sim] Quinze minutos por mês
>
> Abra a fatura, veja as três maiores linhas e a que mais cresceu. Pergunte de quem é. Isso encontra mais dinheiro que qualquer ferramenta.

> [!nao] Cortar o seguro
>
> Desligar backup, reserva do banco e monitoramento baixa a conta hoje e cobra tudo de volta em uma noite. Corte sobra, e não proteção.

> [!atencao] O barato que sai caro
>
> Diminuir demais deixa o site lento e afasta cliente. Mude um tamanho por vez e acompanhe a demora por uma semana.
