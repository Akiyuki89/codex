> [!definicao]
>
> Cada componente do Symfony é um pacote do Composer que funciona sozinho. Você pode usá-lo em um projeto sem framework, no Laravel, no WordPress ou em um script de vinte linhas.

> [!analogia] A loja de ferragens
>
> Você não precisa comprar uma oficina para pendurar um quadro. Vai à loja e leva **um** gancho. É o mesmo gancho que o marceneiro usa, testado por milhares de pessoas. Pior é fazer o gancho em casa, de arame, e descobrir às três da manhã que ele não aguentava.

```animacao
loja-de-ferragens-php
```

## Achar arquivos: Finder

```php achar.php
<?php

require 'vendor/autoload.php';

use Symfony\Component\Finder\Finder;

$notas = (new Finder())->files()->in('notas')->name(['*.txt', '*.csv'])->size('> 10K')->sortByName();

foreach ($notas as $arquivo) {
    echo $arquivo->getRelativePathname(), ' ', round($arquivo->getSize() / 1024), " KB\n";
}
```

Rodando com `php achar.php`:

```text saída
2027/relatorio.csv 29 KB
```

Percorre pastas dentro de pastas, com filtros de nome, tamanho, data e conteúdo.

## Rodar outro programa: Process

```php rodar.php
<?php

require 'vendor/autoload.php';

use Symfony\Component\Process\Exception\ProcessTimedOutException;
use Symfony\Component\Process\Process;

$p = new Process(['wc', '-c', 'notas/2027/relatorio.csv']);
$p->mustRun();
echo trim($p->getOutput()), "\n";

try {
    (new Process(['sleep', '10']))->setTimeout(1)->run();
} catch (ProcessTimedOutException) {
    echo "demorou demais, foi encerrado\n";
}
```

Rodando com `php rodar.php`:

```text saída
30000 notas/2027/relatorio.csv
demorou demais, foi encerrado
```

O comando vai como **lista**, e não como texto. Por isso um nome de arquivo com `;` ou espaço não vira outro comando. É muito mais seguro que `exec("wc -c $arquivo")`, e tem tempo limite.

## Mexer com texto: String

```php texto.php
<?php

require 'vendor/autoload.php';

use Symfony\Component\String\Slugger\AsciiSlugger;

use function Symfony\Component\String\u;

echo (new AsciiSlugger('pt'))->slug('Buquê de Lírios & Rosas — Mães')->lower(), "\n";
echo u('Um recado muito comprido para caber no cartão')->truncate(22, '…', cut: false), "\n";
echo u('👩‍🌾 Dora')->length(), ' letras, ', strlen('👩‍🌾 Dora'), " bytes\n";
```

Rodando com `php texto.php`:

```text saída
buque-de-lirios-rosas-maes
Um recado muito comprido…
6 letras, 16 bytes
```

Uma figurinha conta como uma letra, como deveria. (O `AsciiSlugger` pede também o pacote `symfony/translation-contracts`. Se faltar, a mensagem de erro avisa.)

## Um de cada vez: Lock

```php trava.php
<?php

require 'vendor/autoload.php';

use Symfony\Component\Lock\LockFactory;
use Symfony\Component\Lock\Store\FlockStore;

$fabrica = new LockFactory(new FlockStore());

$primeiro = $fabrica->createLock('fechar-caixa');
$segundo = $fabrica->createLock('fechar-caixa');

echo $primeiro->acquire() ? "o primeiro entrou\n" : "ocupado\n";
echo $segundo->acquire() ? "o segundo entrou\n" : "o segundo: ocupado\n";
```

Rodando com `php trava.php`:

```text saída
o primeiro entrou
o segundo: ocupado
```

Com arquivo, para um servidor. Trocando o `FlockStore` por Redis ou banco, para vários.

## Gravar sem meio arquivo: Filesystem

`(new Filesystem())->dumpFile('config.json', $texto)` escreve em um arquivo temporário e troca no fim. Quem estiver lendo vê o antigo **ou** o novo, e nunca metade.

## Os outros

| Peça | Para |
| --- | --- |
| `http-client` | Chamar APIs, várias ao mesmo tempo |
| `console` | Um programa de terminal |
| `mailer` | E-mail por qualquer serviço |
| `validator` | Regras em cima das propriedades |
| `serializer` | Objeto para JSON, XML, CSV, e de volta |
| `cache` | Cache com o padrão PSR-6 e PSR-16 |
| `rate-limiter` | Limite de tentativas |
| `workflow` | Estados e passagens permitidas |
| `expression-language` | Regras escritas pelo usuário, sem `eval` |
| `clock` | Um relógio que o teste pode parar |
| `dotenv`, `yaml` | Ler configuração |

## Escolher

Antes de instalar: o PHP já faz? `glob()` resolve uma pasta só. Uma peça vale quando você escreveria mais de umas trinta linhas ou quando há cantos difíceis: fusos, acentos, processos, travas.

E olhe a versão. Os componentes 8.2 pedem PHP 8.4.1. Em um servidor mais antigo, o Composer escolhe sozinho uma versão que caiba.

## O que fica

- [ ] Não escrevi à mão o que já existe pronto.
- [ ] Programas de fora rodam com `Process`, em lista, com tempo limite.
- [ ] Instalei só a peça.
- [ ] O que entrou no `composer.json` é usado.

> [!nao] Misturar com o Laravel dá problema?
>
> Não. Metade já está lá dentro. `Process`, `Mail` e `Str` do Laravel são, em boa parte, uma roupa em volta destes.

> [!atencao] Lembre assim
>
> Leve o gancho. A oficina pode ficar na loja.
