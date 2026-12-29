> [!definicao]
>
> Nesta **prática**, você constrói um livro de visitas para a floricultura: a pessoa deixa o nome e um recado, e todos veem.

> [!analogia] O caderno na entrada
>
> Na porta da loja há um caderno com uma caneta amarrada. Quem quer escreve e assina. O Seu Nino passa os olhos de vez em quando. Tem poucas regras: **uma página por pessoa**, nada em branco, e ninguém arranca a folha do outro. É um projeto pequeno, e nele cabe tudo o que você aprendeu até aqui.

```animacao
caderno-na-entrada-php
```

## As pastas

```arvore
livro/
├── public/
│   └── index.php  # recebe e decide
├── src/
│   ├── recados.php  # valida, grava e lê
│   └── pagina.php  # mostra
└── dados/
    └── recados.jsonl
```

## As regras

```php src/recados.php
<?php
declare(strict_types=1);

/** @return array{array{nome: string, texto: string}, array<string, string>} */
function validarRecado(array $entrada): array
{
    $texto = fn (string $campo): string => is_string($entrada[$campo] ?? null) ? trim($entrada[$campo]) : '';
    $recado = ['nome' => $texto('nome'), 'texto' => $texto('texto')];

    $erros = [];
    if ($recado['nome'] === '' || mb_strlen($recado['nome']) > 60) {
        $erros['nome'] = 'Escreva um nome de até 60 letras.';
    }
    if ($recado['texto'] === '' || mb_strlen($recado['texto']) > 300) {
        $erros['texto'] = 'Escreva um recado de até 300 letras.';
    }

    return [$recado, $erros];
}

function gravarRecado(string $arquivo, array $recado, DateTimeImmutable $quando): void
{
    $linha = json_encode([...$recado, 'quando' => $quando->format('c')], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);

    if (file_put_contents($arquivo, $linha . "\n", FILE_APPEND | LOCK_EX) === false) {
        throw new RuntimeException('Não consegui gravar o recado.');
    }
}

/** @return list<array{nome: string, texto: string, quando: string}> */
function lerRecados(string $arquivo, int $quantos = 20): array
{
    $linhas = is_file($arquivo) ? file($arquivo, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) : [];

    return array_map(
        fn (string $linha): array => json_decode($linha, true, flags: JSON_THROW_ON_ERROR),
        array_reverse(array_slice($linhas, -$quantos)),
    );
}
```

Um recado por linha, em JSON. `FILE_APPEND` põe no fim, e `LOCK_EX` **tranca** o arquivo enquanto escreve, para dois visitantes não se misturarem. Nenhuma função aqui sabe o que é um navegador.

## A porta

```php public/index.php
<?php
declare(strict_types=1);

require __DIR__ . '/../src/recados.php';
require __DIR__ . '/../src/pagina.php';

session_start();
$arquivo = __DIR__ . '/../dados/recados.jsonl';
$recado = ['nome' => '', 'texto' => ''];
$erros = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    [$recado, $erros] = validarRecado($_POST);

    if ($erros === []) {
        gravarRecado($arquivo, $recado, new DateTimeImmutable());
        $_SESSION['aviso'] = 'Obrigado pelo recado!';
        header('Location: /', true, 303);
        exit;
    }
    http_response_code(422);
}

$aviso = $_SESSION['aviso'] ?? null;
unset($_SESSION['aviso']);

echo paginaDoLivro(lerRecados($arquivo), $recado, $erros, $aviso);
```

Leia de cima para baixo: valida, grava, avisa, redireciona. Se deu errado, cai na mesma página, com os erros e o que foi digitado.

## A página

```php src/pagina.php
<?php
declare(strict_types=1);

function e(string $valor): string
{
    return htmlspecialchars($valor, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function paginaDoLivro(array $recados, array $recado, array $erros, ?string $aviso): string
{
    ob_start();
    ?>
<!DOCTYPE html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Livro de visitas</title>
<?php if ($aviso !== null): ?>
<p role="status"><?= e($aviso) ?></p>
<?php endif; ?>
<form method="post">
  <label>Nome <input name="nome" value="<?= e($recado['nome']) ?>"></label>
  <label>Recado <textarea name="texto"><?= e($recado['texto']) ?></textarea></label>
<?php foreach ($erros as $erro): ?>
  <p class="erro"><?= e($erro) ?></p>
<?php endforeach; ?>
  <button>Assinar</button>
</form>
<?php foreach ($recados as $r): ?>
<blockquote><?= nl2br(e($r['texto'])) ?> <cite><?= e($r['nome']) ?></cite></blockquote>
<?php endforeach; ?>
</html>
    <?php
    return (string) ob_get_clean();
}
```

## Teste como quem quer atrapalhar

Um recado bom, um com HTML dentro, um em branco:

```html saída
<p role="status">Obrigado pelo recado!</p>
<blockquote>Flores lindas! <cite>Marta</cite></blockquote>

<blockquote>&lt;b&gt;Oi&lt;/b&gt; <cite>Rui</cite></blockquote>
<blockquote>Flores lindas! <cite>Marta</cite></blockquote>

  <label>Nome <input name="nome" value="Bia"></label>
  <p class="erro">Escreva um recado de até 300 letras.</p>

sobram 422, 2
```

O negrito do Rui apareceu como texto. O recado em branco foi recusado, e o nome da Bia continuou no campo. No arquivo, só os dois que valem.

## Agora é com você

1. Mostre a data em português, com `IntlDateFormatter`
2. Mostre dez por página, com `?pagina=2`
3. Recuse mais de três recados por minuto da mesma sessão
4. Troque o arquivo por um banco SQLite. Só `gravarRecado` e `lerRecados` devem mudar

O item 4 é a prova de que a separação valeu a pena.

- [ ] F5 depois de assinar não repete o recado
- [ ] Um recado com `<b>` aparece como texto
- [ ] Sei em qual arquivo mexer para cada mudança

> [!nao] O que falta para a internet
>
> Proteção contra envios de outros sites (CSRF) e contra robôs, e um jeito de apagar recados ruins. O módulo de segurança cuida da primeira.

> [!atencao] Pôr a pasta `dados` dentro de `public`
>
> Qualquer pessoa baixaria todos os recados pelo endereço. O que não é para ser visto fica do lado de fora da porta.
