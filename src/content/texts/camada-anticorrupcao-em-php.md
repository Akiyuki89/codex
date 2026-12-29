> [!definicao]
>
> **Camada anticorrupção** é o código que fica entre o seu modelo e o de outro sistema, traduzindo tudo. O nome é forte de propósito: sem ela, os nomes e as manias do outro vão entrando, até o seu código falar a língua dele.

> [!analogia] O filtro da caixa d'água
>
> A água da rua chega com areia, em pressão variável, às vezes barrenta. O **filtro** fica na entrada, antes da caixa. Da torneira em diante, ninguém pensa nisso. Se a companhia muda o tratamento, troca-se o elemento filtrante, e não os canos da casa. Já sem filtro, a areia aparece no chuveiro.

```animacao
filtro-da-caixa-dagua-php
```

## O que eles mandam

```json atacado.json
[
    {"CD_PRD": "PRD_0071", "DS_PRD": "ROSA VERM 60CM", "VL_UNI": "3,20", "QT_EMB": "24", "DT_ENT": "09/05/2027", "FL_ATV": "S"},
    {"CD_PRD": "PRD_0090", "DS_PRD": "LIRIO BCO", "VL_UNI": "7.10", "QT_EMB": "10", "DT_ENT": "2027-05-10", "FL_ATV": "S"},
    {"CD_PRD": "PRD_0071", "DS_PRD": "ROSA VERM 60CM", "VL_UNI": "3,20", "QT_EMB": "24", "DT_ENT": "31/02/2027", "FL_ATV": "S"},
    {"CD_PRD": "PRD_0999", "DS_PRD": "XX NAO USAR", "VL_UNI": "0,00", "QT_EMB": "1", "DT_ENT": "", "FL_ATV": "N"},
    {"CD_PRD": "PRD_0312", "DS_PRD": "TULIPA AM", "VL_UNI": "4,00", "QT_EMB": "10", "DT_ENT": "11/05/2027", "FL_ATV": "S"}
]
```

Preço com vírgula e com ponto. Datas em dois formatos, uma impossível. E o preço é por **unidade**, mas só se vende a embalagem.

## O que a loja quer

```php src/Oferta.php
<?php

/** Um maço que o atacado promete para um dia. Isto é linguagem da loja. */
final readonly class Oferta
{
    public function __construct(
        public string $flor,
        public int $florPorMaco,
        public int $centavosPorMaco,
        public DateTimeImmutable $chega,
    ) {}
}
```

## A tradução

```php src/TradutorDoAtacado.php
<?php

final class TradutorDoAtacado
{
    /** O código deles => o nosso */
    private const array FLORES = ['PRD_0071' => 'rosa', 'PRD_0090' => 'lírio'];

    /**
     * @param list<array<string, string>> $linhas
     * @return array{list<Oferta>, list<string>} ofertas e recusas
     */
    public function traduzir(array $linhas): array
    {
        [$ofertas, $recusas] = [[], []];

        foreach ($linhas as $n => $linha) {
            if ($linha['FL_ATV'] !== 'S') {
                continue;
            }

            try {
                $porMaco = (int) $linha['QT_EMB'];
                $ofertas[] = new Oferta(
                    self::FLORES[$linha['CD_PRD']] ?? throw new UnexpectedValueException("código desconhecido {$linha['CD_PRD']}"),
                    $porMaco,
                    $this->centavos($linha['VL_UNI']) * $porMaco,
                    $this->dia($linha['DT_ENT']),
                );
            } catch (UnexpectedValueException $e) {
                $recusas[] = "linha $n: {$e->getMessage()}";
            }
        }

        return [$ofertas, $recusas];
    }

    private function centavos(string $valor): int
    {
        return preg_match('/^(\d+)[.,](\d{2})$/', $valor, $p)
            ? (int) $p[1] * 100 + (int) $p[2]
            : throw new UnexpectedValueException("preço “{$valor}”");
    }

    private function dia(string $texto): DateTimeImmutable
    {
        foreach (['!d/m/Y', '!Y-m-d'] as $formato) {
            $dia = DateTimeImmutable::createFromFormat($formato, $texto);

            if ($dia && $dia->format(ltrim($formato, '!')) === $texto) {
                return $dia;
            }
        }

        throw new UnexpectedValueException("data “{$texto}”");
    }
}
```

```php ler.php
<?php

require 'src/Oferta.php';
require 'src/TradutorDoAtacado.php';

[$ofertas, $recusas] = (new TradutorDoAtacado())->traduzir(json_decode(file_get_contents('atacado.json'), true));

foreach ($ofertas as $o) {
    printf("%s: maço de %d por R$ %s, chega %s\n", $o->flor, $o->florPorMaco, number_format($o->centavosPorMaco / 100, 2, ',', '.'), $o->chega->format('d/m'));
}
echo implode("\n", $recusas), "\n";
```

Rodando com `php ler.php`:

```text saída
rosa: maço de 24 por R$ 76,80, chega 09/05
lírio: maço de 10 por R$ 71,00, chega 10/05
linha 2: data “31/02/2027”
linha 4: código desconhecido PRD_0312
```

Das cinco linhas, duas viraram ofertas, uma foi pulada de propósito e duas foram **recusadas com motivo**. A tulipa é importante: o atacado passou a vender algo que a loja não conhece. Alguém precisa saber.

## Traduz a ideia, e não só o nome

Eles vendem por unidade, em embalagens fechadas. A loja pensa em **maços**. A multiplicação acontece aqui, uma vez. Se `VL_UNI` entrasse na loja, todo mundo teria de lembrar dela, e um dia alguém esqueceria.

## O que não fazer

- `Oferta` com um campo `cdPrd`. O nome deles entrou.
- Trocar uma data ruim por hoje, para “não quebrar”. O erro muda de lugar e fica invisível.
- Traduzir em cada tela que usa. A areia já está nos canos.

## Guardar o original

Grave o JSON recebido, por alguns dias, junto com as recusas. Quando o atacado disser “nós mandamos certo”, você tem o papel.

## E se a API deles for boa?

Então a tradução será pequena, e ótimo. Ainda vale ter um arquivo só que conhece os nomes deles. Quanto mais **você** depende e menos influencia, mais a camada se paga: governo, banco, sistema antigo da própria empresa.

## O que fica

- [ ] Nenhum nome do outro sistema passa do tradutor.
- [ ] Dados impossíveis são recusados com motivo.
- [ ] O tradutor tem um teste com um arquivo real, gravado.
- [ ] O original fica guardado por um tempo.

> [!nao] Qual a diferença para um adaptador?
>
> O adaptador encaixa a chamada. A camada anticorrupção também encaixa o **significado**. Na prática, ela costuma ser um adaptador, um tradutor e, às vezes, uma tabela de códigos.

> [!atencao] Lembre assim
>
> Filtro na entrada. Areia não vai para o chuveiro.
