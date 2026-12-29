> [!definicao]
>
> Um **erro de desempenho** é um código que dá a resposta certa e gasta muito mais do que precisava. Ele passa nos testes, porque com dez registros ninguém percebe. Aparece meses depois, com dez mil.

> [!analogia] As idas ao mercado
>
> A lista tem vinte itens, e a pessoa volta para casa depois de **cada um**. Vinte viagens de meia hora. Trocar o carro por um mais rápido ajuda um pouco. Levar a lista inteira resolve. Quase todo sistema lento tem alguém fazendo vinte viagens.

```animacao
idas-ao-mercado-php
```

## 1. Consulta dentro do laço

```php laco.php
<?php

require 'base.php';

$pedidos = range(1, 500);

tempo('uma por pedido', function () use ($pdo, $pedidos) {
    $itens = [];

    foreach ($pedidos as $id) {
        $busca = $pdo->prepare('SELECT * FROM desempenho_itens WHERE pedido = ?');
        $busca->execute([$id]);
        $itens[$id] = $busca->fetchAll();
    }

    return $itens;
});

tempo('uma para todos', function () use ($pdo, $pedidos) {
    $marcas = implode(',', array_fill(0, count($pedidos), '?'));
    $busca = $pdo->prepare("SELECT * FROM desempenho_itens WHERE pedido IN ($marcas)");
    $busca->execute($pedidos);
    $itens = [];

    foreach ($busca as $item) {
        $itens[$item['pedido']][] = $item;
    }

    return $itens;
});
```

Rodando com `php laco.php`:

```text saída
uma por pedido                142.0 ms
uma para todos                  9.6 ms
```

O banco está no mesmo computador. Com o banco em outra máquina, cada ida custa mais 0,5 ms ou 1 ms, e a primeira opção cresce **500 vezes** isso. É o [problema N mais 1](/conceitos/problema-n-mais-1-em-php).

## 2. Falta de índice

A mesma consulta, antes e depois de criar um índice:

```php indice.php
<?php

require 'base.php';

$buscar = function () use ($pdo) {
    for ($i = 1; $i <= 20; $i++) {
        $pdo->query("SELECT id FROM desempenho_pedidos WHERE cliente = $i")->fetchAll();
    }
};

$pdo->exec('DROP INDEX IF EXISTS desempenho_cliente');
tempo('20 buscas sem índice', $buscar);

$pdo->exec('CREATE INDEX desempenho_cliente ON desempenho_pedidos (cliente)');
tempo('20 buscas com índice', $buscar);
```

Rodando com `php indice.php`:

```text saída
20 buscas sem índice          303.4 ms
20 buscas com índice            6.9 ms
```

Um **índice** é como o do fim de um livro: diz em que página está cada assunto. Sem ele, o banco lê a tabela inteira. Procure por colunas usadas em `WHERE`, `JOIN` e `ORDER BY`, e confirme com `EXPLAIN ANALYZE`.

## 3. Buscar tudo para usar pouco

```php tudo.php
<?php

require 'base.php';

$casos = [
    'contar no PHP' => fn () => count($pdo->query('SELECT * FROM desempenho_pedidos LIMIT 60000')->fetchAll()),
    'contar no banco' => fn () => $pdo->query('SELECT count(*) FROM desempenho_pedidos WHERE id <= 60000')->fetchColumn(),
];

foreach ($casos as $nome => $caso) {
    memory_reset_peak_usage();
    tempo($nome, $caso);
    printf("  memória no pico: %d MB\n", memory_get_peak_usage() / 1024 / 1024);
}
```

Rodando com `php tudo.php`:

```text saída
contar no PHP                  87.1 ms
  memória no pico: 74 MB
contar no banco                61.0 ms
  memória no pico: 0 MB
```

`SELECT *` traz também o texto longo que ninguém usou. Peça só as colunas necessárias, conte e some no banco, e **pagine** toda lista que pode crescer.

## 4. Procurar em lista dentro de laço

```php procurar.php
<?php

require 'base.php';

$bloqueados = range(1, 20_000);
$clientes = range(15_000, 25_000);

tempo('in_array', fn () => array_filter($clientes, fn ($c) => ! in_array($c, $bloqueados, true)));

tempo('chaves com isset', function () use ($bloqueados, $clientes) {
    $mapa = array_flip($bloqueados);

    return array_filter($clientes, fn ($c) => ! isset($mapa[$c]));
});
```

Rodando com `php procurar.php`:

```text saída
in_array                      127.7 ms
chaves com isset                0.7 ms
```

`in_array` olha um por um. `isset` em uma chave vai direto. Com listas de dez itens, tanto faz.

## 5. `array_merge` acumulando

```php juntar.php
<?php

require 'base.php';

$grupos = array_fill(0, 3000, range(1, 20));

tempo('array_merge no laço', function () use ($grupos) {
    $tudo = [];

    foreach ($grupos as $grupo) {
        $tudo = array_merge($tudo, $grupo);     // copia tudo de novo
    }

    return $tudo;
});

tempo('uma vez no fim', fn () => array_merge(...$grupos));
```

Rodando com `php juntar.php`:

```text saída
array_merge no laço            74.7 ms
uma vez no fim                  0.1 ms
```

A cada volta, a lista inteira é copiada, e ela só cresce.

## 6. Fazer o cliente esperar

Enviar e-mail, gerar PDF e avisar outro sistema dentro da visita. Se o servidor de e-mail leva 2 segundos, a pessoa espera 2 segundos. Grave o pedido, ponha a tarefa em uma **fila** e responda. Vale também para falha: o e-mail fora do ar não deveria impedir a venda.

## 7. Chamada externa sem limite

`file_get_contents` em um endereço espera **60 segundos** por padrão. Se o fornecedor trava, os trabalhadores do FPM travam junto, um a um, até o site inteiro parar. Tempo limite curto em toda chamada, e chamadas independentes [ao mesmo tempo](/conceitos/consumir-apis-em-php).

## 8. Arquivo inteiro na memória

`file()` e `file_get_contents` carregam tudo. Um arquivo de 500 MB pede mais de 500 MB. Leia aos poucos, com [generators](/conceitos/arquivos-grandes-com-generators).

## Em que ordem procurar

```ramos
O que o perfil mostrou?
Muitas consultas iguais | item 1
Uma consulta demorada | itens 2 e 3
Espera por rede | itens 6 e 7
Função sua com muitas chamadas | itens 4 e 5
Muito tempo carregando arquivos | OPcache e autoload
```

## O que não adianta

- [ ] Trocar aspas duplas por simples.
- [ ] Trocar `foreach` por `for`.
- [ ] Juntar classes em um arquivo só.
- [ ] Pôr `&` nos parâmetros “para não copiar”.
- [ ] Atualizar o servidor antes de olhar as consultas.

Uma troca que costuma valer: **atualizar o PHP**. Você ganha velocidade e correções sem reescrever o sistema.

> [!nao] Conte as consultas em desenvolvimento
>
> Mostre no rodapé da página, só no seu computador, o número de consultas e o tempo total. Quando ele pula de 6 para 206 depois de uma mudança, você descobre antes do cliente.

> [!atencao] O que fica
>
> Viagens demais, falta de índice e trabalho na hora errada explicam a maioria dos casos. Meça, procure nessa ordem, e deixe os detalhes de sintaxe em paz.
