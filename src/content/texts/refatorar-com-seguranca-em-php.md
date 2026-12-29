> [!definicao]
>
> **Refatorar** é melhorar a forma do código sem mudar o que ele faz. Se o resultado mudou, não foi refatoração: foi mudança de regra, ou foi defeito.

> [!analogia] A troca de azulejos com a casa habitada
>
> Você quer trocar os azulejos do banheiro, e a família continua tomando banho. Antes, **fotografe** onde passa cada cano. Troque uma fileira, abra a torneira, veja se vaza. Outra fileira. Quem arranca tudo no sábado descobre no domingo que furou um cano, e não sabe em qual martelada.

```animacao
troca-de-azulejos-php
```

## O paciente

Oito anos de idade, ninguém sabe quem fez, nenhum teste:

```php legado.php
<?php

function preco($p, $q, $c, $d)
{
    $t = $p * $q;
    if ($c == 'vip') {
        $t = $t * 0.9;
    } else {
        if ($q >= 12) {
            $t = $t * 0.95;
        }
    }
    if ($d == 'dom') {
        $t = $t + 800;
    }

    return (int) round($t);
}
```

## 1. Fotografe

Você não sabe o que ele **deveria** fazer. Então registre o que ele **faz**, com muitas entradas. É o teste de caracterização:

```php foto.php
<?php

/** @return array<string, int> */
function fotografar(callable $preco): array
{
    $foto = [];
    foreach ([1, 11, 12, 40] as $quantidade) {
        foreach (['comum', 'vip', ''] as $cliente) {
            foreach (['seg', 'dom'] as $dia) {
                foreach ([550, 333] as $centavos) {
                    $foto["$centavos x $quantidade $cliente $dia"] = $preco($centavos, $quantidade, $cliente, $dia);
                }
            }
        }
    }

    return $foto;
}
```

```php guardar.php
<?php

require 'legado.php';
require 'foto.php';

$foto = fotografar(preco(...));
file_put_contents('foto.json', json_encode($foto, JSON_PRETTY_PRINT));
echo count($foto), " casos guardados\n";
```

Rodando com `php guardar.php`:

```text saída
48 casos guardados
```

O estranho também entra na foto. Se ele arredonda de um jeito esquisito, alguém pode depender disso. Primeiro você preserva. Depois, em outro dia, **pergunta**.

## 2. Mude em passos

```php novo.php
<?php

enum TipoDeCliente
{
    case Comum;
    case Vip;
}

const TAXA_DE_DOMINGO = 800;

function precoDoBuque(int $centavos, int $quantidade, TipoDeCliente $cliente, bool $domingo): int
{
    $total = $centavos * $quantidade * (100 - descontoPorCento($cliente, $quantidade)) / 100;

    return (int) round($total + ($domingo ? TAXA_DE_DOMINGO : 0));
}

function descontoPorCento(TipoDeCliente $cliente, int $quantidade): int
{
    return match (true) {
        $cliente === TipoDeCliente::Vip => 10,
        $quantidade >= 12 => 5,
        default => 0,
    };
}

// A porta antiga continua aberta enquanto houver quem a use
function preco($p, $q, $c, $d)
{
    return precoDoBuque($p, $q, $c === 'vip' ? TipoDeCliente::Vip : TipoDeCliente::Comum, $d === 'dom');
}
```

## 3. Compare

```php comparar.php
<?php

require $argv[1];
require 'foto.php';

$antes = json_decode(file_get_contents('foto.json'), true);
$agora = fotografar(preco(...));

$mudou = array_diff_assoc($agora, $antes);
echo $mudou === [] ? "igual nos " . count($antes) . " casos\n" : "MUDOU em " . count($mudou) . ":\n";
foreach (array_slice($mudou, 0, 3, true) as $caso => $valor) {
    echo "  $caso: era {$antes[$caso]}, virou $valor\n";
}
```

E se, no caminho, alguém trocar `>= 12` por `> 12`? A foto acusa:

```bash saída
$ php comparar.php novo.php
igual nos 48 casos

$ php comparar.php distraido.php
MUDOU em 8:
  550 x 12 comum seg: era 6270, virou 6600
  333 x 12 comum seg: era 3796, virou 3996
  550 x 12 comum dom: era 7070, virou 7400
```

## Os passos pequenos

Cada um destes leva minutos e deixa o código funcionando:

| Passo | |
| --- | --- |
| Renomear | O mais barato e o que mais ajuda |
| Extrair função | Um pedaço com um nome |
| Inverter o `if` e sair cedo | Menos recuo |
| Trocar número por constante | |
| Trocar texto por enum | |
| Juntar parâmetros em um objeto | |
| Mover para a classe certa | |

Depois de cada um: testes, commit. Deu errado? Volta-se **um** passo, e não a tarde inteira.

O editor faz vários deles sozinho, sem errar. E o [Rector](/conceitos/rector-modernizar-em-lote) faz em mil arquivos.

## Duas mãos, uma de cada vez

Refatorar com mudança de regra no meio, no mesmo commit, esconde defeitos: ninguém consegue revisar. Faça dois pedidos de revisão. “Primeiro torne a mudança fácil. Depois, faça a mudança fácil.”

## O grande

Um sistema inteiro não se troca de uma vez. Ponha algo **na frente**, que mande cada rota para o novo ou para o velho, e mude uma por vez. O velho vai encolhendo até sobrar nada. É o caminho que funciona, e o que “vamos reescrever do zero” quase nunca é.

## Quando não

- O código vai ser aposentado em três meses.
- Funciona, é feio e ninguém precisa mexer.
- É sexta-feira à tarde e não há testes.

## O que fica

- [ ] Existe um teste que falha se eu errar.
- [ ] Cada commit deixa tudo funcionando.
- [ ] Não misturei com regra nova.
- [ ] Sei dizer o que ficou **mais fácil** depois.

> [!nao] Descobri um defeito no meio
>
> Anote e continue. Primeiro termine a refatoração com o defeito preservado. Depois conserte, em outro commit, com o Nino sabendo.

> [!atencao] Lembre assim
>
> Fotografe os canos. Uma fileira de azulejos por vez, e abra a torneira.
