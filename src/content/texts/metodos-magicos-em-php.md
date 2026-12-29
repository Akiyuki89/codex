> [!definicao]
>
> **Métodos mágicos** têm nomes reservados, que começam com `__`. O PHP os executa sozinho quando algo acontece: criar, clonar, virar texto, acessar o que não existe.

> [!analogia] A campainha da porta
>
> Ninguém **aperta** a campainha da floricultura: há um sensor. A porta abre, e ela toca. É muito prático. Agora ponha sensor na gaveta, na torneira, no banco e na janela. Um dia algo apita, e ninguém sabe o que foi. Automático é bom quando todos sabem **o que** dispara.

```animacao
campainha-automatica-php
```

## Os dois mais úteis

```php uteis.php
<?php
declare(strict_types=1);

final readonly class Cep
{
    public function __construct(private string $numeros) {}

    public function __toString(): string
    {
        return substr($this->numeros, 0, 5) . '-' . substr($this->numeros, 5);
    }
}

final readonly class ComDesconto
{
    public function __construct(private int $porCento) {}

    public function __invoke(int $centavos): int
    {
        return intdiv($centavos * (100 - $this->porCento), 100);
    }
}

echo 'Entregar em ', new Cep('11060002'), "\n";

$dezPorCento = new ComDesconto(10);
echo $dezPorCento(8000), ' ', implode(' ', array_map($dezPorCento, [500, 800])), "\n";
```

Rodando com `php uteis.php`:

```text saída
Entregar em 11060-002
7200 450 720
```

- `__toString` roda quando o objeto aparece onde se espera um texto
- `__invoke` deixa chamar o objeto com parênteses. É uma função que **guarda configuração**, e serve em qualquer lugar que aceite um `callable`

## A lista

| Método | Quando roda |
| --- | --- |
| `__construct` | No `new` |
| `__clone` | Depois do `clone` |
| `__toString` | Ao virar texto |
| `__invoke` | Ao ser chamado como função |
| `__get`, `__set` | Ao acessar propriedade que não existe ou é fechada |
| `__call`, `__callStatic` | Ao chamar método que não existe |
| `__serialize`, `__unserialize` | Ao ser guardado e recuperado |
| `__debugInfo` | No `var_dump`. Bom para esconder senhas |

## Os que escondem

```php esconde.php
<?php
declare(strict_types=1);

final class Magico
{
    private array $dados = ['cliente' => 'Marta'];

    public function __get(string $nome): mixed
    {
        return $this->dados[$nome] ?? null;
    }
}

$pedido = new Magico();
var_dump($pedido->cliente);
var_dump($pedido->clinete);
```

Rodando com `php esconde.php`:

```text saída
string(5) "Marta"
NULL
```

O erro de digitação devolveu `null`, **sem aviso nenhum**. O editor não completa os nomes, e o PHPStan não confere. Você voltou ao array, com mais trabalho.

Para uma propriedade calculada, use um [property hook](/conceitos/property-hooks-em-php). Ele tem nome e tipo.

## Por que os frameworks usam tanto

No Laravel, `$cliente->nome` vem de uma coluna do banco, por `__get`. `Cliente::where(...)` passa por `__callStatic`. É o que torna tudo tão curto de escrever, e tão misterioso quando dá errado. Quem usa instala um complemento que **conta** ao editor o que existe.

- [ ] Uso `__toString` e `__invoke` com um motivo claro
- [ ] Não escrevi `__get` para economizar declarações

> [!nao] `__toString` é para gente?
>
> Serve bem a valores com **um** formato óbvio, como CEP ou dinheiro. Um `Cliente` pode virar nome, e-mail ou linha de relatório: aí prefira um método com nome.

> [!atencao] `__call` que engole tudo
>
> Um método que aceita qualquer nome e não faz nada quando não conhece. `$loja->envair()` passa em silêncio. Se usar, lance `BadMethodCallException` no fim.
