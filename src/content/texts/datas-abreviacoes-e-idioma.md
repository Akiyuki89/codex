> [!definicao]
>
> Estes elementos e atributos acrescentam um **significado que a máquina entende**: que “24 de dezembro” é uma data, que “OMS” é uma sigla e que “croissant” é francês.

## time

```html-vivo
<p>A festa é <time datetime="2026-12-24T20:00-03:00">hoje, às 20h</time>.</p>
```

A pessoa lê o texto. O navegador, um buscador ou um script lê o `datetime`, sempre no formato **ano-mês-dia**.

## abbr

```html-vivo
<p>
  A Organização Mundial da Saúde (<abbr>OMS</abbr>) publicou o guia.
  Depois, a <abbr title="Organização Mundial da Saúde">OMS</abbr> o revisou.
</p>
```

> [!atencao] Não conte com o title
>
> O texto do `title` só aparece ao parar o mouse em cima. No celular e pelo teclado, ele não existe. Escreva por extenso na primeira vez.

## lang

O idioma da página vai no `<html>`. Se um trecho está em outra língua, marque-o:

```html
<p>O lema era <span lang="en">move fast and break things</span>.</p>
```

O leitor de tela troca a pronúncia, e o CSS usa a hifenização e as aspas daquele idioma.

Para línguas escritas da direita para a esquerda, como árabe e hebraico, há o atributo `dir="rtl"`.

## Outros dois que ajudam

- **`<address>`:** as informações de contato do autor da página ou do artigo. Não serve para qualquer endereço.
- **`<wbr>`:** mostra onde uma palavra muito longa **pode** quebrar, sem hífen. Bom para endereços de internet.
