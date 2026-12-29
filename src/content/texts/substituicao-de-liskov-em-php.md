> [!definicao]
>
> O **princípio de Liskov**, o L de SOLID, diz que qualquer classe filha deve poder ficar no lugar do pai sem que quem usa perceba. Vale também para interfaces: toda classe que a implementa cumpre a promessa inteira.

> [!analogia] O motorista substituto
>
> A linha 12 passa às sete. Um dia, vem outro motorista. Para você, tanto faz: ele para nos mesmos pontos e aceita o mesmo bilhete. Se o substituto só aceitasse dinheiro, ou **pulasse** o seu ponto “porque hoje não dá”, ele dirige um ônibus, mas não é a linha 12.

```animacao
motorista-substituto-php
```

## Uma promessa quebrada

```php
class Entrega
{
    /** Entrega em qualquer bairro e devolve o preço */
    public function preco(string $bairro): int
    {
        return 1200;
    }
}

class EntregaDeBicicleta extends Entrega
{
    public function preco(string $bairro): int
    {
        if ($bairro !== 'Centro') {
            throw new Exception('De bicicleta, só no Centro');   // o pai aceitava todos
        }

        return 500;
    }
}
```

Quem chama `preco('Lapa')` com uma `Entrega` na mão não espera exceção nenhuma. O código que funcionava há um ano quebra porque alguém, em outro canto, passou a bicicleta.

Então aparecem os remendos: `if ($entrega instanceof EntregaDeBicicleta)`. A partir daí, a troca não é mais livre.

## Consertar a promessa

Se nem toda entrega atende todo bairro, isso faz parte do **contrato**:

```php entrega.php
<?php

interface Entrega
{
    /** Preço em centavos, ou null se não atende o bairro. Nunca lança exceção. */
    public function preco(string $bairro): ?int;
}

final class Van implements Entrega
{
    public function preco(string $bairro): int
    {
        return 1200;
    }
}

final class Bicicleta implements Entrega
{
    public function preco(string $bairro): ?int
    {
        return $bairro === 'Centro' ? 500 : null;
    }
}

/** @param list<Entrega> $opcoes */
function maisBarata(string $bairro, array $opcoes): ?int
{
    $precos = array_filter(array_map(fn (Entrega $e): ?int => $e->preco($bairro), $opcoes), is_int(...));

    return $precos === [] ? null : min($precos);
}

echo maisBarata('Centro', [new Van(), new Bicicleta()]), "\n";
echo maisBarata('Lapa', [new Van(), new Bicicleta()]), "\n";
```

Rodando com `php entrega.php`:

```text saída
500
1200
```

`maisBarata` não pergunta quem é quem.

## O que o PHP já confere

Repare que `Van` devolve `int`, e a interface pedia `?int`. Pode: quem promete “um número ou nada” e **sempre** entrega um número cumpriu.

| | O filho pode | O PHP confere? |
| --- | --- | --- |
| Tipo do retorno | Ser mais específico | Sim |
| Tipo do parâmetro | Aceitar mais | Sim |
| Exceções | Nenhuma nova | Não |
| Regras (“nunca negativo”) | Nada mais fraco | Não |

```php recusa.php
<?php

interface Caixa
{
    public function guardar(string|int $coisa): void;
}

final class CaixaDeTexto implements Caixa
{
    public function guardar(string $coisa): void {}   // aceita menos que o prometido
}
```

Rodando com `php recusa.php`:

```text saída
Fatal error: Declaration of CaixaDeTexto::guardar(string $coisa): void must be compatible with Caixa::guardar(string|int $coisa): void
Stack trace:
#0 {main}
```

As duas primeiras linhas da tabela o PHP garante. As outras são com você.

## O teste do contrato

Já que a linguagem não confere, escreva **um** teste e rode-o em todas:

```php contrato.php
<?php

ob_start();
require 'entrega.php';
ob_end_clean();

function cumpreOContrato(Entrega $e): string
{
    foreach (['Centro', 'Lapa', '', 'Bairro que não existe'] as $bairro) {
        try {
            $preco = $e->preco($bairro);
        } catch (Throwable $t) {
            return "lançou exceção em '$bairro'";
        }
        if ($preco !== null && $preco < 0) {
            return "preço negativo em '$bairro'";
        }
    }

    return 'ok';
}

foreach ([new Van(), new Bicicleta()] as $e) {
    echo str_pad($e::class, 10), cumpreOContrato($e), "\n";
}
```

Rodando com `php contrato.php`:

```text saída
Van       ok
Bicicleta ok
```

No PHPUnit, isso é uma classe de teste abstrata com um método `criar()`, e uma filha para cada implementação. É ótimo também para o repositório de verdade e o de memória: os dois passam no mesmo teste, ou o de memória está mentindo.

## O retângulo e o quadrado

O exemplo clássico. Na matemática, quadrado é um retângulo. No código, se `Retangulo` tem `setLargura()`, o `Quadrado` precisa mudar a altura junto, e quem usava leva um susto. O problema sumiria se os dois fossem **imutáveis**. “É um” na conversa não garante “é um” no comportamento.

## Os sinais

- Um método vazio ou que lança “não suportado”.
- `instanceof` da filha em quem deveria só conhecer o pai.
- Uma filha que precisa ser preparada antes, e as outras não.

## O que fica

- [ ] As interfaces dizem, no comentário, o que o tipo não diz.
- [ ] Nenhuma classe lança “não suportado”.
- [ ] Um mesmo teste roda em todas as implementações.
- [ ] Prefiro composição a herança.

> [!nao] E `ArrayAccess` só para leitura?
>
> O próprio PHP tem casos assim: `offsetSet` que lança exceção. Funciona, e quem recebe precisa saber. Quando a interface for sua, separe leitura e escrita. É o próximo artigo.

> [!atencao] Lembre assim
>
> Mudou o motorista, e você nem percebeu. Essa é a linha 12.
