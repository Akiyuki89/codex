> [!definicao]
>
> **Unit of Work** (“unidade de trabalho”) é a parte do Doctrine que lembra **todos** os objetos que você buscou ou criou, descobre o que mudou e grava tudo de uma vez.

> [!analogia] A comanda do bar
>
> O garçom não corre ao caixa a cada chope. Ele **anota na comanda**: mais um, menos um, troca a porção. No fim, fecha a conta **uma vez**. Se você pediu e desistiu antes de fechar, o caixa nem fica sabendo. E a mesa 7 tem **uma** comanda, e não três com números diferentes.

```animacao
comanda-do-bar-php
```

## Ver a comanda

Liguei um registro que mostra cada SQL:

```php comanda.php
<?php
declare(strict_types=1);

require 'base.php';
$mostrar->ligado = true;

echo "busco a rosa\n";
$rosa = $em->find(Flor::class, 1);

echo "mudo o preço duas vezes\n";
$rosa->mudarPreco(600);
$rosa->mudarPreco(620);

echo "crio o cravo\n";
$em->persist(new Flor('Cravo', 325));

echo "flush\n";
$em->flush();
```

Rodando com `php comanda.php`:

```text saída
busco a rosa
   SQL: SELECT t0.id AS id_1, t0.nome AS nome_2, t0.centavos AS centavos_3 FROM flores t0 WHERE t0.id = ? [1]
mudo o preço duas vezes
crio o cravo
flush
   começa a transação
   SQL: INSERT INTO flores (nome, centavos) VALUES (?, ?) ["Cravo",325]
   SQL: UPDATE flores SET centavos = ? WHERE id = ? [620,1]
   confirma a transação
```

- Mudar o preço não falou com o banco.
- Duas mudanças viraram **um** `UPDATE`, com o valor final.
- Não houve “salvar a rosa”: ele percebeu sozinho.
- Tudo dentro de uma transação. Falhou um, não vale nenhum.

E se nada mudou? O `flush` não manda nada.

## Um número, um objeto

```php mesmo.php
<?php
declare(strict_types=1);

require 'base.php';
$mostrar->ligado = true;

$a = $em->find(Flor::class, 1);
$b = $em->find(Flor::class, 1);

var_dump($a === $b);
```

Rodando com `php mesmo.php`:

```text saída
   SQL: SELECT t0.id AS id_1, t0.nome AS nome_2, t0.centavos AS centavos_3 FROM flores t0 WHERE t0.id = ? [1]
bool(true)
```

Uma consulta só, e o mesmo objeto. O nome disso é *identity map*. Sem isso, duas partes do programa poderiam ter duas “rosas” com preços diferentes.

:::nota
A lembrança vale para busca por número. Uma consulta com filtro vai ao banco de novo. Se a rosa já estiver na comanda, você recebe o objeto **que já tinha**, com as suas mudanças ainda não gravadas.
:::

## A comanda que não acaba

O Doctrine guarda **todos** os objetos até a página terminar. Em uma página, ótimo. Em uma importação de cem mil linhas, a memória sobe sem parar:

```php lote.php
<?php
declare(strict_types=1);

require 'base.php';

$modo = $argv[1];

for ($i = 1; $i <= 20000; $i++) {
    $em->persist(new Flor("Flor $i", $i));

    if ($i % 500 === 0) {
        $em->flush();
        if ($modo === 'com clear') {
            $em->clear();
        }
    }
}

printf("%-10s %d MB\n", $modo, memory_get_peak_usage() / 1048576);
```

Rodando com `php lote.php`:

```text saída
sem clear  27 MB
com clear  6 MB
```

`clear()` esquece todos. Depois dele, os objetos que você ainda tem na mão viram estranhos: busque de novo antes de mexer.

E, para gravar cem mil linhas, considere SQL direto. É outra ordem de velocidade.

## Quando chamar flush

| Lugar | Bom? |
| --- | --- |
| Uma vez, no fim do caso de uso | Sim |
| Dentro do laço, a cada item | Não: uma transação por item |
| Dentro da entidade | Nunca |
| Em cada método do repositório | Evite: perde-se o “tudo ou nada” |

## Depois de um erro

:::perigo
Se o `flush` falhar, o gerente **se fecha**: a comanda ficou em estado incerto. Não tente seguir com ele. Em uma página, deixe terminar. Em um programa que fica ligado, peça um gerente novo.
:::

## O que fica

- [ ] Um `flush` por ação do usuário.
- [ ] `clear` a cada lote em importações.
- [ ] Sei que mexer no objeto já basta para gravar: cuidado ao “só testar um valor”.
- [ ] Li o SQL de pelo menos uma tela minha.

> [!nao] O Eloquent faz isso?
>
> Não. Nele, cada `save()` vai ao banco na hora, e dois `find(1)` são dois objetos. É mais simples de entender e pede que você abra a transação.

> [!atencao] Lembre assim
>
> Anote na comanda e feche a conta uma vez só.
