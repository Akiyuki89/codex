> [!definicao]
>
> Um **stream** (“fluxo”) é um caminho por onde os bytes passam aos poucos. Arquivo, conexão de rede, memória e teclado têm **a mesma interface**: abre, lê ou escreve, fecha.

> [!analogia] A mangueira
>
> A água vem da rua, da caixa ou do poço. Na ponta, a mangueira é **a mesma**, e o Nino rega do mesmo jeito. Pode pôr um filtro no meio, e o jardim nem percebe. E ele nunca enche um balde do tamanho da caixa-d’água para regar: a água **passa**.

```animacao
mangueira-do-jardim-php
```

## A mesma função, origens diferentes

```php origens.php
<?php
declare(strict_types=1);

/** @param resource $cano */
function contarLinhas($cano): int
{
    $total = 0;
    while (fgets($cano) !== false) {
        $total++;
    }

    return $total;
}

file_put_contents('/tmp/flores.txt', "rosa\nlírio\ncravo\n");
$arquivo = fopen('/tmp/flores.txt', 'r');
echo 'arquivo: ', contarLinhas($arquivo), "\n";
fclose($arquivo);

$memoria = fopen('php://memory', 'r+');
fwrite($memoria, "um\ndois\n");
rewind($memoria);
echo 'memória: ', contarLinhas($memoria), "\n";
fclose($memoria);

echo 'teclado: ', contarLinhas(STDIN), "\n";
```

Rodando com `php origens.php`:

```text saída
arquivo: 3
memória: 2
teclado: 4
```

A função não sabe de onde veio. Por isso é fácil testá-la: em vez de um arquivo, entregue um `php://memory`.

`rewind` volta ao começo. Sem ele, a leitura continuaria **depois** do que foi escrito, e não acharia nada.

## Os endereços do PHP

| Endereço | É |
| --- | --- |
| `php://input` | O corpo do pedido, cru: JSON de uma API |
| `php://output` | O mesmo lugar do `echo` |
| `php://stdin`, `php://stderr` | Entrada e saída de erro do terminal |
| `php://memory` | Arquivo que só existe na memória |
| `php://temp` | Na memória até 2 MB; depois, no disco |
| Um endereço `https` | Uma página na internet |

## Ligar dois canos

Baixar um arquivo para o disco, sem passar por uma variável:

```php copiar.php
<?php
declare(strict_types=1);

file_put_contents('/tmp/grande.bin', random_bytes(1024));
$f = fopen('/tmp/grande.bin', 'r+');
ftruncate($f, 200 * 1024 * 1024);
fclose($f);

$de = fopen('/tmp/grande.bin', 'r');
$para = fopen('/tmp/copia.bin', 'w');

$bytes = stream_copy_to_stream($de, $para);

fclose($de);
fclose($para);

printf("%d MB copiados com %.1f MB de memória\n",
    $bytes / 1048576, memory_get_peak_usage() / 1048576);

unlink('/tmp/grande.bin');
unlink('/tmp/copia.bin');
```

Rodando com `php copiar.php`:

```text saída
200 MB copiados com 0.5 MB de memória
```

Duzentos megabytes passaram, e a memória ficou quase parada.

Para entregar um arquivo grande ao visitante, é a mesma ideia: `readfile($caminho)` manda do disco para a saída aos poucos.

## Filtro no meio

```php filtro.php
<?php
declare(strict_types=1);

$saida = fopen('/tmp/recado.gz', 'w');
stream_filter_append($saida, 'zlib.deflate', STREAM_FILTER_WRITE, ['window' => 31]);

for ($i = 0; $i < 1000; $i++) {
    fwrite($saida, "Rosas vermelhas para a Marta\n");
}
fclose($saida);

echo 'escrevi ', 1000 * 29, ' bytes, no disco há ', filesize('/tmp/recado.gz'), "\n";
echo strtok(file_get_contents('compress.zlib:///tmp/recado.gz'), "\n"), "\n";
```

Rodando com `php filtro.php`:

```text saída
escrevi 29000 bytes, no disco há 137
Rosas vermelhas para a Marta
```

O `fwrite` não mudou. O filtro comprimiu no caminho.

## Rede: sempre com limite

```php
$contexto = stream_context_create([
    'http' => ['timeout' => 5, 'header' => "Accept: application/json\r\n"],
]);

$resposta = file_get_contents('https://api.exemplo.com.br/cep', false, $contexto);
```

Sem `timeout`, o PHP espera até **60 segundos**. Dez visitantes esperando, e o site inteiro para. Para algo além de um pedido simples, use um cliente HTTP, como o Guzzle.

:::perigo
`file_get_contents($_GET['url'])` deixa o visitante escolher aonde o **seu servidor** vai, inclusive dentro da sua rede. Nunca abra endereço vindo de fora sem uma lista do que é permitido.
:::

## Quando pensar em stream

- [ ] O tamanho pode crescer sem aviso.
- [ ] Só preciso passar adiante, sem olhar o todo.
- [ ] Quero testar leitura sem criar arquivo.
- [ ] Vou comprimir ou converter no caminho.

> [!nao] O tipo resource
>
> `fopen` devolve um `resource`, um tipo antigo que não dá para escrever na assinatura. Por isso o comentário `@param resource`. O PHP vem trocando esses por objetos, um de cada vez.

> [!atencao] Lembre assim
>
> Da rua, da caixa ou do poço: a mangueira é a mesma, e a água passa.
