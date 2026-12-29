> [!definicao]
>
> O **OAuth 2** deixa um site agir em nome de alguém em outro, com permissão e sem a senha. O **OpenID Connect** (OIDC) é uma camada em cima dele que responde outra pergunta: **quem** é esta pessoa?

> [!analogia] O tabelião da cidade
>
> Você precisa provar quem é para alugar uma casa. Não entrega a sua identidade ao corretor: vai ao **tabelião**, que já o conhece, e volta com um papel carimbado. O corretor confere o carimbo, confere que o papel está **endereçado a ele**, e que é o papel **de hoje**, e não um achado na rua.

```animacao
tabeliao-da-cidade-php
```

## O caminho

**Entrar com outra conta**

```fluxo
Ida | A loja manda o navegador ao provedor, com state, nonce e o desafio do PKCE
Senha | A pessoa entra lá. A loja não vê nada disso
Volta | O navegador traz um código curto e o state
Troca | A loja, por trás, troca o código por uma ficha
Confere | Assinatura, emissor, destino, prazo e nonce. Aí abre a sessão
```

O código que passa pelo navegador não serve para nada sozinho. A troca é feita de servidor para servidor.

## Os três sorteados

| Valor | Impede |
| --- | --- |
| `state` | Que alguém faça a pessoa **terminar** um login que ela não começou |
| PKCE | Que um código copiado no caminho seja usado por outro |
| `nonce` | Que uma ficha antiga seja apresentada de novo |

Nenhum é opcional.

## A ida

```bash
composer require league/oauth2-client firebase/php-jwt
```

```php cliente.php
<?php
declare(strict_types=1);

require_once 'vendor/autoload.php';

use League\OAuth2\Client\Provider\GenericProvider;

function provedor(): GenericProvider
{
    $base = getenv('PROVEDOR');

    return new GenericProvider([
        'clientId' => 'floricultura',
        'clientSecret' => getenv('SEGREDO') ?: 'só no servidor',
        'redirectUri' => getenv('LOJA') . '/volta.php',
        'urlAuthorize' => "$base/entrar",
        'urlAccessToken' => "$base/ficha",
        'urlResourceOwnerDetails' => '',
        'pkceMethod' => 'S256',
    ]);
}
```

```php ida.php
<?php
declare(strict_types=1);

require 'cliente.php';
session_start();

$provedor = provedor();
$_SESSION['nonce'] = bin2hex(random_bytes(16));

$url = $provedor->getAuthorizationUrl([
    'scope' => 'openid email',
    'nonce' => $_SESSION['nonce'],
]);

$_SESSION['state'] = $provedor->getState();
$_SESSION['pkce'] = $provedor->getPkceCode();

header("Location: $url", true, 303);
```

## A volta

```php volta.php
<?php
declare(strict_types=1);

require 'cliente.php';
session_start();

use Firebase\JWT\JWK;
use Firebase\JWT\JWT;

$esperado = $_SESSION['state'] ?? '';
unset($_SESSION['state']);

if ($esperado === '' || !hash_equals($esperado, (string) ($_GET['state'] ?? ''))) {
    http_response_code(400);
    exit("Comece de novo: este login não foi iniciado aqui.\n");
}

$provedor = provedor();
$provedor->setPkceCode($_SESSION['pkce']);
$resposta = $provedor->getAccessToken('authorization_code', ['code' => (string) $_GET['code']]);

$chaves = json_decode(file_get_contents(getenv('PROVEDOR') . '/chaves'), true);
$quem = JWT::decode($resposta->getValues()['id_token'], JWK::parseKeySet($chaves));

$confere = $quem->iss === 'https://conta.example.com'
    && $quem->aud === 'floricultura'
    && hash_equals($_SESSION['nonce'], $quem->nonce);

if (!$confere) {
    http_response_code(400);
    exit("Ficha recusada.\n");
}

session_regenerate_id(true);
$_SESSION = ['pessoa' => $quem->sub];
echo "Olá, {$quem->email}\n";
```

Rodei com um provedor pequeno, feito para o teste, no lugar do Google:

```text saída
1. A ida leva:
   approval_prompt client_id code_challenge code_challenge_method nonce redirect_uri response_type scope state
2. Volta com outro state:
   Comece de novo: este login não foi iniciado aqui.
3. Volta certa:
   Olá, marta@example.com
4. A mesma volta, outra vez:
   Comece de novo: este login não foi iniciado aqui.
```

## Guardar quem é

A pessoa é o par **`iss` + `sub`**. O e-mail muda de dono e pode não ter sido conferido. Se quiser juntar com uma conta que já existe pelo e-mail, exija `email_verified` verdadeiro **e** que a pessoa entre uma vez com a conta antiga.

## No dia a dia

- Laravel: **Socialite**, em cinco linhas. Symfony: o autenticador OIDC do próprio framework.
- O endereço de volta é cadastrado no provedor, **inteiro**. Sem curinga.
- A chave secreta fica no servidor. Aplicativo de celular não guarda segredo: usa só PKCE.
- Guarde em cache as chaves públicas do provedor, e busque de novo quando aparecer um `kid` desconhecido.

## O que fica

- [ ] Uso `state`, PKCE e `nonce`, os três.
- [ ] Confiro `iss` e `aud`.
- [ ] A conta é achada por `iss` + `sub`.
- [ ] Há um jeito de entrar se o provedor sair do ar.

> [!nao] Só a ficha de acesso já não basta?
>
> Não para saber quem é. Ela diz “pode ler a agenda”. Pode ter sido emitida para **outro** site e trazida até o seu. Quem diz “é a Marta, e este papel é para você” é o `id_token`.

> [!atencao] Lembre assim
>
> Carimbo verdadeiro, endereçado a mim, e de hoje. Os três.
