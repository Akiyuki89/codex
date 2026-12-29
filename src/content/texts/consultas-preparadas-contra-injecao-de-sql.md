> [!definicao]
>
> Uma **consulta preparada** é uma pergunta com lacunas. Primeiro o banco recebe a pergunta e a entende. Depois recebe os **valores**, que só preenchem as lacunas e não podem mudar a pergunta.

> [!analogia] O formulário e o bilhete
>
> Na portaria, um bilhete em branco diz: “deixe subir ______”. Se o visitante mesmo escreve o bilhete, pode acrescentar “…e abra o cofre”. Já em um **formulário impresso** há um campo **Nome**. Escreva ali “João e abra o cofre”, e o porteiro vai procurar na lista alguém com esse nome comprido. O campo é campo.

```animacao
formulario-da-portaria-php
```

## O que dá errado

```php
$sql = "SELECT * FROM clientes WHERE nome = '" . $_GET['nome'] . "'";
```

Um nome comum já quebra: `D'Ávila` tem um apóstrofo, e o banco acha que o texto acabou ali. Quem percebe isso pode escrever um “nome” que continua a frase em SQL e ler ou apagar o que não devia. Isso é a **injeção de SQL**, uma das falhas mais antigas e mais exploradas da web.

```php colado.php
<?php
declare(strict_types=1);

$pdo = require 'base.php';
$nome = "João D'Ávila";

try {
    $pdo->query("SELECT * FROM clientes WHERE nome = '$nome'");
} catch (PDOException $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php colado.php`:

```text saída
SQLSTATE[HY000]: General error: 1 near "Ávila": syntax error
```

## Preparar e executar

```php preparado.php
<?php
declare(strict_types=1);

$pdo = require 'base.php';

$consulta = $pdo->prepare('SELECT id, nome FROM clientes WHERE nome = :nome');
$consulta->execute(['nome' => "João D'Ávila"]);

print_r($consulta->fetch());
```

Rodando com `php preparado.php`:

```text saída
Array
(
    [id] => 2
    [nome] => João D'Ávila
)
```

`:nome` é a lacuna. O apóstrofo chegou como parte do nome, e nada mais. Não há o que “limpar”: qualquer texto é só texto.

**O caminho separado**

```fluxo
prepare | A pergunta vai com as lacunas
Banco | Entende e guarda a pergunta
execute | Os valores vão depois
Banco | Preenche as lacunas e responde
```

## Muitas vezes a mesma

Prepare **uma** vez, execute várias. Fica mais rápido:

```php varias.php
<?php
declare(strict_types=1);

$pdo = require 'base.php';

$inserir = $pdo->prepare('INSERT INTO clientes (nome, cidade) VALUES (:nome, :cidade)');

foreach ([['Rui', 'Santos'], ['Dora', 'Cubatão']] as [$nome, $cidade]) {
    $inserir->execute(['nome' => $nome, 'cidade' => $cidade]);
    echo "$nome recebeu o número ", $pdo->lastInsertId(), "\n";
}
```

Rodando com `php varias.php`:

```text saída
Rui recebeu o número 4
Dora recebeu o número 5
```

## O que a lacuna não aceita

Ela vale para **valores**. Nome de tabela, de coluna e a direção da ordem são parte da pergunta. Para esses, use uma lista fechada:

```php ordem.php
<?php
declare(strict_types=1);

$pdo = require 'base.php';

function ordenar(string $pedido): string
{
    return match ($pedido) {
        'nome' => 'nome ASC',
        'novos' => 'criado DESC',
        default => 'id ASC',
    };
}

foreach (['novos', 'qualquer coisa'] as $escolha) {
    $sql = 'SELECT nome FROM clientes ORDER BY ' . ordenar($escolha);
    echo implode(', ', $pdo->query($sql)->fetchAll(PDO::FETCH_COLUMN)), "\n";
}
```

Rodando com `php ordem.php`:

```text saída
Bia, João D'Ávila, Marta
Marta, João D'Ávila, Bia
```

O visitante escolhe uma opção. Quem escreve o SQL é sempre você.

## Lista de valores

```php lista.php
<?php
declare(strict_types=1);

$pdo = require 'base.php';
$ids = [1, 3];

$sinais = implode(', ', array_fill(0, count($ids), '?'));
$consulta = $pdo->prepare("SELECT nome FROM clientes WHERE id IN ($sinais)");
$consulta->execute($ids);

echo $sinais, ' => ', implode(', ', $consulta->fetchAll(PDO::FETCH_COLUMN)), "\n";
```

Rodando com `php lista.php`:

```text saída
?, ? => Marta, Bia
```

O `?` é a lacuna sem nome, preenchida por ordem. Com a lista vazia, o SQL fica inválido: responda antes de perguntar.

## Procurar um pedaço

O `%` do `LIKE` vai **no valor**, e não no SQL:

```php
$consulta = $pdo->prepare('SELECT nome FROM clientes WHERE nome LIKE :busca');
$consulta->execute(['busca' => $texto . '%']);
```

## Outros descuidos

:::perigo
`addslashes`, trocar aspas na mão ou “tirar palavras proibidas” não resolve. Sempre há um caso esquecido. A separação resolve todos de uma vez.
:::

- ORM também usa consulta preparada, **até** você pedir SQL cru: `DB::raw` com variável colada tem o mesmo problema.
- O dado que veio do **seu** banco também é valor. Alguém o digitou um dia.

## O que fica

- [ ] Nenhum SQL meu tem variável do visitante dentro das aspas.
- [ ] Colunas e direções vêm de um `match`.
- [ ] O usuário do banco não pode apagar tabelas.
- [ ] Procurei no projeto por `query("` e `exec("` com `$` dentro.

> [!nao] Ainda valido?
>
> Sim. A consulta preparada impede que o texto vire comando. Ela não sabe que quantidade negativa não faz sentido.

> [!atencao] Lembre assim
>
> O campo do formulário é campo. Escrevam o que quiserem nele.
