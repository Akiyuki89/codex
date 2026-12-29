> [!definicao]
>
> Um **programa** é uma lista de ordens em um arquivo. O PHP lê de cima para baixo e obedece. O primeiro, por tradição, só escreve “Olá, mundo”.

> [!analogia] O bilhete na porta
>
> No primeiro dia, o Seu Nino pede ao neto Téo uma coisa simples: “escreva **Aberto** no cartão e ponha na porta”. Não é para vender flores. É para provar que o cartão existe, a caneta funciona e a porta está ali. O olá, mundo é esse cartão. Se ele aparece, o resto do caminho também funciona.

```animacao
bilhete-na-porta-php
```

## Escreva

Crie um arquivo chamado `ola.php`:

```php ola.php
<?php

echo "Olá, mundo!\n";
echo "Hoje chegaram girassóis.\n";
```

## Rode no terminal

```bash
php ola.php
```

```text saída
Olá, mundo!
Hoje chegaram girassóis.
```

Funcionou? Você é uma pessoa que programa. O resto é praticar.

## Cada sinal

| Pedaço | O que faz |
| --- | --- |
| `<?php` | “Daqui em diante é PHP.” Precisa estar no **começo**, sem espaço antes |
| `echo` | Escreva |
| `"..."` | O texto. As aspas dizem onde começa e onde acaba |
| `\n` | Pule para a linha de baixo |
| `;` | Fim da ordem. Como o ponto final de uma frase |

Repare que não há `?>` no fim. Em arquivo só de PHP, **não feche**. Um espaço esquecido depois do `?>` vai parar na página, e já causou muita dor de cabeça.

## Rode no navegador

```bash
php -S localhost:8000
```

Abra `http://localhost:8000/ola.php`. O texto aparece, mas **tudo em uma linha só**. Não é defeito. O navegador entende [HTML](/conceitos/o-que-e-html), e em HTML quem quebra a linha é uma etiqueta:

```php web.php
<?php

echo '<p>Olá, mundo!</p>';
echo '<p>Hoje chegaram girassóis.</p>';
```

Agora são dois parágrafos. O terminal gosta de `\n`. O navegador gosta de `<p>` e `<br>`.

## Mais de uma coisa por vez

```php contas.php
<?php

echo 2 + 3, "\n";
echo 'Uma dúzia custa R$ ', 12 * 5, "\n";
```

Rodando com `php contas.php`:

```text saída
5
Uma dúzia custa R$ 60
```

Sem aspas, `12 * 5` é uma **conta**. Com aspas, `'12 * 5'` seria só um texto com asterisco. Teste e veja.

## Erre de propósito

Apague um `;` e rode de novo:

```php sem-ponto.php
<?php

echo "Olá, mundo!\n"
echo "Hoje chegaram girassóis.\n";
```

O resultado:

```text saída
Parse error: syntax error, unexpected token "echo", expecting "," or ";" in sem-ponto.php on line 4
```

Ele diz o arquivo e a **linha**. Repare: o ponto faltou na linha 3, e ele reclamou da **4**. Ele só percebeu quando deu de cara com o próximo `echo`. Olhe sempre a linha indicada **e a de cima**.

- [ ] Rodei no terminal e no navegador
- [ ] Quebrei de propósito e li a mensagem

> [!nao] `echo` ou `print`?
>
> Os dois escrevem. O `echo` aceita várias coisas separadas por vírgula, e é o que todo mundo usa. Existe também a forma curta `<?= $nome ?>`, que você verá junto com HTML.

> [!atencao] Copiar e colar
>
> Digite. Os dedos erram, você conserta, e é assim que a mão aprende onde fica o ponto e vírgula.
