> [!definicao]
>
> O **editor** é o programa onde se escreve o código. Os bons conhecem a linguagem: completam nomes, sublinham erros e levam você de uma peça a outra com um clique.

> [!analogia] A tesoura do jardineiro
>
> Dá para cortar galho com faca de cozinha. Também dá para cortar o dedo. O Seu Nino tem **duas tesouras de poda**: uma pesada, que corta tudo e veio pronta, e uma leve, em que ele trocou a mola e o cabo até ficar do seu jeito. As duas são ótimas. O erro é continuar com a faca.

```animacao
tesoura-do-jardineiro-php
```

## Os dois

| | PhpStorm | VS Code |
| --- | --- | --- |
| Feito para | PHP, desde o início | Qualquer linguagem |
| Preço | Pago, com 30 dias de teste. Grátis para estudantes e professores | Grátis |
| Primeiro dia | Já entende PHP, Laravel e banco | Precisa de extensões |
| Peso | Pede memória, 8 GB ou mais | Leve |
| Mudar um nome no projeto todo | Seguro | Depende da extensão |

**Vai aprender em um computador simples?** VS Code. **Vai viver de PHP?** Experimente o PhpStorm por um mês. Nenhuma das escolhas é para sempre: o código é o mesmo.

## VS Code, em quatro passos

1. Instale em [code.visualstudio.com](https://code.visualstudio.com/)
2. Em Extensões, procure **PHP Intelephense** e instale
3. Ainda em Extensões, procure por `@builtin php` e desligue o **PHP Language Features**, para os dois não falarem ao mesmo tempo
4. Abra a **pasta** do projeto, e não um arquivo solto

Depois, em Configurações, procure por *format on save* e ligue. O código se arruma ao salvar.

## O que ele faz por você

Veja um erro comum:

```php errado.php
<?php
$preco = 25;
echo "Total: $prexo\n";
```

No bloco de notas, nada parece errado. No editor, `$prexo` aparece **sublinhado** antes de você rodar. Quem não usa editor descobre assim:

```text saída

Warning: Undefined variable $prexo in errado.php on line 3
Total: 
```

## Três atalhos que valem o dia

| O que faz | PhpStorm | VS Code |
| --- | --- | --- |
| Ir até onde aquilo foi criado | Ctrl + clique | Ctrl + clique |
| Achar um arquivo pelo nome | Shift duas vezes | Ctrl + P |
| Renomear em todo lugar | Shift + F6 | F2 |

No Mac, troque Ctrl por Cmd.

## O terminal está ali dentro

Os dois têm um terminal embutido, já aberto na pasta certa. No VS Code, é Ctrl + `'` no teclado brasileiro, ou menu Terminal. Assim você edita em cima e roda embaixo.

- [ ] Abri a pasta inteira do projeto
- [ ] O erro de digitação aparece sublinhado
- [ ] Formatar ao salvar está ligado

> [!nao] O arquivo `.editorconfig`
>
> Um arquivinho na pasta diz “quatro espaços, UTF-8”. Os dois editores obedecem, e o time para de brigar por causa de espaço.

> [!atencao] Trinta extensões no primeiro dia
>
> O editor fica lento, e duas delas discordam entre si. Comece com uma. Instale outra quando sentir falta.
