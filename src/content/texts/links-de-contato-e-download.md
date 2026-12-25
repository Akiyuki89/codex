> [!definicao]
>
> O `href` não aceita só páginas. Com `mailto:`, ele abre o **e-mail**; com `tel:`, faz uma **ligação**; e, com o atributo `download`, **salva um arquivo**.

## E-mail

```html
<a href="mailto:contato@exemplo.com">contato@exemplo.com</a>

<!-- Já com o assunto preenchido -->
<a href="mailto:contato@exemplo.com?subject=Encomenda%20de%20bolo">
  Encomendar por e-mail
</a>
```

No assunto, `%20` é o espaço: caracteres especiais precisam ser codificados.

> [!atencao] Nem todo mundo tem um programa de e-mail
>
> Em muitos computadores, o clique não faz nada. Mostre o endereço **no texto do link**, para a pessoa poder copiar.

## Telefone

```html
<a href="tel:+551333330000">(13) 3333-0000</a>
```

No `href`, use o formato internacional: `+`, código do país, DDD e número, sem espaços. No texto, escreva do jeito que as pessoas leem.

Para o WhatsApp, o endereço é `https://wa.me/` seguido do número, com o código do país e **sem** o `+`.

## Download

```html
<a href="/arquivos/cardapio.pdf" download>Baixar o cardápio (PDF, 2 MB)</a>

<!-- Sugere outro nome para o arquivo salvo -->
<a href="/arquivos/c-2026-12.pdf" download="cardapio-dezembro.pdf">
  Baixar o cardápio de dezembro (PDF, 2 MB)
</a>
```

Sem o atributo, o navegador **abre** o que ele sabe mostrar, como PDF e imagem. Com ele, o arquivo é salvo.

> [!nao] download em arquivo de outro site
>
> O navegador ignora o atributo quando o arquivo está em **outro domínio**. Nesse caso, quem decide é o servidor do arquivo, com o cabeçalho `Content-Disposition: attachment`.
