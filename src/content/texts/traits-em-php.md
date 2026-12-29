> [!definicao]
>
> Uma **trait** é um conjunto de métodos e propriedades que o PHP copia para dentro das classes que a usam. É um “copiar e colar” feito pela linguagem.

> [!analogia] O adesivo de instruções
>
> Vários produtos da loja levam o mesmo adesivo: “regar pela manhã”. Vai no vaso, no saco de terra e no regador. Um regador não **é** um saco de terra, e não são da mesma família. Só levam o mesmo adesivo. Um é prático. Um vaso com quinze adesivos já não deixa ver o vaso.

```animacao
adesivo-de-instrucoes-php
```

## Colar em várias classes

```php datas.php
<?php
declare(strict_types=1);

trait TemHistorico
{
    /** @var list<string> */
    private array $historico = [];

    protected function anotar(string $texto): void
    {
        $this->historico[] = $texto;
    }

    public function historico(): string
    {
        return implode(' > ', $this->historico);
    }
}

final class Pedido
{
    use TemHistorico;

    public function pagar(): void
    {
        $this->anotar('pago');
    }

    public function enviar(): void
    {
        $this->anotar('enviado');
    }
}

final class Canteiro
{
    use TemHistorico;

    public function podar(): void
    {
        $this->anotar('podado');
    }
}

$pedido = new Pedido();
$pedido->pagar();
$pedido->enviar();
$canteiro = new Canteiro();
$canteiro->podar();

echo $pedido->historico(), ' | ', $canteiro->historico(), "\n";
```

Rodando com `php datas.php`:

```text saída
pago > enviado | podado
```

Cada classe ganhou a **sua** cópia. O histórico do pedido não se mistura com o do canteiro.

## Dois com o mesmo nome

```php conflito.php
<?php
declare(strict_types=1);

trait Ingles
{
    public function ola(): string
    {
        return 'hello';
    }
}

trait Portugues
{
    public function ola(): string
    {
        return 'olá';
    }
}

final class Recepcao
{
    use Ingles, Portugues {
        Portugues::ola insteadof Ingles;
        Ingles::ola as olaTurista;
    }
}

$r = new Recepcao();
echo $r->ola(), ', ', $r->olaTurista(), "\n";
```

Rodando com `php conflito.php`:

```text saída
olá, hello
```

`insteadof` diz qual fica, e `as` dá outro nome à que sobrou. Se você precisou disso, desconfie do desenho.

## O que ela esconde

- Quem lê `Pedido` vê `$this->anotar()` e não acha o método. Está em **outro arquivo**
- A trait pode exigir coisas da classe, como uma propriedade `$id`, sem avisar
- Não é um **tipo**: você não consegue pedir “algo que tenha histórico” em um parâmetro. Para isso, junte uma interface

## A alternativa

```php
final class Pedido
{
    public function __construct(private Historico $historico = new Historico()) {}
}
```

Um objeto `Historico` guardado dentro. Faz o mesmo, aparece no construtor e dá para trocar no teste. Quase sempre é melhor.

## Onde a trait serve bem

| Uso | Exemplo |
| --- | --- |
| Miudeza técnica que se repete | Preencher `criado_em` |
| Ajudantes em testes | Limpar o banco antes de cada um |
| Pedido do framework | `HasFactory`, `SoftDeletes`, no Laravel |

- [ ] A trait não depende de nada escondido
- [ ] Nenhuma classe usa mais de três

> [!nao] Ela pode ter requisitos
>
> Um método `abstract` dentro da trait obriga a classe a fornecê-lo. É o jeito honesto de dizer “eu preciso de um `id()`”.

> [!atencao] Quebrar uma classe grande em traits
>
> Mil linhas viram quatro traits de 250, usadas só ali. A classe continua com mil linhas, agora em cinco arquivos.
