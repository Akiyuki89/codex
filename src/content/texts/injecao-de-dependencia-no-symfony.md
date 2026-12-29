> [!definicao]
>
> **Injeção de dependência** é receber de fora aquilo de que a classe precisa. **Autowiring** é o Symfony ler os tipos do construtor e entregar sozinho o objeto certo para cada um.

> [!analogia] A montagem do palco do show
>
> Cada músico entrega uma lista: “um microfone, um amplificador”. A equipe lê todas **antes** do show e liga os cabos. Se alguém pediu um piano que não existe, descobre-se às três da tarde, com o teatro vazio, e não às nove da noite, com a plateia esperando.

```animacao
palco-do-show-php
```

## Pedir

```php src/Entrega/Frete.php
<?php

namespace App\Entrega;

interface Frete
{
    public function centavos(int $km): int;
}
```

```php src/Entrega/FreteDaDora.php
<?php

namespace App\Entrega;

use Symfony\Component\DependencyInjection\Attribute\Autowire;

final readonly class FreteDaDora implements Frete
{
    public function __construct(
        #[Autowire(env: 'int:CENTAVOS_POR_KM')]
        private int $centavosPorKm,
    ) {}

    public function centavos(int $km): int
    {
        return $km * $this->centavosPorKm;
    }
}
```

```php src/Pedido/Caixa.php
<?php

namespace App\Pedido;

use App\Entrega\Frete;
use Psr\Log\LoggerInterface;

final readonly class Caixa
{
    public function __construct(
        private Frete $frete,
        private LoggerInterface $log,
    ) {}

    public function total(int $flores, int $km): int
    {
        $total = $flores + $this->frete->centavos($km);
        $this->log->info('total calculado', ['centavos' => $total]);

        return $total;
    }
}
```

Nenhuma linha de configuração. Tudo que está em `src/` já é um **serviço**. O `Caixa` pede um `Frete`; como só uma classe implementa essa interface, é ela que chega.

O número do preço por quilômetro não tem tipo que o identifique. O `#[Autowire]` diz de onde vem.

```php src/Command/TotalCommand.php
<?php

namespace App\Command;

use App\Pedido\Caixa;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Style\SymfonyStyle;

#[AsCommand('app:total')]
final readonly class TotalCommand
{
    public function __construct(private Caixa $caixa) {}

    public function __invoke(SymfonyStyle $tela): int
    {
        $tela->writeln('Total: ' . $this->caixa->total(flores: 6600, km: 4));

        return 0;
    }
}
```

```bash saída
$ php bin/console app:total
Total: 7400

$ php bin/console debug:autowiring frete
Autowirable Types
=================
 Use the following classes & interfaces as type-hints in constructor arguments to autowire services.
 Add #[Target('name')] to the argument to select a specific variant.
 (only showing classes/interfaces matching frete)
 App\Entrega\Frete → App\Entrega\FreteDaDora
 1 more concrete service would be displayed when adding the "--all" option.
```

## Duas opções

Chegou uma segunda classe, `FreteDosCorreios`. Agora “um `Frete`” é ambíguo, e o Symfony **não chuta**:

```bash saída
$ php bin/console lint:container
In DefinitionErrorExceptionPass.php line 48:
  Cannot autowire service "App\Pedido\Caixa": argument "$frete" of method
  "__construct()" references interface "App\Entrega\Frete" but no such
  service exists. You should maybe alias this interface to one of these
  existing services: "App\Entrega\FreteDaDora",
  "App\Entrega\FreteDosCorreios".
```

Repare **quando** o erro apareceu: ninguém abriu página nenhuma. Pôs-se `lint:container` no CI, e isso nunca chega à Marta.

São três saídas:

```php
#[AsAlias(Frete::class)]              // esta é a padrão
final readonly class FreteDaDora implements Frete {}

public function __construct(
    #[Target('correios')] private Frete $frete,          // aqui, aquela
) {}
```

A terceira é a configuração por ambiente: `#[When(env: 'test')]` em um `FreteFalso` só existe nos testes.

## Todos de uma vez

E se você quer **todas** as opções, para escolher a mais barata?

```php
#[AutoconfigureTag]
interface Frete { /* ... */ }

final readonly class MelhorFrete
{
    /** @param iterable<Frete> $opcoes */
    public function __construct(
        #[AutowireIterator(Frete::class)] private iterable $opcoes,
    ) {}
}
```

Uma classe nova que implemente `Frete` entra na lista sozinha.

## O contêiner compilado

O Laravel descobre as dependências **enquanto roda**. O Symfony faz isso uma vez e grava o resultado como um arquivo PHP em `var/cache`. Consequências:

- Erro de encaixe aparece cedo.
- Na produção é muito rápido, porque não há o que descobrir.
- Serviço que ninguém usa é **retirado**.
- Os serviços são privados: não se pega um pelo nome em qualquer lugar. Peça no construtor.

## Um objeto só

Por padrão, cada serviço é criado uma vez por requisição e dividido entre todos. Por isso ele não deve guardar nada da pessoa. Em [processos longos](/conceitos/laravel-octane), quem guarda algo implementa `ResetInterface`, e o Symfony limpa entre uma visita e outra.

## O que não é serviço

Entidades, DTOs e objetos de valor. Eles têm **dados**, e você os cria com `new`. O contêiner é para quem **faz** coisas.

## O que fica

- [ ] As dependências estão no construtor.
- [ ] As classes pedem interfaces nas bordas.
- [ ] `lint:container` roda no CI.
- [ ] O `services.yaml` está quase vazio.

> [!nao] Tenho oito parâmetros no construtor
>
> O autowiring tornou fácil demais pedir. Oito é a classe dizendo que faz coisas demais. Divida.

> [!atencao] Lembre assim
>
> A equipe lê as listas à tarde. O piano que não existe não é descoberto no show.
