> [!definicao]
>
> O **MongoDB** é um banco de **documentos**. Cada documento é uma ficha com campos, listas e fichas dentro. Um conjunto de documentos se chama **coleção**.

> [!analogia] O fichário e a planilha
>
> Na **planilha**, toda linha tem as mesmas colunas. Um pedido com três itens ocupa uma linha aqui e três em outra folha. No **fichário**, a ficha da Marta traz tudo junto: nome, itens, bilhete colado. Tira-se uma ficha e se lê tudo. Agora, “quantas rosas vendemos em maio?”: na planilha é uma soma; no fichário, vira-se ficha por ficha.

```animacao
fichario-e-planilha-php
```

## Instalar

```bash
pie install mongodb/mongodb-extension
composer require mongodb/mongodb
```

A extensão fala com o servidor. A biblioteca traz os métodos que você usa.

## Guardar e buscar

```php pedidos.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

use MongoDB\Client;

$cliente = new Client('mongodb://127.0.0.1:27017', driverOptions: [
    'typeMap' => ['root' => 'array', 'document' => 'array', 'array' => 'array'],
]);
$pedidos = $cliente->getCollection('floricultura', 'pedidos');
$pedidos->drop();

$pedidos->insertMany([
    ['_id' => 1042, 'cliente' => 'Marta', 'pago' => true, 'itens' => [
        ['flor' => 'rosa', 'qtd' => 12],
        ['flor' => 'lírio', 'qtd' => 2],
    ]],
    ['_id' => 1043, 'cliente' => 'João', 'pago' => false, 'bilhete' => 'Feliz dia!', 'itens' => [
        ['flor' => 'rosa', 'qtd' => 3],
    ]],
]);

$p = $pedidos->findOne(['_id' => 1042]);
echo $p['cliente'], ' levou ', count($p['itens']), " tipos\n";

foreach ($pedidos->find(['itens.flor' => 'rosa'], ['sort' => ['_id' => -1]]) as $p) {
    echo $p['_id'], ' ', $p['bilhete'] ?? '(sem bilhete)', "\n";
}
```

Rodando com `php pedidos.php`:

```text saída
Marta levou 2 tipos
1043 Feliz dia!
1042 (sem bilhete)
```

- O pedido veio **inteiro**, com os itens, em uma busca.
- `'itens.flor' => 'rosa'` procura dentro da lista.
- Só o João tem `bilhete`. Ninguém precisou criar a coluna.

O `typeMap` pede arrays comuns. Sem ele, vêm objetos próprios da biblioteca.

## Mudar

```php mudar.php
<?php
declare(strict_types=1);

require __DIR__ . '/vendor/autoload.php';

$pedidos = (new MongoDB\Client('mongodb://127.0.0.1:27017'))->getCollection('floricultura', 'pedidos');

$r = $pedidos->updateOne(
    ['_id' => 1043, 'pago' => false],
    ['$set' => ['pago' => true], '$push' => ['itens' => ['flor' => 'cravo', 'qtd' => 1]]],
);
echo $r->getModifiedCount(), " alterado\n";

$total = $pedidos->aggregate([
    ['$unwind' => '$itens'],
    ['$group' => ['_id' => '$itens.flor', 'qtd' => ['$sum' => '$itens.qtd']]],
    ['$sort' => ['qtd' => -1]],
]);

foreach ($total as $linha) {
    echo $linha['_id'], ': ', $linha['qtd'], "\n";
}
```

Rodando com `php mudar.php`:

```text saída
1 alterado
rosa: 15
lírio: 2
cravo: 1
```

`$set` troca um campo; `$push` acrescenta na lista. Só o que você pediu muda. Escreva esses nomes com **aspas simples**: entre aspas duplas, o PHP acha que são variáveis.

O `aggregate` é a soma por etapas: separa os itens, agrupa por flor, ordena.

## Quando usar

| Combina | Não combina |
| --- | --- |
| Fichas bem diferentes entre si | Dinheiro, com muitas ligações |
| Lê-se quase sempre a ficha inteira | Relatórios que cruzam tudo |
| O formato muda toda semana | Regras de integridade fortes |
| Volume muito grande, em vários servidores | Loja pequena |

:::nota
PostgreSQL e MySQL também guardam JSON em uma coluna. Para “uma parte da ficha varia”, isso costuma bastar, sem um segundo banco.
:::

## Repetir ou apontar?

O pedido guarda **o nome** do cliente ou só o número? Se a Marta mudar de nome, os pedidos antigos devem mudar?

- **Repita** o que era verdade naquele momento: o preço pago, o endereço de entrega.
- **Aponte** para o que é um só e muda: o cadastro da cliente.

## Cuidados

:::perigo
Não passe `$_GET` direto para o filtro. Com `?nome[$ne]=x`, o PHP cria um **array**, e o filtro passa a significar outra coisa. Converta antes: `(string) $_GET['nome']`.
:::

- “Sem esquema” não quer dizer sem regra: a regra passa a ser do seu código. Converta em objeto na leitura.
- Campo buscado precisa de **índice**, como em qualquer banco.
- Uma lista que cresce sem fim dentro da ficha é problema: o limite de um documento é 16 MB.

## O que fica

- [ ] Sei por que escolhi documento, e não tabela.
- [ ] Os valores do visitante são convertidos antes do filtro.
- [ ] Um repositório esconde a coleção do resto do programa.
- [ ] Há índice no que eu busco.

> [!nao] No Laravel e no Doctrine
>
> Há um pacote oficial, `mongodb/laravel-mongodb`, que faz o Eloquent falar com ele. O Doctrine tem uma versão própria, o **ODM**.

> [!atencao] Lembre assim
>
> A ficha traz tudo junto. A planilha soma melhor. Escolha pela pergunta que mais fazem.
