> [!definicao]
>
> Nesta **prática**, você recebe as notas de uma turma do curso de jardinagem e monta o boletim: média, situação, quem foi melhor e a média de cada prova.

> [!analogia] O diário do professor
>
> O professor de jardinagem tem um diário: uma linha por aluno, uma coluna por prova. No fim do mês, ele responde a perguntas **diferentes** olhando para a mesma folha. Qual a média da Ana? Lendo a linha. Qual prova foi mais difícil? Lendo a coluna. O diário não muda. Muda o jeito de percorrê-lo.

```animacao
diario-do-professor-php
```

## Os dados

```php turma.php
<?php

return [
    'Ana' => [8, 9.5, 7],
    'Rui' => [5, 4, 6.5],
    'Bia' => [9, 10, 9.5],
    'Caio' => [],
];
```

Um arquivo pode **devolver** um array, e quem o chama com `require` recebe. O Caio entrou ontem e ainda não fez prova. Deixe sempre um caso esquisito nos seus dados: ele encontra defeitos por você.

## Uma função por pergunta

```php boletim.php
<?php
declare(strict_types=1);

/** @param list<float|int> $notas */
function media(array $notas): ?float
{
    return $notas === [] ? null : array_sum($notas) / count($notas);
}

function situacao(?float $media): string
{
    return match (true) {
        $media === null => 'sem nota',
        $media >= 7 => 'aprovado',
        $media >= 5 => 'recuperação',
        default => 'reprovado',
    };
}

$turma = require __DIR__ . '/turma.php';

$medias = array_map(media(...), $turma);
arsort($medias);

foreach ($medias as $aluno => $media) {
    echo mb_str_pad($aluno, 6),
        str_pad($media === null ? '--' : number_format($media, 1, ',', ''), 5, ' ', STR_PAD_LEFT),
        '  ', situacao($media), "\n";
}
```

Rodando com `php boletim.php`:

```text saída
Bia     9,5  aprovado
Ana     8,2  aprovado
Rui     5,2  recuperação
Caio     --  sem nota
```

O que foi usado:

- `array_map` com um array de chaves **mantém** os nomes
- `media(...)` passa a função `media` como regra, sem chamá-la
- `arsort` ordena pelo valor, do maior ao menor, sem perder o nome
- `null` conta o que zero não contaria: o Caio não tirou zero, ele **não fez**

Confira à mão: Ana, (8 + 9,5 + 7) ÷ 3 = 8,166..., que na tela virou 8,2. Bateu.

## Ler pela coluna

Qual prova foi a mais difícil?

```php provas.php
<?php
declare(strict_types=1);

$turma = array_filter(require __DIR__ . '/turma.php', fn (array $notas): bool => $notas !== []);

$porProva = [];
foreach ($turma as $notas) {
    foreach ($notas as $prova => $nota) {
        $porProva[$prova][] = $nota;
    }
}

foreach ($porProva as $prova => $notas) {
    printf("prova %d: %.2f\n", $prova + 1, array_sum($notas) / count($notas));
}

$maisDificil = array_search(min($medias = array_map(fn (array $n): float => array_sum($n) / count($n), $porProva)), $medias, true);
echo 'mais difícil: prova ', $maisDificil + 1, "\n";
```

Rodando com `php provas.php`:

```text saída
prova 1: 7.33
prova 2: 7.83
prova 3: 7.67
mais difícil: prova 1
```

O laço do meio **vira a folha**: as linhas passam a ser colunas. Já a penúltima ordem está espremida demais. Reescrevê-la em três linhas com nomes é o seu primeiro exercício.

## Agora é com você

1. Arrume aquela linha
2. Mostre só quem está em recuperação, com `array_filter`
3. Dê peso 2 à última prova
4. Leve o boletim para uma página, com uma `<table>`
5. Use `array_any` para responder: alguém tirou dez?

- [ ] Funciona com a turma vazia
- [ ] Funciona com um aluno sem notas
- [ ] Cada função responde a uma pergunta só

> [!nao] Por que devolver `null`, e não zero
>
> A média de nada não existe. Se `media([])` devolvesse 0, o Caio seria reprovado antes de estudar.

> [!atencao] Uma função `processarTurma`
>
> Ela lê, calcula, ordena, decide e imprime, em oitenta linhas. Para mostrar na web, você precisa copiar tudo. Separe quem **calcula** de quem **mostra**.
