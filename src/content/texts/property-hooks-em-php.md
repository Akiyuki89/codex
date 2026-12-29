> [!definicao]
>
> Um **property hook** é um trecho de código preso a uma propriedade. Ele entra em ação quando alguém a lê (`get`) ou escreve nela (`set`).

> [!analogia] A caixa d'água com boia
>
> Você abre a torneira e sai água. Não sabe que, lá em cima, uma **boia** fechou o registro quando encheu, e abriu quando baixou. Ninguém teve de aprender um jeito novo de usar a torneira. O cuidado fica **dentro** da caixa. O hook é a boia: por fora, uma propriedade como as outras.

```animacao
caixa-dagua-com-boia-php
```

## Conferir ao escrever

```php produto.php
<?php
declare(strict_types=1);

final class Produto
{
    public string $nome {
        set (string $valor) {
            $valor = trim($valor);
            if ($valor === '') {
                throw new InvalidArgumentException('o nome não pode ser vazio');
            }
            $this->nome = $valor;
        }
    }

    public int $centavos {
        set => $value >= 0 ? $value : throw new InvalidArgumentException('preço negativo');
    }

    public string $etiqueta {
        get => sprintf('%s: R$ %s', $this->nome, number_format($this->centavos / 100, 2, ',', '.'));
    }

    public function __construct(string $nome, int $centavos)
    {
        $this->nome = $nome;
        $this->centavos = $centavos;
    }
}

$rosa = new Produto('  Rosa ', 550);
echo $rosa->etiqueta, "\n";

$rosa->centavos = 700;
echo $rosa->etiqueta, "\n";

try {
    $rosa->centavos = -1;
} catch (InvalidArgumentException $erro) {
    echo $erro->getMessage(), "\n";
}
```

Rodando com `php produto.php`:

```text saída
Rosa: R$ 5,50
Rosa: R$ 7,00
preço negativo
```

- `$nome` arruma e confere antes de guardar
- `$centavos` usa a forma curta: o que vem depois de `=>` é o que será guardado, e `$value` é o que chegou
- `$etiqueta` **não guarda nada**. É calculada a cada leitura, e por isso nunca fica desatualizada. Chama-se propriedade **virtual**

## Por que isso importa

Por vinte anos, a recomendação foi: “faça `getNome()` e `setNome()`, porque **talvez** um dia precise de uma regra”. O código se enchia de métodos que não faziam nada.

Agora você começa com `public string $nome`. No dia em que a regra aparecer, ela entra no hook, e quem usa `$produto->nome` **não muda uma linha**.

## Em interfaces

```php
interface TemEtiqueta
{
    public string $etiqueta { get; }
}
```

“Quem cumpre este contrato tem uma etiqueta que se pode **ler**.” Tanto faz se é guardada ou calculada.

## Escolha

| Situação | Use |
| --- | --- |
| Só guardar | Propriedade comum |
| Ler de fora, escrever por dentro | `private(set)` |
| Arrumar ou conferir um valor | Hook `set` |
| Juntar ou formatar outros | Hook `get` |
| Fazer algo com consequência | **Método** |

Ler `$pedido->total` parece barato e inofensivo. Se por trás houver uma ida ao banco, você enganou quem lê. Para isso, `buscarTotal()`.

- [ ] O hook cabe em poucas linhas
- [ ] Ler uma propriedade não muda nada

> [!nao] Não combina com `readonly`
>
> Uma propriedade com hooks não pode ser `readonly`. Se só há `get`, ela já não pode ser escrita.

> [!atencao] `$this->nome` dentro de outro método
>
> Também passa pelo hook. Só dentro do **próprio** hook é que ela toca no valor guardado.
