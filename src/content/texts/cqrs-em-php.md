> [!definicao]
>
> **CQRS**, *command query responsibility segregation*, é usar modelos diferentes para **mudar** dados (comandos) e para **ler** (consultas). Quem muda se preocupa com regras. Quem lê, com a tela e a velocidade.

> [!analogia] A cozinha e o cardápio na parede
>
> Para preparar um prato, o chef usa a despensa, a balança e a receita. Para escolher, o cliente olha o **cardápio na parede**: nome, foto, preço. Ninguém entrega ao cliente a chave da despensa para ele saber o que tem. E, quando acaba o lírio, alguém vai lá e risca o cardápio, um minuto depois.

```animacao
cozinha-e-cardapio-php
```

## O problema

A tela “encomendas do dia” mostra número, cliente, bairro, quantas flores e o total. Pelo caminho das entidades: carregar cinquenta pedidos com itens, montar objetos, buscar cinquenta clientes, somar em PHP. Tudo isso para mostrar cinco colunas, sem mudar nada.

## Passo 1: duas classes

```php src/EncomendasDoDia.php
<?php

final readonly class LinhaDoDia
{
    public function __construct(
        public int $numero,
        public string $cliente,
        public string $bairro,
        public int $flores,
        public int $centavos,
    ) {}
}

/** Só lê. Nenhuma entidade, nenhuma regra. */
final readonly class EncomendasDoDia
{
    public function __construct(private PDO $pdo) {}

    /** @return list<LinhaDoDia> */
    public function __invoke(DateTimeImmutable $dia): array
    {
        $busca = $this->pdo->prepare(<<<'SQL'
            SELECT p.numero, c.nome AS cliente, c.bairro,
                   SUM(i.quantidade) AS flores, SUM(i.quantidade * i.centavos) AS centavos
            FROM pedidos p
            JOIN clientes c ON c.id = p.cliente
            JOIN itens i ON i.pedido = p.numero
            WHERE p.entrega = ? AND p.situacao = 'aberto'
            GROUP BY p.numero, c.nome, c.bairro
            ORDER BY c.bairro, p.numero
            SQL);
        $busca->execute([$dia->format('Y-m-d')]);

        return array_map(fn (array $l): LinhaDoDia => new LinhaDoDia(...$l), $busca->fetchAll(PDO::FETCH_ASSOC));
    }
}
```

```php ver.php
<?php

require 'src/EncomendasDoDia.php';

foreach ((new EncomendasDoDia(require 'banco.php'))(new DateTimeImmutable('2027-05-09')) as $l) {
    printf("%d  %s %s %2d flores  R$ %s\n", $l->numero, mb_str_pad($l->cliente, 6), mb_str_pad($l->bairro, 7), $l->flores, number_format($l->centavos / 100, 2, ',', '.'));
}
```

Rodando com `php ver.php`:

```text saída
42  Marta  Centro  13 flores  R$ 78,00
43  João   Lapa     6 flores  R$ 33,00
```

Uma consulta, feita para esta tela. A escrita continua com `Pedido`, regras e repositório. **Isto já é CQRS**, e para a maioria dos sistemas basta.

O repositório agradece: não precisa mais de `buscarPorDiaComClienteOrdenadoPorBairro`.

## Passo 2: uma tabela pronta

Quando a consulta fica pesada, prepara-se o resultado antes. Cada evento atualiza uma tabela feita só para a tela. Esse processo se chama **projeção**:

```php projecao.php
<?php

$pdo = new PDO('sqlite::memory:');
$pdo->exec('CREATE TABLE resumo_do_dia (dia TEXT PRIMARY KEY, encomendas INTEGER, centavos INTEGER)');

$aoFazer = $pdo->prepare('INSERT INTO resumo_do_dia VALUES (:dia, 1, :c)
    ON CONFLICT (dia) DO UPDATE SET encomendas = encomendas + 1, centavos = centavos + excluded.centavos');
$aoCancelar = $pdo->prepare('UPDATE resumo_do_dia SET encomendas = encomendas - 1, centavos = centavos - :c WHERE dia = :dia');

$fatos = [
    ['feita', '2027-05-09', 7800],
    ['feita', '2027-05-09', 3300],
    ['feita', '2027-05-10', 2000],
    ['cancelada', '2027-05-09', 3300],
];

foreach ($fatos as [$que, $dia, $centavos]) {
    ($que === 'feita' ? $aoFazer : $aoCancelar)->execute(['dia' => $dia, 'c' => $centavos]);
}

foreach ($pdo->query('SELECT * FROM resumo_do_dia', PDO::FETCH_NUM) as $linha) {
    echo implode(' | ', $linha), "\n";
}
```

Rodando com `php projecao.php`:

```text saída
2027-05-09 | 1 | 7800
2027-05-10 | 1 | 2000
```

A tela do Nino lê uma linha em vez de somar um ano de vendas.

## O atraso

Se a projeção roda por fila, há um instante em que o pedido foi feito e o painel não sabe. É a **consistência eventual**. Quase sempre é aceitável, com cuidados:

- Depois de gravar, mostre à pessoa o que **ela** acabou de fazer, sem reler da projeção.
- Escreva na tela “atualizado há 1 minuto”.
- Tenha um comando que apaga e **reconstrói** a projeção do zero. Um dia ela vai errar.
- O mesmo evento pode chegar duas vezes: a soma acima contaria em dobro. Guarde os já aplicados.

## Passo 3: outro banco

A leitura vai para um Elasticsearch, um Redis, uma réplica. Ganha-se velocidade e perde-se simplicidade: dois lugares para cuidar, e o atraso agora é garantido. Só com um motivo **medido**.

## O que CQRS não é

- Não exige *event sourcing*. Andam juntos em palestras, e são independentes.
- Não exige barramento de comandos nem filas.
- Não vale para tudo: em um cadastro, ler e gravar o mesmo formato é ótimo.

## O que fica

- [ ] As telas de lista têm consultas próprias.
- [ ] As consultas nunca mudam nada.
- [ ] Se há projeção, há um comando que a refaz.
- [ ] Medi antes de criar uma segunda tabela.

> [!nao] O caso de uso pode devolver um valor?
>
> Os mais rígidos dizem que comando não devolve nada. Devolver o número do pedido criado é prático e não faz mal a ninguém. O que se evita é uma **consulta** que muda dados.

> [!atencao] Lembre assim
>
> Cozinha é cozinha. O cliente lê o cardápio.
