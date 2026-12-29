> [!definicao]
>
> **Outbox**, ou caixa de saída, é uma tabela onde você grava as mensagens a enviar, na **mesma transação** do dado que mudou. Um processo separado, o **carteiro**, lê essa tabela e publica na fila.

> [!analogia] A bandeja de saída do escritório
>
> A secretária não corre ao correio a cada carta. Ela assina o contrato e põe a carta na **bandeja**, na mesma hora e na mesma mesa. O contínuo passa de tempos em tempos e leva tudo. Se ele faltar hoje, as cartas esperam. Se ficar em dúvida sobre ter levado uma, leva de novo, e quem recebe nota que é cópia.

```animacao
bandeja-de-saida-php
```

## O problema dos dois lugares

```php
$this->pedidos->guardar($pedido);      // banco
$this->fila->publicar($evento);        // RabbitMQ
```

Caiu entre as duas linhas: o pedido existe, e ninguém é avisado. Inverter piora: avisa-se de um pedido que não existe. Não há ordem certa, porque são dois sistemas.

## Um lugar só

```sql banco.sql
CREATE TABLE pedidos (
    numero   integer PRIMARY KEY,
    situacao text NOT NULL
);

CREATE TABLE caixa_de_saida (
    id         bigserial PRIMARY KEY,
    tipo       text NOT NULL,
    corpo      jsonb NOT NULL,
    criada_em  timestamptz NOT NULL DEFAULT now(),
    enviada_em timestamptz
);

CREATE INDEX por_enviar ON caixa_de_saida (id) WHERE enviada_em IS NULL;
```

```php src/banco.php
<?php

function banco(): PDO
{
    $pdo = new PDO(getenv('BANCO'), getenv('USUARIO'), getenv('SENHA'));
    $pdo->exec('SET search_path TO nino_outbox');

    return $pdo;
}

function fazerPedido(PDO $pdo, int $numero, bool $cair = false): void
{
    $pdo->beginTransaction();
    $pdo->prepare('INSERT INTO pedidos VALUES (?, ?)')->execute([$numero, 'aberto']);
    $pdo->prepare('INSERT INTO caixa_de_saida (tipo, corpo) VALUES (?, ?)')
        ->execute(['pedido.feito', json_encode(['numero' => $numero])]);

    if ($cair) {
        throw new RuntimeException('faltou luz');
    }

    $pdo->commit();
}
```

O pedido e o recado são duas linhas da mesma transação. Ou as duas ficam, ou nenhuma.

## O carteiro

```php src/carteiro.php
<?php

/** @param callable(int, string): void $publicar */
function passar(PDO $pdo, callable $publicar, int $lote = 50): int
{
    $pdo->beginTransaction();

    $cartas = $pdo->query("SELECT id, corpo FROM caixa_de_saida
        WHERE enviada_em IS NULL ORDER BY id LIMIT $lote FOR UPDATE SKIP LOCKED")->fetchAll(PDO::FETCH_OBJ);

    foreach ($cartas as $carta) {
        $publicar($carta->id, $carta->corpo);
        $pdo->prepare('UPDATE caixa_de_saida SET enviada_em = now() WHERE id = ?')->execute([$carta->id]);
    }

    $pdo->commit();

    return count($cartas);
}
```

`FOR UPDATE SKIP LOCKED` permite dois carteiros: cada um pula as cartas que o outro já pegou, em vez de esperar.

```php dia.php
<?php

require 'src/banco.php';
require 'src/carteiro.php';

fazerPedido(banco(), 42);
fazerPedido(banco(), 43);

try {
    fazerPedido(banco(), 44, cair: true);
} catch (RuntimeException $e) {
    echo "pedido 44: {$e->getMessage()}\n";
}

echo 'na bandeja: ', banco()->query('SELECT COUNT(*) FROM caixa_de_saida WHERE enviada_em IS NULL')->fetchColumn(), "\n";

$vistas = [];
$consumidor = function (int $id, string $corpo) use (&$vistas): void {
    echo "  chegou a carta $id", isset($vistas[$id]) ? ', repetida: ignoro' : " $corpo", "\n";
    $vistas[$id] = true;
};

echo "primeira volta\n";
try {
    passar(banco(), function (int $id, string $corpo) use ($consumidor): void {
        $consumidor($id, $corpo);
        if ($id === 2) {
            throw new RuntimeException('o carteiro caiu antes de anotar');
        }
    });
} catch (RuntimeException $e) {
    echo "  {$e->getMessage()}\n";
    unset($e);                        // solta a conexão, como se o processo morresse
}

echo "segunda volta\n";
passar(banco(), $consumidor);
echo 'terceira volta: ', passar(banco(), $consumidor), " cartas\n";
```

```bash saída
pedido 44: faltou luz
na bandeja: 2
primeira volta
  chegou a carta 1 {"numero": 42}
  chegou a carta 2 {"numero": 43}
  o carteiro caiu antes de anotar
segunda volta
  chegou a carta 1, repetida: ignoro
  chegou a carta 2, repetida: ignoro
terceira volta: 0 cartas
```

O pedido 44 não deixou nem linha nem carta. E o carteiro caiu depois de entregar e antes de anotar: as duas foram entregues **de novo**. Nada se perdeu, e o consumidor ignorou as repetidas pelo número.

## Pelo menos uma vez

Não dá para eliminar a repetição. Entre publicar e anotar, sempre há um instante. A escolha é entre perder às vezes e repetir às vezes, e repetir tem conserto: o consumidor guarda o `id` já processado, na **mesma transação** do trabalho dele. Essa tabela é a **inbox**, a caixa de entrada.

## Rodar

Um processo ligado, com supervisor, que passa a cada segundo:

```php
while (! $parar) {
    passar($pdo, $publicar) > 0 || sleep(1);
}
```

Achou cartas? Passa de novo, sem dormir. O PostgreSQL ainda oferece `LISTEN`/`NOTIFY`, para acordar o carteiro na hora.

## Cuidar da bandeja

- Apague as enviadas há mais de alguns dias, ou a tabela cresce sem fim.
- Vigie a **idade** da carta mais antiga por enviar. Se passar de um minuto, o carteiro parou.
- Com um só carteiro, a ordem de criação quase sempre é mantida. Com vários, não conte com ela.

## Já pronto

- **Symfony**: use o transporte `doctrine://default` do Messenger. A mensagem vai para uma tabela do seu banco, na mesma transação. É um outbox sem escrever nada.
- **Laravel**: a fila `database`, na mesma conexão, faz o mesmo papel, com `after_commit` em `false`.
- **Debezium** lê o registro interno do banco e publica no Kafka, sem laço nenhum. Vale em volume alto.

## Quando não precisa

Se perder o aviso é aceitável, como um contador de visitas, publique direto. Se tudo mora no mesmo banco, não há dois lugares, e basta a transação.

## O que fica

- [ ] O recado é gravado com o dado, e não depois.
- [ ] O consumidor aguenta o repetido.
- [ ] Há alerta para carta velha na bandeja.
- [ ] As enviadas são apagadas.

> [!nao] E se a fila estiver fora do ar?
>
> As cartas se acumulam na tabela, e a loja continua vendendo. Quando ela volta, saem todas. É um dos melhores efeitos do padrão.

> [!atencao] Lembre assim
>
> Assinou, pôs na bandeja. O contínuo que corra.
