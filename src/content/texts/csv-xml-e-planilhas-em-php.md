> [!definicao]
>
> **CSV** é um texto em que cada linha é um registro e um sinal separa os campos. **XML** organiza os dados em etiquetas que se encaixam. **XLSX** é o arquivo do Excel: vários XML dentro de um zip.

> [!analogia] Três jeitos de mandar a lista
>
> O fornecedor pode ditar a lista por telefone: “rosa, trinta; lírio, oito”. Rápido, e se uma flor tiver **vírgula no nome**, dá confusão. Pode mandar um formulário com campos **dentro** de campos: comprido, e sem dúvida nenhuma. Ou pode mandar a prancheta inteira, com cores e contas. Cada um serve a uma coisa.

```animacao
tres-jeitos-de-mandar-php
```

## CSV: não corte com explode

```php corte.php
<?php
$linha = '1042;"Buquê; grande";"Diz ""te amo"""';

print_r(explode(';', $linha));
print_r(str_getcsv($linha, separator: ';', escape: ''));
```

Rodando com `php corte.php`:

```text saída
Array
(
    [0] => 1042
    [1] => "Buquê
    [2] =>  grande"
    [3] => "Diz ""te amo"""
)
Array
(
    [0] => 1042
    [1] => Buquê; grande
    [2] => Diz "te amo"
)
```

As aspas existem para o campo poder ter o separador dentro. `explode` não sabe disso.

## Ler

```php ler.php
<?php
declare(strict_types=1);

function registros(string $caminho): Generator
{
    $arquivo = fopen($caminho, 'r');
    $colunas = fgetcsv($arquivo, separator: ';', escape: '');

    while (($campos = fgetcsv($arquivo, separator: ';', escape: '')) !== false) {
        yield array_combine($colunas, $campos);
    }
    fclose($arquivo);
}

function centavos(string $preco): int
{
    return (int) str_replace(['.', ','], '', $preco);
}

foreach (registros('flores.csv') as $r) {
    $chegada = DateTimeImmutable::createFromFormat('!d/m/Y', $r['chegada']);
    printf("%s: %d centavos, chega em %s\n", $r['flor'], centavos($r['preco']), $chegada->format('Y-m-d'));
}
```

Rodando com `php ler.php`:

```text saída
Rosa: 550 centavos, chega em 2027-05-09
Lírio: 1200 centavos, chega em 2027-05-10
Cravo; misto: 325 centavos, chega em 2027-05-10
```

A primeira linha dá nome às colunas. Assim, se alguém trocar a ordem, o programa continua certo.

O `escape: ''` desliga um comportamento antigo do PHP que não faz parte do formato. Desde o 8.4, quem não o informa recebe um aviso.

## Escrever para o Excel

```php escrever.php
<?php
declare(strict_types=1);

$saida = fopen('para-o-contador.csv', 'w');
fwrite($saida, "\xEF\xBB\xBF");

fputcsv($saida, ['flor', 'preço'], ';', escape: '', eol: "\r\n");
fputcsv($saida, ['Lírio', '12,00'], ';', escape: '', eol: "\r\n");
fclose($saida);

echo bin2hex(substr(file_get_contents('para-o-contador.csv'), 0, 3)), "\n";
echo substr(file_get_contents('para-o-contador.csv'), 3);
```

Rodando com `php escrever.php`:

```text saída
efbbbf
flor;preço
Lírio;12,00
```

Aqueles três bytes no começo se chamam **BOM**. Com eles, o Excel entende os acentos. Sem eles, aparece `LÃ­rio`.

:::perigo
Um campo que começa com `=`, `+`, `-` ou `@` vira **fórmula** quando abrem a planilha. Se o texto veio de um visitante, ponha um apóstrofo na frente.
:::

## XML

```php xml.php
<?php
declare(strict_types=1);

$texto = <<<XML
<nota numero="881">
  <item><flor>Rosa</flor><qtd>30</qtd></item>
  <item><flor>Lírio</flor><qtd>8</qtd></item>
</nota>
XML;

$nota = simplexml_load_string($texto);

echo 'Nota ', $nota['numero'], "\n";

foreach ($nota->item as $item) {
    echo $item->qtd, ' x ', $item->flor, "\n";
}

$total = array_sum(array_map(intval(...), $nota->xpath('//qtd')));
echo "Total: $total\n";
```

Rodando com `php xml.php`:

```text saída
Nota 881
30 x Rosa
8 x Lírio
Total: 38
```

Nota fiscal eletrônica é XML. `->item` entra na etiqueta, e `['numero']` lê um atributo. O `xpath` é uma linguagem de busca: `//qtd` são todas as `qtd`, onde estiverem. Para arquivos enormes, use o `XMLReader`, que lê aos poucos.

## Excel de verdade

```php excel.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use OpenSpout\Common\Entity\Row;
use OpenSpout\Reader\XLSX\Reader;
use OpenSpout\Writer\XLSX\Writer;

$escritor = new Writer();
$escritor->openToFile('vendas.xlsx');
$escritor->addRow(Row::fromValues(['flor', 'qtd']));
$escritor->addRow(Row::fromValues(['Lírio', 8]));
$escritor->close();

$leitor = new Reader();
$leitor->open('vendas.xlsx');
foreach ($leitor->getSheetIterator() as $aba) {
    foreach ($aba->getRowIterator() as $linha) {
        echo implode(' | ', $linha->toArray()), "\n";
    }
}
$leitor->close();
```

Rodando com `php excel.php`:

```text saída
flor | qtd
Lírio | 8
```

| Biblioteca | Escolha quando |
| --- | --- |
| **OpenSpout** | Só linhas e colunas, arquivo grande |
| **PhpSpreadsheet** | Fórmulas, cores, gráficos, planilha já existente |
| **League CSV** | Muito CSV, com filtros e conversões |

A segunda faz muito mais e carrega a planilha **inteira** na memória.

## O que fica

- [ ] Pergunto antes: qual separador, qual acentuação, há cabeçalho?
- [ ] Leio pelo nome da coluna, e não pela posição.
- [ ] Converto preço e data na entrada.
- [ ] Se posso escolher o formato entre sistemas, escolho JSON.

> [!nao] Acento quebrado
>
> Arquivo antigo do Windows costuma vir em `Windows-1252`. Converta: `mb_convert_encoding($texto, 'UTF-8', 'Windows-1252')`.

> [!atencao] Lembre assim
>
> Por telefone, por formulário ou a prancheta inteira. Combine antes qual vem.
