## O problema

Um componente que precisa de uma folha de estilo dependia de alguém lembrar de colocá-la no `<head>`. Se ela demorasse, o conteúdo aparecia sem estilo e depois pulava.

> [!definicao]
>
> No React 19, um `<link>` ou um `<style>` com a prop **`precedence`** pode ficar dentro do componente. O React o leva para o `<head>`, sem repetir e na ordem certa.

## Com um arquivo

```tsx
function Mapa() {
  return (
    <>
      <link rel="stylesheet" href="/mapa.css" precedence="medium" />
      <div className="mapa" />
    </>
  );
}
```

- Se dez componentes pedirem o mesmo `href`, ele entra **uma vez**.
- O React **espera** a folha carregar antes de mostrar o componente. Com um `<Suspense>` em volta, aparece o fallback.

## Com CSS no próprio componente

```tsx
function Cartao({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style href="cartao" precedence="medium">{`
        .cartao { padding: 16px; border-radius: 8px; }
      `}</style>
      <article className="cartao">{children}</article>
    </>
  );
}
```

Aqui, o `href` é só um **identificador**, para o React reconhecer estilos iguais.

## A ordem

O `precedence` é um nome que **você** inventa. O React organiza os grupos pela ordem em que os encontra: o primeiro nome que aparece fica por baixo, e os seguintes o vencem.

```tsx
<link rel="stylesheet" href="/base.css" precedence="base" />
<link rel="stylesheet" href="/tema.css" precedence="tema" />
{/* tema.css vem depois de base.css, então vence */}
```

> [!atencao] Fica na página
>
> A folha pode continuar no `<head>` depois que o componente sai. E mudar o conteúdo de um `<style>` já inserido não tem efeito.

> [!sim] Quem usa isso
>
> Principalmente **autores de bibliotecas** e quem carrega CSS de terceiros sob demanda. No dia a dia, CSS Modules ou Tailwind já entregam o CSS pelo build.
