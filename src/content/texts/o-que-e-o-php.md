> [!definicao]
>
> **PHP** é uma linguagem de programação: um jeito de escrever ordens que o computador entende. Ela nasceu para a **web**. Quando alguém abre uma página, o PHP monta essa página na hora e a entrega pronta.

> [!analogia] O florista e o buquê na hora
>
> Na floricultura do Seu Nino há dois tipos de arranjo. O da vitrine já está pronto, e é igual para todos. O **sob encomenda** é montado enquanto você espera: com o nome no cartão, a cor que pediu e as flores que chegaram hoje. Uma página comum é o arranjo da vitrine. Uma página em PHP é o buquê feito na hora.

```animacao
buque-na-hora-php
```

## Uma página que muda sozinha

Este é um programa em PHP. Não se preocupe em entender tudo:

```php saudacao.php
<?php
$cliente = 'Marta';
$flores = 12;

echo "Olá, $cliente! Seu buquê de $flores rosas está pronto.\n";
```

Rodando com `php saudacao.php`:

```text saída
Olá, Marta! Seu buquê de 12 rosas está pronto.
```

- `$cliente` e `$flores` guardam informações. Em PHP, esses nomes começam com cifrão
- `echo` quer dizer “escreva isto”
- Trocou `Marta` por `João`? A frase muda, sem mexer no resto

É essa a ideia inteira: **um modelo** e **dados** que mudam. Uma loja com mil produtos tem uma página só, montada mil vezes de formas diferentes.

## Servidor? Que servidor?

É um computador que fica ligado esperando pedidos. Você digita um endereço, o seu navegador pede, e o servidor responde. O PHP trabalha **lá**. O que chega ao seu celular já é a página montada. Por isso ninguém consegue ver o código PHP de um site: só o resultado.

## Onde ele aparece

| O que é | Exemplo |
| --- | --- |
| Sites e blogs | O WordPress inteiro é feito em PHP |
| Lojas | WooCommerce, Magento |
| Sistemas sob medida | Agenda de clínica, matrícula de escola, pedidos |
| APIs | O que alimenta um aplicativo de celular |
| Tarefas no terminal | Importar uma planilha toda madrugada |

Segundo o levantamento da [W3Techs](https://w3techs.com/technologies/details/pl-php) de dezembro de 2026, ele está em **67%** dos sites cuja linguagem de servidor é conhecida.

## Para o que ele não é a primeira escolha

- **Efeitos na tela do navegador.** Isso é trabalho do JavaScript
- **Jogos pesados e aplicativos de celular.** Há ferramentas próprias
- **Inteligência artificial e ciência de dados.** O Python tem muito mais material

Saber isso não diminui a linguagem. Ninguém reclama que a tesoura de poda não serve para cortar papel.

## O que você precisa saber antes

Quase nada. Ajuda conhecer um pouco de [HTML](/conceitos/o-que-e-html), que é a linguagem que descreve uma página. O resto vem aqui, na ordem, começando por instalar.

- [ ] Sei dizer onde o PHP roda: no servidor
- [ ] Sei por que não dá para ver o PHP de um site

> [!nao] O nome
>
> No começo era *Personal Home Page*, “página pessoal”: um conjunto de ferramentas que Rasmus Lerdorf fez para o site dele. Depois virou *PHP: Hypertext Preprocessor*, uma sigla que contém a si mesma. É uma brincadeira de programador.

> [!atencao] “PHP morreu”
>
> A frase circula há mais de dez anos, e uma versão nova sai todo ano. O artigo seguinte conta de onde vem a fama.
