> [!definicao]
>
> Uma **porta** é uma interface na fronteira entre a aplicação e o mundo. Ela diz “preciso de alguém que faça isto”, sem dizer quem nem como. O **adaptador** é a classe que atende.

> [!analogia] A vaga de emprego
>
> O anúncio diz: “procura-se quem entregue flores até as 18h”. Não diz “procura-se o Carlos, de moto vermelha”. Quem escreve o anúncio é **a loja**, com o que ela precisa. O Carlos, a Dora ou uma transportadora podem se candidatar, e o anúncio não muda.

```animacao
vaga-de-emprego-php
```

## As cinco da loja

```php src/Pedido/Aplicacao/Pedidos.php
<?php

namespace Nino\Pedido\Aplicacao;

use Nino\Pedido\Dominio\Pedido;

interface Pedidos
{
    public function proximoNumero(): int;

    /** @throws PedidoNaoEncontrado */
    public function comNumero(int $numero): Pedido;

    public function guardar(Pedido $pedido): void;
}
```

```php src/Pedido/Aplicacao/Catalogo.php
<?php

namespace Nino\Pedido\Aplicacao;

use Nino\Pedido\Dominio\Dinheiro;
use Nino\Pedido\Dominio\PedidoRecusado;

interface Catalogo
{
    /**
     * Separa as flores e diz o preço de cada uma.
     *
     * @throws PedidoRecusado se não houver o bastante
     */
    public function separar(string $flor, int $quantidade): Dinheiro;

    public function devolver(string $flor, int $quantidade): void;
}
```

E mais três, de um método cada:

| Porta | Método |
| --- | --- |
| `Avisos` | `pedidoFeito(Pedido $pedido): void` |
| `Transacao` | `tudoOuNada(callable $fazer): mixed` |
| `Relogio` | `agora(): DateTimeImmutable` |

## A língua é a da loja

`separar('rosa', 12)`, e não `decrementStock`. `pedidoFeito`, e não `sendEmail`. Hoje o aviso é por e-mail. Se amanhã for por mensagem, o nome continua verdadeiro.

Um teste: leia a interface para o Nino. Se ele entender, está boa.

## Quem escreve o contrato

A tentação é olhar para a biblioteca do banco e copiar os métodos dela em uma interface. Assim, o contrato nasce do lado de **fora**, e a troca futura exigiria imitar aquela biblioteca.

Faça ao contrário: escreva primeiro o caso de uso, chamando métodos que ainda não existem. Os que você precisou são a porta.

## O vazamento

Interface no lugar certo e, mesmo assim, o banco entrou:

```php
interface Pedidos
{
    public function query(): Illuminate\Database\Eloquent\Builder;   // o Eloquent inteiro
    public function buscar(array $where, string $orderBy): array;    // nomes de colunas
    public function guardar(Pedido $p, PDO $conexao): void;          // a conexão, passeando
    public function porId(int $id): ?stdClass;                       // a linha crua
}
```

Em cada uma, quem usa precisa saber o que há por trás.

E há um vazamento sem tipo nenhum: as **exceções**. Se `guardar` lança `PDOException`, o caso de uso acaba escrevendo `catch (PDOException)`. O adaptador deve traduzir os erros que importam, como o `PedidoNaoEncontrado` acima.

## O relógio

Parece exagero criar uma interface para saber as horas. É ela que permite testar “no dia da entrega” sem esperar pelo dia. Existe um padrão pronto, a **PSR-20**, com `ClockInterface` e o método `now()`:

```php relogio.php
<?php

interface Relogio
{
    public function agora(): DateTimeImmutable;
}

final class RelogioDoSistema implements Relogio
{
    public function agora(): DateTimeImmutable
    {
        return new DateTimeImmutable('now', new DateTimeZone('America/Sao_Paulo'));
    }
}

final class RelogioParado implements Relogio
{
    public function __construct(private DateTimeImmutable $hora) {}

    public function agora(): DateTimeImmutable
    {
        return $this->hora;
    }
}

function aceitaPedidoParaHoje(Relogio $relogio): bool
{
    return (int) $relogio->agora()->format('G') < 10;
}

foreach (['09:59', '10:00'] as $hora) {
    $relogio = new RelogioParado(new DateTimeImmutable("2027-05-05 $hora"));
    echo $hora, ' ', aceitaPedidoParaHoje($relogio) ? 'aceita' : 'só amanhã', "\n";
}
```

Rodando com `php relogio.php`:

```text saída
09:59 aceita
10:00 só amanhã
```

## Tudo precisa de porta?

Não. Porta é para o que fica **fora** do seu controle: banco, rede, relógio, sorteio, disco. Uma classe de desconto, feita de contas, usa-se direto. Interface com uma implementação só, para uma conta pura, é papel a mais.

## O que fica

- [ ] As interfaces moram em `Aplicacao`, ao lado de quem as usa.
- [ ] Nenhum tipo do banco ou do framework no contrato.
- [ ] O caso de uso não captura exceção de banco.
- [ ] Cada método é usado por alguém.

> [!nao] `Pedidos` fica no domínio ou na aplicação?
>
> Há projetos nos dois lugares. Se só os casos de uso a chamam, `Aplicacao` serve bem. O importante é ela estar **dentro**, e não junto do banco.

> [!atencao] Lembre assim
>
> Anuncie a vaga. Não escreva o nome do Carlos.
