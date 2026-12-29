> [!definicao]
>
> **Propriedades** são as variáveis do objeto. **Métodos** são as funções dele. Dentro de um método, `$this` é o próprio objeto.

> [!analogia] A ficha do canteiro
>
> Na cabeceira de cada canteiro há uma ficha: “rosas, 40 pés, regado ontem”. E há também o que se **faz** ali: regar, podar, colher. Quem colhe risca o número na **mesma ficha**. Se um anotasse no caderno e outro na parede, ninguém saberia quantos pés restam. O dado e quem mexe nele ficam no mesmo lugar.

```animacao
ficha-do-canteiro-php
```

## Dados e ações juntos

```php canteiro.php
<?php
declare(strict_types=1);

class Canteiro
{
    public string $flor = 'rosa';
    public int $pes = 40;
    public ?string $ultimaRega = null;

    public function colher(int $quantos): int
    {
        if ($quantos > $this->pes) {
            throw new InvalidArgumentException("só há $this->pes pés");
        }
        $this->pes -= $quantos;

        return $this->pes;
    }

    public function precisaDeRega(): bool
    {
        return $this->ultimaRega === null;
    }
}

$canteiro = new Canteiro();
echo $canteiro->colher(12), "\n";
var_dump($canteiro->precisaDeRega());

try {
    $canteiro->colher(100);
} catch (InvalidArgumentException $erro) {
    echo $erro->getMessage(), "\n";
}
```

Rodando com `php canteiro.php`:

```text saída
28
bool(true)
só há 28 pés
```

`colher` confere **antes** de mudar. Se essa conferência ficasse em cada página que colhe, uma delas esqueceria.

## O $this

Dentro da classe, `$pes` seria uma variável qualquer, que não existe. `$this->pes` é “os pés **deste** canteiro”. Esquecer o `$this` é o erro mais comum de quem começa.

## O tipo protege

```php tipo.php
<?php
declare(strict_types=1);

class Canteiro
{
    public int $pes = 40;
    public string $responsavel;
}

$c = new Canteiro();

foreach ([fn () => $c->pes = 'muitos', fn () => $c->responsavel, fn () => $c->pés = 3] as $tentar) {
    try {
        $tentar();
        echo "passou\n";
    } catch (TypeError|Error $erro) {
        echo $erro->getMessage(), "\n";
    }
}
```

Rodando com `php tipo.php`:

```text saída
Cannot assign string to property Canteiro::$pes of type int
Typed property Canteiro::$responsavel must not be accessed before initialization
Deprecated: Creation of dynamic property Canteiro::$pés is deprecated in tipo.php on line 12
passou
```

Três situações:

1. Texto onde se espera número: **recusado**
2. `$responsavel` tem tipo, mas nunca recebeu valor: ler dá erro. Dê um valor inicial, ou exija no [construtor](/conceitos/construtor-em-php)
3. `$pés`, com acento, não existe na classe. O PHP **criou na hora** e só avisou. Isso está marcado para virar erro no PHP 9

## Pergunte ao objeto, em vez de fazer por ele

| Em vez de | Prefira |
| --- | --- |
| `if ($c->ultimaRega === null)` em cinco arquivos | `if ($c->precisaDeRega())` |
| `$c->pes -= 12;` em qualquer lugar | `$c->colher(12);` |

Se a regra mudar para “regar a cada dois dias”, muda-se **um** método.

- [ ] Toda propriedade tem tipo
- [ ] Nenhuma regra sobre o canteiro vive fora dele

> [!nao] Vários de uma vez
>
> Um método que devolve `$this` permite encadear: `$vaso->regar(200)->adubar()`. É comum em construtores de consultas.

> [!atencao] A classe de duzentos métodos
>
> `Loja` vende, entrega, paga, envia e-mail e emite nota. Se você precisa de “e” para explicar o que ela é, são várias.
