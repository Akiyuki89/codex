> [!definicao]
>
> Um **serviço de domínio** é uma classe sem estado, com uma regra do negócio que envolve vários objetos e não pertence naturalmente a nenhum. Escolher a entregadora certa olha para o pedido, para as pessoas e para o dia.

> [!analogia] O juiz da partida
>
> O impedimento depende do atacante, do defensor e da bola. Nenhum dos três decide sozinho, e deixar o atacante decidir seria uma confusão. O **juiz** olha para todos e apita. Ele não joga, não marca gol e, no fim, não leva nada para casa.

```animacao
juiz-da-partida-php
```

## Onde pôr esta regra?

“A entrega vai para quem trabalha no bairro, tem espaço na bicicleta e está com menos paradas. No empate, quem é mais antigo.”

No `Pedido`? Ele teria de conhecer todas as entregadoras. Na `Entregadora`? Ela teria de se comparar com as colegas. Em nenhum dos dois.

```php escolha.php
<?php

final readonly class Pedido
{
    public function __construct(public int $numero, public string $bairro, public int $volume) {}
}

final class Entregadora
{
    /** @var list<int> */
    private(set) array $paradas = [];
    private int $ocupado = 0;

    /** @param list<string> $bairros */
    public function __construct(public readonly string $nome, private readonly array $bairros, private readonly int $espaco, public readonly int $desde) {}

    public function podeLevar(Pedido $pedido): bool
    {
        return in_array($pedido->bairro, $this->bairros, true) && $this->ocupado + $pedido->volume <= $this->espaco;
    }

    public function levar(Pedido $pedido): void
    {
        if (! $this->podeLevar($pedido)) {
            throw new DomainException("{$this->nome} não pode levar o pedido {$pedido->numero}.");
        }

        $this->paradas[] = $pedido->numero;
        $this->ocupado += $pedido->volume;
    }
}

final class EscolhaDeEntregadora
{
    /** @param list<Entregadora> $equipe */
    public function para(Pedido $pedido, array $equipe): ?Entregadora
    {
        $podem = array_filter($equipe, fn (Entregadora $e): bool => $e->podeLevar($pedido));
        usort($podem, fn (Entregadora $a, Entregadora $b): int => [count($a->paradas), $a->desde] <=> [count($b->paradas), $b->desde]);

        return $podem[0] ?? null;
    }
}

$equipe = [
    new Entregadora('Dora', ['Centro', 'Lapa'], espaco: 6, desde: 2019),
    new Entregadora('Ivo', ['Centro'], espaco: 10, desde: 2024),
];
$escolha = new EscolhaDeEntregadora();

foreach ([new Pedido(42, 'Centro', 3), new Pedido(43, 'Centro', 2), new Pedido(44, 'Lapa', 3), new Pedido(45, 'Lapa', 1)] as $pedido) {
    $quem = $escolha->para($pedido, $equipe);
    $quem?->levar($pedido);
    echo "{$pedido->numero} {$pedido->bairro}: ", $quem->nome ?? 'ninguém pode', "\n";
}
```

Rodando com `php escolha.php`:

```text saída
42 Centro: Dora
43 Centro: Ivo
44 Lapa: Dora
45 Lapa: ninguém pode
```

Repare na divisão. **Pode levar?** é da entregadora, porque só depende dela. **Quem leva?** compara várias, e é do serviço. O serviço ficou com três linhas porque a entidade fez a parte dela.

## Os três “services”

| | Faz | Conhece |
| --- | --- | --- |
| De **domínio** | Uma regra entre objetos | Só o domínio |
| De **aplicação** (caso de uso) | A sequência: busca, manda, guarda | Domínio e portas |
| De **infraestrutura** | Fala com o mundo | Banco, e-mail, APIs |

O caso de uso `DespacharPedido` carrega o pedido e a equipe, chama `EscolhaDeEntregadora`, manda `levar` e guarda. Ele não sabe o critério. O serviço não sabe que existe banco.

## Pode precisar de uma consulta?

“Este e-mail já está cadastrado?” é uma regra do negócio que depende de olhar no banco. O serviço pode receber uma **porta**, escrita na língua do domínio. Mas, se der para o caso de uso buscar antes e passar os dados prontos, como a `$equipe` acima, o serviço continua sendo uma conta pura, e o teste é uma linha.

## O depósito

`PedidoManager`, `PedidoHelper`, `PedidoUtil`. Nomes assim aceitam qualquer coisa, e em um ano têm quarenta métodos. Os sinais:

- O nome não diz nenhuma regra.
- Os métodos recebem um `Pedido` e só mexem nele: deviam estar **no** `Pedido`.
- Você não consegue explicar a classe ao Nino.

`EscolhaDeEntregadora`, `CalculoDeFrete`, `ConversaoDeMoeda` têm um assunto e param de crescer.

## O que fica

- [ ] Tentei a entidade antes de criar o serviço.
- [ ] Ele não guarda nada entre uma chamada e outra.
- [ ] O nome é uma regra, um substantivo do negócio.
- [ ] Não há banco nem framework ali.

> [!nao] Função solta serve?
>
> Serve. PHP tem funções, e uma conta pura pode ser uma. A classe ganha quando você quer injetar, trocar no teste ou agrupar duas regras irmãs. E o carregamento automático do Composer só acha **classes** sozinho.

> [!atencao] Lembre assim
>
> Três na jogada, um juiz. E o juiz não joga.
