> [!definicao]
>
> Um **JWT** (*JSON Web Token*) é um texto com dados e uma assinatura. Quem tem a chave confere que os dados não mudaram desde que a ficha foi feita.

> [!analogia] O ingresso do parque
>
> O ingresso diz: “inteira, sábado, até as 18h”, com um selo difícil de copiar. O rapaz da roda-gigante olha o selo e a hora e deixa entrar. Não liga para a bilheteria. É rápido, e tem um preço: se a bilheteria se **arrepender** da venda, o rapaz não fica sabendo. O ingresso vale até as 18h.

```animacao
ingresso-do-parque-php
```

## Quando usar

| Situação | |
| --- | --- |
| Site com páginas em PHP | **Sessão.** Mais simples, e dá para cancelar |
| Vários serviços conferindo a mesma pessoa | JWT |
| Recebo a ficha de quem faz o login (Google, Keycloak) | JWT: é o que eles mandam |
| API para o meu aplicativo de celular | Uma ficha sorteada, guardada no banco, costuma bastar |

## Fazer e conferir

```bash
composer require firebase/php-jwt
```

```php Fichas.php
<?php
declare(strict_types=1);

require_once 'vendor/autoload.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

final readonly class Fichas
{
    private const string EMISSOR = 'https://conta.example.com';

    public function __construct(#[SensitiveParameter] private string $chave, private string $destino) {}

    public function criar(int $pessoa, int $agora): string
    {
        return JWT::encode([
            'iss' => self::EMISSOR,
            'aud' => $this->destino,
            'sub' => (string) $pessoa,
            'iat' => $agora,
            'exp' => $agora + 15 * 60,
        ], $this->chave, 'HS256');
    }

    /** Devolve o número da pessoa, ou lança exceção. */
    public function conferir(string $ficha): int
    {
        $dados = JWT::decode($ficha, new Key($this->chave, 'HS256'));

        if (($dados->iss ?? null) !== self::EMISSOR || ($dados->aud ?? null) !== $this->destino) {
            throw new UnexpectedValueException('Ficha de outro lugar');
        }

        return (int) $dados->sub;
    }
}
```

| Campo | Quer dizer |
| --- | --- |
| `iss` | Quem fez |
| `aud` | Para quem é |
| `sub` | De quem fala |
| `exp` | Até quando vale |

## Qualquer um lê

```php ler.php
<?php
declare(strict_types=1);

require 'Fichas.php';

$fichas = new Fichas(random_bytes(32), 'loja');
$ficha = $fichas->criar(7, 1_800_000_000);

[, $dados] = explode('.', $ficha);
echo base64_decode(strtr($dados, '-_', '+/')), "\n";
```

Rodando com `php ler.php`:

```text saída
{"iss":"https://conta.example.com","aud":"loja","sub":"7","iat":1800000000,"exp":1800000900}
```

Não usei a chave. Os dados estão só **escritos de outro jeito**. Nunca ponha ali senha, documento ou qualquer coisa que a pessoa não deva ver.

## As recusas

O teste que importa não é o da ficha boa:

```php provar.php
<?php
declare(strict_types=1);

require 'Fichas.php';

use Firebase\JWT\JWT;

$chave = random_bytes(32);
$loja = new Fichas($chave, 'loja');
$agora = time();
$boa = $loja->criar(7, $agora);

[$a, $b, $c] = explode('.', $boa);
$trocada = $a . '.' . strtr(base64_encode(strtr(base64_decode(strtr($b, '-_', '+/')), ['"7"' => '"1"'])), ['+' => '-', '/' => '_', '=' => '']) . '.' . $c;

$casos = [
    'boa' => $boa,
    'vencida' => $loja->criar(7, $agora - 3600),
    'dados trocados' => $trocada,
    'outra chave' => new Fichas(random_bytes(32), 'loja')->criar(7, $agora),
    'feita para o estoque' => new Fichas($chave, 'estoque')->criar(7, $agora),
    'outro algoritmo' => JWT::encode(['sub' => '7'], random_bytes(64), 'HS512'),
];

foreach ($casos as $nome => $ficha) {
    try {
        $pessoa = $loja->conferir($ficha);
        echo str_pad($nome, 22), "pessoa $pessoa\n";
    } catch (Throwable $e) {
        echo str_pad($nome, 22), 'recusada: ', $e->getMessage(), "\n";
    }
}
```

Rodando com `php provar.php`:

```text saída
boa                   pessoa 7
vencida               recusada: Expired token
dados trocados        recusada: Signature verification failed
outra chave           recusada: Signature verification failed
feita para o estoque  recusada: Ficha de outro lugar
outro algoritmo       recusada: Incorrect key for this algorithm
```

Repare em `new Key($chave, 'HS256')`: é **você** quem diz o algoritmo. Já houve falhas graves em bibliotecas que acreditavam no algoritmo escrito na própria ficha.

A quinta linha é a mais esquecida. A assinatura está certa, a chave é a mesma, e a ficha não era para a loja. Sem conferir o `aud`, passaria.

## Uma chave ou duas

- **HS256**: a mesma chave faz e confere. Serve se quem faz e quem confere é o mesmo sistema. Ela precisa ter 32 bytes sorteados. Uma palavra não serve.
- **RS256, ES256, EdDSA**: uma chave privada faz, uma pública confere. Use quando **outros** conferem: eles não conseguem fabricar.

## O cancelamento

Demitiu alguém ao meio-dia? A ficha dele vale até vencer. As saídas:

- [ ] Prazo curto: de 5 a 15 minutos.
- [ ] Uma **ficha de renovação**, sorteada e guardada no banco. É ela que se cancela.
- [ ] A cada renovação, troque-a. Se uma antiga reaparecer, alguém a copiou: cancele todas.

Uma lista de fichas canceladas, consultada a cada pedido, também resolve. Só que aí você voltou a ter uma **sessão**, com mais trabalho.

## Onde guardar no navegador

Em cookie `HttpOnly`, com proteção contra CSRF. No `localStorage`, qualquer script da página lê a ficha e a leva embora.

> [!nao] Vi um “alg: none”
>
> É uma ficha sem assinatura, que a norma permite. Uma conferência séria recusa sempre. Como você fixou o algoritmo, ela não passa.

> [!atencao] Lembre assim
>
> O selo prova que o ingresso é verdadeiro. Ninguém no brinquedo sabe se a bilheteria se arrependeu.
