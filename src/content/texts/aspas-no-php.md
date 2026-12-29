> [!definicao]
>
> Um texto, em PHP, fica entre aspas. As **simples** guardam tudo ao pé da letra. As **duplas** procuram variáveis e sinais especiais, e trocam pelo valor.

> [!analogia] Copiar ou preencher
>
> O Seu Nino dá ao Téo um cartão que diz “Parabéns, **[nome]**”. Há dois jeitos de obedecer. Um é **copiar** exatamente, com colchetes e tudo. O outro é **preencher**: “Parabéns, Marta”. As aspas simples dizem “copie”. As duplas dizem “preencha”. Quem erra entrega um cartão escrito `[nome]`.

```animacao
copiar-ou-preencher-php
```

## Lado a lado

```php aspas.php
<?php

$nome = 'Marta';

echo 'Parabéns, $nome!\n';
echo "\n";
echo "Parabéns, $nome!\n";
```

Rodando com `php aspas.php`:

```text saída
Parabéns, $nome!\n
Parabéns, Marta!
```

Na primeira, nem o `$nome` nem o `\n` foram trocados.

## Juntar com ponto

```php junta.php
<?php

$flor = 'rosa';
$quantidade = 12;

echo 'São ' . $quantidade . ' ' . $flor . "s\n";
echo "São $quantidade {$flor}s\n";

$recado = 'Com carinho';
$recado .= ', João';
echo $recado, "\n";
```

Rodando com `php junta.php`:

```text saída
São 12 rosas
São 12 rosas
Com carinho, João
```

As duas primeiras dão o mesmo. `.=` **acrescenta** no fim.

## Quando usar as chaves

Repare no `{$flor}s`. Sem as chaves, o PHP procuraria uma variável chamada `$flors`. As chaves dizem **onde o nome acaba**. Use também com listas e objetos:

```php chaves.php
<?php

$pedido = ['cliente' => 'João', 'itens' => ['lírio', 'rosa']];

echo "Cliente: {$pedido['cliente']}\n";
echo "Primeiro item: {$pedido['itens'][0]}\n";
```

Rodando com `php chaves.php`:

```text saída
Cliente: João
Primeiro item: lírio
```

Contas e funções **não** funcionam dentro das aspas. Faça antes, guarde em uma variável, ou junte com o ponto.

## Uma aspa dentro do texto

| Quero escrever | Escrevo |
| --- | --- |
| copo d'água | `"copo d'água"`, ou `'copo d\'água'` |
| Ela disse “oi” com aspas retas | `'Ela disse "oi"'` |
| R$ 5 | `'R$ 5'`: nas duplas também dá, porque depois do `$` há um espaço |
| `$preco`, ao pé da letra | `'$preco'`, ou `"\$preco"` |

A barra invertida diz: “o próximo sinal é só um desenho”. Isso se chama **escapar**.

## Sinais especiais das duplas

| Sinal | Vira |
| --- | --- |
| `\n` | Nova linha |
| `\t` | Tabulação |
| `\"` | Uma aspa dupla |
| `\u{1F33B}` | Um caractere pelo código: 🌻 |

## Qual usar?

Texto fixo: **simples**. Com variável dentro: **duplas**. A diferença de velocidade é lenda. Escolha pela leitura.

- [ ] Sei o que muda entre `'$x'` e `"$x"`
- [ ] Uso chaves quando há letra grudada ou lista

> [!nao] `"${nome}"`
>
> Esse jeito antigo, com o cifrão do lado de fora, foi marcado para sair no PHP 8.2. Se encontrar, troque por `"{$nome}"`.

> [!atencao] Montar SQL com aspas duplas
>
> `"SELECT * FROM clientes WHERE nome = '$nome'"` é a falha de segurança mais famosa da web. Texto de fora nunca entra em um comando assim. O módulo de banco de dados mostra o jeito certo.
