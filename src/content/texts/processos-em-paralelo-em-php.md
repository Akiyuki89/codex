> [!definicao]
>
> **Paralelismo** é fazer coisas no mesmo instante, em **núcleos** diferentes, as partes do processador que trabalham sozinhas. Um script PHP usa um núcleo. Para usar mais, ligam-se mais **processos**, programas independentes, cada um com a própria memória.

> [!analogia] O saco de batatas
>
> Uma pessoa descasca quarenta batatas em quarenta minutos. Quatro pessoas, em dez, **se cada uma tiver a sua faca e a sua bacia**. Alguém precisa dividir o monte e juntar as bacias no fim. Com duas batatas, chamar mais gente demora mais que descascar.

```animacao
saco-de-batatas-php
```

## O trabalho

Uma conta que ocupa o processador. Para cada código de vale-presente, um cálculo repetido muitas vezes:

```php conta.php
<?php

function assinar(int $de, int $ate): int
{
    $prontos = 0;

    for ($numero = $de; $numero < $ate; $numero++) {
        hash_pbkdf2('sha256', "VALE-$numero", 'sal-de-exemplo', 20_000);
        $prontos++;
    }

    return $prontos;
}
```

```php um.php
<?php

require 'conta.php';

$inicio = microtime(true);
echo assinar(0, 400), " vales\n";
printf("um processo: %.1f s\n", microtime(true) - $inicio);
```

Rodando com `php um.php`:

```text saída
400 vales
um processo: 1.4 s
```

## Caminho 1: ligar outros programas

Cada parte vira um comando separado. O principal liga os quatro e depois recolhe as respostas:

```php parte.php
<?php

require 'conta.php';

echo assinar((int) $argv[1], (int) $argv[2]);
```

```php quatro.php
<?php

$inicio = microtime(true);
$abertos = [];

foreach ([0, 100, 200, 300] as $de) {
    $processo = proc_open(
        [PHP_BINARY, 'parte.php', (string) $de, (string) ($de + 100)],
        [1 => ['pipe', 'w']],
        $canos,
    );
    $abertos[] = [$processo, $canos[1]];
}

$total = 0;

foreach ($abertos as [$processo, $saida]) {
    $total += (int) stream_get_contents($saida);
    fclose($saida);

    if (proc_close($processo) !== 0) {
        exit("uma das partes falhou\n");
    }
}

echo "$total vales\n";
printf("quatro processos: %.1f s\n", microtime(true) - $inicio);
```

Rodando com `php quatro.php`:

```text saída
400 vales
quatro processos: 0.4 s
```

- **O comando é um array.** O PHP passa cada pedaço separado, sem interpretar símbolos do terminal. Montar um texto com dados de fora abre espaço para alguém executar outra coisa.
- **`[1 => ['pipe', 'w']]`** é um cano ligado à saída do programa, para lermos o que ele escreve.
- **`proc_close`** devolve o código de saída. Zero é sucesso, e ignorar isso esconde falhas.

O componente **Process**, do Symfony, faz o mesmo com tempo limite e leitura mais cômoda. Vale a pena em um projeto real.

## Caminho 2: duplicar o processo

`pcntl_fork` cria uma cópia do processo naquele ponto. Os dois continuam da mesma linha, e o retorno diz quem é quem:

```php fork.php
<?php

require 'conta.php';

$inicio = microtime(true);
$filhos = [];

foreach ([0, 100, 200, 300] as $de) {
    $filho = pcntl_fork();

    if ($filho === 0) {                       // aqui é a cópia
        exit(assinar($de, $de + 100) === 100 ? 0 : 1);
    }

    $filhos[] = $filho;                       // aqui é o original
}

$certos = 0;

foreach ($filhos as $filho) {
    pcntl_waitpid($filho, $estado);
    $certos += pcntl_wexitstatus($estado) === 0 ? 1 : 0;
}

echo "$certos partes certas\n";
printf("com fork: %.1f s\n", microtime(true) - $inicio);
```

Rodando com `php fork.php`:

```text saída
4 partes certas
com fork: 0.4 s
```

As cópias **não dividem variáveis**. Se o filho muda `$total`, o pai não vê. A resposta volta por arquivo, por cano, pelo banco ou pelo código de saída.

:::perigo
Conexão com o banco aberta **antes** do `fork` é a mesma nas duas cópias, e as conversas se misturam. Abra a conexão depois, uma em cada filho. E nunca use `pcntl_fork` em uma página do site: só no terminal.
:::

`pcntl` não existe no Windows.

## Quantos processos

Mais que o número de núcleos não acelera uma conta: os processos passam a disputar. O mesmo trabalho com 1, 2, 4 e 8 partes, em um ambiente limitado a 4 núcleos:

```text saída
1 processo : 1.4 s
2 processos: 0.7 s
4 processos: 0.4 s
8 processos: 0.5 s
```

## E as threads?

*Threads* são linhas de execução dentro do mesmo processo. O PHP não oferece isso na linguagem. Existe a extensão `parallel`, que exige um PHP compilado de modo especial, o ZTS. Processos resolvem a grande maioria dos casos, com menos surpresa.

## O caminho mais comum: a fila

```ramos
Onde o trabalho nasce?
Alguém clicou em um botão no site | mande para uma fila e responda na hora
Um comando à noite, uma conta grande | processos em paralelo
Muitas chamadas de rede, pouca conta | assíncrono, em um processo só
Menos de um segundo de trabalho | não divida
```

A fila é paralelismo com organização: vários trabalhadores, cada um com uma tarefa, repetição em caso de falha e registro do que aconteceu.

> [!nao] Dois processos, a mesma linha do banco
>
> Quando dois processos mexem no mesmo estoque, a ordem deixa de ser garantida. Quem protege é o banco, com transação e trava. Dividir o trabalho em faixas que não se cruzam, como aqui, evita o problema na origem.

> [!atencao] O que fica
>
> Um script, um núcleo. Para conta pesada no terminal, divida em processos, até o número de núcleos. No site, use fila.
