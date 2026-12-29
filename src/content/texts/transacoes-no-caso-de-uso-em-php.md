> [!definicao]
>
> Uma **transação** faz várias gravações valerem juntas, ou nenhuma. A **borda do caso de uso** é o lugar certo para abri-la e fechá-la, porque só ele sabe quais gravações formam uma ação completa.

> [!analogia] A foto da turma
>
> O fotógrafo só dispara quando **todos** estão no lugar. Um piscou? Aquela não vale, faz outra. Quem decide a hora é ele, e não cada aluno. E ninguém segura a pose enquanto o fotógrafo vai ao mercado: vinte pessoas paradas, sem poder se mexer.

```animacao
foto-da-turma-php
```

## Por que não no repositório

Fazer um pedido grava em três lugares: baixa a rosa, baixa o lírio, insere o pedido. Se cada repositório abrir e fechar a **sua** transação, e o lírio acabar, as rosas já foram embora:

```php sem-transacao.php
<?php

require 'vendor/autoload.php';

use Nino\Pedido\Aplicacao\{FazerPedido, NovoPedido, Transacao};
use Nino\Pedido\Infra\Avisos\AvisosNoTerminal;
use Nino\Pedido\Infra\Banco\{CatalogoPdo, PedidosPdo, TransacaoPdo};
use Nino\Pedido\Infra\RelogioDoSistema;

$cadaUmPorSi = new class implements Transacao {
    public function tudoOuNada(callable $fazer): mixed
    {
        return $fazer();               // nenhuma transação
    }
};

$pdo = require 'config/banco.php';
$rosas = fn (): int => $pdo->query("SELECT estoque FROM flores WHERE nome = 'rosa'")->fetchColumn();

foreach (['cada um por si' => $cadaUmPorSi, 'tudo ou nada' => new TransacaoPdo($pdo)] as $nome => $transacao) {
    $fazer = new FazerPedido(new PedidosPdo($pdo), new CatalogoPdo($pdo), new AvisosNoTerminal(), $transacao, new RelogioDoSistema());
    $antes = $rosas();

    try {
        $fazer(new NovoPedido('joao@example.com', new DateTimeImmutable('+3 days'), ['rosa' => 5, 'lírio' => 9]));
    } catch (DomainException $e) {
        echo "$nome: {$e->getMessage()} Rosas: $antes → {$rosas()}\n";
    }
}
```

Rodando com `php sem-transacao.php`:

```text saída
cada um por si: Não há 9 de lírio. Rosas: 40 → 35
tudo ou nada: Não há 9 de lírio. Rosas: 35 → 35
```

Na primeira linha, cinco rosas sumiram. Não há pedido nenhum que as explique.

## A porta e o adaptador

```php src/Pedido/Aplicacao/Transacao.php
<?php

namespace Nino\Pedido\Aplicacao;

interface Transacao
{
    /**
     * @template T
     * @param callable(): T $fazer
     * @return T
     */
    public function tudoOuNada(callable $fazer): mixed;
}
```

```php src/Pedido/Infra/Banco/TransacaoPdo.php
<?php

namespace Nino\Pedido\Infra\Banco;

use Nino\Pedido\Aplicacao\Transacao;
use PDO;
use Throwable;

final readonly class TransacaoPdo implements Transacao
{
    public function __construct(private PDO $pdo) {}

    public function tudoOuNada(callable $fazer): mixed
    {
        $this->pdo->beginTransaction();

        try {
            $resultado = $fazer();
            $this->pdo->commit();

            return $resultado;
        } catch (Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }
}
```

O caso de uso diz **onde** começa e termina. O adaptador sabe **como**. No Laravel, é `DB::transaction($fazer)`. No Doctrine, `$em->wrapInTransaction($fazer)`.

A transação só vale para quem usa a **mesma** conexão. Por isso a montagem entrega o mesmo `$pdo` a todos.

## O que fica de fora

No `FazerPedido`, o aviso vem **depois** do `tudoOuNada`. Se estivesse dentro:

- O e-mail demora dois segundos, e as linhas das flores ficam presas por dois segundos. Outra cliente espera.
- O `commit` falha depois do e-mail, e a Marta recebe a confirmação de um pedido que não existe.

E depois, também há um risco: o programa pode morrer entre o `commit` e o aviso, e o aviso se perde. Quando isso não é aceitável, grava-se o recado **no banco, dentro da transação**, e outro processo o envia. É o padrão **outbox**.

**A ordem certa**

```fluxo
Abrir | começa a transação
Regras e gravações | só banco, e rápido
Fechar | commit
Avisar | e-mail, fila, outros sistemas
```

## Outras maneiras de pedir

- **Decorador**: um `ComTransacao` em volta do caso de uso, sem que ele saiba. Limpo, mas aí tudo fica dentro, até o aviso.
- **Middleware do barramento**: o Messenger traz o `doctrine_transaction`.

São boas opções quando os avisos já saem por evento ou outbox.

## Dentro de outra

Se um caso de uso chama outro, há duas transações, uma dentro da outra, e o PDO recusa a segunda com um erro. O Laravel aceita, com pontos de retorno. Melhor é não chegar lá: um caso de uso não chama outro.

## O que fica

- [ ] Nenhum repositório chama `commit`.
- [ ] Rede e e-mail estão fora da transação.
- [ ] Todos os adaptadores do banco dividem a conexão.
- [ ] Há um teste em que o segundo passo falha.

> [!nao] Só uma leitura precisa disso?
>
> Em geral, não. Se um relatório faz três consultas que precisam concordar entre si, uma transação só de leitura garante a mesma foto para as três.

> [!atencao] Lembre assim
>
> Todos no lugar, dispara. E ninguém segura a pose à toa.
