## O que são design tokens?

> [!definicao]
>
> **Design tokens** são os valores visuais do projeto com nome: cores, espaços, fontes, raios e tempos. Em vez de `#0b7a5b` em trinta lugares, um `--cor-principal`.

```css tokens.css
:root {
  color-scheme: light dark;

  --cor-fundo: light-dark(#ffffff, #0f1419);
  --cor-texto: light-dark(#1a1f24, #e8edf2);
  --cor-principal: light-dark(#0b7a5b, #67f5c5);

  --espaco-1: 8px;
  --espaco-2: 16px;
  --raio: 8px;
  --duracao: 180ms;
}
```

A função `light-dark()` escolhe a primeira cor no tema claro e a segunda no escuro. Dê nome pelo **papel** (`--cor-fundo`), e não pela cor (`--branco`). No tema escuro, “branco” deixaria de fazer sentido.

## Tema escuro

Só com o CSS acima, a página já segue a preferência do sistema. Para deixar a pessoa escolher, mude o `color-scheme` da raiz:

```css
:root[data-tema="claro"] { color-scheme: light; }
:root[data-tema="escuro"] { color-scheme: dark; }
```

```tsx
function SeletorDeTema() {
  const [tema, setTema] = useState(
    () => localStorage.getItem("tema") ?? "sistema",
  );

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    localStorage.setItem("tema", tema);
  }, [tema]);

  return (
    <label>
      Tema
      <select value={tema} onChange={(e) => setTema(e.target.value)}>
        <option value="sistema">Igual ao sistema</option>
        <option value="claro">Claro</option>
        <option value="escuro">Escuro</option>
      </select>
    </label>
  );
}
```

Repare que nenhum componente recebe o tema por prop ou contexto. O CSS resolve sozinho.

> [!atencao] Pisca ao carregar?
>
> O efeito roda depois da primeira pintura. Para o tema salvo valer desde o início, aplique o atributo em um pequeno script no `<head>`, antes do React.

## Responsivo sem JavaScript

```css
.cartoes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--espaco-2);
}
```

As colunas se ajustam sozinhas. Medir a janela com `useState` para trocar o layout é mais lento e falha no servidor.

## Acessibilidade e movimento

- **Cor:** não a use sozinha para indicar erro ou sucesso. Junte um texto ou um ícone.
- **Contraste:** confira nos dois temas. Pelo menos 4,5 para 1 em texto comum.
- **Animação:** prefira `transform` e `opacity`. Animar `width` ou `top` refaz o layout a cada quadro.

E respeite quem prefere **menos movimento**:

```css
@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```
