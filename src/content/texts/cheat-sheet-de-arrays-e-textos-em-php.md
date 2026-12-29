> [!definicao]
>
> As funções mais usadas de **arrays** e **textos**, separadas pela pergunta que você tem na cabeça. Tudo aqui rodou no PHP 8.6.

> [!analogia] O quadro de ferramentas com sombra
>
> Na parede da oficina, cada ferramenta tem o **contorno desenhado** atrás. Você não decora onde fica o alicate: olha a forma e pega. Se há um vazio, sabe o que falta. Sem o quadro, todo mundo aperta parafuso com faca, porque a faca estava à vista.

```animacao
quadro-com-sombra-php
```

## Transformar listas

```php listas.php
<?php

$flores = [
    ['nome' => 'rosa', 'preco' => 650, 'cor' => 'vermelha'],
    ['nome' => 'lírio', 'preco' => 1200, 'cor' => 'branca'],
    ['nome' => 'cravo', 'preco' => 320, 'cor' => 'branca'],
];

function ver(string $o, mixed $v): void
{
    printf("%-14s %s\n", $o, json_encode($v, JSON_UNESCAPED_UNICODE));
}

$nomes = array_column($flores, 'nome');

ver('column', $nomes);
ver('column chave', array_column($flores, 'preco', 'nome'));
ver('map', array_map(fn ($f) => $f['preco'] / 100, $flores));
ver('filter', array_filter($nomes, fn ($n) => $n !== 'rosa'));
ver('values', array_values(array_filter($nomes, fn ($n) => $n !== 'rosa')));
ver('reduce', array_reduce($flores, fn ($t, $f) => $t + $f['preco'], 0));
ver('sum', array_sum(array_column($flores, 'preco')));
ver('find', array_find($flores, fn ($f) => $f['preco'] < 500)['nome']);
ver('any, all', [array_any($flores, fn ($f) => $f['preco'] > 1000), array_all($flores, fn ($f) => $f['preco'] > 1000)]);
ver('first, last', [array_first($nomes), array_last($nomes)]);
```

Rodando com `php listas.php`:

```text saída
column         ["rosa","lírio","cravo"]
column chave   {"rosa":650,"lírio":1200,"cravo":320}
map            [6.5,12,3.2]
filter         {"1":"lírio","2":"cravo"}
values         ["lírio","cravo"]
reduce         2170
sum            2170
find           "cravo"
any, all       [true,false]
first, last    ["rosa","cravo"]
```

O `filter` manteve as chaves 1 e 2, e o JSON virou um objeto. `array_values` renumera. `array_find`, `any` e `all` são do 8.4; `first` e `last`, do 8.5.

## Juntar, cortar e comparar

```php juntar.php
<?php

require 'ver.php';

$a = ['rosa', 'cravo'];
$b = ['cravo', 'lírio'];

ver('espalhar', [...$a, ...$b]);
ver('unique', array_values(array_unique([...$a, ...$b])));
ver('diff', array_diff($a, $b));
ver('intersect', array_values(array_intersect($a, $b)));
ver('slice', array_slice(['a', 'b', 'c', 'd'], 1, 2));
ver('chunk', array_chunk(['a', 'b', 'c'], 2));
ver('combine', array_combine($a, [650, 320]));
ver('flip', array_flip($a));
ver('fill_keys', array_fill_keys($a, 0));
ver('range', range(0, 10, 5));
ver('mesclar', ['cor' => 'azul', 'haste' => 40] + ['cor' => 'branca', 'vaso' => true]);
ver('mesclar 2', [...['cor' => 'azul'], ...['cor' => 'branca']]);

['cor' => $cor, 'haste' => $haste] = ['cor' => 'azul', 'haste' => 40];
[$primeira, , $terceira] = ['x', 'y', 'z'];
echo "$cor $haste $primeira $terceira\n";
```

```text saída
espalhar       ["rosa","cravo","cravo","lírio"]
unique         ["rosa","cravo","lírio"]
diff           ["rosa"]
intersect      ["cravo"]
slice          ["b","c"]
chunk          [["a","b"],["c"]]
combine        {"rosa":650,"cravo":320}
flip           {"rosa":0,"cravo":1}
fill_keys      {"rosa":0,"cravo":0}
range          [0,5,10]
mesclar        {"cor":"azul","haste":40,"vaso":true}
mesclar 2      {"cor":"branca"}
azul 40 x z
```

Com `+`, a **primeira** chave ganha. Espalhando com `...`, ganha a **última**.

## Procurar e mexer

| Quero | Uso |
| --- | --- |
| saber se o valor existe | `in_array($x, $lista, true)` |
| saber se a chave existe | `isset($mapa['x'])`, ou `array_key_exists` se pode ser `null` |
| a chave de um valor | `array_search($x, $lista, true)`, e compare com `!== false` |
| pôr no fim, tirar do fim | `$lista[] = $x`, `array_pop($lista)` |
| pôr no começo, tirar do começo | `array_unshift`, `array_shift` (lentos em lista grande) |
| apagar uma chave | `unset($mapa['x'])` |
| contar | `count($lista)` |
| contar repetidos | `array_count_values($lista)` |

## Ordenar

| | Pelo valor | Mantém a chave | Pela chave |
| --- | --- | --- | --- |
| crescente | `sort` | `asort` | `ksort` |
| decrescente | `rsort` | `arsort` | `krsort` |
| com a sua regra | `usort` | `uasort` | `uksort` |

```php ordenar.php
<?php

require 'ver.php';

$flores = [['rosa', 650], ['lírio', 1200], ['cravo', 650]];
usort($flores, fn ($a, $b) => [$b[1], $a[0]] <=> [$a[1], $b[0]]);   // preço desce, nome sobe
ver('usort', $flores);

$arquivos = ['foto10', 'foto2', 'foto1'];
sort($arquivos);
ver('sort', $arquivos);
natsort($arquivos);
ver('natsort', array_values($arquivos));
```

Rodando com `php ordenar.php`:

```text saída
usort          [["lírio",1200],["cravo",650],["rosa",650]]
sort           ["foto1","foto10","foto2"]
natsort        ["foto1","foto2","foto10"]
```

Todas mudam o próprio array e devolvem `true`. Escrever `$x = sort($x)` perde a lista.

## Textos

```php textos.php
<?php

require 'ver.php';

$s = '  Buquê de Lírios ';
$t = trim($s);

ver('strlen, mb', [strlen($t), mb_strlen($t)]);
ver('maiúsculas', [strtoupper($t), mb_strtoupper($t)]);
ver('contém', [str_contains($t, 'de'), str_starts_with($t, 'Buq'), str_ends_with($t, 'x')]);
ver('pedaço', [mb_substr($t, 0, 5), mb_substr($t, -6)]);
ver('posição', [mb_strpos($t, 'de'), strpos($t, 'zebra')]);
ver('trocar', str_replace(['Buquê', 'de '], ['Vaso', ''], $t));
ver('explode', explode(';', 'rosa;cravo;'));
ver('implode', implode(', ', ['rosa', 'cravo']));
ver('limite', mb_strimwidth($t, 0, 10, '…'));
ver('completar', [str_pad('71', 5, '0', STR_PAD_LEFT), str_repeat('=', 5)]);
ver('primeira', mb_ucfirst('érica'));
```

Rodando com `php textos.php`:

```text saída
strlen, mb     [17,15]
maiúsculas    ["BUQUê DE LíRIOS","BUQUÊ DE LÍRIOS"]
contém        [true,true,false]
pedaço        ["Buquê","Lírios"]
posição      [6,false]
trocar         "Vaso Lírios"
explode        ["rosa","cravo",""]
implode        "rosa, cravo"
limite         "Buquê de …"
completar      ["00071","====="]
primeira       "Érica"
```

Sem o `mb_`, a conta sai em **bytes**, e a letra com acento ocupa dois. `strpos` pode devolver `0`, que é “achei no começo”: compare com `=== false`, ou use `str_contains`.

## Formatar

```php formatar.php
<?php

printf("%05d | %.2f | %-8s | %8s | %'*8s | %x | %b | %%\n", 71, 6.5, 'rosa', 'rosa', 'rosa', 255, 5);
echo number_format(1234567.891, 2, ',', '.'), "\n";
echo sprintf('%2$s de %1$s', 'lírio', 'buquê'), "\n";
echo ucwords('seu nino'), ' ', lcfirst('Nino'), ' ', nl2br("a\nb"), "\n";
echo json_encode(['flor' => 'lírio', 'ok' => true], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), "\n";
```

Rodando com `php formatar.php`:

```text saída
00071 | 6.50 | rosa     |     rosa | ****rosa | ff | 101 | %
1.234.567,89
buquê de lírio
Seu Nino nino a<br />
b
{"flor":"lírio","ok":true}
```

O `%8s` conta bytes. Para alinhar texto com acento, use `mb_str_pad`.

## Expressões regulares

```php regex.php
<?php

require 'ver.php';

$texto = 'Pedidos 71 e 72, entrega 05/12/2026';

ver('match', [preg_match('~(\d{2})/(\d{2})/(\d{4})~', $texto, $m), $m]);
ver('match_all', [preg_match_all('~\b\d+\b~', $texto, $n), $n[0]]);
ver('replace', preg_replace('~(\d{2})/(\d{2})/(\d{4})~', '$3-$2-$1', $texto));
ver('split', preg_split('~[\s,]+~', 'rosa, cravo  lírio'));
ver('letras', preg_match('~^\p{L}+$~u', 'lírio'));
```

Rodando com `php regex.php`:

```text saída
match          [1,["05\/12\/2026","05","12","2026"]]
match_all      [5,["71","72","05","12","2026"]]
replace        "Pedidos 71 e 72, entrega 2026-12-05"
split          ["rosa","cravo","lírio"]
letras         1
```

O `u` no fim faz a expressão entender acentos. Mais: [expressões regulares](/conceitos/expressoes-regulares-em-php).

> [!nao] A ordem dos parâmetros
>
> `array_map(função, lista)` e `array_filter(lista, função)`. Não há lógica para lembrar: é história. O editor mostra a ordem, e os argumentos nomeados resolvem: `array_filter(array: $x, callback: $f)`.

> [!atencao] O que fica
>
> Pense no que quer fazer, ache a linha, copie a forma. `mb_` para acentos, `true` no `in_array`, `array_values` depois do `filter`.
