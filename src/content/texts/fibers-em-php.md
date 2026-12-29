> [!definicao]
>
> Uma **Fiber** é um trecho de execução com a própria pilha de chamadas, que pode ser pausado e retomado. **Pilha de chamadas** é a lista de funções abertas naquele momento: uma chamou a outra. Existe no PHP desde a versão 8.1.

> [!analogia] O mestre em vinte tabuleiros
>
> Na exibição de xadrez, o mestre joga contra vinte pessoas. Faz um lance e **vai para o próximo tabuleiro**, enquanto o adversário pensa. Cada partida fica como estava. Ele não pensa vinte vezes mais rápido: só não fica parado olhando alguém pensar.

```animacao
mestre-de-xadrez-php
```

## Pausar lá do fundo

```php fundo.php
<?php

function esperarFlores(): string
{
    return Fiber::suspend('preciso das flores');
}

function montarBuque(): string
{
    $flores = esperarFlores();          // função comum, chamada comum

    return "buquê de $flores";
}

$tarefa = new Fiber(fn () => montarBuque());

$recado = $tarefa->start();
echo "a tarefa pausou e disse: $recado\n";

echo "vou fazer outra coisa...\n";

$tarefa->resume('rosas');
echo $tarefa->getReturn(), "\n";
```

Rodando com `php fundo.php`:

```text saída
a tarefa pausou e disse: preciso das flores
vou fazer outra coisa...
buquê de rosas
```

Quem pausou foi `esperarFlores`, dentro de `montarBuque`. As duas são funções **comuns**, sem `yield`. Essa é a diferença para os generators: o caminho do meio não precisa saber da pausa.

| Método | O que faz |
| --- | --- |
| `start()` | começa e roda até a primeira pausa |
| `Fiber::suspend($valor)` | pausa e entrega um valor para fora |
| `resume($valor)` | continua, entregando um valor para dentro |
| `getReturn()` | lê o resultado no fim |

## Três esperas no tempo de uma

O Téo consulta o preço em três fornecedores, e cada um leva 1 segundo. Um de cada vez são 3 segundos.

Com Fibers, a tarefa abre a conexão, manda o pedido e **pausa enquanto a resposta não chega**:

```php juntos.php
<?php

function consultar(string $servidor, string $caminho): string
{
    $rede = stream_socket_client("tcp://$servidor");
    stream_set_blocking($rede, false);
    fwrite($rede, "GET $caminho HTTP/1.0\r\nHost: $servidor\r\n\r\n");

    $resposta = '';

    while (! feof($rede)) {
        Fiber::suspend($rede);                 // me acorde quando chegar algo
        $resposta .= fread($rede, 8192);
    }

    return explode("\r\n\r\n", $resposta, 2)[1];
}

/** @param array<string, Closure> $tarefas */
function todas(array $tarefas): array
{
    $fibers = $esperando = [];

    foreach ($tarefas as $nome => $tarefa) {
        $fibers[$nome] = new Fiber($tarefa);
        $esperando[$nome] = $fibers[$nome]->start();
    }

    while ($esperando) {
        $prontas = $esperando;
        $nada = null;
        stream_select($prontas, $nada, $nada, 5);   // dorme até alguma ter novidade

        foreach (array_keys($prontas) as $nome) {
            $proxima = $fibers[$nome]->resume();

            if ($fibers[$nome]->isTerminated()) {
                unset($esperando[$nome]);
            } else {
                $esperando[$nome] = $proxima;
            }
        }
    }

    return array_map(fn (Fiber $f) => $f->getReturn(), $fibers);
}

$servidor = $argv[1];
$inicio = microtime(true);

print_r(todas([
    'a' => fn () => consultar($servidor, '/rosa'),
    'b' => fn () => consultar($servidor, '/lirio'),
    'c' => fn () => consultar($servidor, '/cravo'),
]));

printf("levou %.1f s\n", microtime(true) - $inicio);
```

Rodando com `php juntos.php`:

```text saída
Array
(
    [a] => Rosa: R$ 5,01
    [b] => Lirio: R$ 6,48
    [c] => Cravo: R$ 3,68
)
levou 1.0 s
```

Três respostas em 1 segundo. A peça importante é `stream_select`: ela pergunta ao sistema “qual destas conexões tem novidade?” e dorme até haver uma. Esse laço que espera e acorda tarefas se chama **laço de eventos**.

## O que a Fiber não faz

:::nota
`sleep`, `file_get_contents` e uma consulta do PDO **param o processo inteiro**, com ou sem Fiber. Pôr essas chamadas dentro de uma Fiber não muda nada. É preciso uma versão que saiba pausar, e é isso que as bibliotecas entregam.
:::

Também não há duas Fibers rodando no mesmo instante. Só uma anda por vez. Em conta pesada, o ganho é zero.

## Na prática

O código acima não trata tempo limite, HTTPS nem erro de conexão. Para três consultas em uma página, `curl_multi` ou o cliente HTTP do seu framework já fazem juntas. Para um sistema todo assim, use [ReactPHP ou AMPHP](/conceitos/reactphp-e-amphp).

Escrever Fiber à mão é tarefa de quem faz biblioteca. Conhecer ajuda a entender o que elas fazem e a ler um erro que passa por ali.

> [!nao] Estado dividido entre pausas
>
> Entre pausar e voltar, outra tarefa pode ter mudado um objeto que as duas usam. Leu o estoque, pausou, voltou: leia de novo antes de gravar, ou deixe a conferência para o banco.

> [!atencao] O que fica
>
> A Fiber pausa de qualquer profundidade e volta quando alguém manda. O ganho vem do laço que espera várias respostas juntas.
