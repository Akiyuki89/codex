> [!definicao]
>
> **Trocar o banco** é mover os dados para outro sistema e passar a usar outro adaptador. A arquitetura limpa resolve a segunda parte: domínio e casos de uso não mudam. A primeira continua sendo uma mudança de casa.

> [!analogia] O coração transplantado
>
> O cérebro não precisa aprender nada: ele manda “bata”, e o coração novo bate. Os **encaixes** são os mesmos. Mas o transplante em si tem equipe, horário, teste de compatibilidade e plano para o caso de rejeição. Ninguém faz no intervalo do almoço.

```animacao
coracao-transplantado-php
```

## O código

`PedidosPdo` usa um SQL que os dois entendem. A troca cabe na conexão:

```php config/conexoes.php
<?php

function abrir(string $dsn, ?string $usuario = null, ?string $senha = null): PDO
{
    $pdo = new PDO($dsn, $usuario, $senha);
    $temporaria = str_starts_with($dsn, 'pgsql') ? 'TEMPORARY' : '';   // só neste exemplo

    $pdo->exec("CREATE $temporaria TABLE flores (nome TEXT PRIMARY KEY, centavos INTEGER NOT NULL, estoque INTEGER NOT NULL)");
    $pdo->exec("CREATE $temporaria TABLE pedidos (numero INTEGER PRIMARY KEY, cliente TEXT NOT NULL, entrega TEXT NOT NULL, situacao TEXT NOT NULL)");
    $pdo->exec("CREATE $temporaria TABLE itens (pedido INTEGER, flor TEXT, quantidade INTEGER, centavos INTEGER, PRIMARY KEY (pedido, flor))");
    $pdo->exec("INSERT INTO flores VALUES ('rosa', 550, 40), ('lírio', 1200, 2)");

    return $pdo;
}
```

## Os dados

Copiar **pelas portas** tem uma vantagem: cada pedido passa pelo domínio, e um dado estragado aparece na hora.

```php mudar.php
<?php

require 'vendor/autoload.php';
require 'config/conexoes.php';

use Nino\Pedido\Aplicacao\{CancelarPedido, FazerPedido, NovoPedido};
use Nino\Pedido\Infra\Avisos\AvisosNoTerminal;
use Nino\Pedido\Infra\Banco\{CatalogoPdo, PedidosPdo, TransacaoPdo};
use Nino\Pedido\Infra\RelogioDoSistema;

$velho = abrir('sqlite::memory:');
$novo = abrir('pgsql:host=127.0.0.1;dbname=floricultura', getenv('BANCO_USUARIO'), getenv('BANCO_SENHA'));

$fazer = fn (PDO $pdo) => new FazerPedido(new PedidosPdo($pdo), new CatalogoPdo($pdo), new AvisosNoTerminal(), new TransacaoPdo($pdo), new RelogioDoSistema());
$cancelar = fn (PDO $pdo) => new CancelarPedido(new PedidosPdo($pdo), new CatalogoPdo($pdo), new TransacaoPdo($pdo), new RelogioDoSistema());

// a vida no banco velho
foreach (['marta' => 12, 'joao' => 3, 'bia' => 1] as $quem => $rosas) {
    $fazer($velho)(new NovoPedido("$quem@example.com", new DateTimeImmutable('+5 days midnight'), ['rosa' => $rosas]));
}
$cancelar($velho)(43);

// a mudança
[$de, $para] = [new PedidosPdo($velho), new PedidosPdo($novo)];
foreach ($velho->query('SELECT numero FROM pedidos ORDER BY numero')->fetchAll(PDO::FETCH_COLUMN) as $numero) {
    $para->guardar($de->comNumero($numero));
}
foreach ($velho->query('SELECT nome, estoque FROM flores', PDO::FETCH_NUM) as [$flor, $estoque]) {
    $novo->prepare('UPDATE flores SET estoque = ? WHERE nome = ?')->execute([$estoque, $flor]);
}

// a conferência
foreach ([42, 43, 44] as $numero) {
    echo $numero, ' ', $para->comNumero($numero)->situacao->value, ' ', $para->comNumero($numero) == $de->comNumero($numero) ? 'igual' : 'DIFERENTE', "\n";
}

// a vida no banco novo
$feito = $fazer($novo)(new NovoPedido('rui@example.com', new DateTimeImmutable('+5 days'), ['rosa' => 2]));
echo $novo->getAttribute(PDO::ATTR_DRIVER_NAME), ": pedido {$feito->numero}\n";
```

```bash saída
42 aberto igual
43 cancelado igual
44 aberto igual
pgsql: pedido 45
```

O pedido seguinte saiu com o número 45, sem falhas nem repetição, e `FazerPedido` nem soube.

## As surpresas

| Assunto | O que muda |
| --- | --- |
| Tipos | SQLite aceita texto em coluna de número. PostgreSQL recusa |
| Ordem | Sem `ORDER BY`, cada banco devolve como quiser |
| Erros | Chave repetida: `23000` em um, `23505` no outro |
| Maiúsculas | `LIKE` ignora no MySQL, e não ignora no PostgreSQL |
| Números | `MAX + 1` só é seguro onde grava um por vez |
| Datas | Fuso, e a data `0000-00-00` do MySQL antigo |

Todas ficam no adaptador. É por isso que o teste de contrato precisa rodar contra o banco novo **antes** da troca.

## Com a loja aberta

Se a loja pode parar vinte minutos de madrugada, pare, copie, confira e ligue. É mais simples, e quase sempre é aceitável.

Se não pode:

**Virar sem parar**

```fluxo
Escrever nos dois | um adaptador grava no velho e no novo
Copiar o passado | em lotes, do mais antigo ao mais recente
Comparar | ler dos dois e registrar as diferenças
Ler do novo | o velho continua recebendo, por segurança
Desligar o velho | semanas depois
```

O passo “escrever nos dois” é uma classe, `PedidosEmDobro implements Pedidos`, que chama as duas. É aqui que a porta realmente se paga.

:::perigo
Gravar em dois bancos não é atômico: um pode aceitar, e o outro falhar. Escolha qual é o **oficial**, registre a falha do outro e confira com uma rotina.
:::

## Valeu ter as camadas?

Para trocar de banco uma vez em dez anos, sozinho, talvez não. As mesmas portas, porém, deram os testes em memória todos os dias. A troca vem de brinde.

## O que fica

- [ ] O contrato passa no banco novo.
- [ ] A cópia foi conferida, e não só contada.
- [ ] Sei como voltar, e até quando.
- [ ] Ensaiei com uma cópia dos dados reais.

> [!nao] E trocar por um banco de documentos?
>
> Aí o adaptador é outro, `PedidosMongo`, com o pedido e os itens em um documento só. O contrato é o mesmo. Já os **relatórios** em SQL precisam ser refeitos, e costumam ser a maior parte.

> [!atencao] Lembre assim
>
> O cérebro não muda. A cirurgia, sim, precisa de equipe.
