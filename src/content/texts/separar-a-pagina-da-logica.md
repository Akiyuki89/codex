> [!definicao]
>
> Separar a página da lógica é pôr em arquivos diferentes **o que calcula** e **o que mostra**. O que mostra se chama modelo, *template* ou *view*.

> [!analogia] A oficina e a vitrine
>
> Atrás, na oficina, há terra, tesoura e barulho. Na frente, na vitrine, só o arranjo pronto. Se cada cliente tivesse de atravessar a oficina, ninguém comprava. E, se o Seu Nino adubasse **na vitrine**, também não. Entre as duas há um balcão, por onde passa só o que está **pronto**.

```animacao
oficina-e-vitrine-php
```

## Tudo junto

```php
<?php $pdo = new PDO($dsn); ?>
<h1>Pedidos</h1>
<?php foreach ($pdo->query('SELECT * FROM pedidos') as $p):
  if ($p['total'] > 100 && $p['cliente_antigo']) { $p['total'] *= 0.9; } ?>
  <p><?= $p['cliente'] ?>: <?= $p['total'] ?></p>
<?php endforeach; ?>
```

A regra do desconto está escondida no meio de um parágrafo. Se o aplicativo também precisar dela, alguém vai **copiar**.

## O balcão: uma função

```php pagina.php
<?php
declare(strict_types=1);

function e(string|int|float $valor): string
{
    return htmlspecialchars((string) $valor, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function pagina(string $modelo, array $dados = [], string $titulo = 'Floricultura'): string
{
    $mostrar = static function (string $__arquivo, array $__dados): string {
        extract($__dados, EXTR_SKIP);
        ob_start();
        require $__arquivo;

        return (string) ob_get_clean();
    };

    $conteudo = $mostrar(__DIR__ . "/modelos/$modelo.php", $dados);

    return $mostrar(__DIR__ . '/modelos/moldura.php', ['titulo' => $titulo, 'conteudo' => $conteudo]);
}
```

- `ob_start` e `ob_get_clean` **seguram** o que seria escrito e devolvem como texto
- `extract` transforma as chaves do array em variáveis, só ali dentro
- `$modelo` é sempre um nome **seu**. Nunca passe algo que veio do visitante, ou ele escolhe qual arquivo abrir

## A vitrine

```php modelos/moldura.php
<!DOCTYPE html>
<html lang="pt-BR">
<title><?= e($titulo) ?></title>
<main>
<?= $conteudo ?>
</main>
</html>
```

```php modelos/pedidos.php
<h1>Pedidos</h1>
<?php if ($pedidos === []): ?>
<p>Nenhum pedido hoje.</p>
<?php endif; ?>
<?php foreach ($pedidos as $pedido): ?>
<p><?= e($pedido['cliente']) ?>: R$ <?= e($pedido['total']) ?></p>
<?php endforeach; ?>
```

Só laços, `if` de aparência e `e()`. Nenhuma conta.

## A oficina

```php pedidos.php
<?php
declare(strict_types=1);

require __DIR__ . '/pagina.php';

function comDesconto(array $pedido): array
{
    $temDireito = $pedido['total'] > 100 && $pedido['antigo'];

    return ['total' => $temDireito ? $pedido['total'] * 0.9 : $pedido['total']] + $pedido;
}

$doBanco = [
    ['cliente' => 'Marta & filha', 'total' => 200, 'antigo' => true],
    ['cliente' => 'João', 'total' => 60, 'antigo' => false],
];

echo pagina('pedidos', ['pedidos' => array_map(comDesconto(...), $doBanco)], 'Pedidos do dia');
```

Rodando com `php pedidos.php`:

```html saída
<!DOCTYPE html>
<html lang="pt-BR">
<title>Pedidos do dia</title>
<main>
<h1>Pedidos</h1>
<p>Marta &amp; filha: R$ 180</p>
<p>João: R$ 60</p>
</main>
</html>
```

Agora `comDesconto` pode ser testada sozinha, e o aplicativo pode pedir os mesmos dados em JSON. Quem cuida do desenho mexe em `modelos/` sem medo de quebrar a conta.

## O teste do balcão

Olhe para um modelo e pergunte: “quem só sabe HTML entende este arquivo?”. Se há `SELECT`, `new` ou uma regra da loja, passou do balcão.

- [ ] Nenhum modelo consulta o banco
- [ ] A moldura existe em um arquivo só

> [!nao] Blade e Twig
>
> São esta ideia com mais conforto: escapam sozinhos, têm blocos e componentes. Para um projeto novo, use um deles. Para um sistema antigo, esta função já é um grande passo.

> [!atencao] Montar HTML dentro das funções
>
> `return "<p>$nome</p>"` espalhado por dez arquivos. Para mudar uma classe do CSS, caça-se no projeto inteiro. Função devolve **dados**.
