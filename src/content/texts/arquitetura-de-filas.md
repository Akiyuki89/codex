> [!definicao]
>
> Escalar uma fila é decidir **quantas filas** existem, **quem trabalha** em cada uma e **qual o limite** do que vem depois.

> [!analogia] O caixa rápido do mercado
>
> Com uma fila só, quem leva um chiclete espera atrás de três carrinhos cheios. O **caixa rápido** separa os dois, e ninguém precisa correr mais.

## Uma fila ou várias?

```animacao
fila-rapida-separada
```

| Junte na mesma fila | Separe |
| --- | --- |
| Mesma urgência e duração parecida | Um leva 50 ms, e outro, 5 minutos |
| Mesmo limite de ritmo | Provedores com limites diferentes |
| Mesma máquina serve | Um precisa de CPU ou memória |

Dentro da mesma fila, o **nome** do job diferencia os tipos: `boas-vindas`, `recibo`.

## Workers por tipo de carga

| | Rede e banco | CPU |
| --- | --- | --- |
| Exemplo | E-mail, webhook | PDF, vídeo, imagem |
| Concorrência | 10, 50, 100 | 1 por núcleo |
| Como crescer | Mais concorrência, depois mais instâncias | Mais instâncias |

## Aumentar sem derrubar

Dobrar os workers dobra a pressão no próximo da linha. Faça a conta:

```text
10 instâncias × concorrência 20 = 200 jobs ao mesmo tempo
O banco aceita 100 conexões      → vai faltar
```

> [!sim] Use o teto global
>
> `setGlobalConcurrency` e `limiter` protegem quem está depois, mesmo se o autoscaling exagerar.

Para crescer pelo tamanho da fila, em vez de CPU, veja o [KEDA](/conceitos/keda).
