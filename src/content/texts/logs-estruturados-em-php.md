> [!definicao]
>
> **Log estruturado** é o log em que cada linha tem campos com nome, quase sempre em **JSON**, em vez de uma frase solta. **Identificador de correlação** é um código que acompanha uma visita do começo ao fim e aparece em todas as linhas dela.

> [!analogia] A pulseira do hospital
>
> No hospital, cada exame, remédio e conta leva o **número da pulseira**. No fim, alguém pede “tudo do 4471” e monta a história inteira, mesmo com dez setores escrevendo ao mesmo tempo. Sem o número, sobra uma pilha de papéis e a memória de quem estava lá.

```animacao
pulseira-do-hospital-php
```

## O problema da frase

Duas visitas ao mesmo tempo, com o log comum:

```text
[14:02:11] buscando pedido
[14:02:11] buscando pedido
[14:02:12] frete demorou 2100 ms
[14:02:12] pedido entregue ao cliente
```

De qual pedido é o frete lento? Não há como saber. E, para somar os tempos, alguém teria de recortar números de dentro de frases.

## Uma linha, um objeto

```php registro.php
<?php

use Monolog\Formatter\JsonFormatter;
use Monolog\Handler\StreamHandler;
use Monolog\Logger;
use Monolog\LogRecord;

require_once 'vendor/autoload.php';

function criarLog(string $visita): Logger
{
    $destino = new StreamHandler('php://stdout');
    $destino->setFormatter(new JsonFormatter());

    $log = new Logger('loja', [$destino]);

    // acrescenta o número da visita em toda linha
    $log->pushProcessor(function (LogRecord $r) use ($visita): LogRecord {
        $r->extra['visita'] = $visita;

        return $r;
    });

    return $log;
}
```

```php visitas.php
<?php

require 'registro.php';

$a = criarLog('v-4471');
$b = criarLog('v-4472');

$a->info('pedido buscado', ['pedido' => 71]);
$b->info('pedido buscado', ['pedido' => 72]);
$b->warning('frete lento', ['pedido' => 72, 'ms' => 2100]);
$a->info('pedido entregue', ['pedido' => 71, 'ms' => 140]);
$b->info('pedido entregue', ['pedido' => 72, 'ms' => 2230]);
```

```bash
php visitas.php > loja.log
head -1 loja.log
```

```text saída
{"message":"pedido buscado","context":{"pedido":71},"level":200,"level_name":"INFO","channel":"loja","datetime":"2026-12-29T20:11:46.952637+00:00","extra":{"visita":"v-4471"}}
```

Um ***processor*** é uma função que passa por todo registro antes de ele ser escrito. É o lugar de acrescentar o que vale para todos.

Repare na mensagem: “frete lento” é **sempre igual**, e os números ficam nos campos. Assim dá para contar quantas vezes aconteceu.

## Perguntar ao log

O `jq` é um programa que filtra JSON no terminal. Tudo o que aconteceu na visita 4472:

```bash
jq -r 'select(.extra.visita == "v-4472") | [.level_name, .message, .context.ms] | @tsv' loja.log
```

```text saída
INFO	pedido buscado	
WARNING	frete lento	2100
INFO	pedido entregue	2230
```

Quais pedidos passaram de 1 segundo:

```bash
jq -c 'select(.message == "pedido entregue" and .context.ms > 1000) | .context' loja.log
```

```text saída
{"pedido":72,"ms":2230}
```

Ferramentas como Loki, Elasticsearch e os serviços de nuvem fazem as mesmas perguntas em milhões de linhas, com tela e gráfico. O formato é o que as deixa trabalhar.

## De onde vem o número

Na entrada, aproveite o número que já veio, ou crie um:

```php numero.php
<?php

function numeroDaVisita(array $servidor): string
{
    $recebido = $servidor['HTTP_X_REQUEST_ID'] ?? '';

    return preg_match('/^[A-Za-z0-9-]{8,64}$/', $recebido) === 1
        ? $recebido
        : bin2hex(random_bytes(8));
}

echo numeroDaVisita(['HTTP_X_REQUEST_ID' => 'v-44710000']), "\n";
echo strlen(numeroDaVisita(['HTTP_X_REQUEST_ID' => "falso\nlinha forjada"])), " letras, criado aqui\n";
```

Rodando com `php numero.php`:

```text saída
v-44710000
16 letras, criado aqui
```

O valor vem de fora, então passa por uma conferência antes de ir para o log. Depois disso:

- [ ] Devolva o número na resposta, em `X-Request-Id`. O cliente pode informá-lo ao suporte.
- [ ] Mande-o nas chamadas para outros serviços.
- [ ] Coloque-o dentro da mensagem que vai para a fila, e use-o no log de quem a processa.

No Laravel, `Context::add('visita', $numero)` faz as três coisas quase sozinho: vai para todos os logs e **viaja com os trabalhos da fila**.

## Cobrir o que é sensível

Um segundo *processor* serve de rede de segurança para um dado que escapou:

```php cobrir.php
<?php

use Monolog\LogRecord;

require 'registro.php';

function cobrir(array $dados): array
{
    $proibidos = ['senha', 'cartao', 'token', 'cpf'];

    foreach ($dados as $chave => $valor) {
        if (is_array($valor)) {
            $dados[$chave] = cobrir($valor);
        } elseif (in_array(strtolower((string) $chave), $proibidos, true)) {
            $dados[$chave] = '***';
        }
    }

    return $dados;
}

$log = criarLog('v-4473');
$log->pushProcessor(fn (LogRecord $r) => $r->with(context: cobrir($r->context)));

$log->info('cadastro recebido', [
    'cliente' => 'Marta',
    'acesso' => ['senha' => 'girassol', 'lembrar' => true],
]);
```

Rodando com `php cobrir.php`:

```text saída
{"cliente":"Marta","acesso":{"senha":"***","lembrar":true}}
```

É rede, e não plano. A regra continua: não mande o dado. O filtro procura pelo nome da chave, e um campo chamado `observacao` com um CPF dentro passaria.

## Que campos usar

| Campo | Por quê |
| --- | --- |
| data com fuso | servidores em lugares diferentes |
| nível e canal | filtrar por gravidade e assunto |
| mensagem fixa | contar e agrupar |
| número da visita | juntar a história |
| número do pedido, do cliente | achar o caso; número, e não nome |
| duração em ms | descobrir lentidão |
| versão do sistema | saber se começou na última publicação |

Combine os nomes com a equipe. Se um escreve `pedido`, outro `pedido_id` e outro `order`, a busca acha um terço.

> [!nao] Bom para a máquina, ruim para o olho
>
> No computador de quem programa, deixe o formato de texto. JSON é para produção. A troca é uma linha de configuração, e o código que escreve o log não muda.

> [!atencao] O que fica
>
> Mensagem fixa, dados em campos, um número por visita que segue até a fila. Assim “o que houve com o pedido 72?” vira uma pergunta de cinco segundos.
