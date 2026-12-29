> [!definicao]
>
> O **princípio da responsabilidade única**, o S de SOLID, diz que uma classe deve ter um só motivo para mudar. Um motivo é, quase sempre, uma **pessoa ou área** que pede mudanças.

> [!analogia] O canivete do escoteiro no restaurante
>
> Faca, saca-rolha, tesoura e lixa em uma peça só. Na trilha, é ótimo. No restaurante, o cozinheiro quer a lâmina mais comprida, e o garçom, o saca-rolha mais grosso. Cada ajuste de um **estraga** o do outro, e enquanto um usa, o outro espera. Duas ferramentas simples resolvem.

```animacao
canivete-no-restaurante-php
```

## Três patrões

```php
final class Pedido
{
    public function total(): int {}            // o financeiro pede mudanças
    public function salvar(): void {}          // quem cuida do banco
    public function paraHtml(): string {}      // quem cuida do site
}
```

O site quer mudar o desenho do recibo. Alguém mexe em `Pedido`. Nesse arquivo mora também o cálculo do total, e um descuido vira prejuízo.

São três motivos para mudar, logo três classes:

```php recibo.php
<?php

final readonly class Item
{
    public function __construct(public string $flor, public int $quantidade, public int $centavos) {}
}

final readonly class Pedido
{
    /** @param list<Item> $itens */
    public function __construct(public int $numero, public array $itens) {}

    public function total(): int
    {
        return array_sum(array_map(fn (Item $i): int => $i->quantidade * $i->centavos, $this->itens));
    }
}

final class ReciboEmTexto
{
    public function escrever(Pedido $pedido): string
    {
        $linhas = array_map(
            fn (Item $i): string => sprintf('%3d %-8s %8s', $i->quantidade, $i->flor, $this->reais($i->quantidade * $i->centavos)),
            $pedido->itens,
        );

        return implode("\n", ["Pedido {$pedido->numero}", ...$linhas, sprintf('%21s', $this->reais($pedido->total()))]);
    }

    private function reais(int $centavos): string
    {
        return number_format($centavos / 100, 2, ',', '.');
    }
}

$pedido = new Pedido(42, [new Item('rosa', 12, 550), new Item('cravo', 3, 400)]);

echo (new ReciboEmTexto())->escrever($pedido), "\n";
```

Rodando com `php recibo.php`:

```text saída
Pedido 42
 12 rosa        66,00
  3 cravo       12,00
                78,00
```

O `Pedido` sabe somar, porque os itens são dele. Quem grava é um repositório. Quem desenha é o recibo. Amanhã vem um `ReciboEmPdf`, e o `Pedido` nem abre.

## O engano comum

“Uma classe deve fazer só uma coisa” leva a classes com um método de duas linhas para tudo. Não é isso. `Pedido` tem `total`, `adicionar`, `cancelar`, `estaAtrasado`. São muitos métodos e **um** assunto: as regras do pedido. Mudam quando o Nino muda as regras.

## Os sinais

- Para descrever a classe, você diz “e”.
- O construtor recebe sete coisas, e cada método usa duas.
- Duas pessoas de áreas diferentes brigam no mesmo arquivo.
- O teste de um cálculo precisa de um banco de dados.
- O nome é vago: `PedidoService`, com trinta métodos.

## Dividir

1. Marque com cores qual método usa qual propriedade.
2. Os grupos aparecem sozinhos.
3. Leve um grupo para outra classe e dê a ela um nome do negócio.
4. A classe antiga chama a nova, até ninguém mais precisar.

Um passo por vez, com [testes](/conceitos/refatorar-com-seguranca-em-php).

## Também em funções e módulos

Uma função que calcula **e** grava **e** avisa tem três motivos. E uma pasta `Pedido/` que também cuida de cupom, boletim e login repete o problema em outra escala.

## Quando parar

Se separar criou duas classes que **sempre** mudam juntas, você cortou no lugar errado. Junte de novo. A medida é a próxima mudança, e não a contagem de linhas.

## O que fica

- [ ] Sei quem pede mudanças em cada classe.
- [ ] O cálculo se testa sem banco nem tela.
- [ ] Nenhum nome com “e”, “Manager” ou “Util”.
- [ ] As partes que mudam juntas continuam juntas.

> [!nao] E o modelo do Eloquent?
>
> Ele já nasce com duas: dados e gravação. É o preço do Active Record. Não ponha uma terceira: tela, e-mail e PDF ficam fora.

> [!atencao] Lembre assim
>
> Quem pede a mudança? Se forem dois patrões, são duas ferramentas.
