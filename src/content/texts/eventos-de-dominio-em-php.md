> [!definicao]
>
> **Evento de domínio** é um objeto que registra algo importante que já aconteceu: `PedidoCancelado`. Outras partes do sistema reagem a ele. Quem o anuncia não sabe quem ouve.

> [!analogia] O livro de ocorrências do prédio
>
> O porteiro escreve: “14h20, encomenda para o 32”. Ele não sobe para entregar, não liga para a administradora. **Anota**, e passa o livro no fim do turno. Quem precisa agir lê. E ninguém escreve no livro “o elevador vai quebrar”: só o que já houve.

```animacao
livro-de-ocorrencias-php
```

## Anotar na entidade

```php src/Pedido.php
<?php

final readonly class PedidoCancelado
{
    /** @param array<string, int> $flores */
    public function __construct(public int $numero, public array $flores, public DateTimeImmutable $em) {}
}

final class Pedido
{
    /** @var list<object> */
    private array $ocorrencias = [];
    private(set) string $situacao = 'aberto';

    /** @param array<string, int> $flores */
    public function __construct(public readonly int $numero, private readonly array $flores) {}

    public function cancelar(DateTimeImmutable $agora): void
    {
        if ($this->situacao !== 'aberto') {
            throw new DomainException("O pedido {$this->numero} já está {$this->situacao}.");
        }

        $this->situacao = 'cancelado';
        $this->ocorrencias[] = new PedidoCancelado($this->numero, $this->flores, $agora);
    }

    /** @return list<object> entrega as ocorrências e limpa o livro */
    public function levarOcorrencias(): array
    {
        [$leva, $this->ocorrencias] = [$this->ocorrencias, []];

        return $leva;
    }
}
```

Por que não publicar dali mesmo? Porque a entidade não tem despachante, e porque **ainda não aconteceu**: falta o banco confirmar.

## Publicar na hora certa

```php cancelar.php
<?php

require 'src/Pedido.php';

final class CancelarPedido
{
    /** @param array<class-string, list<callable>> $ouvintes */
    public function __construct(private Closure $guardar, private array $ouvintes) {}

    public function __invoke(Pedido $pedido, DateTimeImmutable $agora): void
    {
        $pedido->cancelar($agora);
        ($this->guardar)($pedido);                       // a transação termina aqui

        foreach ($pedido->levarOcorrencias() as $evento) {
            foreach ($this->ouvintes[$evento::class] ?? [] as $ouvinte) {
                $ouvinte($evento);
            }
        }
    }
}

$ouvintes = [PedidoCancelado::class => [
    fn (PedidoCancelado $e) => print('estoque: devolver ' . json_encode($e->flores) . "\n"),
    fn (PedidoCancelado $e) => print("e-mail: o pedido {$e->numero} foi cancelado às {$e->em->format('H\hi')}\n"),
]];
$agora = new DateTimeImmutable('2027-05-05 14:20');

echo "-- banco no ar\n";
(new CancelarPedido(fn (Pedido $p) => print("commit\n"), $ouvintes))(new Pedido(42, ['rosa' => 12]), $agora);

echo "-- banco caiu\n";
try {
    (new CancelarPedido(fn (Pedido $p) => throw new RuntimeException('sem conexão'), $ouvintes))(new Pedido(43, ['rosa' => 3]), $agora);
} catch (RuntimeException $e) {
    echo $e->getMessage(), ", e ninguém foi avisado\n";
}
```

Rodando com `php cancelar.php`:

```text saída
-- banco no ar
commit
estoque: devolver {"rosa":12}
e-mail: o pedido 42 foi cancelado às 14h20
-- banco caiu
sem conexão, e ninguém foi avisado
```

No segundo caso, se o evento saísse antes do commit, a cliente receberia o e-mail de um cancelamento que o banco não registrou.

## Uma parte pode ficar dentro

Devolver as flores ao estoque **precisa** acontecer. Se for um ouvinte depois do commit e o programa cair ali, as flores somem. Há três saídas:

- Fazer **na mesma transação**, chamado pelo nome no caso de uso. É o que a nossa loja faz.
- Ouvinte síncrono, dentro da transação. Bom quando o outro lado usa o mesmo banco.
- Gravar o evento no banco, junto com o pedido, e entregá-lo depois. É o [outbox](/conceitos/outbox-em-php).

O e-mail pode esperar. O estoque, não. Separe os dois tipos.

## O que vai dentro

- O que aconteceu, com quem e **quando**.
- O necessário para reagir, como a lista de flores.
- Nada mutável, e nunca a entidade inteira. Quem ouve daqui a dez minutos veria o estado de agora, e não o do momento do fato.

## Dentro e fora

O evento **de domínio** é interno e muda quando o código muda. O evento **de integração** é lido por outros sistemas, e é um contrato: tem versão, nomes estáveis e só o que se quer mostrar. Traduza um no outro, na borda. Publicar o interno direto na fila prende você ao formato para sempre.

## Nos frameworks

Laravel: `event(new PedidoCancelado(...))`, com `ShouldDispatchAfterCommit` no evento para esperar o commit. Symfony: o Messenger, com `DispatchAfterCurrentBusStamp`. A anotação na entidade é a mesma. Só muda quem lê o livro.

## Quais merecem

Os que o Nino comentaria: “cancelaram o 42”. `CampoTelefoneAlterado` não interessa a ninguém. Evento sem ouvinte é código para apagar.

## O que fica

- [ ] O nome está no passado.
- [ ] Nada é publicado antes do commit.
- [ ] O indispensável não depende de um ouvinte solto.
- [ ] O evento externo é outro, com versão.

> [!nao] Ouvinte que falha derruba os outros?
>
> No laço acima, sim. Registre e siga, ou mande cada ouvinte para a fila, onde ele tenta de novo sozinho.

> [!atencao] Lembre assim
>
> O porteiro anota. Quem precisa, lê o livro.
