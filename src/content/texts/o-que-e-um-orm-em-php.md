> [!definicao]
>
> **ORM** (*Object-Relational Mapping*) é uma biblioteca que faz a **tradução** entre os objetos do programa e as tabelas do banco. Você mexe no objeto, e ela escreve o SQL.

> [!analogia] O intérprete
>
> O Nino fala português; o fornecedor holandês, não. Um **intérprete** no meio resolve quase tudo: “quero duzentas tulipas”, e lá vai a frase. É um alívio. Só que, se o Nino pedir “uma, depois mais uma, depois mais uma”, o intérprete traduz **duzentas frases** com a mesma boa vontade. E contrato complicado é melhor ler no original.

```animacao
interprete-php
```

## Dois mundos

| No objeto | Na tabela |
| --- | --- |
| Um pedido **tem** uma lista de itens | Duas tabelas, ligadas por um número |
| `$pedido->cliente->nome` | `JOIN` entre duas tabelas |
| Enum, data, dinheiro | Texto, número |
| Herança | Não existe |

Alguém tem de fazer a ponte. Pode ser você, no método `montar` de um repositório. Com trinta tabelas, cansa.

## A mesma tarefa, três jeitos

**PDO.** Você escreve tudo:

```php
$c = $pdo->prepare('UPDATE pedidos SET pago = true WHERE id = ?');
$c->execute([1042]);
```

**Construtor de consultas** (*query builder*). Métodos no lugar do texto:

```php
DB::table('pedidos')->where('id', 1042)->update(['pago' => true]);
```

**ORM.** Você mexe no objeto:

```php
$pedido = Pedido::find(1042);
$pedido->pago = true;
$pedido->save();
```

O segundo é um bom meio-termo: monta SQL seguro, e você continua vendo o que vai ao banco.

## Os dois grandes do PHP

| | Eloquent | Doctrine |
| --- | --- | --- |
| Vem com | Laravel | Symfony, e sozinho |
| Estilo | Active Record: o objeto **se salva** | Data Mapper: **outro** salva o objeto |
| Começar | Muito rápido | Pede mais configuração |
| O seu objeto | Herda de `Model` | É uma classe comum |

A diferença de estilo tem um artigo só dela, mais adiante.

## O que você ganha

- O `INSERT` e o `UPDATE` do dia a dia somem.
- Relações viram propriedades: `$pedido->itens`.
- Consultas já saem preparadas.
- Trocar de banco fica **possível**. Raramente é fácil.

## O que ele esconde

```php
foreach ($pedidos as $pedido) {
    echo $pedido->cliente->nome;
}
```

Parece ler uma propriedade. Pode estar indo ao banco **uma vez por volta**. É o problema N+1, o defeito de desempenho mais comum com ORM.

:::perigo
ORM não dispensa SQL. Quem não sabe o que é um índice ou um `JOIN` não percebe por que a página demora oito segundos. Aprenda SQL **antes** ou **junto**.
:::

## Ver o que ele faz

Todo ORM deixa ver o SQL. No Laravel, `->toRawSql()` ou o Telescope. No Symfony, a barra de depuração mostra a quantidade e o tempo. Acostume-se a olhar **quantas** consultas cada página faz.

## Quando não usar

- Relatório com somas, grupos e cinco tabelas: SQL direto.
- Atualizar cem mil linhas: **um** `UPDATE`, e não cem mil objetos.
- Programa pequeno, três tabelas: PDO e um repositório bastam.

Misturar é normal. O mesmo projeto usa ORM no cadastro e SQL no relatório.

## O que fica

- [ ] Sei escrever à mão o SQL que ele gera para mim.
- [ ] Olho quantas consultas cada tela faz.
- [ ] Gravação em massa vai em SQL.
- [ ] Escolhi pelo projeto: Laravel com Eloquent, Symfony com Doctrine.

> [!nao] É lento?
>
> Um pouco mais que PDO, e quase nunca é ele o culpado. O culpado costuma ser a consulta sem índice ou repetida duzentas vezes.

> [!atencao] Lembre assim
>
> O intérprete ajuda muito. Só não peça duzentas tulipas, uma por frase.
