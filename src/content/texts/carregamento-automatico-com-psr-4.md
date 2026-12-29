> [!definicao]
>
> **Carregamento automático** (*autoload*) é o PHP abrir o arquivo de uma classe só quando ela é usada pela primeira vez. A **PSR-4** é o combinado que liga o **nome** da classe ao **caminho** do arquivo.

> [!analogia] O endereço no envelope
>
> O carteiro não decora onde mora cada pessoa. Ele lê: rua das Rosas, número 42, apartamento 3. O **endereço já diz o caminho**. Se alguém escreve “rua das rozas”, a carta volta, mesmo que a pessoa exista. O nome completo da classe é o endereço no envelope.

```animacao
endereco-no-envelope-php
```

## A tradução

```text
Floricultura \ Loja \ Pedido
     │           │       │
    src/       Loja/  Pedido.php
```

O prefixo `Floricultura\` foi declarado como sendo a pasta `src/`. O resto é trocar `\` por `/` e pôr `.php` no fim.

## Ligar

```json composer.json
{
    "name": "nino/floricultura",
    "autoload": {
        "psr-4": { "Floricultura\\": "src/" }
    },
    "autoload-dev": {
        "psr-4": { "Floricultura\\Testes\\": "tests/" }
    }
}
```

As barras são duplas porque, em JSON, `\` sozinha tem outro uso. E o prefixo **termina** com barra.

```php src/Loja/Pedido.php
<?php
declare(strict_types=1);

namespace Floricultura\Loja;

echo "[abri Pedido.php]\n";

final class Pedido
{
    public function __construct(public readonly int $numero) {}
}
```

```php index.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use Floricultura\Loja\Pedido;

echo "Comecei\n";
$a = new Pedido(1042);
$b = new Pedido(1043);
echo "Criei {$a->numero} e {$b->numero}\n";
```

Rodando com `php index.php`:

```text saída
Comecei
[abri Pedido.php]
Criei 1042 e 1043
```

O arquivo só foi aberto **quando precisou**, e uma vez só. (O `echo` dentro da classe está ali para você ver. Em código de verdade, um arquivo de classe não faz nada além de declarar a classe.)

## Por baixo

Não há mágica. O PHP deixa você registrar uma função que ele chama ao encontrar uma classe desconhecida:

```php caseiro.php
<?php
declare(strict_types=1);

spl_autoload_register(function (string $classe): void {
    $prefixo = 'Floricultura\\';

    if (!str_starts_with($classe, $prefixo)) {
        return;
    }

    $resto = substr($classe, strlen($prefixo));
    $arquivo = 'src/' . str_replace('\\', '/', $resto) . '.php';
    echo "procuro $classe em $arquivo\n";

    if (is_file($arquivo)) {
        require $arquivo;
    }
});

echo (new Floricultura\Loja\Pedido(7))->numero, "\n";
var_dump(class_exists('Floricultura\Loja\Cliente'));
```

Rodando com `php caseiro.php`:

```text saída
procuro Floricultura\Loja\Pedido em src/Loja/Pedido.php
[abri Pedido.php]
7
procuro Floricultura\Loja\Cliente em src/Loja/Cliente.php
bool(false)
```

O Composer faz isso com muito mais cuidado e velocidade. Use o dele.

## Não achou a classe?

Confira, nesta ordem:

- [ ] O arquivo se chama **exatamente** como a classe, com as mesmas maiúsculas.
- [ ] O `namespace` no topo combina com a pasta.
- [ ] Há `use`, ou o nome completo.
- [ ] Mexi no `composer.json`? Então rodei `composer dump-autoload`.

:::perigo
Windows e macOS costumam aceitar `pedido.php` no lugar de `Pedido.php`. O Linux do servidor **não**. É o clássico “funcionava aqui”.
:::

O Composer acusa os arquivos fora do lugar:

```php src/Loja/cliente.php
<?php
declare(strict_types=1);

namespace Floricultura\Loja;

final class Cliente {}
```

Rodando com `php src/Loja/cliente.php`:

```text saída
Generating optimized autoload files
Class Floricultura\Loja\Cliente located in ./src/Loja/cliente.php does not comply with psr-4 autoloading standard (rule: Floricultura\ => ./src). Skipping.
Generated optimized autoload files containing 2 classes
```

## Uma classe por arquivo

A regra nasce daqui: se o nome leva ao arquivo, cada classe precisa do seu. Funções soltas não têm autoload. Para elas, há a lista `files`:

```json
{
    "autoload": {
        "files": ["src/funcoes.php"]
    }
}
```

Esses são abertos em **toda** página, usados ou não. Tenha poucos.

## Em produção

```bash
composer install --no-dev --optimize-autoloader
```

O `-o` prepara uma lista pronta de classe para arquivo, e o PHP não precisa mais testar se o arquivo existe.

> [!nao] E o PSR-0?
>
> Era o combinado anterior, com sublinhados no nome da classe. Está aposentado. Se encontrar `Minha_Classe_Antiga`, o projeto é de antes de 2014.

> [!atencao] Lembre assim
>
> O nome é o endereço. Escreva certo, e a carta chega sozinha.
