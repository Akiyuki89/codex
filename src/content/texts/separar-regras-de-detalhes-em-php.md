> [!definicao]
>
> **Regra de negócio** é o que a loja decidiu: “no dia da entrega não se cancela”. **Detalhe** é a técnica usada para cumprir: MySQL, Laravel, HTML. **Arquitetura limpa** é um jeito de organizar o código para que as regras não dependam dos detalhes.

> [!analogia] A regra do jogo e o tabuleiro
>
> Xadrez se joga com peças de mármore, de plástico, no celular ou por carta. O cavalo anda em L em todos. Se a regra do cavalo estivesse **gravada na madeira** do tabuleiro, trocar de tabuleiro exigiria reaprender o jogo. Ela está no livrinho, e o tabuleiro é só onde se joga.

```animacao
xadrez-e-tabuleiro-php
```

## Um teste para separar os dois

Pergunte: “o Nino faria isto em 1950, com caderno e caneta?”

| Frase | O que é |
| --- | --- |
| A entrega é a partir de amanhã | Regra |
| O pedido precisa de ao menos uma flor | Regra |
| Cancelar devolve as flores ao balde | Regra |
| Os pedidos ficam no PostgreSQL | Detalhe |
| O total aparece em verde | Detalhe |
| A resposta é um JSON com código 422 | Detalhe |

## Os dois misturados

```php
public function cancelar(int $id)
{
    $linha = DB::table('pedidos')->find($id);

    if ($linha->status !== 'aberto' || now()->gte(Carbon::parse($linha->entrega)->startOfDay())) {
        return back()->withErrors('Não dá mais para cancelar.');
    }

    DB::table('pedidos')->where('id', $id)->update(['status' => 'cancelado']);

    return redirect('/pedidos');
}
```

A regra está ali: meia linha, no meio de banco, datas e redirecionamento. Para testá-la, você precisa de um banco com uma linha dentro, de uma visita falsa e de um relógio parado.

## A regra sozinha

```php Pedido.php
<?php

final class Pedido
{
    public function __construct(
        public readonly DateTimeImmutable $entrega,
        public private(set) string $situacao = 'aberto',
    ) {}

    public function cancelar(DateTimeImmutable $agora): void
    {
        if ($this->situacao !== 'aberto') {
            throw new DomainException("O pedido já está {$this->situacao}.");
        }

        if ($agora >= $this->entrega->modify('midnight')) {
            throw new DomainException('No dia da entrega não dá mais para cancelar.');
        }

        $this->situacao = 'cancelado';
    }
}
```

Nenhum banco, nenhuma tela. E a hora chega de fora, então dá para testar qualquer dia sem esperar por ele:

```php conferir.php
<?php

require 'Pedido.php';

$entrega = new DateTimeImmutable('2027-05-09');

foreach (['2027-05-08 23:59', '2027-05-09 00:00'] as $hora) {
    $pedido = new Pedido($entrega);

    try {
        $pedido->cancelar(new DateTimeImmutable($hora));
        echo "$hora  {$pedido->situacao}\n";
    } catch (DomainException $e) {
        echo "$hora  {$e->getMessage()}\n";
    }
}

$inicio = hrtime(true);
for ($i = 0; $i < 10_000; $i++) {
    (new Pedido($entrega))->cancelar(new DateTimeImmutable('2027-05-01'));
}
printf("10.000 conferências em %d ms\n", (hrtime(true) - $inicio) / 1e6);
```

Rodando com `php conferir.php`:

```text saída
2027-05-08 23:59  cancelado
2027-05-09 00:00  No dia da entrega não dá mais para cancelar.
10.000 conferências em 6 ms
```

## O que se ganha

- **Testes rápidos.** Dez mil conferências em milissegundos. Com um banco no meio, seriam minutos.
- **Leitura.** O novato abre `Pedido.php` e aprende como a loja funciona.
- **Um lugar só.** A tela, a API e a tarefa da madrugada obedecem à mesma regra.
- **Troca mais barata.** O framework sobe de versão, e a regra não é tocada.

A troca de banco é o exemplo famoso, e quase nunca acontece. O ganho do dia a dia são os três primeiros.

## O que se paga

Mais arquivos, mais nomes e um trabalho novo: levar os dados de um lado para o outro. Em um cadastro de contatos, sem regra nenhuma, isso é só peso.

## O que fica

- [ ] Sei dizer, de cada `if`, se é regra ou detalhe.
- [ ] As regras rodam sem banco e sem framework.
- [ ] A data de hoje é um parâmetro, e não um `now()` escondido.
- [ ] Sei por que estou pagando pelos arquivos a mais.

> [!nao] O banco não é importante?
>
> É muito. Os dados costumam durar mais que o programa. “Detalhe” aqui quer dizer que a **regra** não precisa saber qual é o banco, e não que você possa cuidar mal dele.

> [!atencao] Lembre assim
>
> O cavalo anda em L em qualquer tabuleiro.
