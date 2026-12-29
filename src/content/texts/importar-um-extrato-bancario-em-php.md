> [!definicao]
>
> **Importar** é ler um arquivo feito por outro sistema e trazer para o seu o que presta. A dificuldade nunca é ler o que está certo: é decidir o que fazer com o que veio **errado**.

> [!analogia] O caixa de moedas
>
> O Nino despeja o cofrinho no contador de moedas. Ele separa por tamanho e soma. Botão de camisa e ficha de fliperama caem na **bandeja de rejeito**. Ele não para a cada botão, nem conta botão como moeda. No fim, há duas respostas: quanto deu e **o que sobrou na bandeja**.

```animacao
contador-de-moedas-php
```

## O arquivo do banco

Um extrato de verdade é assim:

```text saída
Extrato de conta;;;
Data;Histórico;Documento;Valor
07/05/2027;PIX RECEBIDO MARTA;881;90,00
07/05/2027;TARIFA PACOTE;882;-29,90
08/05/2027;PIX RECEBIDO JOÃO;883;1.250,00
31/02/2027;LANÇAMENTO ESTRANHO;884;10,00
09/05/2027;COMPRA FLORES;885;-430,5O
09/05/2027;PIX RECEBIDO BIA;886;45,00
;;;
```

Repare nas armadilhas: um título antes do cabeçalho, acento antigo do Windows, ponto no milhar, 31 de fevereiro, uma letra **O** no lugar do zero (`430,5O`) e uma linha vazia no fim.

## O que é um lançamento

```php src/Lancamento.php
<?php
declare(strict_types=1);

final readonly class Lancamento
{
    private function __construct(
        public DateTimeImmutable $dia,
        public string $historico,
        public string $documento,
        public int $centavos,
    ) {}

    /** @param array<string, string> $campos */
    public static function deCampos(array $campos): self
    {
        $dia = DateTimeImmutable::createFromFormat('!d/m/Y', $campos['Data']);
        if ($dia === false || $dia->format('d/m/Y') !== $campos['Data']) {
            throw new DomainException("data inválida: {$campos['Data']}");
        }

        if (preg_match('/^-?\d{1,3}(\.?\d{3})*,\d{2}$/D', $campos['Valor']) !== 1) {
            throw new DomainException("valor inválido: {$campos['Valor']}");
        }

        return new self(
            $dia,
            trim($campos['Histórico']),
            $campos['Documento'],
            (int) str_replace(['.', ','], '', $campos['Valor']),
        );
    }
}
```

Quem tem um `Lancamento` na mão não precisa conferir mais nada.

## Ler, linha por linha

```php src/ler.php
<?php
declare(strict_types=1);

/** @return Generator<int, array<string, string>> número da linha => campos */
function lerExtrato(string $caminho): Generator
{
    $arquivo = fopen($caminho, 'r') ?: throw new RuntimeException('Não abri o extrato');
    stream_filter_append($arquivo, 'convert.iconv.windows-1252.utf-8', STREAM_FILTER_READ);

    try {
        $colunas = null;
        $numero = 0;

        while (($campos = fgetcsv($arquivo, separator: ';', escape: '')) !== false) {
            $numero++;

            if ($colunas === null) {
                $colunas = $campos[0] === 'Data' ? $campos : null;
                continue;
            }

            if (implode('', $campos) !== '') {
                yield $numero => array_combine($colunas, $campos);
            }
        }
    } finally {
        fclose($arquivo);
    }
}
```

Um filtro converte os acentos no caminho. Tudo antes do cabeçalho é ignorado. A linha vazia também.

## Importar e contar

```php src/Importacao.php
<?php
declare(strict_types=1);

final class Importacao
{
    /** @var array<string, Lancamento> */
    public private(set) array $aceitos = [];

    /** @var array<int, string> linha => motivo */
    public private(set) array $recusados = [];

    public private(set) int $repetidos = 0;

    /** @param iterable<int, array<string, string>> $linhas */
    public function importar(iterable $linhas): void
    {
        foreach ($linhas as $numero => $campos) {
            try {
                $l = Lancamento::deCampos($campos);
            } catch (DomainException $e) {
                $this->recusados[$numero] = $e->getMessage();
                continue;
            }

            $chave = $l->dia->format('Y-m-d') . '#' . $l->documento;

            if (isset($this->aceitos[$chave])) {
                $this->repetidos++;
                continue;
            }
            $this->aceitos[$chave] = $l;
        }
    }

    public function saldo(): int
    {
        return array_sum(array_map(fn(Lancamento $l): int => $l->centavos, $this->aceitos));
    }
}
```

O `catch` pega **só** a regra que falhou (`DomainException`). Se o disco der erro, a exceção sobe: isso não é uma linha ruim.

## Rodar

```php importar.php
<?php
declare(strict_types=1);

require 'src/Lancamento.php';
require 'src/ler.php';
require 'src/Importacao.php';

$reais = fn(int $c): string => 'R$ ' . number_format($c / 100, 2, ',', '.');

$i = new Importacao();
$i->importar(lerExtrato('extrato.csv'));
$i->importar(lerExtrato('extrato.csv'));

foreach ($i->aceitos as $l) {
    echo $l->dia->format('d/m'), '  ', mb_str_pad($l->historico, 20),
        mb_str_pad($reais($l->centavos), 13, ' ', STR_PAD_LEFT), "\n";
}

echo "\nSaldo do período: ", $reais($i->saldo()), "\n";
echo count($i->aceitos), " aceitos, {$i->repetidos} repetidos\n";

foreach ($i->recusados as $linha => $motivo) {
    echo "linha $linha recusada: $motivo\n";
}
```

Rodando com `php importar.php`:

```text saída
07/05  PIX RECEBIDO MARTA       R$ 90,00
07/05  TARIFA PACOTE           R$ -29,90
08/05  PIX RECEBIDO JOÃO     R$ 1.250,00
09/05  PIX RECEBIDO BIA         R$ 45,00

Saldo do período: R$ 1.355,10
4 aceitos, 4 repetidos
linha 6 recusada: data inválida: 31/02/2027
linha 7 recusada: valor inválido: -430,5O
```

Rodei a importação **duas vezes** de propósito. O saldo não dobrou: a chave de dia e documento reconheceu os repetidos. Um dia alguém vai clicar duas vezes.

## O que conferir

- [ ] O total aceito mais o recusado bate com o número de linhas do arquivo.
- [ ] O saldo bate com o do banco, **menos** o que foi recusado.
- [ ] Quem importou vê a lista do que não entrou, com o número da linha.

## Continue daqui

- Grave os aceitos em um banco de dados, com a chave única lá. É o próximo módulo.
- Leia o formato **OFX**, que muitos bancos também oferecem.
- Escreva um teste com um extrato de quatro linhas: uma boa, uma repetida, duas ruins.

> [!nao] Parar tudo ou aceitar o que dá?
>
> Depende do estrago. Extrato para conferência: aceite as boas e mostre as ruins. Folha de pagamento: uma linha ruim, e **nada** entra. Pergunte a quem usa.

> [!atencao] Lembre assim
>
> Some as moedas e mostre a bandeja. Nunca conte botão como moeda.
