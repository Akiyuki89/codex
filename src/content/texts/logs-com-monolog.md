> [!definicao]
>
> **Log** é o registro do que o programa fez, linha por linha, com data. **Monolog** é a biblioteca de logs mais usada no PHP: o Laravel e o Symfony já vêm com ela. Ela segue a **PSR-3**, o acordo que define como um log é chamado em PHP.

> [!analogia] O livro de plantão da enfermagem
>
> Cada turno anota: “22h10, quarto 4, febre”. Quem chega lê e sabe o que houve **sem ter estado lá**. Há a anotação de rotina e há a de urgência, que faz alguém correr. Se tudo for escrito como urgência, ninguém corre mais.

```animacao
livro-de-plantao-php
```

## Começar

```bash
composer require monolog/monolog
```

```php primeiro.php
<?php

use Monolog\Handler\StreamHandler;
use Monolog\Level;
use Monolog\Logger;

require 'vendor/autoload.php';

$log = new Logger('loja');
$log->pushHandler(new StreamHandler('loja.log', Level::Info));

$log->debug('consultando o estoque');
$log->info('pedido criado', ['pedido' => 71, 'total' => 18430]);
$log->warning('estoque baixo', ['flor' => 'rosa', 'baldes' => 2]);
$log->error('pagamento recusado', ['pedido' => 71]);
```

Rodando com `php primeiro.php`:

```text saída
[2026-12-29T20:11:46.510095+00:00] loja.INFO: pedido criado {"pedido":71,"total":18430} []
[2026-12-29T20:11:46.510620+00:00] loja.WARNING: estoque baixo {"flor":"rosa","baldes":2} []
[2026-12-29T20:11:46.510635+00:00] loja.ERROR: pagamento recusado {"pedido":71} []
```

- **`loja`** é o **canal**, o assunto. Um sistema pode ter vários: `loja`, `pagamento`, `fila`.
- **O *handler*** é o destino. Aqui, um arquivo.
- **`Level::Info`** é o mínimo aceito. Por isso a linha de `debug` não apareceu.
- **O array no fim** é o **contexto**: os dados daquele momento. Prefira o contexto a montar uma frase com os números dentro. Fica mais fácil de procurar.

## Os oito níveis

| Nível | Quando usar | Exemplo |
| --- | --- | --- |
| `debug` | detalhe para investigar | “consulta levou 12 ms” |
| `info` | algo normal e importante | “pedido criado” |
| `notice` | normal, mas pouco comum | “cliente trocou o e-mail” |
| `warning` | ainda funciona, merece atenção | “estoque baixo” |
| `error` | uma operação falhou | “pagamento recusado pelo serviço” |
| `critical` | uma parte do sistema falhou | “banco fora do ar” |
| `alert` | alguém precisa agir agora | “disco cheio” |
| `emergency` | nada funciona | “sistema parado” |

Uma pergunta resolve a maioria das dúvidas: **alguém precisa fazer algo?** Se não, é `info` ou `debug`. Cliente que digitou a senha errada não é `error`: o sistema funcionou.

## Vários destinos

Um registro pode ir para mais de um lugar, cada um com o seu mínimo:

```php destinos.php
<?php

use Monolog\Handler\RotatingFileHandler;
use Monolog\Handler\StreamHandler;
use Monolog\Level;
use Monolog\Logger;

require 'vendor/autoload.php';

$log = new Logger('loja');
$log->pushHandler(new RotatingFileHandler('dia.log', maxFiles: 14, level: Level::Info));
$log->pushHandler(new StreamHandler('php://stderr', Level::Error));

$log->info('loja aberta');
$log->error('impressora sem papel');
```

Rodando com `php destinos.php`:

```text saída
Na tela:
[2026-12-29T20:11:46.627065+00:00] loja.ERROR: impressora sem papel [] []

No arquivo:
dia-2026-12-29.log
[2026-12-29T20:11:46.626458+00:00] loja.INFO: loja aberta [] []
[2026-12-29T20:11:46.627065+00:00] loja.ERROR: impressora sem papel [] []
```

`RotatingFileHandler` cria um arquivo por dia e apaga os antigos: sem isso, um log cresce até encher o disco. `php://stderr` é a **saída de erros** do programa. Em contêiner, é o destino recomendado: quem guarda e organiza é a plataforma.

## Detalhe só quando dá errado

`debug` ligado em produção gera uma montanha de linhas. Desligado, faltam pistas quando algo quebra. O `FingersCrossedHandler` guarda tudo na memória e **só escreve se aparecer um erro**:

```php dedos.php
<?php

use Monolog\Handler\FingersCrossedHandler;
use Monolog\Handler\StreamHandler;
use Monolog\Level;
use Monolog\Logger;

require 'vendor/autoload.php';

function visita(int $pedido, bool $falha): void
{
    $destino = new StreamHandler('php://stdout');
    $log = new Logger('loja', [new FingersCrossedHandler($destino, Level::Error)]);

    $log->debug("pedido $pedido: buscando");
    $log->info("pedido $pedido: calculando o frete");

    if ($falha) {
        $log->error("pedido $pedido: o serviço de frete não respondeu");
    }
}

visita(70, false);
visita(71, true);
```

Rodando com `php dedos.php`:

```text saída
[2026-12-29T20:11:46.732860+00:00] loja.DEBUG: pedido 71: buscando [] []
[2026-12-29T20:11:46.732861+00:00] loja.INFO: pedido 71: calculando o frete [] []
[2026-12-29T20:11:46.732863+00:00] loja.ERROR: pedido 71: o serviço de frete não respondeu [] []
```

O pedido 70 correu bem e não deixou rastro. O 71 falhou e trouxe a história completa, inclusive o `debug`.

## O que não escrever

:::perigo
Senha, número de cartão, código de acesso, documento e o conteúdo inteiro de um formulário **não entram no log**. Log é copiado, enviado a serviços e lido por muita gente. Escreva o número do pedido, e quem precisar consulta o resto no sistema, com permissão.
:::

Cuidado também com texto vindo de fora: uma quebra de linha no nome do cliente poderia forjar uma linha inteira. O formato padrão do Monolog troca a quebra por espaço, e o [formato JSON](/conceitos/logs-estruturados-em-php) a escreve como `\n`.

## No framework

No Laravel, `Log::info('pedido criado', ['pedido' => 71])`, com os canais em `config/logging.php`. No Symfony, receba `Psr\Log\LoggerInterface` no construtor. Nas suas classes de regra, peça sempre a **interface** da PSR-3. Assim elas não dependem do Monolog, e no teste entra um `NullLogger`, que não escreve nada.

> [!nao] Uma mensagem boa responde a perguntas
>
> O que aconteceu, com qual pedido, e o que o sistema fez depois. “Erro!” não ajuda ninguém às três da manhã. “Frete não respondeu em 2 s, pedido 71 segue sem frete” ajuda.

> [!atencao] O que fica
>
> Nível pela necessidade de agir, dados no contexto, destino na configuração, e nada secreto. `FingersCrossed` guarda os detalhes para quando fizerem falta.
