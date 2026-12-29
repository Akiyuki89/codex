> [!definicao]
>
> No padrão **observer**, ou observador, um objeto anuncia que algo aconteceu, e todos os inscritos são chamados. O **despachante** é a peça que guarda a lista de inscritos e entrega os avisos.

> [!analogia] O sino da igreja
>
> O sino toca ao meio-dia. O padeiro tira o pão, a escola solta os alunos, a senhora do 3 põe a panela no fogo. O sineiro não tem lista de quem escuta. Mudou alguém para a rua? Também ouve, sem avisar ninguém. E, se o padeiro estiver doente, a escola **não** deixa de soltar os alunos.

```animacao
sino-da-igreja-php
```

## O problema

```php
public function pagar(Pedido $pedido): void
{
    $pedido->marcarComoPago();
    $this->pontos->dar($pedido);
    $this->recibo->enviar($pedido);
    $this->painel->atualizar($pedido);
}
```

Pagar conhece pontos, recibo e painel. Cada novidade abre esta classe.

## Um despachante pequeno

```php despachante.php
<?php

final readonly class PedidoPago
{
    public function __construct(public int $numero, public int $centavos) {}
}

final class Despachante
{
    /** @var array<class-string, list<callable>> */
    private array $ouvintes = [];

    public function ouvir(string $evento, callable $ouvinte): void
    {
        $this->ouvintes[$evento][] = $ouvinte;
    }

    /** @return list<Throwable> O que deu errado */
    public function avisar(object $evento): array
    {
        $erros = [];

        foreach ($this->ouvintes[$evento::class] ?? [] as $ouvinte) {
            try {
                $ouvinte($evento);
            } catch (Throwable $e) {
                $erros[] = $e;
            }
        }

        return $erros;
    }
}

$d = new Despachante();
$d->ouvir(PedidoPago::class, fn (PedidoPago $e) => print('pontos: ' . intdiv($e->centavos, 1000) . "\n"));
$d->ouvir(PedidoPago::class, fn (PedidoPago $e) => throw new RuntimeException('serviço de e-mail fora do ar'));
$d->ouvir(PedidoPago::class, fn (PedidoPago $e) => print("painel: pedido {$e->numero} pago\n"));

foreach ($d->avisar(new PedidoPago(42, 6600)) as $erro) {
    echo 'registrar: ', $erro->getMessage(), "\n";
}
```

Rodando com `php despachante.php`:

```text saída
pontos: 6
painel: pedido 42 pago
registrar: serviço de e-mail fora do ar
```

O e-mail falhou, e o painel foi atualizado mesmo assim. Os despachantes prontos do Laravel e do Symfony **não** fazem isso: a primeira exceção para tudo e volta para quem anunciou. Por isso o que pode falhar vai para a fila.

## O evento

- Nome no **passado**: `PedidoPago`. Já aconteceu, e ninguém pode recusar.
- Só leitura. Um ouvinte não deve mudar o que o próximo vai ver.
- Com o necessário: o número e o valor. Quem precisar do resto, busca.

## O padrão PSR-14

Para que bibliotecas diferentes combinem, existe um contrato:

```php
interface EventDispatcherInterface
{
    public function dispatch(object $event): object;
}

interface ListenerProviderInterface
{
    /** @return iterable<callable> */
    public function getListenersForEvent(object $event): iterable;
}
```

Peça `Psr\EventDispatcher\EventDispatcherInterface` nas suas classes, e tanto faz o framework que estiver por baixo.

O PHP também tem `SplSubject` e `SplObserver`, da biblioteca padrão. São de 2005: o aviso não carrega dados, e o ouvinte recebe o objeto inteiro. Servem para prova de faculdade.

## O preço

Quem lê `pagar()` não vê mais tudo que acontece. Três cuidados:

1. O que é **obrigatório** não é ouvinte. Baixar o estoque é chamado pelo nome.
2. Um jeito de listar quem ouve: `event:list` ou `debug:event-dispatcher`.
3. Evento que dispara evento, que dispara evento: pare no primeiro.

## Observer, fila, mensageria

| | Alcance |
| --- | --- |
| Observer | No mesmo processo, na mesma hora |
| Fila | Outro processo, daqui a pouco |
| Kafka, RabbitMQ | Outros **sistemas** |

A ideia é igual. O que muda é até onde vai o aviso e o que acontece se ele se perder.

## O que fica

- [ ] O evento é um fato, no passado e imutável.
- [ ] A operação vale mesmo que os ouvintes falhem.
- [ ] Sei listar quem ouve cada evento.
- [ ] As minhas classes pedem a interface da PSR-14.

> [!nao] A ordem dos ouvintes importa?
>
> Não deveria. Se o segundo depende do que o primeiro fez, eles não são reações independentes. São passos, e passos se chamam em ordem, com nome.

> [!atencao] Lembre assim
>
> O sineiro toca. Quem tem o que fazer ao meio-dia, faz.
