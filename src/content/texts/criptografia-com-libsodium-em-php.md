> [!definicao]
>
> **Criptografar** é embaralhar um dado com uma chave, de modo que só quem tem a chave consiga ler. A **libsodium** é a biblioteca que faz isso com métodos atuais. Ela faz parte do PHP desde a versão 7.2.

> [!analogia] O pote com tampa de botão
>
> O pote de palmito tem um botão na tampa. Fechado de fábrica, o botão está para **baixo**. Se alguém abriu, ele salta e faz **clec**. Você não precisa provar o palmito para saber: a tampa avisa. A libsodium é assim. Ela fecha, e também denuncia quem mexeu.

```animacao
pote-com-tampa-de-botao-php
```

## Hash ou criptografia

| Quero | Use |
| --- | --- |
| Conferir uma senha | [password_hash](/conceitos/senhas-com-password-hash). Sem volta |
| Ler o documento da cliente quando for emitir a nota | Criptografia. Com volta |
| Saber se um arquivo mudou | `hash('sha256', …)` ou HMAC |

Senha criptografada é um erro comum. Quem levar o banco **e** a chave lê todas.

## A chave

Sorteie uma vez e guarde fora do código:

```php
echo sodium_bin2base64(sodium_crypto_secretbox_keygen(), SODIUM_BASE64_VARIANT_ORIGINAL);
```

O resultado vai para a variável `CHAVE_DADOS` do servidor. Não vai para o Git, nem para o mesmo lugar onde ficam as **cópias do banco**: chave e cofre no mesmo caminhão não protegem nada.

## Fechar e abrir

```php Cofre.php
<?php
declare(strict_types=1);

final readonly class Cofre
{
    public function __construct(#[SensitiveParameter] private string $chave)
    {
        if (strlen($chave) !== SODIUM_CRYPTO_SECRETBOX_KEYBYTES) {
            throw new InvalidArgumentException('A chave precisa ter 32 bytes');
        }
    }

    public function fechar(#[SensitiveParameter] string $texto): string
    {
        $nonce = random_bytes(SODIUM_CRYPTO_SECRETBOX_NONCEBYTES);

        return base64_encode($nonce . sodium_crypto_secretbox($texto, $nonce, $this->chave));
    }

    public function abrir(string $pacote): string
    {
        $cru = base64_decode($pacote, true) ?: '';
        $nonce = substr($cru, 0, SODIUM_CRYPTO_SECRETBOX_NONCEBYTES);
        $fechado = substr($cru, SODIUM_CRYPTO_SECRETBOX_NONCEBYTES);

        $texto = strlen($nonce) === SODIUM_CRYPTO_SECRETBOX_NONCEBYTES
            ? sodium_crypto_secretbox_open($fechado, $nonce, $this->chave)
            : false;

        return $texto === false ? throw new RuntimeException('Não abre: chave errada ou texto alterado') : $texto;
    }
}
```

```php provar.php
<?php
declare(strict_types=1);

require 'Cofre.php';

$cofre = new Cofre(sodium_crypto_secretbox_keygen());

$a = $cofre->fechar('documento 000');
$b = $cofre->fechar('documento 000');

echo $a, "\n", $b, "\n";
echo $cofre->abrir($a), "\n\n";

$mexido = $a;
$mexido[40] = $mexido[40] === 'A' ? 'B' : 'A';

foreach (['uma letra trocada' => [$cofre, $mexido], 'outra chave' => [new Cofre(sodium_crypto_secretbox_keygen()), $a]] as $caso => [$quem, $pacote]) {
    try {
        echo $quem->abrir($pacote), "\n";
    } catch (RuntimeException $e) {
        echo $caso, ': ', $e->getMessage(), "\n";
    }
}
```

Rodando com `php provar.php`:

```text saída
gfpP0yRZUr9GMH9Vp1Q5p89frXsomRl4F6wjGvHc+e6GZBGTkM/kRvUwELFCWezrH1zMejo=
xxbDGUFZA7TPCwUXXSkTKi4lAvovYF8DOiEzFeDDxvkCahV538n+dWvOQUGpweTh6Qf39G8=
documento 000

uma letra trocada: Não abre: chave errada ou texto alterado
outra chave: Não abre: chave errada ou texto alterado
```

O mesmo documento deu dois textos diferentes. É o **nonce**, um número usado uma vez só. Ele não é segredo e vai junto, na frente. Repetir um nonce com a mesma chave quebra a proteção. Por isso ele é sorteado ali dentro, e não é um parâmetro.

## Só quem recebe abre

Às vezes o site só precisa **guardar**, e quem lê é outro sistema. Então o site não deve nem ter como abrir:

```php caixa.php
<?php
declare(strict_types=1);

$par = sodium_crypto_box_keypair();              // fica no escritório
$publica = sodium_crypto_box_publickey($par);    // vai para o site

$fechado = sodium_crypto_box_seal('ligar para a Marta às 10h', $publica);

echo strlen($fechado), " bytes\n";
echo sodium_crypto_box_seal_open($fechado, $par), "\n";
```

Rodando com `php caixa.php`:

```text saída
74 bytes
ligar para a Marta às 10h
```

Se o site for invadido, quem entrou leva a chave pública, que só fecha.

## O preço

Um campo criptografado não se procura com `WHERE`, não se ordena, não serve para `LIKE`. Se você precisa **achar** pelo documento, guarde ao lado um HMAC dele, feito com **outra** chave, e procure por esse valor.

Por isso, criptografe só o que precisa. E, antes, pergunte: eu preciso guardar isto?

## Trocar a chave

Um dia a chave vai ter de mudar. Ponha a versão no começo do texto (`v2:…`) desde o primeiro dia. Fecha-se sempre com a nova; para abrir, a versão diz qual usar. Um programa em lote reescreve os antigos.

## O que evitar

- `md5`, `base64` e `rot13` não criptografam nada.
- `openssl_encrypt` com modo **ECB** ou **CBC** sem conferência: o texto pode ser alterado sem ninguém notar. Se precisar do OpenSSL, use `aes-256-gcm`.
- `mcrypt`: morto há anos.
- Usar uma **palavra** como chave. Para partir de uma senha, há `sodium_crypto_pwhash`.
- Inventar o seu método.

## O que fica

- [ ] A chave está fora do código e das cópias do banco.
- [ ] O nonce é sorteado a cada vez.
- [ ] Trato a falha ao abrir como um aviso, e não como um texto vazio.
- [ ] Há versão no texto, para trocar a chave.

> [!nao] No Laravel
>
> `Crypt::encryptString()` e o cast `encrypted` do Eloquent usam a `APP_KEY`. Se você a trocar sem guardar a antiga em `APP_PREVIOUS_KEYS`, os dados ficam ilegíveis para sempre.

> [!atencao] Lembre assim
>
> Fecha, e denuncia quem mexeu. Clec.
