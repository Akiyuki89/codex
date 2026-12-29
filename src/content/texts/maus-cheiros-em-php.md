> [!definicao]
>
> Um **mau cheiro** é um sinal, visível no código, de que pode haver um problema mais fundo. Ele funciona hoje. O cheiro diz que a próxima mudança vai custar caro.

> [!analogia] A geladeira de república
>
> Nada está exatamente estragado. Mas há um pote sem nome, três caixas de leite abertas e um **cheirinho** quando se abre a porta. Dá para fechar e fingir. Na semana que vem vai ser pior. Quem abre todo dia já não sente: é a visita quem torce o nariz.

```animacao
geladeira-de-republica-php
```

## A lista

**1. A classe que faz tudo.** `Pedido.php`, 2.400 linhas. Todo mundo mexe nela, e todo mundo tem conflito no Git. *Comece por*: puxar para fora um grupo de métodos que usa as mesmas duas propriedades.

**2. O array misterioso.** O mais comum em PHP:

```php array.php
<?php

error_reporting(E_ALL);

function entregar(array $pedido): string
{
    return "Entregar {$pedido['qtd']} para {$pedido['cliente']['nome']}";
}

echo entregar(['quantidade' => 12, 'cliente' => ['nome' => 'Marta']]), "\n";
```

Rodando com `php array.php`:

```text saída
Warning: Undefined array key "qtd" em array.php on line 7
Entregar  para Marta
```

Uma chave com o nome errado, e a Dora sai com um bilhete em branco. Ninguém sabe o que o array contém sem ler quem o criou. *Comece por*: um objeto com propriedades. O editor completa e o PHPStan confere.

**3. Tudo é texto e número.** `function cobrar(string $email, string $cpf, int $valor)`. Nada impede passar o CPF no lugar do e-mail, ou reais no lugar de centavos. *Comece por*: [objetos de valor](/conceitos/objetos-de-valor-em-php) para dinheiro, e-mail e documento.

**4. O mesmo `switch` em cinco lugares.** `if ($tipo === 'vip')` no preço, no frete, no e-mail… Chega um tipo novo, e alguém esquece um. *Comece por*: pôr o comportamento em um enum com métodos, ou em uma [estratégia](/conceitos/strategy-em-php).

**5. Parâmetro `bool`.** `salvar($pedido, true, false)`. *Comece por*: dois métodos com nomes.

**6. A escada.** Quatro níveis de `if` e `foreach`. *Comece por*: sair cedo e extrair o miolo.

**7. O método invejoso.** Usa sete coisas do `Pedido` e nenhuma da própria classe. *Comece por*: mudá-lo de casa. Ele quer morar no `Pedido`.

**8. `static` e global por todo lado.** `Config::get()`, `Sessao::usuario()`. A classe parece não precisar de nada, e precisa. *Comece por*: receber no construtor.

**9. O `catch` vazio.** O erro aconteceu, e ninguém ficou sabendo. *Comece por*: registrar, ou deixar subir.

**10. O comentário que pede desculpas.** `// não mexer, não sei por que funciona`. *Comece por*: um teste em volta.

## Os do PHP antigo

| Cheiro | Hoje |
| --- | --- |
| `==` | `===` |
| `isset($x) ? $x : ''` | `$x ?? ''` |
| `@file_get_contents()` | Trate o erro |
| HTML, SQL e regra no mesmo arquivo | Separe a página da lógica |
| `extract($_POST)` | **Nunca**. Cria variáveis com nomes vindos de fora |
| `include $_GET['pagina']` | Uma lista fixa. É falha de segurança |

Os dois últimos já passaram de cheiro. São incêndio.

## Um número que ajuda

O arquivo mais feio do projeto pode ser um que ninguém abre há seis anos. Deixe-o. O que importa é feio **e** muito mexido:

```bash
git log --since='1 year ago' --name-only --pretty= -- '*.php' | sort | uniq -c | sort -rn | head
```

Os três primeiros dessa lista são onde o seu tempo rende.

## Que as máquinas sintam

O PHPStan acha vários: tipo que não bate, código que nunca roda, array sem forma. O `phpmd` e o `PHP Insights` medem tamanho e complexidade. Sirva-se dos números como convite para olhar, e não como nota. Uma função longa que é uma lista reta de passos pode estar ótima.

## O que fica

- [ ] Sei os três arquivos que mais mudam.
- [ ] Nenhum array com chaves mágicas passa entre classes.
- [ ] Os cheiros viram uma melhora pequena, e não um projeto.
- [ ] Nenhum `catch` vazio.

> [!nao] Como falar disso na revisão?
>
> Do código, e nunca da pessoa. “Este array me obrigou a abrir três arquivos” ajuda. “Que código ruim” não.

> [!atencao] Lembre assim
>
> Sentiu o cheirinho? Um pote por dia, e a geladeira fica boa.
