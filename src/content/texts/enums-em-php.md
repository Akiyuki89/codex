> [!definicao]
>
> Um **enum** é um tipo que só aceita uma lista fechada de valores. Se a situação é aberto, pago ou enviado, não existe “pgao”.

> [!analogia] O botão de velocidades
>
> O ventilador da estufa tem um botão com quatro posições: 0, 1, 2 e 3. Ele **não para** entre a 1 e a 2, e não há 7. Ninguém precisa escrever “favor não pôr no 7”. Se o controle fosse um papelzinho em que se escreve a velocidade, um dia alguém escreveria “forte”.

```animacao
botao-de-velocidades-php
```

## Texto solto

```php
if ($pedido->situacao === 'pgao') { ... }
```

Nenhum erro. A condição nunca é verdade, e ninguém sabe por quê.

## Os casos

```php situacao.php
<?php
declare(strict_types=1);

enum Situacao: string
{
    case Aberto = 'aberto';
    case Pago = 'pago';
    case Enviado = 'enviado';

    public function rotulo(): string
    {
        return match ($this) {
            self::Aberto => 'Aguardando pagamento',
            self::Pago => 'Separando as flores',
            self::Enviado => 'A caminho',
        };
    }

    public function podeCancelar(): bool
    {
        return $this !== self::Enviado;
    }
}

function mostrar(Situacao $s): string
{
    return $s->rotulo() . ($s->podeCancelar() ? ' (dá para cancelar)' : '');
}

echo mostrar(Situacao::Pago), "\n";
echo mostrar(Situacao::Enviado), "\n";

try {
    mostrar('pago');
} catch (TypeError $erro) {
    echo mb_strimwidth($erro->getMessage(), 0, 72, '...'), "\n";
}
```

Rodando com `php situacao.php`:

```text saída
Separando as flores (dá para cancelar)
A caminho
mostrar(): Argument #1 ($s) must be of type Situacao, string given, c...
```

As regras de cada situação moram **com ela**. E o texto `'pago'` foi recusado: só entra um `Situacao`.

## Do banco e do formulário

O que vem de fora é texto. O valor escrito em cada caso faz a ponte:

```php converte.php
<?php
declare(strict_types=1);

enum Situacao: string
{
    case Aberto = 'aberto';
    case Pago = 'pago';
}

$s = Situacao::from('pago');
echo $s->name, ' ', $s->value, "\n";

var_dump(Situacao::tryFrom('banana'));

try {
    Situacao::from('banana');
} catch (ValueError $erro) {
    echo $erro->getMessage(), "\n";
}

echo implode(', ', array_column(Situacao::cases(), 'value')), "\n";
echo json_encode(['situacao' => $s]), "\n";
```

Rodando com `php converte.php`:

```text saída
Pago pago
NULL
"banana" is not a valid backing value for enum Situacao
aberto, pago
{"situacao":"pago"}
```

| Método | Se não existe |
| --- | --- |
| `from('x')` | Lança um erro. Use para o que veio do **banco** |
| `tryFrom('x')` | Devolve `null`. Use para o que veio de **gente** |
| `cases()` | A lista de todos, boa para montar um `<select>` |

Um enum sem valor (`case Aberto;`) também existe. Serve quando nada precisa sair do programa.

## O match esquecido

Entrou um caso novo, `Devolvido`, e o `rotulo()` não sabe dele: ao rodar, `UnhandledMatchError`. Com o PHPStan, você descobre **antes**. Por isso não ponha `default` em um `match` de enum: ele esconderia o esquecimento.

- [ ] Toda lista fechada de opções é um enum
- [ ] Do visitante, `tryFrom`; do banco, `from`

> [!nao] Comparar
>
> Cada caso é **um** objeto só, e por isso `===` funciona sempre. Não dá para criar outro com `new`.

> [!atencao] Listas que mudam sem programador
>
> Tipos de flor, bairros, categorias: se o Seu Nino cadastra na tela, é uma **tabela** no banco. Enum é para o que muda junto com o código.
