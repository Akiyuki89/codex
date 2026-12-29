> [!definicao]
>
> Um **agregado** é um conjunto de objetos tratado como uma unidade, com uma **raiz** que é a única porta. **Invariante** é uma regra que nunca pode estar quebrada, nem por um instante, como “o buquê leva no máximo 24 flores”.

> [!analogia] O carro no estacionamento
>
> Você não estaciona as rodas em uma vaga e o motor em outra. O carro entra e sai **inteiro**, e quem dirige é um só. As rodas não aceitam ordens de quem passa na calçada: só do volante. Já o carro ao lado é outra história, com outro dono.

```animacao
carro-no-estacionamento-php
```

## A raiz protege o grupo

Regra do Nino: um arranjo leva no máximo 24 flores e no máximo 3 tipos.

```php arranjo.php
<?php

final class Arranjo
{
    private const int MAXIMO = 24;

    /** @var array<string, int> */
    private array $flores = [];

    public function __construct(public readonly int $numero, private(set) int $versao = 0) {}

    public function por(string $flor, int $quantidade): void
    {
        $depois = $this->flores;
        $depois[$flor] = ($depois[$flor] ?? 0) + $quantidade;

        if (array_sum($depois) > self::MAXIMO) {
            throw new DomainException('Cabem ' . self::MAXIMO . ' flores, e ficariam ' . array_sum($depois) . '.');
        }

        if (count($depois) > 3) {
            throw new DomainException('No máximo três tipos.');
        }

        $this->flores = $depois;
    }

    /** @return array<string, int> */
    public function flores(): array
    {
        return $this->flores;
    }
}

$arranjo = new Arranjo(7);
$arranjo->por('rosa', 12);
$arranjo->por('lírio', 6);

try {
    $arranjo->por('cravo', 8);
} catch (DomainException $e) {
    echo $e->getMessage(), "\n";
}

$copia = $arranjo->flores();
$copia['rosa'] = 500;
echo json_encode($arranjo->flores(), JSON_UNESCAPED_UNICODE), "\n";
```

Rodando com `php arranjo.php`:

```text saída
Cabem 24 flores, e ficariam 26.
{"rosa":12,"lírio":6}
```

Dois detalhes. A conta é feita em uma cópia, `$depois`, e só no fim é guardada: a recusa deixa tudo como estava. E `flores()` devolve um array, que no PHP é copiado. Mudar a cópia não alcança o arranjo. Se ela devolvesse **objetos** mutáveis, alguém poderia mexer neles por fora.

## O que entra no grupo

Pergunte: “se isto mudar sozinho, alguma regra quebra na mesma hora?”

| Junto do pedido | Fora |
| --- | --- |
| Os itens: o total e o limite dependem deles | A cliente |
| O endereço daquela entrega | O catálogo de flores |
| A situação | O pagamento, que tem vida própria |

O que fica fora é citado pelo **código**: `string $cliente`, e não `Cliente $cliente`. Assim, carregar um pedido não traz meia loja junto.

## Pequeno

A tentação é o agregado `Cliente`, com todos os pedidos dentro. Aí, para mudar o telefone, carregam-se quatro mil pedidos, e dois atendentes não conseguem mexer em pedidos diferentes da mesma pessoa.

Uma transação muda **um** agregado. Se uma ação muda dois, use um evento para o segundo, ou aceite conscientemente a exceção, como a baixa do estoque da nossa loja.

## Dois ao mesmo tempo

O Téo e a Dora abrem o arranjo 7. Ele tem 18 flores. O Téo põe 6, e dá 24. A Dora põe 6, e também dá 24. Os dois gravam. Cada um respeitou a regra, e o arranjo tem 30.

A defesa se chama **concorrência otimista**: cada gravação confere se a versão ainda é a que foi lida.

```php versao.php
<?php

$pdo = new PDO('sqlite::memory:');
$pdo->exec('CREATE TABLE arranjos (numero INTEGER PRIMARY KEY, total INTEGER, versao INTEGER)');
$pdo->exec('INSERT INTO arranjos VALUES (7, 18, 3)');

function gravar(PDO $pdo, int $numero, int $total, int $versaoLida): void
{
    $muda = $pdo->prepare('UPDATE arranjos SET total = ?, versao = versao + 1 WHERE numero = ? AND versao = ?');
    $muda->execute([$total, $numero, $versaoLida]);

    if ($muda->rowCount() === 0) {
        throw new RuntimeException('Alguém mudou este arranjo. Abra de novo.');
    }
}

$teo = $pdo->query('SELECT total, versao FROM arranjos WHERE numero = 7')->fetch(PDO::FETCH_OBJ);
$dora = $pdo->query('SELECT total, versao FROM arranjos WHERE numero = 7')->fetch(PDO::FETCH_OBJ);

foreach (['Téo' => $teo, 'Dora' => $dora] as $quem => $lido) {
    try {
        gravar($pdo, 7, $lido->total + 6, $lido->versao);
        echo "$quem gravou\n";
    } catch (RuntimeException $e) {
        echo "$quem: {$e->getMessage()}\n";
    }
}
```

Rodando com `php versao.php`:

```text saída
Téo gravou
Dora: Alguém mudou este arranjo. Abra de novo.
```

O `WHERE versao = ?` faz a conferência e a gravação em um passo só. No Doctrine, é `#[ORM\Version]` em um campo. No Laravel, você escreve o `where` à mão, ou usa `lockForUpdate()`, que é o jeito **pessimista**: o segundo espera.

## Um repositório por raiz

Existe `Pedidos`, e não existe `Itens`. O grupo é lido e gravado inteiro.

## O que fica

- [ ] Sei dizer que regra cada agregado protege.
- [ ] Ninguém muda uma peça sem passar pela raiz.
- [ ] Os vizinhos são citados pelo código.
- [ ] Gravações simultâneas são detectadas.

> [!nao] E a regra que envolve dois agregados?
>
> “A cliente não pode ter mais de três pedidos abertos.” Consulte antes, no caso de uso, e aceite que duas visitas no mesmo instante passem, ou proteja no banco. Pergunte ao Nino quanto custa passar um quarto pedido. Quase sempre, nada.

> [!atencao] Lembre assim
>
> O carro entra inteiro, e o volante é um só.
