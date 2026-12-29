> [!definicao]
>
> Uma **sessão** guarda dados sobre um visitante **no servidor**, entre uma página e outra. O navegador carrega só um código, em um cookie, que diz qual é a dele.

> [!analogia] O guarda-volumes
>
> Na entrada do parque há armários. Você guarda a mochila e recebe uma **ficha com um número**. A mochila fica lá dentro, segura. Você anda com a ficha. Quem achar a sua ficha não sabe o que há no armário, mas **consegue abri-lo**. Por isso o número é sorteado, comprido, e se troca quando alguém importante guarda alguma coisa.

```animacao
guarda-volumes-php
```

## Um carrinho

```php carrinho.php
<?php
declare(strict_types=1);

session_start();

$_SESSION['carrinho'] ??= [];

if (isset($_GET['por'])) {
    $flor = (string) $_GET['por'];
    $_SESSION['carrinho'][$flor] = ($_SESSION['carrinho'][$flor] ?? 0) + 1;
}

echo json_encode($_SESSION['carrinho'], JSON_UNESCAPED_UNICODE), "\n";
```

O `-c` e o `-b` fazem o `curl` guardar e devolver os cookies, como um navegador:

```bash
curl -c pote -b pote 'http://localhost:8000/carrinho.php?por=rosa'
curl -c pote -b pote 'http://localhost:8000/carrinho.php?por=rosa'
curl -c pote -b pote 'http://localhost:8000/carrinho.php?por=cravo'
curl 'http://localhost:8000/carrinho.php'
```

```text saída
{"rosa":1}
{"rosa":2}
{"rosa":2,"cravo":1}
[]
```

O PHP lembrou entre um pedido e outro. O último, **sem a ficha**, encontrou um armário vazio.

(Este exemplo muda dados com GET só para caber em uma linha. Na loja de verdade, é POST.)

## O que viaja

```text saída
Set-Cookie: PHPSESSID=(código sorteado); path=/; HttpOnly; SameSite=Lax
```

Só um código. Repare em `HttpOnly` e `SameSite=Lax`: desde o PHP 8.6, eles vêm **ligados de fábrica**. Em versões anteriores, ligue você, junto com o `secure`:

```php
session_start([
    'cookie_httponly' => true,
    'cookie_secure' => true,
    'cookie_samesite' => 'Lax',
    'use_strict_mode' => true,
]);
```

## Ao entrar, troque a ficha

Quando a pessoa faz login, o armário passa a valer muito mais. Gere um código **novo**:

```php
session_regenerate_id(true);
$_SESSION['cliente_id'] = $cliente['id'];
```

Assim, se alguém conhecia o código de antes, ele não serve mais. Guarde só o `id`, e busque o resto no banco: se o cliente for bloqueado, a mudança vale na hora.

## Ao sair, esvazie

```php sair.php
<?php

session_start();
$_SESSION = [];
session_destroy();
setcookie(session_name(), '', ['expires' => 1, 'path' => '/']);

header('Location: /', true, 303);
```

Esvazia o armário, devolve a chave e rasga a ficha.

## Uma página espera a outra

O PHP **tranca** a sessão enquanto a página roda. Se uma demora dez segundos, as outras abas da mesma pessoa ficam esperando. Terminou de escrever? Chame `session_write_close()`, e solte a chave antes da parte demorada.

- [ ] O código é trocado no login
- [ ] A sessão guarda `id`, e não o cadastro inteiro
- [ ] O botão de sair destrói mesmo

> [!nao] Com dois servidores
>
> Por padrão, os armários são arquivos no próprio servidor. Se o próximo pedido cair em outra máquina, a sessão “some”. Guarde em um lugar comum aos dois, como o Redis.

> [!atencao] Sessão para tudo
>
> Resultado de busca, lista de mil produtos, imagem. Tudo é lido e gravado **a cada** página. Sessão é para coisas pequenas sobre a pessoa.
