> [!definicao]
>
> Um **erro** é o PHP contando que não conseguiu fazer o que foi pedido. A mensagem tem sempre as mesmas partes: o **tipo**, **o que** houve, em **qual arquivo** e em **qual linha**.

> [!analogia] O bilhete da entregadora
>
> A Dora volta com as flores e um bilhete: “**Não entreguei.** Rua das Acácias, 40: não existe número 40.” Está tudo ali: o que falhou, onde e por quê. Dá para se irritar com o bilhete e amassar. Ou dá para **ler**, e ver que o endereço era 140. O erro do PHP é esse bilhete.

```animacao
bilhete-da-entregadora-php
```

## As partes

```php entrega.php
<?php
$pedido = ['cliente' => 'Marta', 'flor' => 'lírio'];
echo "Entregar para {$pedido['cliente']}\n";
echo "Endereço: {$pedido['endereco']}\n";
echo "Fim\n";
```

Rodando com `php entrega.php`:

```text saída
Entregar para Marta
Warning: Undefined array key "endereco" in entrega.php on line 4
Endereço: 
Fim
```

| Pedaço | Conta |
| --- | --- |
| `Warning` | O tipo: um aviso. O programa **continuou** |
| `Undefined array key "endereco"` | Não existe essa chave na lista |
| `entrega.php` | O arquivo |
| `on line 4` | A linha |

Repare que “Fim” apareceu. Um aviso não para o programa. É por isso que ele é perigoso: a entrega saiu **sem endereço**, e ninguém gritou.

## Os tipos, do leve ao grave

| Tipo | O que acontece |
| --- | --- |
| `Deprecated` | Funciona hoje, e vai sair em uma versão futura |
| `Warning` | Algo deu errado, e o programa seguiu |
| `Fatal error` | Parou naquela linha |
| `Parse error` | O arquivo tem erro de escrita: **nada** rodou |

Trate todos como erro. Aviso ignorado vira fatal no pior dia.

## Quando ele mostra um caminho

```php caminho.php
<?php
function preco(string $flor): int
{
    return match ($flor) {
        'rosa' => 5,
        'lírio' => 8,
    };
}

function total(array $flores): int
{
    return array_sum(array_map(preco(...), $flores));
}

echo total(['rosa', 'tulipa']), "\n";
```

Rodando com `php caminho.php`:

```text saída
Fatal error: Uncaught UnhandledMatchError: Unhandled match case 'tulipa' in caminho.php:4
Stack trace:
#0 caminho.php(12): preco('tulipa')
#1 caminho.php(15): total(Array)
#2 {main}
  thrown in caminho.php on line 4
```

`Uncaught` quer dizer que ninguém tratou o erro. A lista com `#0`, `#1` é o **caminho**, do lugar do erro até o começo:

1. Leia a **primeira linha**: não há resposta para `'tulipa'`
2. Desça até achar um arquivo **seu**
3. Pergunte: quem mandou `tulipa`? A última linha, em `total([...])`

## Os cinco de sempre

| Mensagem | Quase sempre é |
| --- | --- |
| `unexpected token "echo", expecting "," or ";"` | Faltou `;` na linha **de cima** |
| `Unclosed '{' on line 12` | Faltou fechar a chave |
| `Undefined variable $prexo` | Erro de digitação |
| `Call to undefined function ...` | Nome errado, ou falta uma extensão |
| `Call to a member function ... on null` | Você esperava um objeto, e veio nada |

## Tela branca

A página ficou vazia, sem mensagem? O erro existe, e está **escondido**. Rode no terminal, onde ele aparece:

```bash
php -d display_errors=1 pagina.php
```

Para ver só se a escrita está certa, sem executar:

```bash
php -l pagina.php
```

No seu computador, deixe os erros sempre visíveis, pelo [php.ini](/conceitos/php-ini). No servidor de verdade, o contrário: escondidos do visitante e **guardados** em um arquivo.

- [ ] Li a mensagem inteira antes de mexer
- [ ] Olhei a linha indicada e a de cima
- [ ] Não há nenhum aviso “que sempre aparece”

> [!nao] Pesquisar
>
> Copie a frase **sem** o nome do seu arquivo e das suas variáveis. “Undefined array key php” acha mil respostas. “Undefined array key endereco” não acha nenhuma.

> [!atencao] `@` na frente
>
> `@$pedido['endereco']` cala o aviso. O problema continua, e agora em silêncio. É como desligar o alarme porque ele apita.
