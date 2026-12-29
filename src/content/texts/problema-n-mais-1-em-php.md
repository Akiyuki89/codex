> [!definicao]
>
> O **problema N+1** é fazer **uma** consulta para trazer a lista e **mais uma para cada** item dela. Com 100 pedidos, são 101 idas ao banco. Bastavam duas.

> [!analogia] As compras do mercado
>
> A receita pede dez ingredientes. Você vai ao mercado, compra o ovo, volta. Vai de novo, compra a farinha, volta. Dez viagens. Cada compra foi **rápida**; o que cansa é o caminho. Quem faz uma **lista** vai uma vez. E ninguém percebe o problema quando a receita só tem dois ingredientes.

```animacao
compras-do-mercado-php
```

## Como nasce

```php repetida.php
<?php
declare(strict_types=1);

$banco = require 'base.php';
$inicio = hrtime(true);

$pedidos = $banco->buscar('SELECT id, cliente_id FROM pedidos ORDER BY id');

foreach ($pedidos as $pedido) {
    $cliente = $banco->buscar('SELECT nome FROM clientes WHERE id = ?', [$pedido['cliente_id']]);
    $linhas[] = $pedido['id'] . ' ' . $cliente[0]['nome'];
}

printf("%d linhas, %d consultas, %d ms\n",
    count($linhas), $banco->n, (hrtime(true) - $inicio) / 1e6);
```

Rodando com `php repetida.php`:

```text saída
500 linhas, 501 consultas, 85 ms
```

Aqui o banco está na mesma máquina, e cada ida custa quase nada. Com o banco em outro servidor, some 1 ou 2 milissegundos **por viagem**: é meio segundo a mais, ou um inteiro.

## Duas idas

```php duas.php
<?php
declare(strict_types=1);

$banco = require 'base.php';
$inicio = hrtime(true);

$pedidos = $banco->buscar('SELECT id, cliente_id FROM pedidos ORDER BY id');

$ids = array_unique(array_column($pedidos, 'cliente_id'));
$sinais = implode(',', array_fill(0, count($ids), '?'));
$clientes = $banco->buscar("SELECT id, nome FROM clientes WHERE id IN ($sinais)", array_values($ids));
$nomes = array_column($clientes, 'nome', 'id');

foreach ($pedidos as $pedido) {
    $linhas[] = $pedido['id'] . ' ' . $nomes[$pedido['cliente_id']];
}

printf("%d linhas, %d consultas, %d ms\n",
    count($linhas), $banco->n, (hrtime(true) - $inicio) / 1e6);
```

Rodando com `php duas.php`:

```text saída
500 linhas, 2 consultas, 1 ms
```

Junte os números, busque todos de uma vez e distribua. Também dá para resolver em **uma** ida, com `JOIN`. As duas formas são boas. Quando cada pedido tem muitos itens, as duas idas evitam repetir os dados do pedido em cada linha.

## No ORM, ele se esconde

```php
foreach (Pedido::all() as $pedido) {
    echo $pedido->cliente->nome;
}
```

Não há SQL à vista. O `->cliente` busca **na hora em que é tocado** (*lazy loading*). A correção é uma palavra:

```php
foreach (Pedido::with('cliente')->get() as $pedido) {
    echo $pedido->cliente->nome;
}
```

`with` faz as duas idas que escrevemos à mão. No Doctrine, o equivalente é pedir a ligação na consulta:

```php
$em->createQuery('SELECT p, c FROM Pedido p JOIN p.cliente c')->getResult();
```

## Não deixe voltar

No Laravel, uma linha transforma o descuido em erro, fora da produção:

```php
Model::preventLazyLoading(!app()->isProduction());
```

E um teste pode contar as consultas da tela:

```php
DB::enableQueryLog();
$this->get('/pedidos');
$this->assertLessThan(5, count(DB::getQueryLog()));
```

A barra de depuração do Symfony e o Telescope do Laravel mostram a contagem. **Olhe o número**, e não só o tempo: com dez registros de teste, 11 consultas parecem rápidas.

## O exagero oposto

```php
Pedido::with(['cliente.endereco', 'itens.flor.fornecedor', 'pagamentos'])->get();
```

Trazer meio banco “por garantia” também é lento e enche a memória. Peça o que **esta** tela mostra.

E, se só interessa a quantidade, não traga nada: `withCount('itens')` pede ao banco que conte.

## O que fica

- [ ] Não há consulta dentro de `foreach`, nem escondida.
- [ ] Sei quantas consultas a minha tela principal faz.
- [ ] O aviso de carregamento tardio está ligado em desenvolvimento.
- [ ] Testei com mil registros, e não com três.

> [!nao] Em toda parte
>
> O mesmo acontece com API: buscar a lista e depois cada item, um por um. A cura é igual: peça vários de uma vez.

> [!atencao] Lembre assim
>
> Faça a lista e vá ao mercado uma vez.
