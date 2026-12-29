> [!definicao]
>
> Uma **mensagem flash** é um recado guardado na sessão que aparece uma única vez, na próxima página, e desaparece.

> [!analogia] O bilhete na geladeira
>
> “Seu Nino, a encomenda da Marta **já foi**. Dora.” Ele chega, lê, tira o bilhete e joga fora. Se deixasse colado, na semana seguinte alguém leria e acharia que foi outra encomenda. O bilhete só presta se quem lê **arranca**.

```animacao
bilhete-na-geladeira-php
```

## O problema

Você gravou e redirecionou, como manda o [bom costume](/conceitos/redirecionar-sem-reenviar-o-formulario). Agora a pessoa está em **outra** página, que não sabe de nada. Como dizer “deu certo”?

Pôr no endereço, `/pedidos?msg=salvo`, funciona mal: a mensagem volta a cada F5 e vai junto quando alguém copia o link.

## Duas funções

```php flash.php
<?php
declare(strict_types=1);

function avisar(string $texto, string $tipo = 'sucesso'): void
{
    $_SESSION['avisos'][] = ['tipo' => $tipo, 'texto' => $texto];
}

/** @return list<array{tipo: string, texto: string}> */
function pegarAvisos(): array
{
    $avisos = $_SESSION['avisos'] ?? [];
    unset($_SESSION['avisos']);

    return $avisos;
}
```

`pegarAvisos` faz as duas coisas: lê e **arranca**.

```php salvar.php
<?php
require 'flash.php';
session_start();

avisar('Encomenda da Marta salva.');
avisar('Estoque de rosas baixo.', 'atencao');

header('Location: /pedidos.php', true, 303);
exit;
```

```php pedidos.php
<?php
require 'flash.php';
session_start();
?>
<h1>Pedidos</h1>
<?php foreach (pegarAvisos() as $aviso): ?>
<p class="aviso <?= htmlspecialchars($aviso['tipo']) ?>" role="status"><?= htmlspecialchars($aviso['texto']) ?></p>
<?php endforeach; ?>
```

Salvando, seguindo o redirecionamento e depois recarregando:

```html saída
<h1>Pedidos</h1>
<p class="aviso sucesso" role="status">Encomenda da Marta salva.</p>
<p class="aviso atencao" role="status">Estoque de rosas baixo.</p>
<!-- recarregou -->
<h1>Pedidos</h1>
```

Na segunda vez, só o título. O bilhete já foi para o lixo.

O `role="status"` faz o leitor de tela anunciar o recado. Sem isso, quem não enxerga não fica sabendo que deu certo.

## Também para os erros

Se a sua página de formulário e a que grava são arquivos diferentes, leve os erros e o que foi digitado do mesmo jeito: `$_SESSION['erros']` e `$_SESSION['antigo']`. O Laravel faz exatamente isso quando você escreve `back()->withErrors(...)->withInput()`.

Nunca devolva a **senha** digitada. A pessoa escreve de novo.

- [ ] A mensagem some no F5
- [ ] O texto passa por `htmlspecialchars`
- [ ] Cor não é o único sinal: o texto diz se é erro

> [!nao] Duas abas
>
> A sessão é a mesma. Se a pessoa salvar em uma aba e a outra carregar primeiro, o recado aparece na outra. É raro, e quase nunca incomoda.

> [!atencao] Apagar antes de mostrar em um redirecionamento duplo
>
> `/salvar` vai para `/painel`, que vai para `/pedidos`. Se `/painel` lê os avisos sem mostrar, eles somem no caminho. Só quem **mostra** pode ler.
