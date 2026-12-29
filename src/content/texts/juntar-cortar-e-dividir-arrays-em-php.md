> [!definicao]
>
> São as funções que mudam o **tamanho** de uma lista: unem duas, tiram uma fatia ou repartem em grupos.

> [!analogia] A bobina de fita
>
> A bobina de fita dá para tudo. Você **emenda** duas pontas. Tira a **foto** de um trecho para mostrar a cor, e a bobina continua inteira. **Corta** um trecho, e a bobina fica menor. Ou divide a fita toda em pedaços de um palmo. Só não confunda a foto com a tesoura: uma delas não tem volta.

```animacao
bobina-de-fita-php
```

## Juntar

```php junta.php
<?php

echo json_encode(array_merge(['rosa', 'lírio'], ['cravo']), JSON_UNESCAPED_UNICODE), "\n";
echo json_encode(['rosa', 'lírio'] + ['cravo'], JSON_UNESCAPED_UNICODE), "\n";
echo json_encode(['cor' => 'azul'] + ['cor' => 'branca', 'fita' => 'ouro']), "\n";
```

Rodando com `php junta.php`:

```text saída
["rosa","lírio","cravo"]
["rosa","lírio"]
{"cor":"azul","fita":"ouro"}
```

O `+` **não junta listas**: ele completa só as chaves que faltam. O cravo tinha a chave 0, que já existia, e sumiu. Com nomes, isso é útil: a primeira vence, e a segunda serve de padrão.

## Uma fatia

```php fatia.php
<?php

$fila = ['Marta', 'João', 'Bia', 'Rui', 'Ana'];

echo implode(', ', array_slice($fila, 0, 2)), "\n";
echo implode(', ', array_slice($fila, -2)), "\n";
echo count($fila), " na fila\n";

$atendidos = array_splice($fila, 0, 2);
echo implode(', ', $atendidos), "\n";
echo count($fila), " na fila\n";
```

Rodando com `php fatia.php`:

```text saída
Marta, João
Rui, Ana
5 na fila
Marta, João
3 na fila
```

`array_slice` é a **foto**: cinco continuam na fila. `array_splice` é a **tesoura**: tirou dois. A diferença é uma letra.

## Repartir

```php reparte.php
<?php

$flores = ['rosa', 'lírio', 'cravo', 'íris', 'tulipa'];

foreach (array_chunk($flores, 2) as $n => $vaso) {
    echo 'vaso ', $n + 1, ': ', implode(' e ', $vaso), "\n";
}
```

Rodando com `php reparte.php`:

```text saída
vaso 1: rosa e lírio
vaso 2: cravo e íris
vaso 3: tulipa
```

Serve para mostrar em colunas e para trabalhar em **lotes**: gravar mil linhas de cem em cem.

## Repetidos, invertidos, preenchidos

```php outros.php
<?php

echo json_encode(array_unique(['rosa', 'cravo', 'rosa', 'íris']), JSON_UNESCAPED_UNICODE), "\n";
echo json_encode(array_reverse([1, 2, 3])), "\n";
echo json_encode(range(0, 20, 5)), "\n";
echo json_encode(array_fill_keys(['seg', 'ter'], 0)), "\n";
echo json_encode(array_combine(['rosa', 'cravo'], [5, 3])), "\n";
```

Rodando com `php outros.php`:

```text saída
{"0":"rosa","1":"cravo","3":"íris"}
[3,2,1]
[0,5,10,15,20]
{"seg":0,"ter":0}
{"rosa":5,"cravo":3}
```

Repare na primeira: o segundo “rosa” saiu e deixou um **buraco** na numeração (0, 1, 3). Por isso o JSON virou `{...}`. Renumere com `array_values`.

## Resumo

| Quero | Função | Muda o original? |
| --- | --- | --- |
| Unir | `array_merge` | Não |
| Copiar um pedaço | `array_slice` | Não |
| Arrancar um pedaço | `array_splice` | **Sim** |
| Repartir em grupos | `array_chunk` | Não |
| Tirar repetidos | `array_unique` | Não |
| Inverter | `array_reverse` | Não |

- [ ] Sei qual das duas é a foto e qual é a tesoura
- [ ] Depois de tirar repetidos, renumerei

> [!nao] Paginar
>
> `array_slice($itens, ($pagina - 1) * 20, 20)` dá a página pedida. Para uma lista pequena, serve. Vindo do banco, use `LIMIT`, e traga só vinte.

> [!atencao] `array_merge` com códigos como chave
>
> Se as chaves são **números**, ele renumera tudo, e o produto 1042 vira 0. Para juntar mantendo as chaves, use `+` ou `array_replace`.
