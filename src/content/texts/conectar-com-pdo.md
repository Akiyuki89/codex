> [!definicao]
>
> **PDO** (*PHP Data Objects*) é a classe do PHP para conversar com bancos de dados. Um **banco de dados** é um programa à parte, que guarda informações em tabelas e responde a perguntas escritas em **SQL**.

> [!analogia] O interfone do prédio
>
> Você não entra no apartamento para falar com o morador. Aperta o **número**, espera atender, diz quem é e então conversa. O aparelho é o mesmo para todos os apartamentos. Se ninguém atende, não adianta falar. E ninguém aperta o interfone de novo a **cada frase**.

```animacao
interfone-do-predio-php
```

## Por que um banco

Um arquivo de texto serve para um recado. Um banco cuida de muita gente escrevendo ao mesmo tempo, encontra um registro entre milhões e não deixa gravar pela metade.

## A primeira conexão

O mais fácil para começar é o **SQLite**: o banco inteiro é um arquivo, e não há servidor para instalar.

```php primeiro.php
<?php
declare(strict_types=1);

$pdo = new PDO('sqlite::memory:');

$pdo->exec('CREATE TABLE flores (id INTEGER PRIMARY KEY, nome TEXT, centavos INTEGER)');
$pdo->exec("INSERT INTO flores (nome, centavos) VALUES ('Rosa', 550), ('Lírio', 1200)");

foreach ($pdo->query('SELECT nome, centavos FROM flores ORDER BY nome') as $flor) {
    echo $flor['nome'], ': ', $flor['centavos'], "\n";
}
```

Rodando com `php primeiro.php`:

```text saída
Lírio: 1200
Rosa: 550
```

`exec` manda um comando. `query` manda uma pergunta e devolve as linhas. `sqlite::memory:` é um banco que some quando o programa acaba: ótimo para aprender.

## O endereço do banco

A primeira parte entre parênteses se chama **DSN**:

| Banco | DSN |
| --- | --- |
| SQLite | `sqlite:/dados/loja.db` |
| PostgreSQL | `pgsql:host=localhost;port=5432;dbname=floricultura` |
| MySQL e MariaDB | `mysql:host=localhost;dbname=floricultura;charset=utf8mb4` |

No MySQL, o `utf8mb4` é o que faz acento e emoji funcionarem.

## Com PostgreSQL

```php conexao.php
<?php
declare(strict_types=1);

function conectar(): PDO
{
    return new PDO(
        getenv('BANCO_DSN') ?: throw new RuntimeException('Falta BANCO_DSN'),
        getenv('BANCO_USUARIO') ?: null,
        getenv('BANCO_SENHA') ?: null,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_TIMEOUT => 5,
        ],
    );
}
```

```php testar.php
<?php
declare(strict_types=1);

require 'conexao.php';

$pdo = conectar();
echo $pdo->getAttribute(PDO::ATTR_DRIVER_NAME), "\n";
echo $pdo->query('SELECT 1 + 1')->fetchColumn(), "\n";
```

Rodando com `php testar.php`:

```text saída
pgsql
2
```

O que cada opção faz:

- **ERRMODE_EXCEPTION**: erro vira exceção. Já é o padrão desde o PHP 8, e escrever deixa claro.
- **FETCH_ASSOC**: cada linha vem como array com o nome das colunas, sem repetição por número.
- **EMULATE_PREPARES falso**: quem prepara a consulta é o banco de verdade. O próximo artigo explica.
- **TIMEOUT**: não esperar para sempre.

## Quando não atende

```php falha.php
<?php
declare(strict_types=1);

try {
    new PDO('pgsql:host=127.0.0.1;port=5999;dbname=x', 'nino', 'rosas');
} catch (PDOException $e) {
    error_log($e->getMessage());
    echo "Estamos sem sistema. Tente em alguns minutos.\n";
}
```

Rodando com `php falha.php`:

```text saída
Estamos sem sistema. Tente em alguns minutos.
```

:::perigo
Não mostre a mensagem original ao visitante. Ela pode trazer o endereço do servidor e o nome do usuário.
:::

Se a mensagem for `could not find driver`, falta a extensão daquele banco: `pdo_pgsql` ou `pdo_mysql`.

## Uma por página

Abrir conexão demora milissegundos, e o banco aceita um número limitado delas. Crie **uma**, no começo, e passe-a a quem precisa pelo construtor. O PHP fecha sozinho no fim da página.

## O que fica

- [ ] Endereço e senha vêm do ambiente, nunca do código.
- [ ] A função `conectar` é o único lugar com `new PDO`.
- [ ] O usuário do banco tem só as permissões de que o site precisa.
- [ ] A tela de erro não conta nada do banco.

> [!nao] E mysqli?
>
> É a outra porta, só para MySQL. Funciona bem, mas prende você a um banco. As funções `mysql_connect` e parecidas, de tutoriais antigos, foram retiradas em 2015, no PHP 7.

> [!atencao] Lembre assim
>
> Aperte o número certo, espere atender e use a mesma ligação para a conversa toda.
