> [!definicao]
>
> **Escalar** é ajustar o tamanho ao movimento. Você pode usar um contêiner **maior** (vertical) ou **mais** contêineres iguais (horizontal). O horizontal pode ser automático.

> [!analogia] O carrinho de água de coco
>
> Fila grande? Ou você compra um carrinho **maior**, ou põe **mais carrinhos** na praia. O maior resolve até certo ponto. Vários carrinhos têm outra vantagem: se um quebra a roda, os outros vendem.

```animacao
carrinhos-de-coco-digitalocean
```

## À mão

```yaml trecho do app spec
services:
  - name: api
    instance_count: 3
    instance_size_slug: apps-s-1vcpu-1gb
```

São três contêineres de US$ 12, ou US$ 36 por mês (27/12/2026).

## Automático

```yaml trecho do app spec
services:
  - name: api
    instance_size_slug: apps-s-1vcpu-1gb
    autoscaling:
      min_instance_count: 2
      max_instance_count: 8
      metrics:
        requests_per_second:
          per_instance: 100
        request_duration:
          p95_milliseconds: 500
```

Lendo: fique entre 2 e 8 cópias. Acrescente quando passar de 100 pedidos por segundo em cada uma, ou quando 5% dos pedidos demorarem mais de meio segundo.

| Medida | Planos | Máximo de cópias |
| --- | --- | --- |
| `cpu` | Só dedicados (`apps-d-...`) | 250 |
| `requests_per_second` e `request_duration` | Compartilhados e dedicados | 100 |

Com mais de uma medida, ele **sobe** se qualquer uma passar do limite e só **desce** quando todas estiverem abaixo. As de pedidos olham uma janela de 5 minutos: reagem a movimento que dura, não a um pico de segundos.

Com `autoscaling`, não escreva `instance_count`.

## Quais planos aceitam

| Plano | Mais de uma cópia? |
| --- | --- |
| `apps-s-1vcpu-0.5gb` (US$ 5) e `apps-s-1vcpu-1gb-fixed` (US$ 10) | Não, segundo a tabela oficial |
| `apps-s-1vcpu-1gb` (US$ 12) e maiores | Sim |
| `apps-d-...` | Sim, com ajuste por CPU também |

## Dormir quando ninguém usa

O **Scale to Zero** desliga um serviço parado e o acorda na primeira visita, cobrando 10% do preço enquanto dorme. Em 27/12/2026 ele está em **prévia privada**: é preciso pedir acesso. A primeira visita depois do sono espera a partida.

## Antes de aumentar

**O site está lento. E agora?**

```fluxo
Olhe os gráficos em Insights
Processador no teto? Mais cópias ajudam
Memória subindo sem parar? É vazamento: corrija
Processador baixo e pedido lento? O gargalo é outro
Confira o banco: índice, conexões e tamanho
```

> [!sim] Duas cópias em produção
>
> É a diferença entre “um contêiner reiniciou” e “o site caiu”. Só há alta disponibilidade com duas ou mais.

> [!nao] Mais cópias contra banco lento
>
> Oito cópias fazem oito vezes mais perguntas a um banco que já não dava conta. Use um [pool de conexões](/conceitos/pool-de-conexoes-na-digitalocean) e olhe as consultas primeiro.

> [!atencao] O programa precisa esquecer
>
> Com várias cópias, a próxima visita pode cair em outra. Sessão na memória, arquivo no disco e tarefa em `setInterval` quebram. Sessão vai para o [Valkey](/conceitos/valkey-na-digitalocean), arquivo para o [Spaces](/conceitos/spaces) e tarefa para um [job](/conceitos/jobs-e-workers-no-app-platform).
