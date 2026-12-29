> [!definicao]
>
> No **CSRF** (*Cross-Site Request Forgery*), uma página de outro lugar faz o navegador enviar um pedido ao seu site. Como a pessoa está com a sessão aberta, o pedido chega com o cookie dela, e parece legítimo.

> [!analogia] A folha no meio da pilha
>
> O diretor assina a pilha de papéis que a secretária deixa na mesa. Ele não lê: **confia na mesa**. Um dia, alguém passa e põe uma folha a mais no meio. A assinatura é verdadeira, a vontade não. A secretária então passa a carimbar cada folha com um número que **só ela** sabe. Folha sem número volta.

```animacao
folha-no-meio-da-pilha-php
```

## Onde está a falha

A pessoa entrou na loja. O navegador guarda o cookie e o envia em **todo** pedido à loja, não importa quem mandou fazer o pedido. A sessão prova **quem** é. Não prova que a pessoa **quis**.

Só interessa o que **muda** alguma coisa: trocar o e-mail, apagar o pedido, transferir. Ler não adianta: a outra página não enxerga a resposta.

## A ficha

Na página do formulário, sorteie um valor, guarde na sessão e ponha em um campo escondido. Quem está em outro site não consegue ler a sua página, então não sabe o valor.

```php csrf.php
<?php
declare(strict_types=1);

function ficha(): string
{
    return $_SESSION['ficha'] ??= bin2hex(random_bytes(32));
}

function conferirFicha(): void
{
    $enviada = $_POST['ficha'] ?? '';

    if (!is_string($enviada) || !hash_equals(ficha(), $enviada)) {
        http_response_code(403);
        exit("Recarregue a página e tente de novo.\n");
    }
}
```

```php email.php
<?php
declare(strict_types=1);

require 'csrf.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    conferirFicha();
    exit("E-mail trocado.\n");
}
?>
<form method="post">
    <input type="hidden" name="ficha" value="<?= htmlspecialchars(ficha()) ?>">
    <label>Novo e-mail <input name="email" type="email" required></label>
    <button>Trocar</button>
</form>
```

Três pedidos, com a mesma sessão aberta:

```text saída
sem a ficha      403  Recarregue a página e tente de novo.
ficha inventada  403  Recarregue a página e tente de novo.
ficha da página  200  E-mail trocado.
```

`hash_equals` leva o mesmo tempo, acertando ou errando. Com `===`, quem mede o tempo da resposta poderia descobrir a ficha letra a letra.

## O que o navegador já faz

O cookie da sessão com `SameSite=Lax` **não viaja** em um POST vindo de outro site. No PHP 8.6, é o padrão. Isso sozinho barra o caso mais comum.

Os navegadores atuais também mandam o cabeçalho `Sec-Fetch-Site`, que diz de onde veio o pedido e que a página não consegue falsificar:

```php origem.php
<?php
declare(strict_types=1);

function mesmaCasa(array $servidor): bool
{
    $de = $servidor['HTTP_SEC_FETCH_SITE'] ?? null;

    return $de === null || in_array($de, ['same-origin', 'none'], true);
}

foreach (['same-origin', 'none', 'same-site', 'cross-site'] as $de) {
    echo str_pad($de, 13), mesmaCasa(['HTTP_SEC_FETCH_SITE' => $de]) ? 'passa' : 'recusa', "\n";
}
```

Rodando com `php origem.php`:

```text saída
same-origin  passa
none         passa
same-site    recusa
cross-site   recusa
```

Quando o cabeçalho **falta** (navegador antigo), a função deixa passar: a ficha decide. As duas juntas são melhores que cada uma.

## Então a ficha é dispensável?

Mantenha. `SameSite=Lax` deixa passar **GET** vindo de outro site, e muitos sistemas têm um `/sair` ou `/apagar?id=3` por GET. Outro subdomínio da mesma empresa conta como “mesmo site”. E navegadores antigos existem.

## Nos frameworks

| | |
| --- | --- |
| Laravel | `@csrf` no formulário. Sem ele: “419 Page Expired” |
| Symfony | O componente Form põe e confere |
| API com ficha no cabeçalho `Authorization` | Não precisa: o navegador não a envia sozinho |

A última linha é importante. O problema só existe porque o **cookie** vai sozinho. E ela não vale se a sua API usa cookie.

## Como perceber

Muitos 403 (ou 419) na mesma rota, com `Referer` ou `Origin` de um endereço que não é seu. Alguns casos soltos são normais: aba esquecida aberta por horas.

## O que fica

- [ ] Todo POST, PUT e DELETE com cookie confere a ficha.
- [ ] Nenhum GET muda dados. Nem o “sair”.
- [ ] Trocar e-mail ou senha pede a senha atual.
- [ ] Não desliguei a proteção “só para esta rota” sem um motivo escrito.

> [!nao] O sistema de pagamento me chama por POST
>
> Ele não tem a sua ficha, nem deve ter. Essa rota fica fora da conferência e usa outra prova: a **assinatura** que o serviço manda em um cabeçalho. Sem conferir uma das duas, a rota está aberta.

> [!atencao] Lembre assim
>
> A assinatura é verdadeira, a vontade não. Folha sem número volta.
