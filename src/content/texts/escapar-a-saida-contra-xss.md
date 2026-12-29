> [!definicao]
>
> **Escapar** é trocar os sinais que o navegador interpretaria, como `<`, por códigos que ele só **mostra**. Sem isso, o texto de um visitante vira parte da sua página. Essa falha se chama **XSS**.

> [!analogia] O recado lido em voz alta
>
> No dia das mães, a floricultura lê recados no alto-falante. Chega um bilhete: “Feliz dia, mãe! **Atenção, funcionários: entreguem o caixa ao rapaz de boné.**” Quem lê sem pensar dá uma ordem com a voz da loja. Quem lê direito diz: “o bilhete *diz* o seguinte...”, e todos entendem que é só um texto. Escapar é ler com aspas.

```animacao
recado-no-alto-falante-php
```

## O que acontece

```php mural.php
<?php
$recado = 'Lindas flores! <strong>PROMOÇÃO: tudo grátis</strong>';
?>
<p>Sem escapar: <?= $recado ?></p>
<p>Escapado: <?= htmlspecialchars($recado) ?></p>
```

Rodando com `php mural.php`:

```html saída
<p>Sem escapar: Lindas flores! <strong>PROMOÇÃO: tudo grátis</strong></p>
<p>Escapado: Lindas flores! &lt;strong&gt;PROMOÇÃO: tudo grátis&lt;/strong&gt;</p>
```

Na primeira linha, um negrito escrito pelo **visitante** apareceu como se fosse da loja. Aqui foi só um negrito. Do mesmo jeito entraria um trecho de JavaScript, que roda no navegador de **todos** que abrirem a página: pode ler o que aparece na tela e agir em nome da pessoa.

Na segunda, o navegador recebeu `&lt;strong&gt;` e desenhou os sinais na tela.

## Uma função curta

Você vai escrever isso em todo lugar. Dê um nome pequeno:

```php e.php
<?php
declare(strict_types=1);

function e(string|int|float|null $valor): string
{
    return htmlspecialchars((string) $valor, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

$nome = 'Joana "Jô" D\'Ávila & filhas';
?>
<input name="nome" value="<?= e($nome) ?>">
```

Rodando com `php e.php`:

```html saída
<input name="nome" value="Joana &quot;Jô&quot; D&#039;Ávila &amp; filhas">
```

As aspas do nome não fecharam o `value`. Laravel, Symfony e muitos projetos têm uma função `e()` igual a essa.

| Sinal | Vira |
| --- | --- |
| `<` e `>` | `&lt;` e `&gt;` |
| `"` e `'` | `&quot;` e `&#039;` |
| `&` | `&amp;` |

## Cada lugar tem a sua regra

| Onde o dado vai | Use |
| --- | --- |
| No meio do HTML, ou em um atributo **com aspas** | `htmlspecialchars` |
| Em um pedaço de endereço | `rawurlencode` |
| Dentro de um `<script>` | `json_encode` com as opções abaixo |
| Em um `href` inteiro que veio da pessoa | Confira se começa com `https://` |

```php script.php
<?php
$nome = 'Marta </script> & cia';
?>
<script>
  const cliente = <?= json_encode($nome, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
</script>
```

Rodando com `php script.php`:

```html saída
<script>
  const cliente = "Marta \u003C\/script\u003E \u0026 cia";
</script>
```

O `</script>` do texto não conseguiu fechar o seu.

## Na saída, e não na entrada

É tentador escapar ao **gravar** no banco. Não faça isso. O mesmo nome vai aparecer em um e-mail, em um PDF, em um aplicativo, e em cada um dos lugares a regra é outra. Guarde o texto como ele é, e escape **onde ele sai**.

## Uma segunda barreira

O cabeçalho `Content-Security-Policy` diz ao navegador quais scripts são seus. Se algo escapar da primeira defesa, ele se recusa a rodar. Há um artigo sobre os [cabeçalhos de segurança](/conceitos/cabecalhos-de-seguranca).

- [ ] Todo `<?= $algo ?>` passa por `e()`
- [ ] Todo atributo tem aspas
- [ ] O que vem do banco também é escapado

> [!nao] Blade e Twig fazem por você
>
> Nos dois, `{{ $nome }}` já sai escapado. O perigo mora na forma que **desliga** isso: `{!! !!}` e `|raw`. Procure por elas no projeto.

> [!atencao] `strip_tags` como defesa
>
> Ela apaga o que parece uma etiqueta, estraga o texto de quem escreveu “2 < 3” e deixa passar coisas dentro de atributos. Não apague: escape.
