> [!definicao]
>
> Um **depurador** deixa você **congelar** o programa em uma linha, olhar o valor de tudo e andar passo a passo. No PHP, quem faz isso é o **Xdebug**, uma extensão instalada à parte.

> [!analogia] O replay do gol
>
> O bandeirinha marcou impedimento. Quem estava no estádio discute de memória. Quem tem o **replay** para a imagem no momento do passe, avança quadro a quadro e vê onde estava o pé de cada um. O `var_dump` é perguntar a quem estava lá. O depurador é o replay com botão de pausa.

```animacao
replay-do-gol-php
```

## O jeito de sempre

```php
var_dump($total); die;
```

Funciona, e todos usam. O problema é o ritmo: descobre que a dúvida era outra, muda a linha, roda de novo, muda de novo. E um dia o `die` vai para o ar.

:::nota
Os testes deste artigo rodaram no **PHP 8.5**. Em dezembro de 2026, o Xdebug 3.5 ainda não aceitava o 8.6. Confira a página do projeto antes de instalar.
:::

## Um defeito para caçar

```php total.php
<?php
declare(strict_types=1);

function total(array $itens, int $desconto): int
{
    $soma = 0;

    foreach ($itens as $item) {
        $soma += $item['preco'] * $item['qtd'];
        $soma -= $desconto;
    }

    return $soma;
}

$itens = [
    ['flor' => 'rosa', 'preco' => 550, 'qtd' => 10],
    ['flor' => 'lírio', 'preco' => 1200, 'qtd' => 2],
];

echo total($itens, 500), "\n";
```

Rodando com `php total.php`:

```text saída
6900
```

Dez rosas são 5500, dois lírios são 2400. Com 500 de desconto, seriam **7400**. Saiu 6900.

## Instalar e ligar

O instalador de extensões do PHP é o **PIE**:

```bash
pie install xdebug/xdebug
```

E a configuração, em um arquivo da pasta `conf.d`:

```ini xdebug.ini
xdebug.mode = debug
xdebug.start_with_request = trigger
xdebug.client_host = 127.0.0.1
xdebug.client_port = 9003
```

- **mode**: o que ele deve fazer. `debug` é o passo a passo.
- **trigger**: só acorda quando pedirem, por uma extensão do navegador ou pela variável `XDEBUG_TRIGGER`.
- **client_host**: onde está o **editor**.

## Quem liga para quem

**O caminho da ligação**

```fluxo
Editor | Fica escutando na porta 9003
Navegador | Abre a página com o sinal de depurar
PHP com Xdebug | Liga para o editor
Editor | Manda: pare na linha 10
```

Quase todo mundo erra aqui: **o PHP procura o editor**, e não o contrário. Com PHP em contêiner, `127.0.0.1` é o próprio contêiner. Use `host.docker.internal`.

## Uma sessão de verdade

O editor conversa com o Xdebug por mensagens de texto. Escrevi um cliente pequeno que manda as mesmas ordens que um clique mandaria: parar na linha 10, olhar, seguir.

```text saída
ponto de parada na linha 10
parou na linha 10: flor=rosa soma=5500 -> um passo -> soma=5000
parou na linha 10: flor=lírio soma=7400 -> um passo -> soma=6900
terminou: 6900
```

Está na cara: o desconto saiu **duas vezes**, uma por item. A linha 10 devia estar **fora** do `foreach`.

## Os botões do editor

| Botão | O que faz |
| --- | --- |
| Continuar | Vai até o próximo ponto de parada |
| Passar por cima | Roda a linha e para na seguinte |
| Entrar | Entra na função chamada |
| Sair | Termina a função e volta |

O **ponto de parada condicional** é o melhor segredo: pare só se `$item['qtd'] > 100`. Você pula mil voltas e congela na que interessa.

No VS Code, a extensão se chama **PHP Debug**. O PhpStorm já traz tudo.

## Sem editor também ajuda

Com `xdebug.mode=develop`, o `var_dump` mostra o arquivo e a linha, e um erro vem com o caminho completo:

```php dump.php
<?php
$item = ['flor' => 'rosa', 'qtd' => 10];
var_dump($item);
```

Rodando com `php dump.php`:

```text saída
/projeto/dump.php:3:
array(2) {
  'flor' =>
  string(4) "rosa"
  'qtd' =>
  int(10)
}
```

## Quanto custa

```php conta.php
<?php
function f(int $n): int { return $n < 2 ? $n : f($n - 1) + f($n - 2); }
$t = hrtime(true);
f(27);
echo round((hrtime(true) - $t) / 1e6), " ms\n";
```

Rodando com `php conta.php`:

```text saída
xdebug.mode=off: 37 ms
xdebug.mode=debug: 97 ms
```

Ligado, ele pesa mesmo sem ninguém depurando. Em produção ele **não deve nem estar instalado**: quem conseguir acionar a sessão controla o seu programa.

## Não conectou?

- [ ] O editor está escutando **antes** de a página abrir.
- [ ] `client_host` aponta para a máquina do editor.
- [ ] O caminho do arquivo no servidor bate com o do editor (mapeamento).
- [ ] `xdebug_info()` em uma página mostra o que está valendo.

> [!nao] E o var_dump?
>
> Continua ótimo para uma dúvida de dez segundos. Quando você estiver no terceiro `var_dump` da mesma busca, abra o depurador.

> [!atencao] Lembre assim
>
> Pare a imagem no momento do passe. Discutir de memória cansa mais.
