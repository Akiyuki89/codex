> [!definicao]
>
> **Lançar** (`throw`) é interromper o trabalho e avisar que algo o impede. **Repassar** é pegar uma exceção, acrescentar o que só você sabe e lançar de novo, **guardando a original**.

> [!analogia] O recado que ganha contexto
>
> A máquina de cartão diz ao Téo: “erro 51”. O Téo podia repetir “erro 51” ao Nino, que não entenderia nada. Ele diz: “não consegui cobrar o buquê da **Marta**; a máquina disse erro 51”. Juntou o que **sabia** e não jogou fora o que **ouviu**. Quem for consertar a máquina ainda vai precisar do 51.

```animacao
recado-com-contexto-php
```

## Lançar

```php estoque.php
<?php
declare(strict_types=1);

function separar(int $quantidade, int $estoque): int
{
    if ($quantidade < 1) {
        throw new InvalidArgumentException("Quantidade inválida: $quantidade");
    }

    if ($quantidade > $estoque) {
        throw new RuntimeException("Pediram $quantidade, só há $estoque");
    }

    return $estoque - $quantidade;
}

echo separar(3, 8), "\n";

foreach ([0, 20] as $pedido) {
    try {
        separar($pedido, 8);
    } catch (InvalidArgumentException | RuntimeException $e) {
        echo $e::class, ': ', $e->getMessage(), "\n";
    }
}
```

Rodando com `php estoque.php`:

```text saída
5
InvalidArgumentException: Quantidade inválida: 0
RuntimeException: Pediram 20, só há 8
```

As recusas vêm **no começo**, antes de qualquer trabalho. O resto da função pode confiar nos dados.

Escreva a mensagem para quem vai ler às três da manhã: diga o que se esperava e o que veio. “Erro ao processar” não ajuda ninguém.

:::perigo
A mensagem vai para o registro. Não ponha nela senha, número de cartão nem CPF inteiro.
:::

## Qual tipo lançar

O PHP já traz vários nomes prontos:

| Exceção | Quando |
| --- | --- |
| `InvalidArgumentException` | Recebi algo que não aceito |
| `DomainException` | A regra do negócio não permite |
| `LogicException` | Usaram a classe do jeito errado |
| `RuntimeException` | Só dava para saber rodando: rede, disco |

## Em uma linha

Desde o PHP 8, `throw` cabe onde se espera um valor:

```php linha.php
<?php
declare(strict_types=1);

$precos = ['rosa' => 550, 'lirio' => 1200];

function preco(array $precos, string $flor): int
{
    return $precos[$flor]
        ?? throw new DomainException("Não vendemos $flor");
}

echo preco($precos, 'rosa'), "\n";

try {
    echo preco($precos, 'tulipa'), "\n";
} catch (DomainException $e) {
    echo $e->getMessage(), "\n";
}
```

Rodando com `php linha.php`:

```text saída
550
Não vendemos tulipa
```

`??` quer dizer “se for nulo ou não existir”. Lê-se: o preço, ou então a recusa.

## Repassar com contexto

```php cobrar.php
<?php
declare(strict_types=1);

function maquina(int $centavos): never
{
    throw new RuntimeException('erro 51');
}

function cobrar(string $cliente, int $centavos): void
{
    try {
        maquina($centavos);
    } catch (RuntimeException $e) {
        throw new RuntimeException(
            "Não foi possível cobrar o pedido de $cliente",
            previous: $e,
        );
    }
}

try {
    cobrar('Marta', 9000);
} catch (RuntimeException $e) {
    for ($atual = $e; $atual !== null; $atual = $atual->getPrevious()) {
        echo '- ', $atual->getMessage(), ' (linha ', $atual->getLine(), ")\n";
    }
}
```

Rodando com `php cobrar.php`:

```text saída
- Não foi possível cobrar o pedido de Marta (linha 14)
- erro 51 (linha 6)
```

O `previous:` (“anterior”) prende a primeira exceção na segunda. Sem ele, o “erro 51” e a linha em que nasceu **sumiriam**.

## Repassar a mesma

Quer só anotar e deixar seguir? Lance o próprio objeto:

```php
} catch (RuntimeException $e) {
    $registro->warning('cobrança falhou', ['pedido' => $id]);
    throw $e;
}
```

O lugar de origem é mantido: a linha é marcada quando o objeto é **criado**, e não quando é lançado.

Cuidado com a repetição. Se cada camada anotar e repassar, um defeito vira cinco registros. Anote em **um** lugar, de preferência no último.

## Quando não repassar

Se você não tem nada a acrescentar, não pegue. Um `catch` que só faz `throw $e` é código à toa.

## O que fica

- [ ] Recuso no começo da função.
- [ ] A mensagem diz o que veio e o que se esperava.
- [ ] Ao trocar a exceção, passo `previous`.
- [ ] Anoto uma vez só.

> [!nao] E o código numérico?
>
> O segundo argumento de uma exceção é um número (`code`). Quase ninguém usa bem: o número não diz nada a quem lê. Para distinguir problemas, crie **classes** diferentes. É o próximo artigo.

> [!atencao] Lembre assim
>
> Conte o que você sabe e guarde o que ouviu. O “erro 51” ainda vai fazer falta.
