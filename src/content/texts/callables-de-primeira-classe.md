> [!definicao]
>
> Escrever `nome(...)`, com três pontos dentro dos parênteses, pega a **própria função** como um valor, em vez de executá-la.

> [!analogia] O cartão do prestador
>
> Você pode **chamar** o encanador: ele vem, conserta e cobra. Ou pode dar à vizinha o **cartão** dele, e ela chama quando precisar. Entregar o cartão não conserta cano nenhum. `consertar()` é a visita. `consertar(...)` é o cartão.

```animacao
cartao-do-prestador-php
```

## Entregar, sem chamar

```php cartao.php
<?php
declare(strict_types=1);

$nomes = ['  Marta ', 'João  '];

$limpos = array_map(trim(...), $nomes);
echo json_encode($limpos, JSON_UNESCAPED_UNICODE), "\n";

function preco(string $flor): int
{
    return ['rosa' => 5, 'lírio' => 8][$flor];
}

echo array_sum(array_map(preco(...), ['rosa', 'lírio', 'rosa'])), "\n";
```

Rodando com `php cartao.php`:

```text saída
["Marta","João"]
18
```

`trim(...)` não limpou nada na hora. Ele entregou a função ao `array_map`, que a chamou para cada nome.

## Compare as três formas

| Escrita | Vantagem ou problema |
| --- | --- |
| `array_map('trim', $nomes)` | Nome em texto: um erro de digitação só aparece ao rodar |
| `array_map(fn ($n) => trim($n), $nomes)` | Funciona, com letras a mais |
| `array_map(trim(...), $nomes)` | O editor confere, acha os usos e renomeia |

Se a sua `fn` só repassa o que recebeu, troque pelos três pontos.

## Métodos também

```php metodos.php
<?php
declare(strict_types=1);

final class Tabela
{
    public function __construct(private array $precos) {}

    public function preco(string $flor): int
    {
        return $this->precos[$flor];
    }

    public static function emReais(int $valor): string
    {
        return "R$ $valor";
    }
}

$tabela = new Tabela(['rosa' => 5, 'lírio' => 8]);

$precos = array_map($tabela->preco(...), ['rosa', 'lírio']);
echo implode(', ', array_map(Tabela::emReais(...), $precos)), "\n";
```

Rodando com `php metodos.php`:

```text saída
R$ 5, R$ 8
```

Não se preocupe com `class` agora. O que importa: `$tabela->preco(...)` leva o objeto junto. Em código antigo, isso se escrevia `[$tabela, 'preco']`.

## Guardar opções em um array

```php opcoes.php
<?php
declare(strict_types=1);

$formatos = [
    'maiúsculas' => mb_strtoupper(...),
    'invertido' => strrev(...),
    'tamanho' => mb_strlen(...),
];

foreach ($formatos as $nome => $formatar) {
    echo "$nome: ", $formatar('rosa'), "\n";
}
```

Rodando com `php opcoes.php`:

```text saída
maiúsculas: ROSA
invertido: asor
tamanho: 4
```

Uma tabela de funções substitui bem um `switch` que cresce toda semana.

- [ ] Nenhuma função minha é passada como texto entre aspas
- [ ] Sei a diferença entre `f()` e `f(...)`

> [!nao] É uma Closure
>
> `var_dump(trim(...))` mostra um objeto `Closure`. Por isso ela cabe em qualquer lugar que aceite uma função anônima.

> [!atencao] Função que olha quantos argumentos recebe
>
> `array_filter` com a opção de receber valor **e** chave passa dois. Se a sua função só aceita um, o resultado surpreende. Nesse caso, escreva a `fn` e diga o que vai para onde.
