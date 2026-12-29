> [!definicao]
>
> Há **injeção de SQL** quando um texto que veio de fora é colado na consulta e o banco o entende como **comando**, e não como dado.

> [!analogia] O recado no bolo
>
> A cliente liga: “escreve Parabéns, Ana, e põe umas flores”. O confeiteiro distraído escreve no bolo, com creme: **“Parabéns Ana e põe umas flores”**. Todo mundo ri. O caso perigoso é o contrário: o que era para ser só **escrito** foi **obedecido**. Na consulta preparada, o que vem de fora é sempre creme no bolo.

```animacao
recado-no-bolo-php
```

## O que já resolvemos

As [consultas preparadas](/conceitos/consultas-preparadas-contra-injecao-de-sql) mandam a consulta e os valores **separados**. O valor nunca vira comando. Se todo valor vai em `?`, você resolveu quase tudo.

Sobram os cantos.

## 1. Nome de coluna

O endereço traz `?ordem=preco`. Parece natural:

```php
$pdo->prepare("SELECT nome FROM flores ORDER BY ?");   // não ordena por nada
$pdo->query("SELECT nome FROM flores ORDER BY {$_GET['ordem']}");   // porta aberta
```

O `?` só serve para **valores**. Nome de coluna, de tabela e `ASC`/`DESC` fazem parte do comando. A saída é não usar o texto da pessoa: use-o só para **escolher** um dos seus.

```php ordem.php
<?php
declare(strict_types=1);

require 'banco.php';

function ordem(string $pedida): string
{
    return match ($pedida) {
        'preco' => 'centavos ASC',
        'caras' => 'centavos DESC',
        default => 'nome ASC',
    };
}

foreach (['preco', 'caras', 'qualquer coisa estranha'] as $pedida) {
    $nomes = $pdo->query('SELECT nome FROM flores ORDER BY ' . ordem($pedida))->fetchAll(PDO::FETCH_COLUMN);
    echo str_pad($pedida, 25), implode(', ', $nomes), "\n";
}
```

Rodando com `php ordem.php`:

```text saída
preco                    cravo, rosa, lírio
caras                    lírio, rosa, cravo
qualquer coisa estranha  cravo, lírio, rosa
```

O texto estranho caiu no `default`. Ele nem chegou perto da consulta.

## 2. Lista de valores

Um `?` para cada item, na quantidade certa:

```php lista.php
<?php
declare(strict_types=1);

require 'banco.php';

$pedidas = ['rosa', "cravo d'água"];
$marcas = implode(', ', array_fill(0, count($pedidas), '?'));

$c = $pdo->prepare("SELECT nome FROM flores WHERE nome IN ($marcas)");
$c->execute($pedidas);

echo "IN ($marcas)\n", implode(', ', $c->fetchAll(PDO::FETCH_COLUMN)), "\n";
```

Rodando com `php lista.php`:

```text saída
IN (?, ?)
rosa
```

Lista vazia dá `IN ()`, que é erro em vários bancos. Trate antes: sem itens, não há consulta.

## 3. Busca por pedaço

O `LIKE` tem dois sinais especiais, `%` e `_`. Não é injeção, mas a pessoa consegue uma busca que você não previu, e às vezes lentíssima.

```php busca.php
<?php
declare(strict_types=1);

require 'banco.php';

$c = $pdo->prepare("SELECT dica FROM flores WHERE dica LIKE ? ESCAPE '!'");
$texto = '100%';

$c->execute(["%$texto%"]);
echo 'sem escapar: ', implode(' | ', $c->fetchAll(PDO::FETCH_COLUMN)), "\n";

$c->execute(['%' . strtr($texto, ['!' => '!!', '%' => '!%', '_' => '!_']) . '%']);
echo 'escapado:    ', implode(' | ', $c->fetchAll(PDO::FETCH_COLUMN)), "\n";
```

Rodando com `php busca.php`:

```text saída
sem escapar: 100% natural | 1000 cores
escapado:    100% natural
```

## 4. Os trechos crus do ORM

“Uso Eloquent, estou protegido.” Está, até a linha com `raw`:

```php
// ruim: o texto vira parte do comando
Flor::whereRaw("nome = '$nome'")->get();

// bom: o valor vai separado
Flor::whereRaw('lower(nome) = ?', [mb_strtolower($nome)])->get();
```

Procure no projeto por `raw(`, `Raw(`, `->query("` e `->exec("`. Cada um que tiver uma variável no meio merece uma olhada.

## A segunda barreira: o banco

Se um dia alguém errar, o banco ainda pode recusar. O usuário da vitrine só precisa **ler**:

```php menor.php
<?php
declare(strict_types=1);

$pdo = new PDO('pgsql:host=127.0.0.1;dbname=floricultura', 'lia', 'laboratorio');
$pdo->beginTransaction();
$pdo->exec('CREATE TABLE flores_teste (nome TEXT)');
$pdo->exec('CREATE ROLE vitrine_teste');
$pdo->exec('GRANT SELECT ON flores_teste TO vitrine_teste');
$pdo->exec('SET ROLE vitrine_teste');

echo 'ler: ', $pdo->query('SELECT count(*) FROM flores_teste')->fetchColumn(), " flores\n";

try {
    $pdo->exec('DELETE FROM flores_teste');
} catch (PDOException $e) {
    echo 'apagar: ', $e->errorInfo[2], "\n";
}
$pdo->rollBack();
```

Rodando com `php menor.php`:

```text saída
ler: 0 flores
apagar: ERROR:  permission denied for table flores_teste
```

A loja nunca deve se conectar com o usuário **dono** do banco.

## Como perceber

- **Erros de sintaxe SQL** no registro, vindos de campos comuns como nome e busca. O sobrenome D'Ávila quebrando uma página é o aviso mais educado que você vai receber.
- Consultas muito mais lentas que o normal na mesma página.
- Respostas muito maiores que o normal.

## O que fica

- [ ] Nenhuma variável dentro de aspas de SQL.
- [ ] Colunas e ordem saem de um `match`.
- [ ] Cada `raw` do projeto foi conferido.
- [ ] O usuário do banco só pode o que precisa.
- [ ] O erro do banco vai para o registro, nunca para a tela.

> [!nao] Validar a entrada resolve?
>
> Ajuda, e não resolve. Um nome com apóstrofo é **válido** e quebra a consulta colada. A defesa é separar comando de dado. Validar é outra camada.

> [!atencao] Lembre assim
>
> O que vem de fora é creme: aparece escrito no bolo, e ninguém obedece.
