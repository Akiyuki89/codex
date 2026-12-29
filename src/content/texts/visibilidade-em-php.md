> [!definicao]
>
> A **visibilidade** diz de onde se pode usar uma propriedade ou um método. Fechar por dentro o que é só da classe se chama **encapsulamento**.

> [!analogia] O balcão e o caixa
>
> O cliente fala com o balcão: pede, paga, recebe. Ele não abre a **gaveta do caixa** para pegar o próprio troco, mesmo sendo honesto. Se pudesse, o Seu Nino nunca fecharia as contas. A gaveta tem dono. Quem quer algo dela **pede**, e o atendente faz do jeito certo.

```animacao
gaveta-do-caixa-php
```

## Tudo aberto

```php aberto.php
<?php
declare(strict_types=1);

class Caixa
{
    public int $saldo = 100;
}

$caixa = new Caixa();
$caixa->saldo = -5000;

echo $caixa->saldo, "\n";
```

Rodando com `php aberto.php`:

```text saída
-5000
```

Nenhum erro. Um caixa com cinco mil negativos, e qualquer uma das duzentas páginas pode ter feito isso.

## A gaveta fechada

```php fechado.php
<?php
declare(strict_types=1);

final class Caixa
{
    private int $saldo = 100;

    public function receber(int $valor): void
    {
        $this->conferir($valor);
        $this->saldo += $valor;
    }

    public function devolver(int $valor): void
    {
        $this->conferir($valor);
        if ($valor > $this->saldo) {
            throw new DomainException("só há $this->saldo no caixa");
        }
        $this->saldo -= $valor;
    }

    public function saldo(): int
    {
        return $this->saldo;
    }

    private function conferir(int $valor): void
    {
        if ($valor <= 0) {
            throw new DomainException('o valor deve ser positivo');
        }
    }
}

$caixa = new Caixa();
$caixa->receber(80);
echo $caixa->saldo(), "\n";

foreach ([fn () => $caixa->devolver(500), fn () => $caixa->saldo = 999, fn () => $caixa->conferir(1)] as $tentar) {
    try {
        $tentar();
    } catch (Throwable $erro) {
        echo $erro->getMessage(), "\n";
    }
}
```

Rodando com `php fechado.php`:

```text saída
180
só há 180 no caixa
Cannot access private property Caixa::$saldo
Call to private method Caixa::conferir() from global scope
```

Agora só há dois jeitos de o saldo mudar, e os dois conferem. Se um dia ele estiver errado, você procura em **uma** classe, e não no sistema inteiro.

## As três palavras

| | De fora | Nas filhas | Na própria classe |
| --- | --- | --- | --- |
| `public` | Sim | Sim | Sim |
| `protected` | Não | Sim | Sim |
| `private` | Não | Não | Sim |

“Filhas” são classes que herdam desta, no artigo sobre [herança](/conceitos/heranca-em-php). Na dúvida entre as duas últimas, `private`.

## O que é público é promessa

Alguém vai usar. Mudar depois quebra quem usou. Já o que é `private`, você reescreve quando quiser, e ninguém percebe. Comece fechado: abrir depois é fácil, e fechar depois é uma obra.

- [ ] As propriedades são `private`, ou só de leitura
- [ ] Só é `public` o que alguém de fora usa hoje

> [!nao] O private é por classe, e não por objeto
>
> Um caixa pode olhar o saldo privado de **outro** caixa. É útil em comparações: `$this->saldo === $outro->saldo`.

> [!atencao] Um get e um set para cada campo
>
> `getSaldo` e `setSaldo` deixam a gaveta aberta com mais letras. Ofereça **ações**: `receber`, `devolver`.
