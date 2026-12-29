> [!definicao]
>
> O PHP pode **mostrar** o erro na página ou **registrar** em um arquivo (o **log**). Na sua máquina você quer ver. No ar, quem vê a página é o visitante, e o erro deve ir só para o registro.

> [!analogia] A cozinha e o salão
>
> Na cozinha se grita: “queimou o arroz da mesa 4!”. É assim que se resolve. No salão, o garçom diz: “seu prato vai demorar mais dez minutinhos”. O erro é o **mesmo**, e a verdade não foi escondida de quem precisa: está anotada no caderno da cozinha. Só não se grita no salão.

```animacao
cozinha-e-salao-php
```

## O mesmo erro, dois lugares

```php pagina.php
<?php
echo "Bem-vindo\n";
echo $visitante;
echo "Fim\n";
```

**Em casa:**

```text saída
Bem-vindo

Warning: Undefined variable $visitante in /t/php-08/lab/mostrar-em-casa-registrar-na-rua-em-php/pagina.php on line 3
Fim
```

**Na rua:**

```text saída
--- o que o visitante vê
Bem-vindo
Fim
--- o que o arquivo guarda
[29-Dec-2026 09:12:40 UTC] PHP Warning:  Undefined variable $visitante in /t/php-08/lab/mostrar-em-casa-registrar-na-rua-em-php/pagina.php on line 3
```

## As quatro linhas

Elas ficam no `php.ini`, o arquivo de configuração do PHP:

| Opção | Em casa | Na rua |
| --- | --- | --- |
| `error_reporting` | `E_ALL` | `E_ALL` |
| `display_errors` | `On` | **`Off`** |
| `log_errors` | `On` | `On` |
| `error_log` | (vazio) | caminho do arquivo |

`error_reporting` é a mesma nos dois: ela diz **o que conta como erro**. Baixá-la para ter paz é tirar a pilha do detector de fumaça.

O PHP já vem com dois modelos prontos, `php.ini-development` e `php.ini-production`. Confira o que vale na sua instalação:

```text saída
$ grep -E "^(display_errors|log_errors|error_reporting)" php.ini-development
error_reporting = E_ALL
display_errors = On
log_errors = On

$ grep -E "^(display_errors|log_errors|error_reporting)" php.ini-production
error_reporting = E_ALL & ~E_DEPRECATED
display_errors = Off
log_errors = On
```

O modelo de produção tira os avisos de recurso antigo (`E_DEPRECATED`), que costumam encher o arquivo. Se os tirar, veja-os em casa: eles são a lista do que vai quebrar na próxima versão.

:::perigo
**Sem nenhum `php.ini`**, o PHP mostra os erros na tela. É o caso da imagem oficial do Docker: ela traz os dois modelos, e não ativa nenhum. Copie o de produção.
:::

## Registrar o que interessa

`error_log('texto')` escreve uma linha. Para um projeto, use o **Monolog**, a biblioteca de registro mais usada do PHP. Ela dá **nível** e **contexto**:

```php registro.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Monolog\Formatter\JsonFormatter;
use Monolog\Handler\StreamHandler;
use Monolog\Level;
use Monolog\Logger;

$saida = new StreamHandler('php://stdout', Level::Info);
$saida->setFormatter(new JsonFormatter());

$registro = new Logger('floricultura', [$saida]);

$registro->debug('entrei na função');
$registro->info('pedido criado', ['pedido' => 1042, 'centavos' => 9000]);
$registro->error('cobrança recusada', ['pedido' => 1042, 'motivo' => 'erro 51']);
```

Rodando com `php registro.php`:

```text saída
{"message":"pedido criado","context":{"pedido":1042,"centavos":9000},"level":200,"level_name":"INFO","channel":"floricultura","datetime":"2026-12-29T09:12:40+00:00","extra":{}}
{"message":"cobrança recusada","context":{"pedido":1042,"motivo":"erro 51"},"level":400,"level_name":"ERROR","channel":"floricultura","datetime":"2026-12-29T09:12:40+00:00","extra":{}}
```

O `debug` não apareceu: o nível mínimo é `Info`. E cada linha é um **JSON**, que outra ferramenta consegue filtrar por pedido.

| Nível | Use para |
| --- | --- |
| `debug` | Detalhe que só interessa investigando |
| `info` | Algo normal e importante: pedido criado |
| `warning` | Estranho, e o sistema se virou |
| `error` | Alguém não conseguiu o que queria |
| `critical` | Acordem o Téo |

## O que não registrar

- [ ] Senha, mesmo errada.
- [ ] Número de cartão e código de segurança.
- [ ] O cookie da sessão ou um token.
- [ ] CPF, endereço e telefone sem necessidade.

Registro costuma ser copiado para muitos lugares e lido por muita gente. O PHP ajuda com o atributo `#[\SensitiveParameter]`, que esconde um parâmetro no rastro do erro.

## Onde o arquivo mora

Fora da pasta pública. Um `erros.log` ao lado do `index.php` pode ser aberto por qualquer um que adivinhe o endereço. Em contêiner, o costume é escrever na saída padrão (`php://stderr`) e deixar a plataforma guardar.

> [!nao] Registro que ninguém lê
>
> Um arquivo de 4 GB cheio de avisos repetidos não protege ninguém. Zere os avisos conhecidos, e então cada linha nova quer dizer alguma coisa.

> [!atencao] Lembre assim
>
> Na cozinha se grita o que queimou. No salão se pede desculpa. E o caderno guarda tudo.
