> [!definicao]
>
> O **tamanho** (*size*) define quantos processadores, quanta memória e quanto disco o Droplet tem. Cada tamanho tem um código: `s-1vcpu-1gb` é um compartilhado com 1 vCPU e 1 GB de memória.

> [!analogia] A cozinha dividida
>
> Na **cozinha compartilhada** da pousada, você usa o fogão quando está livre. No café da manhã tudo flui; se todos resolvem cozinhar juntos, espera-se. Na **cozinha própria**, o fogão está sempre livre, e o aluguel é maior. **CPU compartilhada** e **CPU dedicada** são isso.

```animacao
cozinha-dividida-digitalocean
```

## Compartilhada: a família Basic

Preços de 27 de dezembro de 2026, por mês, em dólar, com CPU *Regular*:

| Código | vCPU | Memória | Disco | Preço |
| --- | --- | --- | --- | --- |
| `s-1vcpu-512mb-10gb` | 1 | 512 MB | 10 GB | 4 |
| `s-1vcpu-1gb` | 1 | 1 GB | 25 GB | 6 |
| `s-1vcpu-2gb` | 1 | 2 GB | 50 GB | 12 |
| `s-2vcpu-2gb` | 2 | 2 GB | 60 GB | 18 |
| `s-2vcpu-4gb` | 2 | 4 GB | 80 GB | 24 |
| `s-4vcpu-8gb` | 4 | 8 GB | 160 GB | 48 |
| `s-8vcpu-16gb` | 8 | 16 GB | 320 GB | 96 |

Os códigos que terminam em `-amd` ou `-intel` são ***Premium***: processador de uma das duas gerações mais novas, disco NVMe e rede de até 10 Gbps. O de 1 GB sai por US$ 7.

## Dedicada: escolha pela proporção

| Família | Memória por vCPU | Para | Menor código | Preço |
| --- | --- | --- | --- | --- |
| **CPU-Optimized** | 2 GB | Cálculo, vídeo, compilação | `c-4` com 4 vCPU | 84 |
| **General Purpose** | 4 GB | Aplicação de produção | `g-2vcpu-8gb` | 63 |
| **Memory-Optimized** | 8 GB | Cache e banco em memória | `m-2vcpu-16gb` | 84 |
| **Storage-Optimized** | 8 GB, com muito disco NVMe | Busca e banco grande | `so-2vcpu-16gb` | 131 |

A família CPU-Optimized também tem um tamanho de 2 vCPUs, o `c-2`.

## As configurações v5

Em alguns datacenters, como `nyc2`, `sfo3` e `atl1`, dá para montar o tamanho **peça por peça**: vCPU, memória e disco separados, em processadores AMD de 5ª geração. Os códigos começam com `s5-` (compartilhada) e `g5-` (dedicada).

Duas diferenças importam: elas **não têm teto mensal**, e um Droplet não passa de um plano fechado para v5, nem o contrário.

## Como decidir

1. Comece com `s-1vcpu-2gb` para um site com banco no mesmo servidor, ou `s-1vcpu-1gb` para algo leve.
2. Ligue o [agente de métricas](/conceitos/agente-de-metricas-do-droplet).
3. Olhe uma semana de uso, incluindo o dia mais cheio.
4. Memória perto do fim? Suba a memória. CPU no topo o tempo todo? Suba a CPU, ou vá para a dedicada.

```bash
doctl compute size list --format Slug,Memory,VCPUs,Disk,PriceMonthly
```

> [!sim] Memória acaba antes
>
> Em sites comuns, o que falta primeiro quase sempre é **memória**, e não processador. Na dúvida entre as duas, escolha a memória.

> [!nao] Pagar por medo
>
> Um servidor com 5% de uso não fica mais seguro, só mais caro. [Aumentar](/conceitos/redimensionar-droplets) leva minutos.

> [!atencao] O vizinho barulhento tem nome
>
> Na CPU compartilhada, o tempo que você passa esperando a sua vez aparece no comando `top` como `st`, de ***steal***. Se ele ficar alto com frequência, o seu código não está lento: a cozinha está cheia. É a hora da CPU dedicada.
