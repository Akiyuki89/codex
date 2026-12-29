> [!definicao]
>
> Uma **migração** é um arquivo que muda a estrutura do banco. **Expandir e contrair** é dividir uma mudança perigosa em passos seguros: acrescentar o novo, passar a usá-lo e só depois remover o velho. Uma **trava**, *lock*, impede que outros mexam na tabela enquanto alguém a altera.

> [!analogia] A ponte nova ao lado
>
> Para trocar a ponte da cidade, ninguém derruba a velha na segunda-feira. Constrói-se a nova **ao lado**, abre-se, desvia-se o trânsito, e meses depois a velha é desmontada. Por um tempo há duas pontes. Parece desperdício, e é o que mantém a cidade funcionando.

```animacao
ponte-nova-ao-lado-php
```

## Renomear uma coluna

`ALTER TABLE ... RENAME` leva um milissegundo. No milissegundo seguinte, o código que ainda está no ar procura `fone` e não acha. O caminho sem erro:

| Publicação | Banco | Código |
| --- | --- | --- |
| 1 | cria `telefone`, vazia | escreve nas **duas**, lê a velha |
| 2 | preenche `telefone` nas linhas antigas | igual |
| 3 | nada | lê a nova, escreve nas duas |
| 4 | nada | só usa a nova |
| 5 | remove `fone` | igual |

Em qualquer ponto dá para voltar uma publicação. São cinco passos pequenos no lugar de um arriscado. Vale para tabelas importantes. Em um sistema interno que pode parar às 22h, renomeie e pronto.

## A trava que para todos

Um relatório demorado está lendo a tabela. Alguém roda um `ALTER TABLE`, que precisa da tabela só para si, e **entra na fila**. Quem chega depois fica atrás dele, mesmo que só queira ler:

```php fila.php
<?php

require 'base.php';

$inicio = microtime(true);
$contar = fn (string $o) => printf("%.1f s  %s\n", microtime(true) - $inicio, $o);

function aoLado(callable $tarefa): void
{
    if (pcntl_fork() === 0) {
        $tarefa();
        exit;
    }
}

aoLado(function () use ($contar) {
    $contar('relatório começou a ler');
    banco()->exec('BEGIN; SELECT 1 FROM vendas_grandes LIMIT 1; SELECT pg_sleep(3); COMMIT');
    $contar('relatório terminou');
});

aoLado(function () use ($contar, $argv) {
    usleep(500_000);
    $contar('migração pediu a tabela');

    try {
        banco()->exec("SET lock_timeout = '$argv[1]'; ALTER TABLE vendas_grandes ADD COLUMN IF NOT EXISTS telefone text");
        $contar('migração feita');
    } catch (PDOException) {
        $contar('migração desistiu, sem mudar nada');
    }
});

aoLado(function () use ($contar) {
    usleep(1_000_000);
    $contar('cliente abriu a página');
    banco()->query('SELECT * FROM vendas_grandes WHERE id = 71')->fetch();
    $contar('cliente recebeu a página');
});

while (pcntl_wait($estado) > 0);
```

```bash
php fila.php 0          # espera para sempre, o padrão
```

```text saída
0.0 s  relatório começou a ler
0.5 s  migração pediu a tabela
1.0 s  cliente abriu a página
3.0 s  relatório terminou
3.0 s  migração feita
3.0 s  cliente recebeu a página
```

O cliente esperou 2 segundos por uma migração que levaria um milissegundo. Em um site movimentado, todos os trabalhadores do FPM ficam presos ali, e o site cai.

Com um limite de espera, `lock_timeout`, a migração desiste e a fila anda:

```bash
php fila.php 200ms
```

```text saída
0.0 s  relatório começou a ler
0.5 s  migração pediu a tabela
0.7 s  migração desistiu, sem mudar nada
1.0 s  cliente abriu a página
1.0 s  cliente recebeu a página
3.0 s  relatório terminou
```

Ela tenta de novo mais tarde. **Toda migração em tabela movimentada deveria começar com `SET lock_timeout`.**

## Criar índice

`CREATE INDEX` comum impede gravações até acabar. Em 3 milhões de linhas, com uma loja gravando pedidos ao mesmo tempo:

```php indice.php
<?php

require 'base.php';

$jeito = $argv[1] === 'concorrente' ? 'CONCURRENTLY' : '';
banco()->exec('DROP INDEX IF EXISTS vendas_cliente');
@unlink('acabou');
@unlink('comecou');

if (pcntl_fork() === 0) {
    $pdo = banco();
    $gravar = $pdo->prepare("INSERT INTO vendas_grandes (cliente, fone) VALUES (1, 'x')");
    $feitas = 0;

    while (! file_exists('acabou')) {
        $gravar->execute();
        $feitas += file_exists('comecou') ? 1 : 0;
        usleep(5_000);
        clearstatcache();
    }

    echo "  pedidos gravados enquanto isso: $feitas\n";
    exit;
}

usleep(200_000);
touch('comecou');
$t = microtime(true);
banco()->exec("CREATE INDEX $jeito vendas_cliente ON vendas_grandes (cliente)");
printf("índice %s em %d ms\n", $argv[1], (microtime(true) - $t) * 1000);
touch('acabou');
pcntl_wait($estado);
```

Rodando com `php indice.php`:

```text saída
índice comum em 602 ms
  pedidos gravados enquanto isso: 1
índice concorrente em 2407 ms
  pedidos gravados enquanto isso: 44
```

No comum, a loja ficou parada até o índice acabar. O concorrente demora mais, e os pedidos continuam entrando, mais devagar, porque o disco está ocupado. Dois cuidados: ele **não roda dentro de transação**, então desligue a transação da migração (`public $withinTransaction = false`, no Laravel). E, se falhar no meio, deixa um índice inválido, que precisa ser apagado.

## Preencher dados antigos

Um `UPDATE` em 3 milhões de linhas trava todas até o fim. Faça em lotes, em uma tarefa separada da migração:

```php preencher.php
<?php

require 'base.php';

$pdo = banco();
$pdo->exec('ALTER TABLE vendas_grandes ADD COLUMN IF NOT EXISTS telefone text');
$lote = $pdo->prepare(
    'UPDATE vendas_grandes SET telefone = fone
     WHERE id > :de AND id <= :ate AND telefone IS NULL'
);

for ($de = 0, $mudadas = 0; $de < 50_000; $de += 10_000) {
    $lote->execute(['de' => $de, 'ate' => $de + 10_000]);
    $mudadas += $lote->rowCount();
    usleep(50_000);                 // deixa os outros respirarem
}

echo "$mudadas linhas, de 10 mil em 10 mil\n";
```

Rodando com `php preencher.php`:

```text saída
50000 linhas, de 10 mil em 10 mil
```

Cada lote é uma transação curta. Se parar no meio, rode de novo: o `IS NULL` pula o que já foi feito.

## O que é seguro no PostgreSQL

| Mudança | Risco com a tabela em uso |
| --- | --- |
| Criar tabela | nenhum |
| Acrescentar coluna, com ou sem valor padrão fixo | baixo, com `lock_timeout` |
| Criar índice | só com `CONCURRENTLY` |
| Coluna obrigatória em tabela cheia | em passos: regra `NOT VALID`, conferir, depois exigir |
| Mudar o tipo de uma coluna | reescreve a tabela: coluna nova e troca |
| Remover coluna | só depois que nenhum código no ar a usa |

O MySQL tem regras próprias. Consulte o manual da versão antes.

## No dia

- [ ] Cópia de segurança recente, e restauração já testada.
- [ ] Migração ensaiada com volume parecido.
- [ ] `lock_timeout` no começo.
- [ ] Rodada **uma vez**, por um só servidor, antes da troca do código.
- [ ] Plano de volta escrito. Muitas vezes a volta é outra migração para a frente.

> [!nao] O `down` raramente salva
>
> O método que desfaz a migração funciona no seu computador. Em produção, desfazer “remover coluna” não traz os dados de volta. Conte com passos pequenos e com a cópia de segurança.

> [!atencao] O que fica
>
> Acrescente, use, depois remova. Limite de espera em toda trava, índice concorrente, dados em lotes. O banco tem de servir às duas versões.
