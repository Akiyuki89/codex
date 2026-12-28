> [!definicao]
>
> **Redimensionar** (*resize*) é trocar o tamanho de um Droplet que já existe: mais ou menos processador e memória e, se quiser, mais disco. O conteúdo e o endereço IP continuam.

> [!analogia] Trocar de carro ou alugar uma van
>
> A família cresceu. Dá para trocar o carro por um **maior**: uma manhã na loja e pronto. É a **escala vertical**. Mas chega uma hora em que não existe carro para trinta pessoas, e a saída são **várias vans**. É a **escala horizontal**.

```animacao
do-carro-para-as-vans-digitalocean
```

## A escolha que não tem volta

| Opção | O que muda | Dá para voltar? |
| --- | --- | --- |
| **Só CPU e RAM** | Processador e memória | **Sim** |
| **Disco, CPU e RAM** | Tudo, com disco maior | **Não**: disco nunca encolhe |

No painel, a caixa *Downscale anytime by keeping the storage size fixed* é a primeira opção. Deixe **marcada** na dúvida. O preço do plano é o mesmo com ou sem ela.

Precisa só de espaço? Um [volume](/conceitos/volumes-da-digitalocean) cresce sem desligar nada.

## Passo a passo

```bash
# 1. foto, com o servidor desligado por dentro
ssh ana@203.0.113.10 sudo shutdown -h now
doctl compute droplet-action snapshot <id-do-droplet> --snapshot-name web-antes-do-resize --wait

# 2. só CPU e memória: é o padrão do comando
doctl compute droplet-action resize <id-do-droplet> --size s-2vcpu-4gb --wait

# 3. ligar
doctl compute droplet-action power-on <id-do-droplet> --wait
```

Para aumentar o disco também, existe `--resize-disk`. No Terraform, o aviso é ainda mais sério, porque lá o padrão é **aumentar o disco**:

```hcl droplet.tf
resource "digitalocean_droplet" "web" {
  name        = "web-1"
  region      = "nyc3"
  image       = "ubuntu-26-04-x64"
  size        = "s-2vcpu-4gb" # era s-1vcpu-1gb
  resize_disk = false         # mantém a volta possível
}
```

## Quanto tempo fica fora

A documentação manda reservar **um minuto por GB de disco usado**, e diz que costuma levar menos. Um servidor com 12 GB ocupados pede uma janela de uns 12 minutos. Avise os usuários e escolha a madrugada.

Quer trocar sem parar? Use dois servidores atrás de um [balanceador](/conceitos/balanceadores-da-digitalocean) e aumente um de cada vez.

## O que não dá

- Diminuir para um plano com disco menor que o atual. A saída é criar outro e copiar os dados.
- Passar de plano fechado para configuração `v5`, ou o contrário.
- Redimensionar Droplet com **GPU**.

> [!sim] Suba com um número na mão
>
> Antes, anote memória e CPU no pico. Depois, compare. Se nada mudou, o gargalo era outro, como uma consulta lenta no banco, e você pode descer de volta.

> [!nao] Escalar para esconder um defeito
>
> Um programa que vaza memória enche 1 GB em um dia e 16 GB em duas semanas. O servidor maior só adia a ligação de madrugada.

> [!atencao] Memória nova, configuração velha
>
> Muitos programas não percebem o tamanho novo. PostgreSQL, PHP-FPM e Java guardam limites de memória em arquivo. Depois do *resize*, ajuste-os, ou você paga por espaço vazio.
