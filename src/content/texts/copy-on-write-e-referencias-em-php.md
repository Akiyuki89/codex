> [!definicao]
>
> **Cópia na escrita**, ou *copy-on-write*, é deixar duas variáveis dividirem o mesmo valor até uma delas mudar. **Contagem de referências** é o número, guardado em cada valor, de quantos apontam para ele. **Coletor de lixo** é a rotina que acha o que a contagem não consegue soltar.

> [!analogia] A apostila da turma
>
> Trinta alunos leem a mesma apostila, e uma só serve para todos. A Marta quer rabiscar a dela. Nessa hora, e **só nessa hora**, alguém tira uma cópia. Fotocopiar trinta no primeiro dia, para o caso de alguém querer escrever, seria papel jogado fora.

```animacao
apostila-da-turma-php
```

## Copiar não duplica

```php copia.php
<?php

function memoria(string $momento): void
{
    printf("%-22s %5.1f MB\n", $momento, memory_get_usage() / 1024 / 1024);
}

memoria('no começo');

$flores = range(1, 500_000);
memoria('lista criada');

$copia = $flores;
memoria('depois de copiar');

$copia[0] = 99;
memoria('depois de mudar uma');

unset($copia);
memoria('cópia descartada');
```

Rodando com `php copia.php`:

```text saída
no começo               0.4 MB
lista criada             8.4 MB
depois de copiar         8.4 MB
depois de mudar uma     16.5 MB
cópia descartada        8.4 MB
```

A linha `$copia = $flores` não gastou nada: as duas variáveis apontam para a **mesma lista**. Ao mudar um item, o PHP fez a cópia inteira, para a lista original não ser alterada junto.

A lição prática: passar um array grande para uma função é barato. Não use `&` “para economizar memória”.

## O perigo do `&`

O `&` cria uma **referência**: dois nomes para a mesma caixa. Mudar por um nome muda pelo outro, e o costume mais traiçoeiro é esquecer a referência aberta depois de um laço:

```php armadilha.php
<?php

$baldes = ['rosa' => 10, 'lírio' => 20, 'cravo' => 30];

foreach ($baldes as &$quantidade) {
    $quantidade++;
}

foreach ($baldes as $quantidade) {
    // só olhando
}

print_r($baldes);
```

Rodando com `php armadilha.php`:

```text saída
Array
(
    [rosa] => 11
    [lírio] => 21
    [cravo] => 21
)
```

O cravo deveria ser 31. Depois do primeiro laço, `$quantidade` continuou ligada ao cravo, e o segundo laço escreveu nele a cada volta. O último valor escrito foi o do lírio.

Dois consertos: `unset($quantidade)` logo depois do primeiro laço ou, melhor, não usar `&`:

```php
$baldes = array_map(fn (int $q) => $q + 1, $baldes);
```

## Objetos são diferentes

Com objetos, a variável guarda o **endereço**. Copiar a variável copia o endereço, e os dois nomes falam do mesmo objeto. Para ter outro, use `clone`.

| Valor | `$b = $a` e depois muda `$b` | `$a` muda? |
| --- | --- | --- |
| número, texto, array | cópia na escrita | não |
| objeto | mesmo objeto | sim |
| qualquer um, com `&` | mesma caixa | sim |

## Quando a memória volta

Cada valor conta quantos apontam para ele. `unset`, o fim da função ou uma nova atribuição diminuem a conta. Em zero, a memória é devolvida **na hora**.

Só há um caso em que isso falha: o círculo. O pedido aponta para a cliente, e a cliente aponta para o pedido:

```php circulo.php
<?php

final class No
{
    public ?No $par = null;
    public string $peso;

    public function __construct()
    {
        $this->peso = str_repeat('x', 1000);
    }
}

function criarPares(int $quantos): void
{
    for ($i = 0; $i < $quantos; $i++) {
        $pedido = new No();
        $cliente = new No();
        $pedido->par = $cliente;
        $cliente->par = $pedido;
    }
}

gc_disable();
criarPares(5000);
printf("ninguém usa mais: %.1f MB\n", memory_get_usage() / 1024 / 1024);

$soltos = gc_collect_cycles();
printf("%d objetos recolhidos: %.1f MB\n", $soltos, memory_get_usage() / 1024 / 1024);
```

Rodando com `php circulo.php`:

```text saída
ninguém usa mais: 13.5 MB
10000 objetos recolhidos: 0.6 MB
```

A função acabou e ninguém mais alcança os objetos, mas um segura o outro e a conta nunca chega a zero. O **coletor** procura esses grupos isolados e os solta. Ele vem ligado e trabalha sozinho quando os suspeitos se acumulam. Aqui foi desligado só para mostrar o efeito.

## No dia a dia

Em um site comum, a visita termina e o PHP devolve tudo. Vazamento quase não aparece. Ele aparece em **processos que ficam ligados**, como filas. Os suspeitos de sempre:

- [ ] Propriedade `static` que só cresce.
- [ ] Lista de “já processados” sem limite.
- [ ] Um array com o arquivo inteiro, em vez de linha por linha.
- [ ] Registro de consultas ligado em um trabalho longo.

> [!nao] `memory_limit` é um freio
>
> O erro “Allowed memory size exhausted” quer dizer que o script passou do limite do `php.ini`. Aumentar o número pode ser certo, mas antes pergunte por que ele precisa de tanto. Muitas vezes a resposta é um `fetchAll()` em uma tabela enorme.

> [!atencao] O que fica
>
> Copiar array é barato até alguém escrever. Evite `&`. A memória volta quando ninguém aponta para o valor, e o coletor cuida dos círculos.
