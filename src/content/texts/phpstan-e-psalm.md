> [!definicao]
>
> **Análise estática** é procurar defeitos **lendo** o código, sem rodar. O **PHPStan** e o **Psalm** seguem cada valor pelo programa e avisam onde a conta não fecha.

> [!analogia] O revisor da receita
>
> Antes de acender o forno, alguém lê a receita: “aqui diz para bater as claras, mas ninguém separou os ovos”. Não gastou farinha, não esperou assar. Ele não sabe se o bolo é **gostoso**: isso só provando. Sabe que, do jeito que está escrito, **não dá para fazer**.

```animacao
revisor-da-receita-php
```

## O que o PHP só diz na hora

O PHP só descobre certos erros quando passa pela linha. Se ela está em um caminho raro, o primeiro a passar é um cliente.

```php src/Entrega.php
<?php
declare(strict_types=1);

namespace Floricultura;

final class Entrega
{
    /** @var array<string, int> */
    private array $taxas = ['centro' => 800, 'praia' => 1500];

    public function taxa(string $bairro): ?int
    {
        return $this->taxas[$bairro] ?? null;
    }

    public function total(int $pedido, string $bairro): int
    {
        return $this->somar($pedido, $this->taxa($bairro));
    }

    private function somar(int $a, int $b): int
    {
        return $a + $b;
    }

    public function rotulo(string $bairro): string
    {
        return strtouper($bairro);
    }

    public function gratis(int $pedido): bool
    {
        if ($pedido >= 20000) {
            return true;
        }
    }
}
```

`php -l` diz que a escrita está certa. E está. Há três defeitos.

```yaml phpstan.neon
parameters:
    level: 8
    paths:
        - src
```

```bash
vendor/bin/phpstan analyse
```

```text saída
 ------ -------------------------------------------
  Line   Entrega.php
 ------ -------------------------------------------
  18     Parameter #2 $b of method Floricultura\Entrega::somar() expects int,
         int|null given.
  28     Function strtouper not found.
  33     Method Floricultura\Entrega::gratis() should return bool but return
         statement is missing.
 ------ -------------------------------------------
 [ERROR] Found 3 errors
```

Leia cada um:

1. **Linha 18**: `taxa` pode devolver `null`, e `somar` só aceita número. Com um bairro desconhecido, o programa cairia na frente do cliente.
2. **Linha 28**: `strtouper` não existe. É `strtoupper`.
3. **Linha 33**: abaixo de 200 reais, a função não devolve nada.

Nenhum teste foi escrito. Nada rodou.

## Os níveis

O PHPStan vai de **0 a 10**. Cada nível soma cobranças:

| Nível | Passa a cobrar |
| --- | --- |
| 0 | Classe e função que não existem |
| 3 | Tipo de retorno errado |
| 5 | Tipo de argumento errado |
| 6 | Tipos que faltam |
| 8 | Usar o que pode ser nulo |
| 9 e 10 | Valor de tipo desconhecido (`mixed`) |

Projeto novo: comece no **8** ou mais. Projeto antigo: comece no 0, limpe, suba um. O Psalm conta ao contrário: 1 é o mais severo, e 8, o mais tolerante.

## O projeto com 3 mil erros

Ligar a ferramenta em um projeto de dez anos desanima. Para isso existe a **linha de base** (*baseline*):

```text saída
$ vendor/bin/phpstan analyse --generate-baseline
Baseline generated with 2 errors
$ vendor/bin/phpstan analyse
  33     Method Floricultura\Entrega::gratis() should return bool but return
 [ERROR] Found 1 error
```

Ela fotografa os erros de hoje e os silencia. Daí em diante, só reclama dos **novos**. Note que dois entraram na foto e um **não**: uma função que promete um valor e às vezes não o devolve é defeito certo, e isso ele não aceita esconder. A dívida fica anotada em um arquivo, e ele só pode diminuir.

## Ensinar o que ele não sabe

O PHP não tem como dizer “lista de inteiros” na assinatura. O comentário diz:

```php
/** @param list<int> $precos */
function somar(array $precos): int
```

O próximo artigo trata só disso.

Em projetos Laravel, muita coisa acontece por mágica. Instale o **Larastan**, um complemento que explica o Laravel ao PHPStan.

## O que ele não vê

- Regra de negócio errada: cobrar 10% no lugar de 15% está perfeito, para ele.
- O que chega de fora: do formulário, do banco, de outro sistema.
- Se o código é bom de ler.

:::perigo
Não cale a ferramenta com `@phpstan-ignore` só para passar. Cada um desses é um defeito que você decidiu não olhar. Se precisar, escreva o motivo ao lado.
:::

## O que fica

- [ ] Roda no mesmo comando que os testes.
- [ ] O nível está no arquivo, e só sobe.
- [ ] Projeto antigo tem linha de base.
- [ ] Escolhi um dos dois. (O Psalm tem de especial seguir dados perigosos do formulário até o banco.)

> [!nao] Isso substitui testes?
>
> Não. Ele garante que a receita **dá para fazer**. O teste garante que o bolo **ficou bom**. Os dois juntos custam pouco e pegam quase tudo.

> [!atencao] Lembre assim
>
> Leia a receita antes de acender o forno.
