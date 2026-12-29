> [!definicao]
>
> Uma **ferramenta de terminal**, ou **CLI**, é um programa usado por comandos digitados. O **Symfony Console** é a biblioteca que cuida de argumentos, ajuda e cores; Composer, Artisan e PHPStan são feitos com ele. **PHAR** é um arquivo único com um programa PHP inteiro dentro.

> [!analogia] O canivete da gaveta
>
> Todo mundo tem uma gaveta com um barbante, uma chave torta e um clipe que “abre a tampa da pilha”. Funciona na mão de quem inventou. Quando a peça ganha **cabo, trava e um desenho mostrando como usar**, qualquer pessoa da casa abre a tampa.

```animacao
canivete-da-gaveta-php
```

## Sem biblioteca nenhuma

```php simples.php
<?php

$opcoes = getopt('', ['minimo:', 'ajuda'], $resto);
$arquivo = $argv[$resto] ?? null;

if (isset($opcoes['ajuda']) || $arquivo === null) {
    fwrite(STDERR, "uso: php simples.php [--minimo=N] arquivo.csv\n");
    exit(2);
}

if (! is_readable($arquivo)) {
    fwrite(STDERR, "não consigo ler $arquivo\n");
    exit(1);
}

$minimo = (int) ($opcoes['minimo'] ?? 5);

foreach (new SplFileObject($arquivo) as $linha) {
    [$flor, $baldes] = str_getcsv(trim($linha), escape: '') + [null, null];

    if ($flor && (int) $baldes < $minimo) {
        echo "$flor\n";
    }
}
```

```bash
php simples.php --minimo=5 estoque.csv
php simples.php sumiu.csv; echo "código $?"
```

```text saída
rosa
cravo
não consigo ler sumiu.csv
código 1
```

Três costumes que fazem dela uma boa vizinha no terminal:

- **Resultado em `echo`, avisos em `STDERR`.** Assim `php simples.php estoque.csv > falta.txt` grava só as flores.
- **Código de saída.** Zero é sucesso. Outro script, o `cron` ou o pipeline decidem por ele.
- **Uma linha por item, sem enfeite.** Outros programas conseguem ler.

## Com o Symfony Console

Quando aparecem várias opções, a biblioteca paga o preço:

```php nino.php
<?php

use Symfony\Component\Console\Application;
use Symfony\Component\Console\Attribute\Argument;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Attribute\Option;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Style\SymfonyStyle;

require __DIR__ . '/vendor/autoload.php';

#[AsCommand('estoque:falta', 'Lista as flores abaixo do mínimo')]
final class Falta
{
    public function __invoke(
        SymfonyStyle $tela,
        #[Argument('Planilha com flor e baldes')] string $arquivo,
        #[Option('Quantidade mínima')] int $minimo = 5,
        #[Option('Responde em JSON')] bool $json = false,
    ): int {
        if (! is_readable($arquivo)) {
            $tela->getErrorStyle()->error("Não consigo ler $arquivo");

            return Command::FAILURE;
        }

        $falta = [];

        foreach (file($arquivo, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $linha) {
            [$flor, $baldes] = str_getcsv($linha, escape: '');

            if ((int) $baldes < $minimo) {
                $falta[] = [$flor, (int) $baldes];
            }
        }

        $json
            ? $tela->writeln(json_encode(array_column($falta, 1, 0)))
            : $tela->table(['Flor', 'Baldes'], $falta);

        return Command::SUCCESS;
    }
}

$app = new Application('nino', '1.0.0');
$app->addCommand(new Falta());
$app->run();
```

```bash
php nino.php estoque:falta estoque.csv
php nino.php estoque:falta estoque.csv --minimo=10 --json
```

```text saída
 ------- -------- 
  Flor    Baldes  
 ------- -------- 
  rosa    2       
  cravo   3       
 ------- -------- 

{"rosa":2,"lirio":8,"cravo":3}
```

Os parâmetros do método **viram** os argumentos do comando, com tipo e valor padrão. A ajuda sai pronta:

```bash
php nino.php estoque:falta --help
```

```text saída
Description:
  Lista as flores abaixo do mínimo

Usage:
  estoque:falta [options] [--] <arquivo>

Arguments:
  arquivo               Planilha com flor e baldes

Options:
      --minimo=MINIMO   Quantidade mínima [default: 5]
      --json            Responde em JSON
  -h, --help            Display help for the given command. When no command is given display help for the list command
      --silent          Do not output any message
```

`SymfonyStyle` tem também `confirm`, `choice`, `progressBar` e `ask`. Para perguntas mais bonitas, com busca e lista, há o **Laravel Prompts**, que funciona fora do Laravel.

## Comandos que mexem em coisas

- [ ] `--dry-run`, que mostra o que faria sem fazer.
- [ ] Confirmação antes de apagar, e `--no-interaction` para rodar sozinho.
- [ ] Poder rodar duas vezes sem estragar.
- [ ] Trava para não haver dois ao mesmo tempo, com `flock`.
- [ ] Parar com educação ao receber Ctrl+C.

:::perigo
Senha não vai como argumento: fica no histórico do terminal e visível na lista de processos. Leia de uma variável de ambiente ou pergunte com entrada escondida.
:::

## Entregar em um arquivo

Os colegas não precisam do Composer nem da pasta `vendor`. Um PHAR junta tudo:

```php empacotar.php
<?php

$phar = new Phar('nino.phar');
$phar->startBuffering();
$phar->buildFromDirectory(__DIR__, '#/(vendor/.+|nino)\.php$#');
$phar->setStub(<<<'PHP'
#!/usr/bin/env php
<?php
Phar::mapPhar('nino.phar');
require 'phar://nino.phar/nino.php';
__HALT_COMPILER();
PHP);
$phar->stopBuffering();
$phar->compressFiles(Phar::GZ);
chmod('nino.phar', 0755);

printf("nino.phar, %.1f MB\n", filesize('nino.phar') / 1024 / 1024);
```

```bash
php -d phar.readonly=0 empacotar.php
./nino.phar estoque:falta estoque.csv --json
```

```text saída
nino.phar, 1.8 MB
{"rosa":2,"cravo":3}
```

O *stub* é o comecinho do arquivo: diz por onde o programa começa. `phar.readonly=0` é necessário só para **criar**. Quem usa não muda nada. Em projetos reais, a ferramenta **Box** faz isso com mais recursos.

Quem recebe ainda precisa ter o PHP instalado. Para dispensar até isso, ferramentas como o **static-php-cli** e o FrankenPHP embutem o PHP no arquivo final.

## Quando PHP é a escolha certa

```ramos
Que ferramenta é essa?
Mexe com as regras do seu sistema em PHP | PHP, dentro do próprio projeto
Cola três comandos do sistema | um script de Bash
Será instalada por muita gente, em qualquer lugar | Go ou Rust, um arquivo sem dependência
A equipe só sabe PHP | PHP, sem dúvida
```

> [!nao] Dentro do framework, use o do framework
>
> Em um projeto Laravel, `php artisan make:command`. No Symfony, a mesma classe deste artigo já vira comando. Você ganha banco, configuração e serviços sem escrever nada.

> [!atencao] O que fica
>
> Resultado numa saída, aviso na outra, código que diz se deu certo. Biblioteca quando houver opções, PHAR para entregar.
