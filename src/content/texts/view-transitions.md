Ao abrir um produto da lista, seria bom a foto **crescer** até o lugar dela na outra tela. O navegador faz isso comparando o antes e o depois.

```animacao
troca-de-tela-com-view-transition
```

## Na mesma página

```js
function mudar() {
  lista.classList.toggle("em-grade");
}

if (document.startViewTransition) {
  document.startViewTransition(mudar);
} else {
  mudar();                       /* navegador antigo: muda sem animar */
}
```

Sem mais nada, a tela inteira passa de uma para outra com um esmaecimento.

## Entre páginas diferentes

Basta CSS, **nas duas páginas**, e sem JavaScript. Vale para links do mesmo site.

```css
@view-transition {
  navigation: auto;
}
```

## Um elemento que viaja

Dê o mesmo nome ao elemento nos dois lados:

```css
/* na lista: só o item clicado */
.foto-escolhida { view-transition-name: foto-do-produto; }

/* na página do produto */
.foto-grande { view-transition-name: foto-do-produto; }
```

> [!atencao] Um nome por página
>
> Dois elementos visíveis com o mesmo nome cancelam a transição. Em uma lista, cada item precisa de um nome próprio.

## Ajustar a animação

O navegador cria pseudo-elementos com as imagens antiga e nova:

```css
::view-transition-group(*) { animation-duration: 250ms; }

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) { animation: none; }
}
```

## Pode usar?

- **Na mesma página:** todos os navegadores principais desde outubro de 2025.
- **Entre páginas:** todos desde dezembro de 2026. Nos antigos, a página troca sem animação.
