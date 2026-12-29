> [!definicao]
>
> Uma **classe anônima** é escrita no mesmo lugar em que se cria o objeto, sem receber nome. É usada ali e em nenhum outro lugar.

> [!analogia] O calço da mesa
>
> A mesa está balançando. O Téo dobra um pedaço de papelão e põe debaixo do pé. Resolveu. Ninguém dá nome àquele calço, nem guarda o molde, nem põe no catálogo. Agora, se **toda** mesa da loja balança, alguém devia mandar fazer um calço de verdade.

```animacao
calco-da-mesa-php
```

## Um dublê para o teste

```php dubles.php
<?php
declare(strict_types=1);

interface Relogio
{
    public function hora(): int;
}

function saudacao(Relogio $relogio): string
{
    return match (true) {
        $relogio->hora() < 12 => 'Bom dia',
        $relogio->hora() < 18 => 'Boa tarde',
        default => 'Boa noite',
    };
}

foreach ([9, 12, 20] as $hora) {
    $relogio = new class ($hora) implements Relogio {
        public function __construct(private int $hora) {}

        public function hora(): int
        {
            return $this->hora;
        }
    };

    echo $hora, 'h: ', saudacao($relogio), "\n";
}
```

Rodando com `php dubles.php`:

```text saída
9h: Bom dia
12h: Boa tarde
20h: Boa noite
```

Os parênteses depois de `class` são os argumentos do construtor. Para conferir as três saudações, ninguém esperou anoitecer.

## O que ela pode

Tudo o que uma classe comum pode: propriedades, métodos, `implements`, `extends`, `use` de traits. Desde o PHP 8.3, também `readonly`: `new readonly class (...)`.

Ela **não** enxerga as variáveis em volta. O que precisar, entra pelos parênteses.

## Função, anônima ou com nome?

| Situação | Use |
| --- | --- |
| Uma ação só | Função de seta |
| Alguém pede uma **interface**, só aqui | Classe anônima |
| Aparece em dois arquivos | Classe com nome |
| Precisa ser guardada em sessão ou fila | Classe com nome: a anônima não pode ser serializada |

## O nome estranho

```php nome.php
<?php

interface Relogio {}

$r = new class implements Relogio {};

echo str_contains($r::class, '@anonymous') ? "tem @anonymous no nome\n" : '';
var_dump($r instanceof Relogio);
```

Rodando com `php nome.php`:

```text saída
tem @anonymous no nome
bool(true)
```

O PHP inventa um nome interno, com o arquivo e a linha. Você o verá em mensagens de erro. Para saber o que o objeto é, pergunte pela interface.

- [ ] Ela aparece em um lugar só
- [ ] Cabe na tela sem rolar

> [!nao] Onde você já viu
>
> As *migrations* do Laravel são `return new class extends Migration { ... }`. Assim, dois arquivos nunca brigam pelo mesmo nome.

> [!atencao] Regra da loja sem nome
>
> Uma classe anônima de sessenta linhas calculando imposto, no meio de uma página. Ninguém acha, ninguém testa e ninguém reaproveita.
