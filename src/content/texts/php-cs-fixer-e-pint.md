> [!definicao]
>
> Um **formatador** reescreve o código na aparência combinada, sem mudar o que ele faz. O **PHP CS Fixer** é o mais usado no PHP. O **Pint** é uma versão dele, feita pelo Laravel, que já vem regulada.

> [!analogia] A forma do pão
>
> Cada ajudante enrolava o pão francês de um jeito: um comprido, outro redondo. Metade da reunião era sobre isso. Compraram uma **máquina de modelar**. Todos saem iguais, e ninguém mais fala do assunto. O gosto é o mesmo: a máquina não mexe na massa. Pão mal **assado** ela não conserta.

```animacao
maquina-de-modelar-php
```

## A discussão que não vale a pena

Um escreve `if($x)`, outro `if ($x)`. Cada um arruma o do outro. No Git, a mudança de uma regra de preço aparece misturada com cem linhas de espaços, e ninguém enxerga o que importa.

## Um arquivo desarrumado

```php src/Preco.php
<?php
declare(strict_types=1);
namespace Floricultura;
use DateTime;
use ArrayObject;
class Preco{
  public function __construct(private int $centavos){}
     function comDesconto(int $p) : int { 
  if($p>100) return 0;
     $faixas = array(10,20);
  return $this->centavos-intdiv($this->centavos*$p,100);
  }
}
```

```json pint.json
{
    "preset": "per"
}
```

`per` é o padrão oficial da comunidade. Sem esse arquivo, o Pint usa o estilo do Laravel, que é um pouco diferente.

**Só apontar:**

```text saída
  ⨯
  ──────────────────────────────────────────────────────────────────────── PER  
    FAIL   ............................................. 1 file, 1 style issue  
  ⨯ src/Preco.php modifier_keywords, array_syntax, class_definition, single_s…  
```

**Arrumar:**

```text saída
<?php

declare(strict_types=1);

namespace Floricultura;

class Preco
{
    public function __construct(private int $centavos) {}
    public function comDesconto(int $p): int
    {
        if ($p > 100) {
            return 0;
        }
        $faixas = [10,20];
        return $this->centavos - intdiv($this->centavos * $p, 100);
    }
}
```

Os `use` que ninguém usava sumiram, `array()` virou `[]`, as chaves e os espaços ficaram no padrão e a função ganhou o `public`. O que o código **faz** continua igual.

E repare no que ele **deixou**: `$faixas` não serve para nada. Formatador não entende o sentido. Quem acha isso é a análise estática, no próximo artigo.

## Direto com o CS Fixer

O Pint é prático. O CS Fixer aceita ajuste fino:

```php .php-cs-fixer.dist.php
<?php

return (new PhpCsFixer\Config())
    ->setUnsupportedPhpVersionAllowed(true)
    ->setRules([
        '@PER-CS' => true,
        'no_unused_imports' => true,
        'ordered_imports' => true,
    ])
    ->setFinder(
        PhpCsFixer\Finder::create()->in(__DIR__ . '/src')
    );
```

Rodando com `php .php-cs-fixer.dist.php`:

```text saída

Found 0 of 1 files that can be fixed in 0.000 seconds, 16.00 MB memory used
```

Zero arquivos para arrumar: o Pint já tinha passado, e os dois concordam.

A linha `setUnsupportedPhpVersionAllowed` só está ali porque, em dezembro de 2026, o CS Fixer ainda não declarava suporte ao PHP 8.6 e se recusava a rodar nele. Até o 8.5, tire-a. Ferramentas que leem código costumam levar algumas semanas para acompanhar uma versão nova.

| | Pint | PHP CS Fixer |
| --- | --- | --- |
| Configurar | Quase nada | Regra por regra |
| Vem com | Laravel | Projetos em geral |
| Por dentro | É o CS Fixer | |

Escolha **um**. Dois formatadores no mesmo projeto ficam desfazendo o trabalho um do outro.

## Onde ligar

- **No editor**: ao salvar.
- **No servidor de testes**: com `--test`, que falha se alguém esqueceu.
- **No projeto antigo**: `pint --dirty` arruma só os arquivos que você mexeu.

Vai arrumar o projeto inteiro de uma vez? Faça em um commit **separado**, só disso. Depois ponha o número dele em um arquivo `.git-blame-ignore-revs`, para que o histórico de cada linha continue mostrando quem a escreveu de verdade.

## O que fica

- [ ] As regras estão em um arquivo, no Git.
- [ ] O servidor de testes confere.
- [ ] Ninguém comenta espaço em revisão de código.
- [ ] Regra “arriscada” (`risky`) só com testes: ela pode mudar o comportamento.

> [!nao] Qual estilo é o melhor?
>
> O que o time já usa. O ganho não está em quatro ou dois espaços: está em ser **igual** em todos os arquivos.

> [!atencao] Lembre assim
>
> A máquina dá a forma. Pão cru, ela não percebe.
