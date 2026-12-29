> [!definicao]
>
> Depois de executar, a resposta do banco fica esperando ser **buscada** (*fetch*). Você escolhe quantas linhas quer e em que formato.

> [!analogia] O balcão do peixeiro
>
> O pedido está pronto atrás do balcão. Você pode pedir “**um** por vez, que vou conferindo”. Pode dizer “põe tudo na sacola”: prático para seis peixes, péssimo para uma tonelada. Pode querer só saber **quantos** são. E pode pedir já **limpo**, pronto para a panela.

```animacao
balcao-do-peixeiro-php
```

## Uma, todas ou um valor

```php formas.php
<?php
declare(strict_types=1);

$pdo = require 'base.php';

$uma = $pdo->prepare('SELECT nome, centavos FROM flores WHERE id = ?');
$uma->execute([2]);
print_r($uma->fetch());

$uma->execute([99]);
var_dump($uma->fetch());

echo $pdo->query('SELECT COUNT(*) FROM flores')->fetchColumn(), " flores\n";
echo implode(', ', $pdo->query('SELECT nome FROM flores')->fetchAll(PDO::FETCH_COLUMN)), "\n";
```

Rodando com `php formas.php`:

```text saída
Array
(
    [nome] => Lírio
    [centavos] => 1200
)
bool(false)
5 flores
Rosa, Lírio, Cravo, Violeta, Girassol
```

Quando não acha, `fetch` devolve `false`. Transforme logo em `null` ou em exceção, para o `false` não passear pelo programa.

## Formatos úteis

```php formatos.php
<?php
declare(strict_types=1);

$pdo = require 'base.php';

$precos = $pdo->query('SELECT nome, centavos FROM flores WHERE tipo = \'sol\'')
    ->fetchAll(PDO::FETCH_KEY_PAIR);
echo json_encode($precos), "\n";

$porTipo = $pdo->query('SELECT tipo, nome FROM flores')
    ->fetchAll(PDO::FETCH_GROUP | PDO::FETCH_COLUMN);
echo json_encode($porTipo, JSON_UNESCAPED_UNICODE), "\n";
```

Rodando com `php formatos.php`:

```text saída
{"Rosa":550,"Cravo":325,"Girassol":990}
{"sol":["Rosa","Cravo","Girassol"],"sombra":["Lírio","Violeta"]}
```

| Formato | Entrega |
| --- | --- |
| `FETCH_ASSOC` | Array com o nome das colunas |
| `FETCH_COLUMN` | Só a primeira coluna |
| `FETCH_KEY_PAIR` | Primeira coluna vira chave da segunda |
| `FETCH_GROUP` | Agrupa pela primeira coluna |

## Virar objeto

O array não protege de nome errado. Converta na saída do banco:

```php objeto.php
<?php
declare(strict_types=1);

final readonly class Flor
{
    public function __construct(
        public int $id,
        public string $nome,
        public int $centavos,
    ) {}
}

$pdo = require 'base.php';

$consulta = $pdo->query('SELECT id, nome, centavos FROM flores WHERE centavos > 900');

$flores = array_map(fn(array $l): Flor => new Flor(...$l), $consulta->fetchAll());

foreach ($flores as $flor) {
    echo $flor->nome, ' custa ', $flor->centavos, "\n";
}
```

Rodando com `php objeto.php`:

```text saída
Lírio custa 1200
Girassol custa 990
```

`...$l` passa o array como argumentos com nome: a coluna `nome` vai para o parâmetro `$nome`. Se vier uma coluna sobrando, o PHP reclama, e é bom que reclame.

## Muitas linhas

`fetchAll` traz tudo para a memória. Para exportar cem mil linhas, percorra a consulta:

```php
foreach ($pdo->query('SELECT nome, centavos FROM flores') as $linha) {
    fputcsv($saida, $linha, ';', escape: '');
}
```

:::nota
No MySQL e no PostgreSQL, o **driver** pode buscar tudo antes, por conta própria. Para arquivos enormes, procure “consulta sem buffer” no MySQL e **cursor** no PostgreSQL.
:::

## Página por página

```php paginas.php
<?php
declare(strict_types=1);

$pdo = require 'base.php';

function pagina(PDO $pdo, int $depoisDe, int $tamanho): array
{
    $c = $pdo->prepare('SELECT id, nome FROM flores WHERE id > :id ORDER BY id LIMIT :n');
    $c->bindValue('id', $depoisDe, PDO::PARAM_INT);
    $c->bindValue('n', $tamanho, PDO::PARAM_INT);
    $c->execute();

    return $c->fetchAll();
}

$ultimo = 0;
while ($linhas = pagina($pdo, $ultimo, 2)) {
    echo implode(', ', array_column($linhas, 'nome')), "\n";
    $ultimo = end($linhas)['id'];
}
```

Rodando com `php paginas.php`:

```text saída
Rosa, Lírio
Cravo, Violeta
Girassol
```

`bindValue` com `PARAM_INT` garante que o limite vai como número.

O jeito que todos aprendem é `LIMIT 20 OFFSET 40000`. Funciona, e o banco lê e **joga fora** quarenta mil linhas. Guardar o último número visto é rápido em qualquer página. O preço: não dá para pular direto à página 80.

## Pedir só o que usa

- **Evite `SELECT *`.** Uma coluna nova com a foto em 2 MB, e a lista fica lenta sem ninguém ter mexido nela.
- **Filtre no banco.** Trazer tudo e usar `array_filter` é carregar o depósito para escolher uma flor.
- **Some no banco.** `SUM` e `COUNT` são o trabalho dele.

## O que fica

- [ ] `false` do `fetch` não sai da função.
- [ ] Toda lista tem limite.
- [ ] Peço as colunas pelo nome.
- [ ] A linha vira objeto antes de chegar à regra.

> [!nao] O tipo que volta
>
> Com os drivers atuais e a preparação de verdade, inteiro volta como inteiro. Já `NUMERIC` e `DECIMAL` voltam como **texto**, para não perder casas. É de propósito.

> [!atencao] Lembre assim
>
> Um por vez, tudo na sacola ou só quantos são. Peça do tamanho da sua panela.
