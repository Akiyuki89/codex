> [!definicao]
>
> **Otimizar** é mudar o código para gastar menos tempo ou memória. **Medir** é descobrir, com número, quanto ele gasta agora e onde. A segunda vem antes: quase todo mundo erra o palpite sobre o que está lento.

> [!analogia] O caça-vazamento
>
> A parede está úmida. Um encanador quebra o azulejo onde a mancha aparece e não acha nada: a água escorreu de outro cano. O outro passa um aparelho, ouve o ponto exato e quebra **um azulejo só**. A mancha mostra o efeito. O cano furado estava longe dela.

```animacao
caca-vazamento-php
```

## A ordem certa

**Um ciclo de melhoria**

```fluxo
Meta | quanto é bom?
Medir | a página inteira
Achar | o passo mais caro
Mudar | uma coisa
Medir de novo | ajudou?
```

Comece pela **meta**. “Rápido” não é meta. “A lista de pedidos responde em até 300 ms para 95% das visitas” é. Sem ela, você não sabe quando parar.

## Medir um trecho

```php trecho.php
<?php

/** @return list<float> tempos em milissegundos, em ordem */
function medir(callable $trecho, int $vezes = 200): array
{
    $trecho();                                  // aquecimento, não conta
    $tempos = [];

    for ($i = 0; $i < $vezes; $i++) {
        $inicio = hrtime(true);
        $trecho();
        $tempos[] = (hrtime(true) - $inicio) / 1e6;
    }

    sort($tempos);

    return $tempos;
}

function percentil(array $tempos, int $p): float
{
    return $tempos[(int) ceil(count($tempos) * $p / 100) - 1];
}

$codigos = range(1, 5000);

$casos = [
    'in_array' => fn () => count(array_filter(range(4000, 4500), fn ($c) => in_array($c, $codigos, true))),
    'isset' => function () use ($codigos) {
        $mapa = array_flip($codigos);

        return count(array_filter(range(4000, 4500), fn ($c) => isset($mapa[$c])));
    },
];

foreach ($casos as $nome => $trecho) {
    $t = medir($trecho);
    printf("%-9s p50 %.3f ms   p95 %.3f ms   pior %.3f ms\n",
        $nome, percentil($t, 50), percentil($t, 95), end($t));
}
```

Rodando com `php trecho.php`:

```text saída
in_array  p50 1.367 ms   p95 1.477 ms   pior 2.061 ms
isset     p50 0.024 ms   p95 0.027 ms   pior 0.073 ms
```

- **`hrtime(true)`** é o relógio certo para medir: conta nanossegundos e nunca volta. `microtime` segue a hora do computador, que pode ser ajustada no meio.
- **O aquecimento** tira da conta a primeira vez, que costuma ser diferente.
- **p50** é o valor do meio, e **p95** cobre 95 de cada 100 medidas. O pior caso mostra o quanto o resto do computador atrapalha.

## Uma medida só engana

O mesmo trecho, medido cinco vezes, uma vez cada:

```php uma.php
<?php

for ($i = 1; $i <= 5; $i++) {
    $inicio = hrtime(true);
    $lista = range(1, 20_000);
    shuffle($lista);
    sort($lista);
    printf("medida %d: %.2f ms\n", $i, (hrtime(true) - $inicio) / 1e6);
}
```

Rodando com `php uma.php`:

```text saída
medida 1: 2.44 ms
medida 2: 2.16 ms
medida 3: 2.47 ms
medida 4: 2.02 ms
medida 5: 2.06 ms
```

Nada mudou no código, e os números não são iguais. Se você tivesse “melhorado” algo entre duas dessas medidas, poderia comemorar uma melhora que não existe. Diferença menor que essa variação **não é resultado**.

## Medir a página

É o que importa para quem usa. O `curl` separa as partes do tempo:

```bash
curl -s -o /dev/null -w "primeiro byte %{time_starttransfer} s, total %{time_total} s\n" \
    http://127.0.0.1:8080/pedidos
```

Cem visitas, e um resumo:

```text saída
média 51 ms
p50   33 ms
p95   217 ms
pior  223 ms
```

A metade das visitas é rápida, e algumas são muito mais lentas. A média esconde isso, e o p95 mostra. Quem reclama é quem caiu no lado lento.

## Onde medir

| Onde | O que você ganha |
| --- | --- |
| No seu computador | comparar duas versões do código |
| Em um ambiente parecido com o real | ver o efeito dos dados: 50 mil pedidos, e não 5 |
| Em produção, com métricas | saber o que as pessoas sentem de verdade |

O engano mais comum é o banco vazio. Uma consulta sem índice responde em 1 ms com 20 linhas e em 2 segundos com um milhão.

Desligue o Xdebug antes de medir: ele deixa tudo mais lento, e de modo desigual.

## Quando não vale

Trocar aspas duplas por simples, `for` por `foreach`, `echo` por `print`: diferenças de nanossegundos. A página gasta 40 ms no banco. Mil trocas dessas não aparecem na medida, e o código piora.

:::nota
Uma conta para decidir. Se um passo ocupa 5% do tempo da página, deixá-lo **instantâneo** melhora a página em 5%. Procure os 60%.
:::

> [!nao] Anote o antes
>
> Guarde o número, a data, a versão e como mediu, no próprio pedido de revisão. “De 840 para 210 ms, com 50 mil pedidos” convence. “Ficou mais rápido” some da memória em uma semana.

> [!atencao] O que fica
>
> Meta, medida, passo mais caro, uma mudança, medida de novo. Muitas repetições e percentil. Diferença menor que o ruído não conta.
