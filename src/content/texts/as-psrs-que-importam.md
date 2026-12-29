> [!definicao]
>
> Uma **PSR** (*PHP Standard Recommendation*) é um combinado publicado pelo grupo **PHP-FIG**, formado por gente dos projetos grandes do PHP. Umas dizem como escrever; outras definem **interfaces** comuns.

> [!analogia] A rosca do bico
>
> A mangueira do Nino é de uma marca, a torneira é de outra, e o esguicho, de uma terceira. Tudo encaixa, porque todos usam a **mesma rosca**. Ninguém obrigou ninguém: combinaram, e todo mundo ganhou. Antes do combinado, trocar de esguicho era trocar de mangueira.

```animacao
rosca-do-bico-php
```

## Quais existem

O grupo mantém a lista em `php-fig.org`. As que você encontra no trabalho:

| Número | Assunto | Encontro onde |
| --- | --- | --- |
| PSR-1 | Regras básicas de escrita | Todo projeto |
| PSR-3 | Registro (log) | Monolog |
| PSR-4 | Carregamento automático | Composer |
| PSR-6 e 16 | Cache | Symfony Cache |
| PSR-7 e 17 | Pedido e resposta HTTP | Guzzle, Slim |
| PSR-11 | Contêiner de dependências | Laravel, Symfony |
| PSR-14 | Eventos | Symfony |
| PSR-15 | Middleware | Slim, Mezzio |
| PSR-18 | Cliente HTTP | Guzzle |
| PSR-20 | Relógio | Symfony Clock |

A PSR-0 e a PSR-2 estão aposentadas. A PSR-12, de formatação, continua publicada, mas foi substituída na prática pelo **PER Coding Style**, um documento que recebe versões novas conforme o PHP muda. Está na 3.1.

## Escrita igual para todos

```php certo.php
<?php

declare(strict_types=1);

namespace Floricultura\Loja;

use DateTimeImmutable;

final class Pedido
{
    public function __construct(
        private readonly int $numero,
        private readonly DateTimeImmutable $criadoEm,
    ) {}

    public function atrasado(DateTimeImmutable $agora): bool
    {
        if ($agora > $this->criadoEm->modify('+2 days')) {
            return true;
        }

        return false;
    }
}
```

Quatro espaços. Chave da classe e do método na linha de baixo; chave do `if` na mesma linha. Classe em `MaiusculasAssim`, método em `minusculasAssim`, constante em `MAIUSCULAS`.

Não decore. A ferramenta de estilo arruma por você, e a discussão acaba.

## A parte que mais rende: interfaces

A PSR-3 tem uma interface, `LoggerInterface`. A sua classe pede **ela**, e não o Monolog:

```php troca.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Monolog\Handler\StreamHandler;
use Monolog\Logger;
use Psr\Log\AbstractLogger;
use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;

final readonly class Caixa
{
    public function __construct(private LoggerInterface $registro) {}

    public function vender(string $flor): void
    {
        $this->registro->info('vendi {flor}', ['flor' => $flor]);
    }
}

final class NaMemoria extends AbstractLogger
{
    public array $linhas = [];

    public function log($level, string|\Stringable $message, array $context = []): void
    {
        $this->linhas[] = "$level: $message";
    }
}

(new Caixa(new Logger('loja', [new StreamHandler('php://stdout')])))->vender('rosa');
(new Caixa(new NullLogger()))->vender('lírio');

$teste = new NaMemoria();
(new Caixa($teste))->vender('cravo');
print_r($teste->linhas);
```

Rodando com `php troca.php`:

```text saída
[2026-12-29T09:12:40+00:00] loja.INFO: vendi {flor} {"flor":"rosa"} []
Array
(
    [0] => info: vendi {flor}
)
```

A `Caixa` não mudou uma letra. Na loja, ela escreve de verdade. No segundo caso, joga fora. No teste, guarda em uma lista para conferir.

O `{flor}` entre chaves é parte da norma: um espaço para preencher com o contexto. O Monolog só preenche se você ligar o `PsrLogMessageProcessor`. Sem ele, o valor vai ao lado, como acima, e nada se perde.

## Quando seguir

- [ ] PSR-4 e o estilo: **sempre**.
- [ ] PSR-3 para registro: quase sempre, já que todo mundo fala isso.
- [ ] As outras: quando você escreve uma biblioteca, ou quando quer poder trocar a peça.
- [ ] Projeto Laravel: use o que o framework oferece. Ele segue algumas e tem as suas próprias peças.

Não crie uma camada só para dizer que segue a norma.

> [!nao] Padrão não é lei
>
> Muita coisa boa em PHP não segue tudo. O valor da PSR é o encaixe: se ninguém vai encaixar nada ali, ela não faz falta.

> [!atencao] Lembre assim
>
> A mesma rosca em todas as marcas. Troca-se o esguicho, e fica a mangueira.
