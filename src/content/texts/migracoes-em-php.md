> [!definicao]
>
> Uma **migração** é um arquivo que descreve **uma** mudança na estrutura do banco: criar uma tabela, acrescentar uma coluna. Uma tabela de controle anota quais já foram aplicadas.

> [!analogia] O diário da reforma
>
> A casa está em obra, e há uma casa igual na praia que deve ficar **idêntica**. Em vez de fotografar, o pedreiro mantém um **diário numerado**: “1. abrir a porta da cozinha. 2. pintar de branco”. Na praia, o outro lê até onde já fez e continua da próxima. Se alguém rasurar o item 2 depois de feito, as duas casas nunca mais serão iguais.

```animacao
diario-da-reforma-php
```

## Sem elas

O Téo criou a coluna `cupom` na mão, na máquina dele. O código foi para o ar. O banco do servidor não tinha a coluna. Domingo, Dia das Mães, tudo parado.

## Um migrador em quarenta linhas

Para entender, um de brinquedo:

```sql migracoes/001_criar_pedidos.sql
CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente TEXT NOT NULL);
```

```sql migracoes/002_adicionar_cupom.sql
ALTER TABLE pedidos ADD COLUMN cupom TEXT;
```

```php migrar.php
<?php
declare(strict_types=1);

$pdo = new PDO('sqlite:' . __DIR__ . '/loja.db');
$pdo->exec('CREATE TABLE IF NOT EXISTS migracoes (nome TEXT PRIMARY KEY, quando TEXT)');

$feitas = $pdo->query('SELECT nome FROM migracoes')->fetchAll(PDO::FETCH_COLUMN);
$novas = 0;

foreach (glob(__DIR__ . '/migracoes/*.sql') as $arquivo) {
    $nome = basename($arquivo, '.sql');

    if (in_array($nome, $feitas, true)) {
        continue;
    }

    $pdo->beginTransaction();
    $pdo->exec(file_get_contents($arquivo));
    $pdo->prepare('INSERT INTO migracoes VALUES (?, ?)')->execute([$nome, date('c')]);
    $pdo->commit();

    echo "apliquei $nome\n";
    $novas++;
}

echo $novas === 0 ? "nada a fazer\n" : "$novas aplicadas\n";
```

Rodando com `php migrar.php`:

```text saída
$ php migrar.php
apliquei 001_criar_pedidos
apliquei 002_adicionar_cupom
2 aplicadas
$ php migrar.php
nada a fazer
```

Na segunda vez, ele viu que já estava tudo feito. É só isso que as ferramentas grandes fazem, com mais cuidado.

## As de verdade

| Ferramenta | Comando |
| --- | --- |
| Laravel | `php artisan migrate` |
| Doctrine | `php bin/console doctrine:migrations:migrate` |
| Phinx | `vendor/bin/phinx migrate` |

No Laravel:

```php
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pedidos', function (Blueprint $tabela): void {
            $tabela->string('cupom', 20)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('pedidos', fn(Blueprint $tabela) => $tabela->dropColumn('cupom'));
    }
};
```

`up` faz, `down` desfaz. O Doctrine **compara** as suas entidades com o banco e escreve o arquivo para você: `doctrine:migrations:diff`. Leia sempre antes de aplicar.

## Nunca edite a que já saiu

Se a 002 já rodou no servidor, corrigi-la não muda nada lá: ela está marcada como feita. Escreva a **003**.

## Mudar sem derrubar

Na hora do deploy, por alguns segundos, o código **velho** roda com o banco **novo**. Renomear `total` para `total_centavos` quebra o velho na hora. Faça em etapas:

**Renomear uma coluna sem parar a loja**

```fluxo
Migração 1 | Cria total_centavos, vazia
Código | Grava nas duas, lê da velha
Copiar | Preenche as linhas antigas, aos poucos
Código | Lê da nova
Migração 2 | Apaga a velha, dias depois
```

Dá trabalho. É o preço de não fechar.

:::perigo
Apagar coluna apaga os dados. Antes de `DROP`, confira se ninguém lê e se há cópia de segurança **testada**. E o `down` não traz os dados de volta.
:::

## Tabela grande

Em uma tabela de milhões de linhas, algumas mudanças trancam tudo por minutos.

- Coluna nova: crie **aceitando nulo**, preencha em lotes, depois exija.
- Índice no PostgreSQL: `CREATE INDEX CONCURRENTLY`, fora de transação.
- Ensaie com uma cópia do tamanho da real.

## O que fica

- [ ] Ninguém altera o banco de produção na mão.
- [ ] A migração vai no mesmo pedido de mudança que o código.
- [ ] O deploy roda as migrações **uma** vez, em um lugar só.
- [ ] Dado inicial obrigatório também entra por migração.

> [!nao] E o banco de teste?
>
> Nasce do zero, rodando todas. Assim as próprias migrações são testadas todo dia. Quando passarem de algumas centenas, junte as antigas em uma só: o Laravel faz isso com `schema:dump`.

> [!atencao] Lembre assim
>
> Um diário numerado, sem rasuras. A casa da praia agradece.
