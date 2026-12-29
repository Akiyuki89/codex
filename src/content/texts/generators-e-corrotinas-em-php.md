> [!definicao]
>
> Um **generator** é uma função com `yield`, a palavra que pausa e entrega um valor. Uma **corrotina** é uma função que pausa e continua, trocando informações com quem a chamou. No PHP, um generator pode fazer o papel de corrotina.

> [!analogia] O tricô na bolsa
>
> A avó faz tricô na sala de espera. Chamaram o número dela? Ela **guarda com a agulha no ponto** e vai. Na volta, continua do mesmo lugar, sem desmanchar nada. Com dois trabalhos na bolsa, ela alterna: um pouco do cachecol, um pouco da touca.

```animacao
trico-na-bolsa-php
```

## Pausar e continuar

```php pausa.php
<?php

function montar(): Generator
{
    echo "  cortei os caules\n";
    yield 'caules prontos';
    echo "  juntei as flores\n";
    yield 'flores juntas';
    echo "  amarrei a fita\n";

    return 'buquê pronto';
}

$tarefa = montar();
echo "chamei a função\n";

echo $tarefa->current(), "\n";
$tarefa->next();
echo $tarefa->current(), "\n";
$tarefa->next();

echo $tarefa->getReturn(), "\n";
```

Rodando com `php pausa.php`:

```text saída
chamei a função
  cortei os caules
caules prontos
  juntei as flores
flores juntas
  amarrei a fita
buquê pronto
```

Chamar `montar()` não executou nada: criou a tarefa parada no início. `current()` anda até o primeiro `yield`, e `next()` continua dali. No fim, `getReturn()` lê o que o `return` deixou.

O uso mais comum é [ler um arquivo grande linha por linha](/conceitos/arquivos-grandes-com-generators). Aqui o interesse é outro: a **pausa**.

## Mandar algo para dentro

`yield` também recebe. O valor enviado com `send()` aparece no lugar do `yield`:

```php caixa.php
<?php

function caixa(): Generator
{
    $total = 0;

    while (true) {
        $valor = yield $total;

        if ($valor === null) {
            return $total;
        }

        $total += $valor;
    }
}

$caixa = caixa();
$caixa->current();                  // anda até o primeiro yield

echo $caixa->send(650), "\n";
echo $caixa->send(1200), "\n";
$caixa->send(null);

echo 'fechado em ', $caixa->getReturn(), "\n";
```

Rodando com `php caixa.php`:

```text saída
650
1850
fechado em 1850
```

A função conversa com quem está fora sem perder o `$total`. É isso que faz dela uma corrotina.

## Revezar tarefas

Se cada tarefa pausa de vez em quando, um laço pequeno consegue tocar várias. Esse laço se chama **agendador**:

```php revezar.php
<?php

function arranjo(string $nome, int $passos): Generator
{
    for ($i = 1; $i <= $passos; $i++) {
        yield;
        echo "$nome: passo $i\n";
    }
}

$fila = new SplQueue();
$fila->enqueue(arranjo('buquê', 3));
$fila->enqueue(arranjo('coroa', 2));

while (! $fila->isEmpty()) {
    $tarefa = $fila->dequeue();
    $tarefa->next();                // anda até a próxima pausa

    if ($tarefa->valid()) {
        $fila->enqueue($tarefa);
    }
}
```

Rodando com `php revezar.php`:

```text saída
buquê: passo 1
coroa: passo 1
buquê: passo 2
coroa: passo 2
buquê: passo 3
```

O buquê e a coroa andaram juntos, em um processo só. Isso é **multitarefa cooperativa**: cada tarefa precisa colaborar, pausando. Se uma delas fizer uma conta de dez segundos sem `yield`, a outra espera dez segundos.

## Revezar e fazer ao mesmo tempo

| | Revezar (concorrência) | Ao mesmo tempo (paralelismo) |
| --- | --- | --- |
| Quem trabalha | uma pessoa alternando | várias pessoas |
| Ganha quando | há muita **espera**: rede, banco, disco | há muita **conta** |
| No PHP | generators, Fibers, Swoole, AMPHP | vários processos |

No exemplo acima não houve ganho de tempo, porque não havia espera. O ganho aparece quando a pausa coincide com “estou esperando a resposta do fornecedor”.

## O limite dos generators

Só a função que tem o `yield` pausa. Se ela chama outra, e a outra quer pausar, as duas viram generators, e quem chamou precisa de `yield from`:

```php dentro.php
<?php

function lavar(): Generator
{
    yield 'lavando o vaso';

    return 'vaso limpo';
}

function preparar(): Generator
{
    $vaso = yield from lavar();
    yield "$vaso, colocando água";
}

foreach (preparar() as $passo) {
    echo $passo, "\n";
}
```

Rodando com `php dentro.php`:

```text saída
lavando o vaso
vaso limpo, colocando água
```

`yield from` repassa as pausas de dentro e recebe o `return`. Funciona, mas a mudança contamina todo o caminho: cada função entre o topo e a pausa precisa mudar. As [Fibers](/conceitos/fibers-em-php) resolveram isso.

> [!nao] Hoje, generator é para sequências
>
> Bibliotecas assíncronas antigas usavam `yield` em toda parte. As atuais usam Fibers. Continue usando generator para produzir valores aos poucos, que é onde ele é imbatível.

> [!atencao] O que fica
>
> `yield` pausa e guarda o estado, `send` conversa, e um agendador reveza. Revezar ajuda quando há espera, e não quando há conta.
