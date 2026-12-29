> [!definicao]
>
> O **tratador global** é a função que o PHP chama quando uma exceção chegou ao topo e **ninguém** a pegou. Ele registra o defeito e devolve uma resposta decente.

> [!analogia] A rede do trapezista
>
> Cada trapezista confia nas mãos do colega. Quase sempre dá certo. Embaixo, porém, há uma **rede**. Ela não melhora o salto, nem impede o erro. Só faz com que a queda não seja o fim do espetáculo. E ninguém salta contando com ela: quem cai sempre na rede precisa treinar mais.

```animacao
rede-do-trapezista-php
```

## Sem rede

O visitante abre a página e vê uma destas duas coisas:

- uma tela **branca**, sem explicação;
- ou o erro inteiro, com pastas do servidor e pedaço de consulta ao banco.

A primeira irrita. A segunda **ajuda quem quer atacar**.

## A rede

```php rede.php
<?php
declare(strict_types=1);

// 0. segura a página até o fim
ob_start();

// 1. aviso vira exceção
set_error_handler(function (int $nivel, string $texto, string $arquivo, int $linha): bool {
    if (!(error_reporting() & $nivel)) {
        return false;
    }
    throw new ErrorException($texto, 0, $nivel, $arquivo, $linha);
});

// 2. exceção que ninguém pegou
set_exception_handler(function (Throwable $e): void {
    $codigo = bin2hex(random_bytes(4));

    error_log(sprintf('[%s] %s: %s em %s:%d', $codigo, $e::class,
        $e->getMessage(), basename($e->getFile()), $e->getLine()));

    ob_end_clean();
    http_response_code(500);
    echo "<h1>Algo deu errado por aqui</h1>\n";
    echo "<p>Já fomos avisados. Se precisar, informe o código $codigo.</p>\n";
});
```

`http_response_code(500)` diz ao navegador que a culpa foi do servidor. O código sorteado aparece **nos dois lugares**: na tela e no registro.

`ob_start` manda o PHP **guardar** a página em vez de enviá-la aos pedaços, e `ob_end_clean` joga fora o que já estava guardado. Sem isso, o começo da página sairia antes do erro, com um código 200 que não dá mais para trocar.

```php index.php
<?php
declare(strict_types=1);

require __DIR__ . '/rede.php';

$pedido = ['cliente' => 'Marta'];

echo 'Total: ', $pedido['total'];
```

## Caindo na rede

```text saída
$ curl -i localhost:8000
HTTP/1.1 500 Internal Server Error
Content-type: text/html; charset=UTF-8

<h1>Algo deu errado por aqui</h1>
<p>Já fomos avisados. Se precisar, informe o código 3fa1c07e.</p>

$ cat erros.log
[29-Dec-2026 16:26:47 UTC] [3fa1c07e] ErrorException: Undefined array key "total" em index.php:8
```

O cliente viu uma frase. O registro tem o tipo, o texto, o arquivo e a linha. Quando a Marta ligar dizendo “código 3fa1c07e”, o Téo acha a linha em segundos.

(Fixei o código do exemplo para o texto não mudar. No seu, ele é sorteado.)

## O último suspiro

Alguns erros não viram exceção: a memória acabou, ou o tempo estourou. Para eles existe uma função que roda **quando o PHP está saindo**:

```php memoria.php
<?php
declare(strict_types=1);

$reserva = str_repeat('x', 64 * 1024);

register_shutdown_function(function () use (&$reserva): void {
    $reserva = null;
    $erro = error_get_last();

    if ($erro !== null && $erro['type'] === E_ERROR) {
        echo '[registro] ', strtok($erro['message'], "\n"), "\n";
    }
});

$tudo = [];
while (true) {
    $tudo[] = str_repeat('flor', 100_000);
}
```

Rodando com `php memoria.php`:

```text saída
[registro] Allowed memory size of 8388608 bytes exhausted (tried to allocate 2097152 bytes)
```

A reserva é um truque simples: guarda-se um pouco de memória para soltar na hora do aperto, e assim sobra espaço para escrever o registro.

## Cada erro com a sua resposta

Nem toda exceção é defeito. Um tradutor no lugar único resolve:

```php traduzir.php
<?php
declare(strict_types=1);

final class NaoEncontrado extends RuntimeException {}
final class DadoInvalido extends InvalidArgumentException {}

function traduzir(Throwable $e): array
{
    return match (true) {
        $e instanceof NaoEncontrado => [404, $e->getMessage()],
        $e instanceof DadoInvalido => [422, $e->getMessage()],
        default => [500, 'Algo deu errado por aqui'],
    };
}

$casos = [
    new NaoEncontrado('Pedido 9999 não existe'),
    new DadoInvalido('A data já passou'),
    new RuntimeException('senha do banco recusada para nino@10.0.0.5'),
];

foreach ($casos as $caso) {
    echo implode(' ', traduzir($caso)), "\n";
}
```

Rodando com `php traduzir.php`:

```text saída
404 Pedido 9999 não existe
422 A data já passou
500 Algo deu errado por aqui
```

As duas primeiras mostram o texto, pois ele foi escrito para o cliente. A terceira **não**: ela contaria o endereço do banco.

## A rede também pode falhar

O tratador roda quando algo já quebrou. Mantenha-o simples:

- não consulte o banco dentro dele: talvez o banco seja o problema;
- não carregue o modelo da página inteira;
- tenha um HTML pequeno e fixo.

## O que fica

- [ ] A rede é instalada antes de tudo, no ponto de entrada.
- [ ] A tela não mostra arquivo, consulta nem pasta.
- [ ] Há um código que liga a tela ao registro.
- [ ] O código HTTP é 500, e não 200.

> [!nao] Com framework
>
> Laravel e Symfony já trazem a rede pronta, com página bonita em casa e página discreta na rua. Você só ensina as traduções. Saber como funciona ajuda no dia em que o erro acontece **antes** de o framework acordar.

> [!atencao] Lembre assim
>
> A rede não melhora o salto. Ela só evita que a queda seja o fim do espetáculo.
