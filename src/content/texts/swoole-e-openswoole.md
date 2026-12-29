> [!definicao]
>
> **Swoole** é uma extensão do PHP com um servidor de rede e **corrotinas**, tarefas leves que pausam ao esperar. **OpenSwoole** nasceu dela em 2021 e seguiu por conta própria. As duas são parecidas, com nomes de classes e versões próprias.

> [!analogia] A escada que virou rolante
>
> As pessoas sobem do mesmo jeito, pisando nos mesmos degraus. O que mudou foi **o chão**: agora ele também anda. Ninguém reaprendeu a subir escada. Mas quem deixar a mala parada no degrau vai descobrir que ela foi parar em outro lugar.

```animacao
escada-rolante-php
```

## Um servidor em um arquivo

Sem Nginx e sem FPM. O próprio script escuta a porta:

```php servidor.php
<?php

use OpenSwoole\Http\Request;
use OpenSwoole\Http\Response;
use OpenSwoole\Http\Server;

$servidor = new Server('127.0.0.1', 9501);

$servidor->set([
    'worker_num' => 1,
    'hook_flags' => OpenSwoole\Runtime::HOOK_ALL,
    'log_level' => OpenSwoole\Constant::LOG_WARNING,
]);

$servidor->on('request', function (Request $pedido, Response $resposta): void {
    sleep(1);                       // um fornecedor lento
    $resposta->end("pronto\n");
});

$servidor->start();
```

Um processo só, e cada visita dorme 1 segundo. Cinco clientes ao mesmo tempo:

```text saída
pronto
pronto
pronto
pronto
pronto
cinco clientes em 1009 ms
```

No FPM, com um trabalhador, seriam 5 segundos. O `sleep` aqui é o comum do PHP. A opção `HOOK_ALL` troca, por baixo, as funções que esperam por versões que **pausam a corrotina** e deixam outra trabalhar.

## Corrotinas

Em um script de terminal, `go` cria a tarefa e um canal junta os resultados:

```php precos.php
<?php

use OpenSwoole\Coroutine;
use OpenSwoole\Coroutine\Channel;
use OpenSwoole\Runtime;

Runtime::enableCoroutine(true, Runtime::HOOK_ALL);

Coroutine::run(function (): void {
    $inicio = microtime(true);
    $canal = new Channel(3);

    foreach (['rosa' => 0.3, 'lírio' => 0.1, 'cravo' => 0.2] as $flor => $demora) {
        go(function () use ($canal, $flor, $demora): void {
            usleep((int) ($demora * 1_000_000));     // a consulta
            $canal->push("$flor respondeu");
        });
    }

    for ($i = 0; $i < 3; $i++) {
        echo $canal->pop(), "\n";
    }

    printf("levou %.1f s\n", microtime(true) - $inicio);
});
```

Rodando com `php precos.php`:

```text saída
lírio respondeu
cravo respondeu
rosa respondeu
levou 0.3 s
```

Um **canal** é uma fila entre corrotinas: uma põe, a outra tira, e quem tira espera se estiver vazia. As respostas chegaram na ordem de quem terminou.

## O perigo novo

Em um worker comum, a sobra de uma visita aparece na **próxima**. Aqui é mais sério: várias visitas estão abertas **ao mesmo tempo**, no mesmo processo.

```php mistura.php
<?php

use OpenSwoole\Coroutine;
use OpenSwoole\Runtime;

Runtime::enableCoroutine(true, Runtime::HOOK_ALL);

final class Atual
{
    public static string $cliente = '';
}

Coroutine::run(function (): void {
    foreach (['Marta', 'João'] as $nome) {
        go(function () use ($nome): void {
            Atual::$cliente = $nome;
            Coroutine::getContext()['cliente'] = $nome;

            usleep(10_000);        // consulta ao banco

            echo "sou $nome; a variável estática diz ", Atual::$cliente,
                ', o contexto diz ', Coroutine::getContext()['cliente'], "\n";
        });
    }
});
```

Rodando com `php mistura.php`:

```text saída
sou Marta; a variável estática diz João, o contexto diz Marta
sou João; a variável estática diz João, o contexto diz João
```

A Marta pausou, o João entrou e sobrescreveu. Dados da visita vão por parâmetro ou no **contexto** da corrotina, que é só dela.

Conexão com o banco é igual: uma conexão não atende duas consultas juntas. Use um **conjunto de conexões**, em que cada corrotina pega uma e devolve.

## Qual dos dois

| | Swoole | OpenSwoole |
| --- | --- | --- |
| Nomes das classes | `Swoole\...` | `OpenSwoole\...` |
| Versão em dezembro de 2026 | 6.3.3 | 26.11.1 |
| PHP 8.6 | ainda não compila | funciona |
| Exemplo de quem usa | Hyperf, Laravel Octane | Laravel Octane |

A linha do PHP 8.6 foi conferida compilando as duas. O Swoole 6.3.3 recusa: “require PHP version 8.5 or earlier”. No PHP 8.5 ele compilou, e o teste dos cinco clientes deu o mesmo resultado:

```text saída
pronto
pronto
pronto
pronto
pronto
cinco clientes em 1006 ms
```

Não instale as duas juntas.

## Vale a pena?

```ramos
O que você precisa?
Conversa em tempo real, milhares de conexões abertas | é o terreno dele
Muitas chamadas externas por visita | ajuda bastante
Site comum com Laravel | FPM ou FrankenPHP; ou Octane, se medir ganho
Hospedagem sem acesso para instalar extensão | não dá
```

O preço: uma extensão a mais para atualizar, depuração mais difícil e o cuidado permanente com estado dividido. E a troca automática não alcança tudo. Uma extensão que faz a própria espera em C continua parando o processo inteiro.

> [!nao] Conta pesada trava todo mundo
>
> Corrotinas se revezam quando esperam. Um cálculo de 3 segundos não espera nada, e nesses 3 segundos nenhuma outra visita daquele processo anda. Mande esse trabalho para uma fila.

> [!atencao] O que fica
>
> Servidor próprio e pausas automáticas, com código de aparência comum. Em troca, nada de dado da visita em variável dividida.
