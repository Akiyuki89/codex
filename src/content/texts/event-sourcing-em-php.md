> [!definicao]
>
> **Event sourcing** é guardar a sequência de eventos como a verdade do sistema. O estado atual não é gravado: é **calculado**, aplicando os eventos do primeiro ao último.

> [!analogia] O extrato do banco
>
> O banco não guarda só “saldo: R$ 312”. Guarda cada depósito e cada saque, e o saldo é a **conta** disso tudo. Lançaram um valor errado? Ninguém passa corretivo no extrato: faz-se um estorno, e as duas linhas ficam. Com ele, dá para saber o saldo de qualquer dia.

```animacao
extrato-do-banco-php
```

## A tabela comum esquece

`rosas: 28`. Por que não 40? Venderam doze? Estragaram? Alguém contou errado? O `UPDATE` apagou a resposta.

## Só fatos

```php src/Balde.php
<?php

enum Fato: string
{
    case Chegaram = 'chegaram';
    case Sairam = 'saíram';
    case Estragaram = 'estragaram';
}

final class Balde
{
    private(set) int $tem = 0;
    private(set) int $quebra = 0;
    private(set) int $versao = 0;

    /** @var list<array{Fato, int}> */
    private(set) array $novos = [];

    /** @param iterable<array{Fato, int}> $historia */
    public static function de(iterable $historia): self
    {
        $balde = new self();
        foreach ($historia as [$fato, $quantas]) {
            $balde->aplicar($fato, $quantas);
            $balde->versao++;
        }

        return $balde;
    }

    /** Aqui há regra. Pode recusar. */
    public function tirar(int $quantas): void
    {
        if ($quantas > $this->tem) {
            throw new DomainException("Há {$this->tem}, e pediram $quantas.");
        }

        $this->anotar(Fato::Sairam, $quantas);
    }

    public function receber(int $quantas): void
    {
        $this->anotar(Fato::Chegaram, $quantas);
    }

    public function jogarFora(int $quantas): void
    {
        $this->anotar(Fato::Estragaram, $quantas);
    }

    private function anotar(Fato $fato, int $quantas): void
    {
        $this->aplicar($fato, $quantas);
        $this->novos[] = [$fato, $quantas];
    }

    /** Aqui não há regra: já aconteceu. */
    private function aplicar(Fato $fato, int $quantas): void
    {
        $this->tem += $fato === Fato::Chegaram ? $quantas : -$quantas;
        $this->quebra += $fato === Fato::Estragaram ? $quantas : 0;
    }
}
```

A divisão é o coração da técnica. `tirar` **decide** e pode dizer não. `aplicar` só **obedece**: o fato é passado, e recusar o passado não faz sentido.

## Gravar e reler

```php src/Livro.php
<?php

final readonly class Livro
{
    public function __construct(private PDO $pdo)
    {
        $pdo->exec('CREATE TABLE fatos (balde TEXT, versao INTEGER, fato TEXT, quantas INTEGER, em TEXT, PRIMARY KEY (balde, versao))');
    }

    public function abrir(string $balde, string $ate = '9999'): Balde
    {
        $busca = $this->pdo->prepare('SELECT fato, quantas FROM fatos WHERE balde = ? AND em <= ? ORDER BY versao');
        $busca->execute([$balde, $ate]);

        return Balde::de(array_map(fn (array $l): array => [Fato::from($l[0]), $l[1]], $busca->fetchAll(PDO::FETCH_NUM)));
    }

    public function fechar(string $nome, Balde $balde, string $em): void
    {
        $versao = $balde->versao;
        $grava = $this->pdo->prepare('INSERT INTO fatos VALUES (?, ?, ?, ?, ?)');
        foreach ($balde->novos as [$fato, $quantas]) {
            $grava->execute([$nome, ++$versao, $fato->value, $quantas, $em]);
        }
    }
}
```

Só `INSERT`. E a chave `(balde, versao)` resolve de graça dois atendentes ao mesmo tempo: os dois tentam gravar a versão 5, e o segundo é recusado.

```php semana.php
<?php

require 'src/Balde.php';
require 'src/Livro.php';

$livro = new Livro(new PDO('sqlite::memory:'));

foreach ([
    ['2027-05-03', fn (Balde $b) => $b->receber(40)],
    ['2027-05-04', fn (Balde $b) => $b->tirar(12)],
    ['2027-05-06', fn (Balde $b) => $b->jogarFora(5)],
    ['2027-05-07', fn (Balde $b) => $b->tirar(30)],
] as [$dia, $fazer]) {
    $balde = $livro->abrir('rosa');
    try {
        $fazer($balde);
        $livro->fechar('rosa', $balde, $dia);
    } catch (DomainException $e) {
        echo "$dia recusado: {$e->getMessage()}\n";
    }
}

$hoje = $livro->abrir('rosa');
echo "hoje: {$hoje->tem} rosas, {$hoje->quebra} de quebra, em {$hoje->versao} fatos\n";
echo 'na terça, dia 4: ', $livro->abrir('rosa', '2027-05-04')->tem, "\n";
```

Rodando com `php semana.php`:

```text saída
2027-05-07 recusado: Há 23, e pediram 30.
hoje: 23 rosas, 5 de quebra, em 3 fatos
na terça, dia 4: 28
```

A última linha é o que uma tabela comum não responde. E uma pergunta que ninguém tinha feito, “quanto perdemos por mês?”, já está respondida desde o primeiro dia.

## O preço

- **Listas** ficam difíceis: “baldes com menos de dez” exigiria somar todos. Você precisará de projeções, e do CQRS.
- **Mudar um evento** antigo: os de 2027 estarão lá em 2032, no formato de 2027. Cada mudança pede uma versão, ou um conversor na leitura.
- **Muitos fatos**: com cem mil, reler demora. Grava-se um retrato de tempos em tempos.
- **Privacidade**: a lei dá à pessoa o direito de pedir a eliminação de dados, e o livro não apaga. Guarde dados pessoais **fora** dos eventos, só com um código.
- **O time** precisa aprender a pensar assim. É a parte mais cara.

## Quando vale

Onde a **história** é o negócio: contas, estoque com auditoria, apostas, seguros. Em um cadastro de clientes, não.

Antes disso, veja se um meio-termo resolve: a tabela normal **mais** uma tabela de histórico, gravada na mesma transação. Dá para auditar, e nada se complica.

## Bibliotecas

`eventsauce/eventsauce`, independente de framework, e `spatie/laravel-event-sourcing`. Cuidam da gravação, da conversão de versões e das projeções. Escreva um pequeno à mão, como este, para entender, e use uma delas de verdade.

## O que fica

- [ ] A história é importante para o negócio, e sei dizer por quê.
- [ ] Decidir e aplicar estão separados.
- [ ] Não há dado pessoal nos eventos.
- [ ] Só uma parte do sistema é assim.

> [!nao] É o mesmo que guardar um log?
>
> Não. O log é um acessório: se sumir, o sistema continua. Aqui, os eventos **são** os dados. Se sumirem, não há mais nada.

> [!atencao] Lembre assim
>
> O extrato é a verdade. O saldo é só a conta.
