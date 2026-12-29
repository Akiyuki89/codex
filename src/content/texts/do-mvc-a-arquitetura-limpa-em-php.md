> [!definicao]
>
> **MVC** divide o programa em **model** (os dados), **view** (a tela) e **controller** (quem recebe a visita). É uma divisão da parte **web**. A arquitetura limpa cuida de outra pergunta: onde moram as regras, e de quem elas dependem.

> [!analogia] A casa que cresce por necessidade
>
> Primeiro, um quarto e sala. Nasce um filho, ergue-se uma parede. Chega o trabalho em casa, faz-se um escritório com porta. Ninguém começa construindo seis quartos **por precaução**. Cada parede apareceu para resolver um incômodo de verdade.

```animacao
casa-que-cresce-php
```

## Foto 1: tudo na página

```php
<?php $p = $pdo->query("SELECT * FROM pedidos WHERE id = " . (int) $_GET['id'])->fetch(); ?>
<?php if ($p['status'] === 'aberto' && date('Y-m-d') < $p['entrega']): ?>
    <a href="cancelar.php?id=<?= $p['id'] ?>">Cancelar</a>
<?php endif ?>
```

**Dor:** mudar a cor de um botão no mesmo arquivo em que se cancela pedido.

## Foto 2: MVC

A tela vai para um template, e a visita, para um controlador:

```php
public function cancelar(Pedido $pedido)
{
    if ($pedido->status !== 'aberto' || today()->gte($pedido->entrega)) {
        return back()->withErrors('Não dá mais para cancelar.');
    }

    $pedido->update(['status' => 'cancelado']);
    $pedido->itens->each(fn ($i) => $i->flor->increment('estoque', $i->quantidade));

    return redirect('/pedidos');
}
```

Muito melhor, e **suficiente** para uma quantidade enorme de sites.

**Dor:** a API e a tarefa da madrugada também cancelam. A regra é copiada.

## Foto 3: a regra em uma classe

```php
final class CancelarPedido
{
    public function __invoke(Pedido $pedido): void
    {
        $pedido->cancelar();   // a regra foi para o modelo
        $pedido->save();
        $pedido->itens->each(fn ($i) => $i->flor->increment('estoque', $i->quantidade));
    }
}
```

É a [action](/conceitos/action-e-service-em-php). Todo mundo chama a mesma. Para muitos sistemas Laravel, a melhor parada é aqui.

**Dor:** o teste ainda precisa de banco. E `Pedido` carrega a loja e o Eloquent no mesmo arquivo.

## Foto 4: a seta vira

```php
final readonly class CancelarPedido
{
    public function __construct(
        private Pedidos $pedidos,          // interfaces, daqui de dentro
        private Catalogo $catalogo,
        private Transacao $transacao,
        private Relogio $relogio,
    ) {}
}
```

Agora `Pedido` é PHP puro, e quem fala com o banco fica do lado de fora. Rodando sem banco nenhum:

```php foto4.php
<?php

require 'vendor/autoload.php';

use Nino\Pedido\Aplicacao\CancelarPedido;
use Nino\Pedido\Aplicacao\FazerPedido;
use Nino\Pedido\Aplicacao\NovoPedido;
use Nino\Testes\EmMemoria;

$loja = new EmMemoria(new DateTimeImmutable('2027-05-05 10:00'));
$fazer = new FazerPedido($loja, $loja, $loja, $loja, $loja);
$cancelar = new CancelarPedido($loja, $loja, $loja, $loja);

$feito = $fazer(new NovoPedido('marta@example.com', new DateTimeImmutable('2027-05-09'), ['rosa' => 12]));
echo "pedido {$feito->numero}, rosas no balde: {$loja->estoque['rosa']}\n";

$cancelar($feito->numero);
echo "{$loja->pedidos[42]->situacao->value}, rosas no balde: {$loja->estoque['rosa']}\n";
```

Rodando com `php foto4.php`:

```text saída
pedido 42, rosas no balde: 28
cancelado, rosas no balde: 40
```

## O que mudou em cada foto

| | Resolve | Custa |
| --- | --- | --- |
| 1 → 2 | Tela misturada com lógica | Um framework, ou um roteador |
| 2 → 3 | Regra copiada | Uma classe por ação |
| 3 → 4 | Regra presa ao banco | Interfaces e tradução dos dados |

## O MVC continua lá

Na foto 4, ainda há controlador e tela. Eles viraram a **borda** de fora: recebem a visita, chamam o caso de uso e mostram a resposta. O que saiu do MVC foi a regra.

## O que fica

- [ ] Sei em qual foto o meu projeto está.
- [ ] Sei qual dor me faria dar o próximo passo.
- [ ] Não pulei da 1 para a 4 por entusiasmo.
- [ ] Partes diferentes podem estar em fotos diferentes.

> [!nao] O M do MVC é o modelo do Eloquent?
>
> Não por definição. “Model” era tudo o que não é tela nem controle, com as regras junto. Os frameworks deram esse nome à classe que fala com a tabela, e a confusão ficou.

> [!atencao] Lembre assim
>
> Levante a parede quando o barulho incomodar.
