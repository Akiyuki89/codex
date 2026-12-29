> [!definicao]
>
> Um **formulário** é a parte da página em que a pessoa digita ou escolhe. Ao enviar, cada campo chega ao PHP com o nome que você deu a ele.

> [!analogia] A ficha de encomenda
>
> No balcão há uma ficha: nome, flor, quantidade, “quer cartão?”. A pessoa preenche e entrega. Se faltou o telefone, um bom atendente devolve a **mesma ficha**, com tudo o que já foi escrito, e aponta o campo vazio. O mau atendente rasga a ficha e entrega uma em branco. Muitos sites são o mau atendente.

```animacao
ficha-de-encomenda-php
```

## O formulário

```html
<form method="post" action="encomenda.php">
  <label>Nome <input name="nome"></label>
  <label>Quantidade <input type="number" name="quantidade"></label>
  <label><input type="checkbox" name="cartao" value="sim"> Quero cartão</label>
  <button>Encomendar</button>
</form>
```

- `method`: por onde vai. `action`: para qual arquivo
- `name="nome"` vira `$_POST['nome']`. **Sem `name`, o campo não vai**
- O `label` em volta faz o clique no texto selecionar o campo, e ajuda quem usa leitor de tela

## Uma página que mostra e recebe

O costume é o mesmo arquivo fazer as duas coisas:

```php encomenda.php
<?php
declare(strict_types=1);

$nome = trim($_POST['nome'] ?? '');
$quantidade = trim($_POST['quantidade'] ?? '12');
$cartao = isset($_POST['cartao']);
$erros = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if ($nome === '') {
        $erros['nome'] = 'Escreva o seu nome.';
    }
    if (filter_var($quantidade, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 500]]) === false) {
        $erros['quantidade'] = 'De 1 a 500 flores.';
    }
    if ($erros === []) {
        exit('Anotado, ' . htmlspecialchars($nome) . "!\n");
    }
}
?>
<form method="post">
  <label>Nome <input name="nome" value="<?= htmlspecialchars($nome) ?>"></label>
  <?php if (isset($erros['nome'])): ?><p class="erro"><?= $erros['nome'] ?></p><?php endif; ?>

  <label>Quantidade <input name="quantidade" value="<?= htmlspecialchars($quantidade) ?>"></label>
  <?php if (isset($erros['quantidade'])): ?><p class="erro"><?= $erros['quantidade'] ?></p><?php endif; ?>

  <label><input type="checkbox" name="cartao" <?= $cartao ? 'checked' : '' ?>> Cartão</label>
  <button>Encomendar</button>
</form>
```

Enviando com a quantidade errada:

```bash
curl -d 'nome=Marta&quantidade=0&cartao=on' http://localhost:8000/encomenda.php
```

```html saída
<form method="post">
  <label>Nome <input name="nome" value="Marta"></label>
  <label>Quantidade <input name="quantidade" value="0"></label>
  <p class="erro">De 1 a 500 flores.</p>
  <label><input type="checkbox" name="cartao" checked> Cartão</label>
  <button>Encomendar</button>
</form>
```

O nome voltou preenchido, a caixa voltou marcada, e o recado está **ao lado** do campo certo. A ficha não foi rasgada.

E agora tudo certo:

```text saída
Anotado, Marta!
```

## Caixas de marcar

Desmarcada, ela **não manda nada**: a chave nem existe. Por isso `isset`. Para várias opções com o mesmo nome, ponha colchetes:

```html
<input type="checkbox" name="cores[]" value="branca">
<input type="checkbox" name="cores[]" value="azul">
```

`$_POST['cores']` chega como um **array** com as marcadas.

- [ ] Todo campo tem `name` e `label`
- [ ] Errou, a pessoa não digita tudo de novo
- [ ] Todo `value` passa por `htmlspecialchars`

> [!nao] Falta uma proteção
>
> Este formulário aceita envios vindos de **outro** site. O remédio é um código escondido, o token CSRF, que você verá no módulo de segurança. Os frameworks já põem.

> [!atencao] Confiar no `required` e no `max`
>
> O navegador ajuda a pessoa a não errar. Quem usa `curl` nem passa por ele. A conferência que vale é a do PHP.
