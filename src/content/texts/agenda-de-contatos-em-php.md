> [!definicao]
>
> **CRUD** são as quatro operações de quase todo sistema: criar (*create*), ler (*read*), mudar (*update*) e apagar (*delete*). Quem sabe fazer uma agenda sabe fazer metade de um sistema.

> [!analogia] A caderneta de telefones
>
> Ao lado do telefone da loja há uma caderneta. Anota-se um nome novo; procura-se pela letra; risca-se o número velho; arranca-se a folha de quem se mudou. Quatro gestos. O que dá trabalho não são eles, e sim os **cuidados**: não anotar a mesma pessoa duas vezes, e não arrancar a folha errada.

```animacao
caderneta-de-telefones-php
```

## A tabela

```sql esquema.sql
CREATE TABLE IF NOT EXISTS contatos (
    id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    telefone TEXT NOT NULL DEFAULT ''
);
```

`UNIQUE` é a regra “sem repetir”, guardada **no banco**. Conferir antes com um `SELECT` não basta: dois cliques ao mesmo tempo passariam.

## O contato

```php src/Contato.php
<?php
declare(strict_types=1);

final readonly class Contato
{
    private function __construct(
        public ?int $id,
        public string $nome,
        public string $email,
        public string $telefone,
    ) {}

    /** @return array{0: ?self, 1: array<string, string>} contato e erros */
    public static function deFormulario(array $campos, ?int $id = null): array
    {
        $texto = fn(string $c): string => is_string($campos[$c] ?? null) ? trim($campos[$c]) : '';
        $erros = [];

        if ($texto('nome') === '' || mb_strlen($texto('nome')) > 80) {
            $erros['nome'] = 'Escreva um nome de até 80 letras';
        }
        if (filter_var($texto('email'), FILTER_VALIDATE_EMAIL) === false) {
            $erros['email'] = 'E-mail inválido';
        }

        return $erros !== []
            ? [null, $erros]
            : [new self($id, $texto('nome'), mb_strtolower($texto('email')), preg_replace('/\D/', '', $texto('telefone'))), []];
    }

    public static function doBanco(array $l): self
    {
        return new self((int) $l['id'], $l['nome'], $l['email'], $l['telefone']);
    }
}
```

## O repositório

```php src/Agenda.php
<?php
declare(strict_types=1);

final class EmailRepetido extends DomainException {}

final readonly class Agenda
{
    public function __construct(private PDO $pdo) {}

    public function guardar(Contato $c): int
    {
        $valores = ['nome' => $c->nome, 'email' => $c->email, 'telefone' => $c->telefone];

        try {
            if ($c->id === null) {
                $this->pdo->prepare('INSERT INTO contatos (nome, email, telefone)
                    VALUES (:nome, :email, :telefone)')->execute($valores);

                return (int) $this->pdo->lastInsertId();
            }

            $this->pdo->prepare('UPDATE contatos SET nome = :nome, email = :email,
                telefone = :telefone WHERE id = :id')->execute($valores + ['id' => $c->id]);

            return $c->id;
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') {
                throw new EmailRepetido("Já existe: {$c->email}", previous: $e);
            }
            throw $e;
        }
    }

    /** @return list<Contato> */
    public function procurar(string $inicio = ''): array
    {
        $c = $this->pdo->prepare("SELECT * FROM contatos
            WHERE nome LIKE :n ESCAPE '!' ORDER BY nome LIMIT 50");
        $c->execute(['n' => strtr($inicio, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%']);

        return array_map(Contato::doBanco(...), $c->fetchAll());
    }

    public function apagar(int $id): bool
    {
        $c = $this->pdo->prepare('DELETE FROM contatos WHERE id = ?');
        $c->execute([$id]);

        return $c->rowCount() === 1;
    }
}
```

O código `23000` é o do SQL para “regra violada”. No PostgreSQL, o repetido vem como `23505`. A exceção técnica vira uma do **negócio**, com a causa guardada.

## Provar sem navegador

```php ligar.php
<?php
declare(strict_types=1);

require_once __DIR__ . '/src/Contato.php';
require_once __DIR__ . '/src/Agenda.php';

function agenda(string $dsn): Agenda
{
    $pdo = new PDO($dsn, options: [PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $pdo->exec(file_get_contents(__DIR__ . '/esquema.sql'));

    return new Agenda($pdo);
}
```

```php testar.php
<?php
declare(strict_types=1);

require 'ligar.php';

$agenda = agenda('sqlite::memory:');
$novo = fn(string $n, string $e, string $t = '', ?int $id = null): Contato
    => Contato::deFormulario(['nome' => $n, 'email' => $e, 'telefone' => $t], $id)[0];

$marta = $agenda->guardar($novo('Marta', 'marta@example.com', '(13) 99999-0000'));
$agenda->guardar($novo("João D'Ávila", 'joao@example.com'));
$agenda->guardar($novo('Marta Lima', 'marta@example.com', '13 98888-0000', $marta));

foreach ($agenda->procurar() as $c) {
    echo "{$c->id} {$c->nome} {$c->telefone}\n";
}

try {
    $agenda->guardar($novo('Outra', 'JOAO@example.com'));
} catch (EmailRepetido $e) {
    echo $e->getMessage(), "\n";
}

echo count($agenda->procurar('Mar')), " com Mar, ", count($agenda->procurar('%')), " com %\n";
var_dump($agenda->apagar($marta), $agenda->apagar($marta));
print_r(Contato::deFormulario(['nome' => '', 'email' => 'x'])[1]);
```

Rodando com `php testar.php`:

```text saída
2 João D'Ávila 
1 Marta Lima 13988880000
Já existe: joao@example.com
1 com Mar, 0 com %
bool(true)
bool(false)
Array
(
    [nome] => Escreva um nome de até 80 letras
    [email] => E-mail inválido
)
```

Repare em três cuidados: o apóstrofo do `D'Ávila` não quebrou nada; `JOAO` e `joao` são o mesmo e-mail; e buscar `%` não traz todo mundo. No `LIKE`, `%` quer dizer “qualquer coisa”. O `ESCAPE '!'` combina com o banco que `!%` é o sinal de porcentagem mesmo.

## A página

```php public/index.php
<?php
declare(strict_types=1);

require __DIR__ . '/../ligar.php';

session_start();
$_SESSION['ficha'] ??= bin2hex(random_bytes(32));
$agenda = agenda('sqlite:' . __DIR__ . '/../agenda.db');
$h = fn(string $t): string => htmlspecialchars($t, ENT_QUOTES);
$erros = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!hash_equals($_SESSION['ficha'], (string) ($_POST['ficha'] ?? ''))) {
        http_response_code(403);
        exit('Formulário vencido. Abra a página de novo.');
    }

    if (isset($_POST['apagar'])) {
        $agenda->apagar((int) $_POST['apagar']);
    } else {
        [$contato, $erros] = Contato::deFormulario($_POST);
        try {
            $contato && $agenda->guardar($contato);
        } catch (EmailRepetido $e) {
            $erros['email'] = $e->getMessage();
        }
    }

    if ($erros === []) {
        header('Location: /', response_code: 303);
        exit;
    }
    http_response_code(422);
}
?>
<!doctype html>
<html lang="pt-BR">
<title>Agenda</title>
<form method="post">
  <input type="hidden" name="ficha" value="<?= $h($_SESSION['ficha']) ?>">
  <label>Nome <input name="nome" value="<?= $h((string) ($_POST['nome'] ?? '')) ?>"></label>
  <label>E-mail <input name="email" value="<?= $h((string) ($_POST['email'] ?? '')) ?>"></label>
  <button>Guardar</button>
</form>
<?php foreach ($erros as $erro): ?><p role="alert"><?= $h($erro) ?></p>
<?php endforeach ?>
<ul>
<?php foreach ($agenda->procurar() as $c): ?>
  <li><?= $h($c->nome) ?> (<?= $h($c->email) ?>)</li>
<?php endforeach ?>
</ul>
```

Uso de verdade, do começo ao fim:

```text saída
guardar a Bia:       303
a mesma de novo:     422
Já existe: bia@example.com
sem a ficha secreta: 403
  <li>Bia &lt;b&gt;Reis&lt;/b&gt; (bia@example.com)</li>
```

`303` é “deu certo, volte à lista”. `422`, “há algo errado”. `403`, “este formulário não saiu daqui”. O negrito que a Bia pôs no nome apareceu como **texto**.

## Confira a sua

- [ ] Reenviar com F5 não duplica.
- [ ] E-mail repetido dá uma frase clara.
- [ ] Apagar é `POST`, nunca um link.
- [ ] Não há SQL fora de `Agenda.php`.

## Continue daqui

- Uma tela de edição, que usa o `guardar` com `id`.
- Vários telefones por contato: outra tabela, com `contato_id`.
- Login, para cada pessoa ter a sua agenda. Todo `WHERE` ganha um `AND dono_id = ?`.

> [!nao] Dá para apagar sem perder?
>
> Muitos sistemas não apagam: marcam `apagado_em` com a data. Dá para desfazer. Por outro lado, a lei dá à pessoa o direito de pedir a exclusão **de verdade** dos dados dela. Preveja os dois.

> [!atencao] Lembre assim
>
> Quatro gestos na caderneta. O trabalho está em não anotar em dobro e não arrancar a folha errada.
