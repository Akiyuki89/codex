> [!definicao]
>
> O componente **Console** cria programas de terminal. Você escreve uma classe, diz o nome do comando e o que ele recebe, e ganha ajuda, validação, cores e tabelas.

> [!analogia] O painel de manutenção do elevador
>
> Atrás de uma portinha, há botões que os moradores não veem: “ir ao térreo e parar”, “testar o freio”. O técnico usa um por vez. Cada botão tem uma **etiqueta** com o que faz, uma luz que diz se deu certo, e os perigosos têm uma **tampa** que é preciso levantar antes.

```animacao
painel-do-elevador-php
```

## Um comando

```php src/Command/ReporCommand.php
<?php

namespace App\Command;

use App\Catalogo\Estoque;
use Symfony\Component\Console\Attribute\Argument;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Attribute\Option;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand('flores:repor', 'Monta o pedido ao fornecedor com o que está acabando')]
final readonly class ReporCommand
{
    public function __construct(private Estoque $estoque) {}

    public function __invoke(
        SymfonyStyle $tela,
        #[Argument('Quantidade mínima de cada flor')] int $minimo = 10,
        #[Option('Só mostra, sem enviar')] bool $ensaio = false,
    ): int {
        if ($minimo < 1) {
            $tela->error('O mínimo precisa ser maior que zero.');

            return Command::INVALID;
        }

        $faltando = $this->estoque->abaixoDe($minimo);

        $tela->table(
            ['Flor', 'Há', 'Pedir'],
            array_map(fn (string $flor, int $ha): array => [$flor, $ha, $minimo - $ha], array_keys($faltando), $faltando),
        );

        if ($ensaio) {
            $tela->note('Ensaio: nada foi enviado.');

            return Command::SUCCESS;
        }

        // aqui entraria o envio
        $tela->success(count($faltando) . ' flores pedidas.');

        return Command::SUCCESS;
    }
}
```

Os parâmetros do `__invoke` viram a linha de comando. O tipo converte e confere: `int` recusa `abc`.

```bash saída
$ php bin/console flores:repor 5 --ensaio
 -------- ---- -------
  Flor     Há   Pedir
 -------- ---- -------
  rosa     2    3
  lírio    0    5
  tulipa   4    1
 -------- ---- -------

 ! [NOTE] Ensaio: nada foi enviado.

$ php bin/console flores:repor muitas; echo $?
  The value "muitas" is not valid for the "minimo" argument. Expected a value of type
  "int".
flores:repor [--ensaio] [--] [<minimo>]
código: 1

$ php bin/console flores:repor --help
Description:
  Monta o pedido ao fornecedor com o que está acabando

Usage:
  flores:repor [options] [--] [<minimo>]

Arguments:
  minimo                Quantidade mínima de cada flor [default: 10]

Options:
      --ensaio          Só mostra, sem enviar
  -h, --help            Display help for the given command. When no command is given display help for the list command
      --silent          Do not output any message
  -q, --quiet           Only errors are displayed. All other output is suppressed
```

A ajuda se escreveu sozinha.

## O código de saída

`0` é “deu certo”. Qualquer outro é “deu errado”. O cron, o CI e quem encadeia com `&&` só olham para isso. Um comando que falha e devolve `0` engana todos.

## Perguntar

```php
$nome = $tela->ask('Nome da flor');
$cor = $tela->choice('Cor', ['vermelha', 'branca'], 'vermelha');

if (! $tela->confirm('Apagar 312 pedidos?', default: false)) {
    return Command::SUCCESS;
}
```

O padrão do perigoso é **não**. E, quando ninguém está ali para responder, como no cron, use `--no-interaction`: vale o padrão.

## Coisa demorada

```php
foreach ($tela->progressIterate($pedidos) as $pedido) {
    $this->reprocessar($pedido);
}
```

Uma barra aparece. Para milhares de itens, busque aos pedaços e chame `$em->clear()` de tempos em tempos, ou a memória cresce até acabar.

Dois ao mesmo tempo? `LockableTrait` impede que a segunda execução comece antes de a primeira acabar.

## Um bom comando

- **Pode rodar de novo.** Se parar na metade, repetir não estraga.
- **Tem ensaio.** Mostra o que faria.
- **É magro.** Ele lê os argumentos e chama um serviço. A mesma regra serve ao site.
- **Fala pouco** quando deu certo, e muito quando deu errado. `-v` e `-vv` pedem mais detalhes.

## Testar

```php
$teste = new CommandTester($application->find('flores:repor'));
$teste->execute(['minimo' => 5, '--ensaio' => true]);

$teste->assertCommandIsSuccessful();
self::assertStringContainsString('tulipa', $teste->getDisplay());
```

## Fora do Symfony

O `artisan` é feito com isso. E você pode ter um programa de terminal sem framework nenhum: `composer require symfony/console`, uma classe `Application` e pronto. Está em [componentes avulsos](/conceitos/componentes-do-symfony-avulsos).

## O que fica

- [ ] O código de saída diz a verdade.
- [ ] O perigoso tem `--ensaio` e pede confirmação.
- [ ] A regra está em um serviço.
- [ ] A descrição explica para quem não o escreveu.

> [!nao] Argumento ou opção?
>
> Argumento é o **assunto** do comando, e tem posição. Opção muda o **jeito**, tem nome e pode faltar. Mais de dois argumentos? Transforme em opções: ninguém lembra a ordem.

> [!atencao] Lembre assim
>
> Cada botão com a sua etiqueta. E os perigosos, com tampa.
