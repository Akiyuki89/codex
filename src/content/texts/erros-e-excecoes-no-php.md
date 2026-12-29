> [!definicao]
>
> Um **erro** é o PHP dizendo que algo não saiu como o esperado. Uma **exceção** é um objeto que descreve o problema e **interrompe** o caminho normal, até que alguém o trate.

> [!analogia] O bilhete e o alarme
>
> Falta papel de embrulho. O ajudante deixa um **bilhete** no balcão e continua trabalhando. Talvez ninguém leia, e o próximo buquê sai enrolado em jornal. Já se há fumaça, toca o **alarme**: todo mundo larga o que faz até alguém resolver. Bilhete é o aviso. Alarme é a exceção.

```animacao
bilhete-e-alarme-php
```

## O aviso: segue em frente

```php aviso.php
<?php
$pedido = ['cliente' => 'Marta'];

$total = $pedido['total'] + 10;

echo "Total: $total\n";
```

Rodando com `php aviso.php`:

```text saída

Warning: Undefined array key "total" in /t/php-08/lab/erros-e-excecoes-no-php/aviso.php on line 4
Total: 10
```

O PHP avisou que não existe `total`. E **continuou**, usando nada no lugar. A Marta vai pagar 10 reais por um buquê de 90.

## A exceção: para tudo

```php excecao.php
<?php
declare(strict_types=1);

echo intdiv(100, 0), "\n";

echo "Nunca chega aqui\n";
```

Rodando com `php excecao.php`:

```text saída

Fatal error: Uncaught DivisionByZeroError: Division by zero in /t/php-08/lab/erros-e-excecoes-no-php/excecao.php:4
Stack trace:
#0 /t/php-08/lab/erros-e-excecoes-no-php/excecao.php(4): intdiv(100, 0)
#1 {main}
  thrown in /t/php-08/lab/erros-e-excecoes-no-php/excecao.php on line 4
```

`intdiv` é a divisão de inteiros. Dividir por zero não tem resposta, e o PHP **lançou** uma exceção. Como ninguém a tratou, o programa morreu. O texto diz três coisas: qual exceção, em que arquivo e linha, e o caminho até ali.

:::nota
Morrer parece pior que avisar. Quase sempre é o contrário. Um programa que para é visto e corrigido. Um que segue com o valor errado cobra a menos por meses.
:::

## Os tipos de aviso

| Nome | Quer dizer | Exemplo |
| --- | --- | --- |
| Deprecated | Funciona hoje, vai sair um dia | Recurso antigo |
| Notice | Detalhe estranho | Escrever em cano fechado |
| Warning | Algo falhou, e segui | Chave que não existe |
| Fatal error | Não dá para seguir | Exceção não tratada, memória esgotada |

Todos têm um número por trás, como `E_WARNING`. Você vai vê-los na configuração.

## A família das exceções

Tudo o que se pode lançar é um `Throwable` (“lançável”). Ele tem dois ramos:

```arvore
Throwable
├── Error (o código está errado)
│   ├── TypeError (tipo errado)
│   ├── ValueError (valor que não faz sentido)
│   └── DivisionByZeroError
└── Exception (algo do mundo deu errado)
    ├── RuntimeException
    ├── InvalidArgumentException
    ├── JsonException
    └── PDOException
```

```php familia.php
<?php
declare(strict_types=1);

$tentativas = [
    'tipo' => fn() => strlen(5),
    'função' => fn() => embrulhar(),
    'json' => fn() => json_decode('{', flags: JSON_THROW_ON_ERROR),
    'data' => fn() => new DateTimeImmutable('ontem de tarde'),
];

foreach ($tentativas as $nome => $acao) {
    try {
        $acao();
    } catch (Throwable $t) {
        $ramo = $t instanceof Error ? 'Error' : 'Exception';
        echo mb_str_pad($nome, 8), mb_str_pad($ramo, 10), $t::class, "\n";
    }
}
```

Rodando com `php familia.php`:

```text saída
tipo    Error     TypeError
função  Error     Error
json    Exception JsonException
data    Exception DateMalformedStringException
```

A diferença importa na hora de agir:

- **`Error`**: chamar função que não existe, passar tipo errado. A correção é **mudar o código**.
- **`Exception`**: o arquivo sumiu, o texto veio torto, o banco caiu. O código pode estar certo, e precisa **ter um plano**.

## Transformar aviso em exceção

O aviso que ninguém lê é perigoso. Muitos projetos o transformam em exceção, com quatro linhas no começo do programa:

```php severo.php
<?php
declare(strict_types=1);

set_error_handler(function (int $nivel, string $texto, string $arquivo, int $linha): never {
    throw new ErrorException($texto, 0, $nivel, $arquivo, $linha);
});

$pedido = ['cliente' => 'Marta'];

try {
    $total = $pedido['total'] + 10;
} catch (ErrorException $e) {
    echo 'Parou: ', $e->getMessage(), ' (linha ', $e->getLine(), ")\n";
}
```

Rodando com `php severo.php`:

```text saída
Parou: Undefined array key "total" (linha 11)
```

`never` diz que a função nunca volta: ela sempre lança. O Laravel e o Symfony já fazem isso por você, com alguns cuidados a mais.

## O arroba

```php
$conteudo = @file_get_contents('precos.txt');
```

O `@` na frente **esconde** o aviso. O arquivo pode não existir, e você nunca saberá por quê. Evite. Se precisar, confira o resultado (`=== false`) logo na linha seguinte.

## O que fica

- [ ] Leio a primeira linha da mensagem: tipo, texto, arquivo e linha.
- [ ] Trato aviso como defeito, e não como enfeite.
- [ ] Sei separar erro de código de problema do mundo.
- [ ] Não uso `@` para calar.

> [!nao] Nem sempre foi assim
>
> Até o PHP 5, quase tudo era aviso ou erro fatal que ninguém conseguia tratar. O PHP 7 trouxe o `Error`, e o 8 transformou muitos avisos em exceções. Por isso tutoriais antigos parecem descrever outra linguagem.

> [!atencao] Lembre assim
>
> Aviso é bilhete: o trabalho segue. Exceção é alarme: para até alguém cuidar.
