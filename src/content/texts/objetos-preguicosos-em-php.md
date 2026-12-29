> [!definicao]
>
> Um **objeto preguiçoso**, ou *lazy object*, é criado vazio e só é montado quando alguém usa o conteúdo dele. Para quem recebe, parece um objeto comum. Existe no PHP desde a versão 8.4, pela reflexão, a parte da linguagem que examina classes.

> [!analogia] A caixa etiquetada da mudança
>
> Depois da mudança, você não abre as quarenta caixas no primeiro dia. Cada uma tem uma etiqueta: “louça”, “livros”. Você sabe o que existe e onde está, e **abre quando precisa**. Algumas ficam meses fechadas, e tudo bem.

```animacao
caixa-da-mudanca-php
```

## Um objeto caro

O relatório do mês soma todas as vendas ao nascer. Demora, e nem toda página mostra o relatório:

```php preguica.php
<?php

final class Relatorio
{
    public readonly int $total;

    public function __construct(public readonly string $mes)
    {
        echo "  (somando as vendas de $mes...)\n";
        $this->total = 184_300;
    }
}

$classe = new ReflectionClass(Relatorio::class);

$relatorio = $classe->newLazyGhost(
    function (Relatorio $vazio): void {
        $vazio->__construct('maio');
    }
);

echo "1. objeto criado\n";
var_dump($relatorio instanceof Relatorio);

echo "2. alguém pede o total\n";
echo $relatorio->total, "\n";

echo "3. alguém pede de novo\n";
echo $relatorio->total, "\n";
```

Rodando com `php preguica.php`:

```text saída
1. objeto criado
bool(true)
2. alguém pede o total
  (somando as vendas de maio...)
184300
3. alguém pede de novo
184300
```

O objeto já era um `Relatorio` no passo 1, e nenhuma soma tinha sido feita. A primeira leitura disparou a montagem. A segunda encontrou tudo pronto.

## Os dois tipos

| | *Ghost*, fantasma | *Proxy*, representante |
| --- | --- | --- |
| Método | `newLazyGhost` | `newLazyProxy` |
| Quem monta | o próprio objeto se completa | a função devolve outro objeto, o de verdade |
| Use quando | você controla a construção | o objeto vem pronto de uma fábrica |

```php representante.php
<?php

final class Estoque
{
    private array $baldes = ['rosa' => 23];

    public function de(string $flor): int
    {
        return $this->baldes[$flor] ?? 0;
    }
}

function abrirEstoque(): Estoque
{
    echo "  (conectando...)\n";

    return new Estoque();
}

$estoque = (new ReflectionClass(Estoque::class))
    ->newLazyProxy(fn () => abrirEstoque());

echo "pronto para usar\n";
echo $estoque->de('rosa'), " rosas\n";
```

Rodando com `php representante.php`:

```text saída
pronto para usar
  (conectando...)
23 rosas
```

## O que dispara a montagem

Ler ou escrever uma propriedade, `foreach`, `clone`, `serialize`, `json_encode`. Um método só dispara se **tocar em uma propriedade**. `instanceof` e perguntar a classe não disparam.

Dá para deixar um dado conhecido de fora da preguiça. O número do pedido, por exemplo, já está em mãos:

```php numero.php
<?php

final class Pedido
{
    public int $numero;
    public string $cliente;
}

$classe = new ReflectionClass(Pedido::class);
$pedido = $classe->newLazyGhost(function (Pedido $p): void {
    echo "  (buscando no banco...)\n";
    $p->cliente = 'Marta';
});

$classe->getProperty('numero')->setRawValueWithoutLazyInitialization($pedido, 71);

echo $pedido->numero, "\n";
echo $pedido->cliente, "\n";
```

Rodando com `php numero.php`:

```text saída
71
  (buscando no banco...)
Marta
```

É assim que um ORM, a ferramenta que liga classes a tabelas, entrega um pedido cuja cliente ainda não foi buscada: ele sabe o número dela e nada mais.

## Quem usa por você

- **Doctrine**: relações entre entidades.
- **Symfony e Laravel**: serviços caros do container, montados só se a requisição chegar até eles.

No seu código, quase sempre há algo mais simples: criar o objeto na hora em que precisa ou receber uma função que o cria.

## Os sustos

:::perigo
A montagem acontece **em um lugar inesperado**. Um `echo` em uma tela pode disparar uma consulta ao banco, e um erro de conexão aparece em uma linha que não tem nada a ver com banco. Em um laço, vira o problema das consultas repetidas.
:::

Se a montagem lança uma exceção, o objeto **volta a ficar vazio**, e a próxima leitura tenta de novo.

> [!nao] Preguiça tem lugar
>
> Vale para o que é caro e às vezes não é usado. Se quase toda visita usa, a preguiça só acrescenta uma surpresa. Se é barato, crie logo.

> [!atencao] O que fica
>
> O objeto preguiçoso existe antes de estar montado e se completa no primeiro uso. Conheça para entender o framework, e escreva o seu só com um bom motivo.
