> [!definicao]
>
> O **princípio da segregação de interfaces**, o I de SOLID, diz que é melhor ter várias interfaces pequenas do que uma grande. Cada parte do sistema pede só o papel de que precisa.

> [!analogia] O controle remoto da avó
>
> O controle da televisão tem 54 botões. Ela usa quatro. Um dia, aperta um dos outros cinquenta, e a tela fica verde em alemão. O neto cobre tudo com fita e deixa **ligar, volume e canal**. A televisão continua sabendo fazer as 54 coisas. A avó só vê as que são dela.

```animacao
controle-remoto-da-avo-php
```

## A interface gorda

```php
interface RepositorioDeFlores
{
    public function achar(int $id): ?Flor;
    public function todas(): array;
    public function salvar(Flor $flor): void;
    public function apagar(int $id): void;
    public function exportarCsv(): string;
    public function reindexarBusca(): void;
}
```

A vitrine só precisa de `achar`. Mesmo assim:

- O teste dela precisa de um dublê com **seis** métodos.
- Ela **poderia** apagar flores, e um dia alguém faz isso.
- Mudou `exportarCsv`? Todas as implementações abrem, inclusive as que não exportam nada.

## Por papel

```php papeis.php
<?php

final readonly class Flor
{
    public function __construct(public int $id, public string $nome, public int $centavos) {}

    public function comPreco(int $centavos): self
    {
        return clone($this, ['centavos' => $centavos]);
    }
}

interface BuscaFlores
{
    public function achar(int $id): ?Flor;
}

interface GuardaFlores
{
    public function salvar(Flor $flor): void;
}

final class FloresEmMemoria implements BuscaFlores, GuardaFlores
{
    /** @var array<int, Flor> */
    private array $flores = [];

    public function achar(int $id): ?Flor
    {
        return $this->flores[$id] ?? null;
    }

    public function salvar(Flor $flor): void
    {
        $this->flores[$flor->id] = $flor;
    }
}

final readonly class Vitrine
{
    public function __construct(private BuscaFlores $flores) {}

    public function etiqueta(int $id): string
    {
        $flor = $this->flores->achar($id);

        return $flor === null ? 'não temos' : "{$flor->nome}: {$flor->centavos}";
    }
}

final readonly class MudarPreco
{
    public function __construct(private BuscaFlores&GuardaFlores $flores) {}

    public function __invoke(int $id, int $centavos): void
    {
        $flor = $this->flores->achar($id) ?? throw new DomainException('Não temos');
        $this->flores->salvar($flor->comPreco($centavos));
    }
}

$flores = new FloresEmMemoria();
$flores->salvar(new Flor(1, 'rosa', 550));

(new MudarPreco($flores))(1, 600);
echo (new Vitrine($flores))->etiqueta(1), "\n";

// O teste da vitrine: um dublê de uma linha
$duble = new class implements BuscaFlores {
    public function achar(int $id): ?Flor
    {
        return null;
    }
};
echo (new Vitrine($duble))->etiqueta(9), "\n";
```

Rodando com `php papeis.php`:

```text saída
rosa: 600
não temos
```

A classe `FloresEmMemoria` continua uma só, com os dois papéis. A `Vitrine` **não consegue** gravar: o tipo que ela recebeu não tem esse método. `BuscaFlores&GuardaFlores` pede alguém que cumpra os dois.

## Quem desenha a interface

A tentação é olhar para a classe e copiar os métodos públicos dela. Faça o contrário: olhe para **quem usa** e escreva o que ele precisa. A interface nasce do lado do cliente, com o nome do papel.

Por isso, também, ela mora junto de quem a usa, e não junto de quem a implementa.

## O PHP dá o exemplo

`Countable` tem um método. `Stringable`, um. `IteratorAggregate`, um. `JsonSerializable`, um. Uma coleção pode cumprir os quatro, e quem só quer contar pede `Countable`.

As PSRs também: o contêiner da PSR-11 tem só `get` e `has`. Como se registra um serviço ficou **de fora**, porque quem usa não precisa saber.

## Até onde

Uma interface por método, sempre, vira pó. Métodos que são usados juntos por todos ficam juntos: `achar` e `todas` provavelmente têm os mesmos clientes. A pergunta: “existe alguém que precisa de um e não deveria ver o outro?”.

## O que fica

- [ ] Nenhum dublê de teste tem métodos vazios.
- [ ] Leitura e escrita estão separadas onde importa.
- [ ] O nome diz o papel.
- [ ] A interface nasceu de quem usa.

> [!nao] Se há só uma implementação, ainda preciso da interface?
>
> Nem sempre. Ela ajuda na fronteira com o banco e com serviços de fora, pelo teste e pela troca. Entre duas classes suas, comuns, a própria classe basta.

> [!atencao] Lembre assim
>
> A televisão faz 54 coisas. A avó só precisa ver quatro.
