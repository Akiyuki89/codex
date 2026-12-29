> [!definicao]
>
> Um **processo de longa duração** atende muitas visitas ou tarefas sem terminar entre uma e outra. São os que leem filas e os servidores como FrankenPHP, Octane e RoadRunner. Tudo o que está em memória **sobrevive** de uma tarefa para a seguinte.

> [!analogia] A lousa da sala de reunião
>
> Numa sala, a lousa é apagada depois de cada grupo. Na outra, ninguém apaga: o grupo das dez entra e encontra os **salários** que o das nove escreveu. A segunda sala poupa tempo, desde que alguém tenha a tarefa fixa de limpar.

```animacao
lousa-da-reuniao-php
```

## 1. O que sobra de uma pessoa para outra

```php carrinho.php
<?php

final class Sessao
{
    public static ?string $cliente = null;
}

function atender(?string $quem): string
{
    if ($quem !== null) {
        Sessao::$cliente = $quem;
    }

    return 'Olá, ' . (Sessao::$cliente ?? 'visitante');
}

// o mesmo processo, três visitas seguidas
echo atender('Marta'), "\n";
echo atender(null), "\n";
echo atender('João'), "\n";
```

Rodando com `php carrinho.php`:

```text saída
Olá, Marta
Olá, Marta
Olá, João
```

A segunda visita não estava identificada e foi chamada de Marta. No lugar do nome poderia estar o endereço, ou o pedido dela. No FPM comum isso não acontece, porque cada visita começa com `null`.

O conserto é não guardar dados da visita em `static`, `global` nem em serviço que vive muito. Passe por parâmetro:

```php limpo.php
<?php

final readonly class Visita
{
    public function __construct(public ?string $cliente) {}
}

function atender(Visita $visita): string
{
    return 'Olá, ' . ($visita->cliente ?? 'visitante');
}

echo atender(new Visita('Marta')), "\n";
echo atender(new Visita(null)), "\n";
```

Rodando com `php limpo.php`:

```text saída
Olá, Marta
Olá, visitante
```

## 2. A conexão que morreu

O processo ficou uma hora sem tarefas, e o banco fechou a conexão parada. A próxima consulta falha. Aqui, outra conexão derruba a primeira de propósito:

```php conexao.php
<?php

final class Banco
{
    private ?PDO $pdo = null;

    public function pdo(): PDO
    {
        return $this->pdo ??= new PDO('pgsql:host=127.0.0.1;dbname=floricultura', 'lia', 'laboratorio');
    }

    public function esquecer(): void
    {
        $this->pdo = null;
    }
}

function executar(Banco $banco, callable $tarefa): mixed
{
    try {
        $banco->pdo()->query('SELECT 1');
    } catch (PDOException) {
        echo "conexão caiu, abrindo outra\n";
        $banco->esquecer();
    }

    return $tarefa($banco->pdo());
}

$banco = new Banco();
$numero = $banco->pdo()->query('SELECT pg_backend_pid()')->fetchColumn();

// o banco fecha a nossa conexão
new Banco()->pdo()->query("SELECT pg_terminate_backend($numero)");
usleep(100_000);

echo executar($banco, fn (PDO $pdo) => $pdo->query("SELECT 'pedido 71 lido'")->fetchColumn()), "\n";
```

Rodando com `php conexao.php`:

```text saída
conexão caiu, abrindo outra
pedido 71 lido
```

A conferência acontece **antes** da tarefa. Repetir a tarefa inteira depois de uma falha no meio é arriscado: a primeira metade pode já ter sido gravada.

## 3. Memória e código velho

Mesmo com cuidado, algo sempre sobra. A regra é ter hora para sair:

```php trabalhador.php
<?php

$maximo = 1000;                  // tarefas
$memoria = 128 * 1024 * 1024;    // 128 MB
$fim = time() + 3600;            // 1 hora
$parar = false;

pcntl_async_signals(true);
pcntl_signal(SIGTERM, function () use (&$parar): void {
    echo "pediram para parar; termino esta e saio\n";
    $parar = true;
});

for ($feitas = 0; ! $parar && $feitas < $maximo; $feitas++) {
    if (time() >= $fim || memory_get_usage() > $memoria) {
        break;
    }

    echo 'tarefa ', $feitas + 1, " começou\n";
    $ate = microtime(true) + 0.5;

    while (microtime(true) < $ate) {
        usleep(10_000);   // o trabalho
    }

    echo 'tarefa ', $feitas + 1, " terminou\n";
}

echo "saí por bem\n";
```

O processo sai sozinho depois de mil tarefas, uma hora ou 128 MB. Outro programa, como o systemd ou o Supervisor, o liga de novo. Isso também resolve o código velho: **as classes ficam na memória**, e o arquivo novo só vale para o processo que nasceu depois. Toda publicação precisa reiniciar esses processos.

## 4. Desligar sem perder nada

`SIGTERM` é o sinal que o sistema manda para pedir que um programa termine. Veja o que acontece ao recebê-lo no meio da segunda tarefa:

```text saída
tarefa 1 começou
tarefa 1 terminou
tarefa 2 começou
pediram para parar; termino esta e saio
tarefa 2 terminou
saí por bem
```

A tarefa foi até o fim. Sem o tratamento, o processo morreria na hora, com a tarefa pela metade.

Quem mandou parar espera um tempo e depois mata à força, com `SIGKILL`, que não pode ser tratado. O padrão do Docker é 10 segundos. Se a sua tarefa dura mais, aumente a espera.

## A lista

- [ ] Nada da visita em `static`, `global` ou serviço único.
- [ ] Conferir a conexão antes de cada tarefa.
- [ ] Limite de tarefas, de tempo e de memória.
- [ ] Reiniciar a cada publicação.
- [ ] Tratar `SIGTERM`.
- [ ] A tarefa pode rodar duas vezes sem estragar nada.
- [ ] Alguém vigia e religa o processo.

> [!nao] Os frameworks já fazem boa parte
>
> `queue:work` do Laravel e `messenger:consume` do Symfony têm limites de tempo, de memória e de quantidade, e tratam o sinal de parada. Use as opções deles. O item que ninguém faz por você é o primeiro.

> [!atencao] O que fica
>
> Processo longo lembra. Não guarde dados da visita, confira conexões, tenha hora para sair e termine a tarefa antes de desligar.
