> [!definicao]
>
> **JIT**, de *just in time*, “na hora certa”, é a tradução dos opcodes mais usados para **código de máquina**, a língua que o processador entende direto. O PHP observa o programa rodando, descobre os trechos quentes e traduz só esses.

> [!analogia] O atalho no gramado
>
> A praça tinha caminhos de pedra em ângulo reto. As pessoas cortavam pela grama, sempre no mesmo lugar, até abrir uma trilha. A prefeitura esperou um mês, viu **por onde todo mundo passava** e calçou só ali. Calçar a praça inteira seria caro, e quase tudo ficaria sem uso.

```animacao
atalho-no-gramado-php
```

## Onde ele muda tudo

Uma conta repetida milhões de vezes, sem banco e sem arquivo. É o desenho de um fractal, só números:

```php conta.php
<?php

function fractal(int $lado): int
{
    $total = 0;

    for ($y = 0; $y < $lado; $y++) {
        for ($x = 0; $x < $lado; $x++) {
            $cr = 2.0 * $x / $lado - 1.5;
            $ci = 2.0 * $y / $lado - 1.0;
            $a = $b = 0.0;

            for ($i = 0; $i < 200 && $a * $a + $b * $b < 4.0; $i++) {
                [$a, $b] = [$a * $a - $b * $b + $cr, 2.0 * $a * $b + $ci];
            }

            $total += $i;
        }
    }

    return $total;
}

$inicio = hrtime(true);
$total = fractal(400);
printf("%d passos em %d ms\n", $total, (hrtime(true) - $inicio) / 1e6);
```

Rodando com `php conta.php`:

```text saída
Sem JIT
13162060 passos em 519 ms
13162060 passos em 513 ms
13162060 passos em 519 ms

Com JIT
13162060 passos em 180 ms
13162060 passos em 176 ms
13162060 passos em 180 ms
```

O mesmo resultado, em uma fração do tempo. Sem mudar uma linha.

## Onde quase nada muda

Agora o que um site faz: pergunta ao banco, monta uma lista, escreve HTML.

```php pagina.php
<?php

$pdo = new PDO('pgsql:host=127.0.0.1;dbname=floricultura', 'lia', 'laboratorio');

function pagina(PDO $pdo): string
{
    $flores = $pdo->query(
        "SELECT 'flor ' || n AS nome, n * 10 AS preco FROM generate_series(1, 50) n"
    )->fetchAll(PDO::FETCH_ASSOC);

    $html = '';

    foreach ($flores as $flor) {
        $html .= '<li>' . htmlspecialchars($flor['nome']) . ': '
            . number_format($flor['preco'] / 100, 2, ',', '.') . '</li>';
    }

    return $html;
}

$inicio = hrtime(true);

for ($i = 0; $i < 3000; $i++) {
    pagina($pdo);
}

printf("3000 páginas em %d ms\n", (hrtime(true) - $inicio) / 1e6);
```

Rodando com `php pagina.php`:

```text saída
Sem JIT
3000 páginas em 581 ms
3000 páginas em 562 ms
3000 páginas em 569 ms

Com JIT
3000 páginas em 583 ms
3000 páginas em 563 ms
3000 páginas em 597 ms
```

A maior parte desse tempo é **espera pelo banco** e trabalho de funções como `htmlspecialchars`, que já são código de máquina: foram escritas em C. Sobra pouco para o JIT acelerar.

## Ligar

O JIT mora dentro do OPcache e depende dele:

```ini
opcache.enable = 1
opcache.jit = tracing
opcache.jit_buffer_size = 64M
```

| Valor de `opcache.jit` | O que faz |
| --- | --- |
| `disable` | desligado, sem poder ligar durante a execução; é o padrão |
| `off` | desligado, mas pode ser ligado depois |
| `tracing` | segue os caminhos mais percorridos, mesmo entre funções |
| `function` | traduz função por função |

O *buffer* é o espaço para o código traduzido. Com zero, o JIT fica desligado, seja qual for o modo.

## Ligar ou não

```ramos
O que o seu programa faz?
Conta pesada: imagem, estatística, simulação | teste, o ganho pode ser grande
Site com banco e telas | teste, e espere pouco
Processo que fica ligado horas | teste também a memória
Você ainda não mediu nada | comece pelo OPcache e pelas consultas
```

Dois cuidados. O Xdebug, a ferramenta de depuração, desliga o JIT, então não meça com ele ativo. E código traduzido na hora é mais uma peça que pode falhar: se surgir um erro sem explicação, desligue o JIT e veja se some.

> [!nao] Os números são desta máquina
>
> Aqui rodaram o PHP 8.6.1 e um banco no mesmo computador. Na sua máquina os tempos serão outros. Leve daqui a diferença entre os dois casos, e repita o teste com uma página real.

> [!atencao] O que fica
>
> JIT acelera conta, e site costuma esperar. Ligue o OPcache sempre, e o JIT só quando a medição mostrar ganho.
