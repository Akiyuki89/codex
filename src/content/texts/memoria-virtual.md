> [!definicao]
>
> Com **memória virtual**, cada processo acha que tem a memória inteira só para ele. O kernel e o processador traduzem os endereços virtuais para os endereços reais da RAM.

A tradução é feita em blocos de tamanho fixo, as **páginas**, em geral de 4 KB.

```animacao
memoria-virtual-paginas
```

Isso traz três ganhos:

- **Isolamento:** um processo não enxerga a memória do outro.
- **Compartilhamento:** uma biblioteca usada por cem programas fica uma vez só na RAM.
- **Flexibilidade:** a página pode estar na RAM, em um arquivo ou na swap.

## Page fault — a página não estava lá

Quando o processo acessa uma página sem tradução pronta, o processador avisa o kernel.

- **Minor:** resolvido sem ler o disco. É barato e acontece o tempo todo.
- **Major:** precisa ler do disco. É milhares de vezes mais lento.

```bash
pidstat -r 1    # minflt/s e majflt/s por processo
```

Muitos `majflt/s` constantes são sinal de memória insuficiente.

## Reservar não é usar

O kernel promete mais memória do que existe e só entrega a página na primeira escrita. É o ***overcommit***.

Por isso o `VSZ` de um processo Node ou Java pode mostrar vários gigabytes, com um `RSS` de 100 MB. O preço aparece se todos cobrarem a promessa juntos: entra o **OOM killer**.

## Do mais rápido ao mais lento

| Onde | Tempo aproximado |
| --- | --- |
| Cache L1 | 1 ns |
| Cache L2 | 4 ns |
| Cache L3 | 10 a 40 ns |
| RAM | 80 a 100 ns |
| SSD NVMe | 20.000 a 100.000 ns |
| Disco rígido | 5 a 10 milhões de ns |

São ordens de grandeza, que variam com o hardware. A lição é a distância entre as linhas: dados próximos na memória aproveitam o cache, e um acesso ao disco custa mais do que centenas de acessos à RAM.

> [!sim] Quando isso importa
>
> Percorrer um array em sequência é bem mais rápido que saltar por uma lista de objetos espalhados, mesmo com a mesma complexidade. O processador já trouxe os vizinhos para o cache.
