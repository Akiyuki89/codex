> [!definicao]
>
> **Migrar** aqui é tirar uma regra de cada vez do código antigo e levá-la para as camadas novas, com o sistema funcionando o tempo todo. A técnica de cercar o antigo aos poucos chama-se **strangler fig**, a figueira que cresce em volta da árvore velha.

> [!analogia] A troca de pneu do caminhão de mudança
>
> Ninguém troca os seis pneus de uma vez com a carga em cima. Levanta-se **um** lado, troca-se um, desce, anda-se um pouco, confere-se. Se algo ranger, você sabe qual foi. No fim da semana, os seis são novos, e a mudança chegou.

```animacao
pneus-do-caminhao-php
```

## Escolher a primeira

Não comece pelo cadastro de bairros, que é fácil e não dói. Nem pelo módulo mais assustador. Procure uma ação que:

- mude com frequência (`git log` conta);
- tenha regra de verdade;
- caiba em uma semana.

“Cancelar pedido” serve.

## Antes: a foto

O código antigo mistura tudo, e ninguém lembra as regras. Então registre o que ele **faz**, certo ou errado:

```php antigo.php
<?php

function cancelar_antigo(PDO $pdo, int $id, string $hoje): string
{
    $p = $pdo->query("SELECT * FROM pedidos WHERE numero = $id")->fetch(PDO::FETCH_ASSOC);
    if (! $p) {
        return '404';
    }
    if ($p['situacao'] !== 'aberto' || $hoje >= $p['entrega']) {
        return 'erro: Não dá mais para cancelar.';
    }
    foreach ($pdo->query("SELECT * FROM itens WHERE pedido = $id")->fetchAll(PDO::FETCH_ASSOC) as $i) {
        $pdo->exec("UPDATE flores SET estoque = estoque + {$i['quantidade']} WHERE nome = '{$i['flor']}'");
    }
    $pdo->exec("UPDATE pedidos SET situacao = 'cancelado' WHERE numero = $id");

    return 'ok';
}
```

```php foto.php
<?php

/** Roda cada caso em um banco novo, e anota a resposta e o que ficou */
function foto(callable $cancelar): array
{
    $foto = [];
    foreach (['aberto', 'entregue', 'cancelado'] as $situacao) {
        foreach (['2027-05-08', '2027-05-09'] as $hoje) {
            foreach ([42, 7] as $numero) {
                $pdo = new PDO('sqlite::memory:');
                $pdo->exec('CREATE TABLE flores (nome TEXT PRIMARY KEY, centavos INTEGER, estoque INTEGER)');
                $pdo->exec('CREATE TABLE pedidos (numero INTEGER PRIMARY KEY, cliente TEXT, entrega TEXT, situacao TEXT)');
                $pdo->exec('CREATE TABLE itens (pedido INTEGER, flor TEXT, quantidade INTEGER, centavos INTEGER, PRIMARY KEY (pedido, flor))');
                $pdo->exec("INSERT INTO flores VALUES ('rosa', 550, 28)");
                $pdo->exec("INSERT INTO pedidos VALUES (42, 'marta@example.com', '2027-05-09', '$situacao')");
                $pdo->exec("INSERT INTO itens VALUES (42, 'rosa', 12, 550)");

                $resposta = $cancelar($pdo, $numero, $hoje);
                $foto["$situacao $hoje $numero"] = $resposta
                    . ' | ' . $pdo->query('SELECT situacao FROM pedidos')->fetchColumn()
                    . ' | ' . $pdo->query('SELECT estoque FROM flores')->fetchColumn();
            }
        }
    }

    return $foto;
}
```

Doze casos em um laço. A foto é o seu cinto de segurança.

## Os cinco passos

**Um por vez, cada um publicado**

```fluxo
1. Extrair | o miolo do controlador vira uma classe
2. Entidade | as condições viram um método do Pedido
3. Porta | o SQL vai para trás de uma interface
4. Transação | tudo ou nada, por uma porta
5. Desligar | o controlador chama o novo, e o velho é apagado
```

**Passo 1.** Recortar e colar, sem melhorar nada. A tentação de arrumar “só isto” é a origem dos acidentes.

**Passo 2.** `if ($p['situacao'] !== 'aberto' ...)` vira `$pedido->cancelar($agora)`.

**Passos 3 e 4.** Chegamos às classes deste módulo.

```php passos.php
<?php

require 'vendor/autoload.php';
require 'antigo.php';
require 'foto.php';

use Nino\Pedido\Aplicacao\{CancelarPedido, PedidoNaoEncontrado, Relogio};
use Nino\Pedido\Dominio\PedidoRecusado;
use Nino\Pedido\Infra\Banco\{CatalogoPdo, PedidosPdo, TransacaoPdo};

$novo = function (PDO $pdo, int $id, string $hoje): string {
    $relogio = new class($hoje) implements Relogio {
        public function __construct(private string $hoje) {}

        public function agora(): DateTimeImmutable
        {
            return new DateTimeImmutable($this->hoje);
        }
    };

    try {
        (new CancelarPedido(new PedidosPdo($pdo), new CatalogoPdo($pdo), new TransacaoPdo($pdo), $relogio))($id);

        return 'ok';
    } catch (PedidoNaoEncontrado) {
        return '404';
    } catch (PedidoRecusado $e) {
        return 'erro: ' . $e->getMessage();
    }
};

$antes = foto(cancelar_antigo(...));
$depois = foto($novo);

echo count($antes), " casos, ", count(array_diff_assoc($depois, $antes)), " diferentes\n\n";
foreach (array_diff_assoc($depois, $antes) as $caso => $valor) {
    echo "$caso\n  antes:  {$antes[$caso]}\n  depois: $valor\n";
}
```

Rodando com `php passos.php`:

```text saída
12 casos, 5 diferentes

aberto 2027-05-09 42
  antes:  erro: Não dá mais para cancelar. | aberto | 28
  depois: erro: No dia da entrega não dá mais para cancelar. | aberto | 28
entregue 2027-05-08 42
  antes:  erro: Não dá mais para cancelar. | entregue | 28
  depois: erro: O pedido 42 já está entregue. | entregue | 28
entregue 2027-05-09 42
  antes:  erro: Não dá mais para cancelar. | entregue | 28
  depois: erro: O pedido 42 já está entregue. | entregue | 28
cancelado 2027-05-08 42
  antes:  erro: Não dá mais para cancelar. | cancelado | 28
  depois: erro: O pedido 42 já está cancelado. | cancelado | 28
cancelado 2027-05-09 42
  antes:  erro: Não dá mais para cancelar. | cancelado | 28
  depois: erro: O pedido 42 já está cancelado. | cancelado | 28
```

As diferenças estão só no **texto** da mensagem, que agora explica o motivo. Situação e estoque ficaram iguais nos doze. É uma mudança para melhor, e foi vista e aceita, em vez de descoberta pela cliente.

## Passo 5: a chave

Publique com uma chave de configuração que escolhe o caminho:

```php
return config('loja.cancelar_novo')
    ? $this->novo($numero)
    : $this->antigo($numero);
```

Ligue para você, depois para um décimo das visitas, depois para todos. Deu errado? Desligue, sem publicar nada. Depois de umas semanas, **apague o velho e a chave**. Muita migração para aqui, e o projeto fica com dois de cada coisa.

## O que o código antigo pode escrever

Enquanto os dois convivem, ambos gravam nas mesmas tabelas. Não mude o formato das colunas no meio. Se `situacao` ganhar um valor novo, o código velho precisa saber lidar com ele.

## Quando parar

Migre onde dói. Uma tela que ninguém toca há três anos pode morrer velha e feliz. Em muitos sistemas, um quinto do código recebe quase todas as mudanças, e é só esse quinto que paga o esforço.

## O que fica

- [ ] Escolhi uma ação, e não o sistema.
- [ ] A foto existia antes da primeira mudança.
- [ ] Cada passo foi publicado sozinho.
- [ ] O código velho e a chave foram apagados.

> [!nao] E reescrever do zero?
>
> O sistema velho tem anos de casos estranhos resolvidos, que ninguém documentou. O novo os redescobre um a um, com clientes reclamando, enquanto o velho continua mudando. Aos poucos demora mais no papel, e menos na vida.

> [!atencao] Lembre assim
>
> Um pneu por vez, e o caminhão segue.
