> [!definicao]
>
> Um **generator** é uma função que entrega valores **um de cada vez**, com `yield`. Entre um e outro, ela fica parada, lembrando de onde estava. Assim, nunca é preciso ter todos os valores na memória.

> [!analogia] A esteira do depósito
>
> Chegaram dez mil vasos. Descarregar tudo no chão da loja é impossível: não cabe. O depósito tem uma **esteira**: vem um vaso, o Téo cola a etiqueta, põe na prateleira, e só então a esteira anda. O chão está sempre livre. E não importa se são dez vasos ou dez mil.

```animacao
esteira-do-deposito-php
```

## O problema

Um arquivo com 300 mil vendas:

```php tudo.php
<?php
declare(strict_types=1);

$total = 0;

foreach (file('vendas.csv') as $linha) {
    $total += (int) explode(';', $linha)[2];
}

echo $total, ' com ', round(memory_get_peak_usage() / 1048576, 1), " MB\n";
```

Rodando com `php tudo.php`:

```text saída
254790400 com 26.7 MB
```

`file` montou um array de 300 mil textos para usar um por vez. Com um limite de 16 MB, nem chega ao fim:

```text saída
Allowed memory size of 16777216 bytes exhausted
```

## Com yield

```php aos-poucos.php
<?php
declare(strict_types=1);

/** @return Generator<int, string> */
function linhas(string $caminho): Generator
{
    $arquivo = fopen($caminho, 'r');

    if ($arquivo === false) {
        throw new RuntimeException("Não abri: $caminho");
    }

    try {
        while (($linha = fgets($arquivo)) !== false) {
            yield rtrim($linha, "\n");
        }
    } finally {
        fclose($arquivo);
    }
}

$total = 0;

foreach (linhas('vendas.csv') as $linha) {
    $total += (int) explode(';', $linha)[2];
}

echo $total, ' com ', round(memory_get_peak_usage() / 1048576, 1), " MB\n";
```

Rodando com `php aos-poucos.php`:

```text saída
254790400 com 0.5 MB
```

O mesmo resultado. A memória não depende mais do tamanho do arquivo: com 300 milhões de linhas, seria a mesma.

## A pausa, em câmera lenta

```php pausa.php
<?php
declare(strict_types=1);

function vasos(): Generator
{
    echo "[esteira] trago o 1\n";
    yield 'vaso 1';
    echo "[esteira] trago o 2\n";
    yield 'vaso 2';
    echo "[esteira] acabou\n";
}

$esteira = vasos();
echo "ainda não andou\n";

foreach ($esteira as $vaso) {
    echo "  etiqueto o $vaso\n";
}
```

Rodando com `php pausa.php`:

```text saída
ainda não andou
[esteira] trago o 1
  etiqueto o vaso 1
[esteira] trago o 2
  etiqueto o vaso 2
[esteira] acabou
```

Chamar a função **não a executa**. Ela só anda quando o `foreach` pede.

## Encadear esteiras

Cada função faz uma coisa e passa adiante:

```php encadear.php
<?php
declare(strict_types=1);

function linhas(string $caminho): Generator
{
    $arquivo = fopen($caminho, 'r');
    while (($linha = fgets($arquivo)) !== false) {
        yield rtrim($linha, "\n");
    }
    fclose($arquivo);
}

function vendas(iterable $linhas): Generator
{
    foreach ($linhas as $linha) {
        [$numero, $flor, $centavos] = explode(';', $linha);
        yield ['numero' => (int) $numero, 'flor' => $flor, 'centavos' => (int) $centavos];
    }
}

function somente(iterable $vendas, string $flor): Generator
{
    foreach ($vendas as $venda) {
        if ($venda['flor'] === $flor) {
            yield $venda;
        }
    }
}

$achadas = 0;

foreach (somente(vendas(linhas('vendas.csv')), 'lirio') as $venda) {
    echo $venda['numero'], ': ', $venda['centavos'], "\n";
    if (++$achadas === 3) {
        break;
    }
}

echo round(memory_get_peak_usage() / 1048576, 1), " MB\n";
```

Rodando com `php encadear.php`:

```text saída
1: 501
4: 504
7: 507
0.5 MB
```

Com três achadas, o `break` parou tudo. O resto do arquivo **nem foi lido**.

`iterable` quer dizer “qualquer coisa que se possa percorrer”: array ou generator.

## As pegadinhas

- **Só uma vez.** Percorrido, acabou. Para repetir, chame a função de novo.
- **Sem `count`.** Ele não sabe quantos virão.
- **`iterator_to_array`** traz tudo para a memória, e o ganho some.
- **A memória volta** se você guardar cada item em um array dentro do laço.

## Onde mais serve

| Situação | Ganho |
| --- | --- |
| Exportar planilha enorme | Escreve enquanto lê |
| Ler tabela grande do banco | Uma linha por vez |
| Buscar páginas de uma API | Só pede a próxima se precisar |

## O que fica

- [ ] Arquivo de tamanho desconhecido, eu leio por linha.
- [ ] O `fclose` está em um `finally`.
- [ ] Minhas funções aceitam `iterable`.
- [ ] Não uso generator para uma lista de vinte itens.

> [!nao] Fica mais rápido?
>
> Às vezes um pouco, às vezes nada. O ganho é de **memória**. É ela que derruba o servidor quando dez pessoas exportam ao mesmo tempo.

> [!atencao] Lembre assim
>
> Um vaso por vez na esteira. O chão fica livre, sejam dez ou dez mil.
