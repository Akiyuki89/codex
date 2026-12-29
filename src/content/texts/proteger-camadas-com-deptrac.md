> [!definicao]
>
> O **Deptrac** é um analisador que confere as dependências entre partes do código. Você descreve as camadas em um arquivo, e ele aponta cada `use`, `new` ou tipo que desobedece.

> [!analogia] A catraca do metrô
>
> Há um aviso: “entrada só com bilhete”. Com o aviso, a maioria paga. Com a **catraca**, todos. Ela não fica cansada na sexta à noite, não abre exceção para o amigo e não se ofende. O combinado do time é o aviso. O Deptrac é a catraca.

```animacao
catraca-do-metro-php
```

## Instalar e descrever

```bash
composer require --dev deptrac/deptrac
```

```yaml deptrac.yaml
deptrac:
    paths: [./src]

    layers:
        - name: Dominio
          collectors: [{ type: directory, value: src/[^/]+/Dominio/.* }]
        - name: Aplicacao
          collectors: [{ type: directory, value: src/[^/]+/Aplicacao/.* }]
        - name: Infra
          collectors: [{ type: directory, value: src/[^/]+/Infra/.* }]
        - name: Framework
          collectors: [{ type: classLike, value: ^(Illuminate|Symfony|Doctrine|GuzzleHttp)\\.* }]

    ruleset:
        Dominio: []
        Aplicacao: [Dominio]
        Infra: [Dominio, Aplicacao, Framework]
```

`layers` diz **o que é** cada camada: por pasta, ou por um padrão no nome da classe. `ruleset` diz quem ela pode citar. O que não está na lista é proibido.

```bash saída
$ vendor/bin/deptrac

 --------------------------
  Report
 -------------------- -----
  Violations           0
  Skipped violations   0
  Uncovered            0
  Allowed              33
  Warnings             0
  Errors               0
 -------------------- -----

saiu com 0
```

Zero violações. O `[^/]+` faz a regra valer para `Pedido`, `Entrega` e o que vier depois.

## Alguém com pressa

Um colega precisava avisar a cliente ao cancelar, e resolveu ali mesmo:

```php src/Pedido/Aplicacao/CancelarPedido.php
<?php

namespace Nino\Pedido\Aplicacao;

use Illuminate\Support\Facades\Mail;
use Nino\Pedido\Infra\Banco\PedidosPdo;

final readonly class CancelarPedido
{
    public function __construct(private PedidosPdo $pedidos, private Relogio $relogio) {}

    public function __invoke(int $numero): void
    {
        $pedido = $this->pedidos->comNumero($numero);
        $pedido->cancelar($this->relogio->agora());
        $this->pedidos->guardar($pedido);

        Mail::raw('Pedido cancelado.', fn ($m) => $m->to($pedido->cliente));
    }
}
```

O PHP aceita, os testes passam, a tela funciona.

```bash saída
$ vendor/bin/deptrac
 -------------------------- ---------------------------------------------------------------------------------------------------------
  Reason                     Aplicacao
 -------------------------- ---------------------------------------------------------------------------------------------------------
  DependsOnDisallowedLayer   Nino\Pedido\Aplicacao\CancelarPedido must not depend on Nino\Pedido\Infra\Banco\PedidosPdo
                             You are depending on token that is a part of a layer that you are not allowed to depend on. (Infra)
                             src/Pedido/Aplicacao/CancelarPedido.php:10
  DependsOnDisallowedLayer   Nino\Pedido\Aplicacao\CancelarPedido must not depend on Illuminate\Support\Facades\Mail
                             You are depending on token that is a part of a layer that you are not allowed to depend on. (Framework)
                             src/Pedido/Aplicacao/CancelarPedido.php:18
 -------------------------- ---------------------------------------------------------------------------------------------------------

 --------------------------
  Report
 -------------------- -----
  Violations           2
  Skipped violations   0
  Uncovered            0
  Allowed              33
  Warnings             0
  Errors               0
 -------------------- -----

saiu com 1
```

Arquivo, linha e o motivo. Saída diferente de zero, e a integração contínua barra o pedido de mudança.

## Uncovered e Skipped

- **Uncovered**: dependências para algo que não está em camada nenhuma. Não é erro. Olhe a lista de vez em quando com `--report-uncovered`: um framework que você esqueceu de declarar aparece ali. As classes do próprio PHP, como `PDO`, não contam.
- **Skipped**: violações que você mandou ignorar.

## Projeto antigo

Ligar isto em um sistema de cinco anos dá quatrocentas violações, e ninguém liga mais. Congele a dívida:

```bash saída
$ vendor/bin/deptrac --formatter=baseline --output=deptrac.baseline.yaml
deptrac:
  skip_violations:
    Nino\Pedido\Aplicacao\CancelarPedido:
      - Illuminate\Support\Facades\Mail
      - Nino\Pedido\Infra\Banco\PedidosPdo
```

Acrescente ao `deptrac.yaml`:

```yaml
imports:
    - deptrac.baseline.yaml
```

As antigas viram *skipped*. A **próxima** falha. E, a cada mês, apague umas linhas do arquivo.

## Também entre assuntos

Com `Pedido` e `Entrega` como camadas, dá para dizer que um só fala com o outro por `Aplicacao`. É o que mantém um monólito modular de pé.

## O desenho sai de graça

`--formatter=mermaidjs` ou `--formatter=graphviz-dot` geram o diagrama a partir do código. É o único desenho de arquitetura que nunca está desatualizado.

## Ou com o Pest

As regras de arquitetura do Pest cobrem os casos simples: “classes em `Dominio` não usam `Illuminate`”. O Deptrac é melhor quando há muitas camadas e uma tabela de quem pode o quê. Um dos dois basta.

## O que fica

- [ ] O `deptrac.yaml` está no repositório.
- [ ] A integração contínua falha com uma violação nova.
- [ ] As dívidas antigas estão em um arquivo que só diminui.
- [ ] O framework é uma camada declarada.

> [!nao] Ele pega um `now()` ou `config()`?
>
> Não conte com isso. Ele olha as **classes** citadas, e por isso pega uma facade como `Mail::`. Ao testar para este artigo, um `now()` dentro do domínio passou, mesmo com o tipo `function_call` ligado. Para funções, use a regra `not->toUse(['now', 'config'])` do Pest. Já um `app('mailer')` com texto dentro passa.

> [!atencao] Lembre assim
>
> Aviso educa. Catraca segura.
