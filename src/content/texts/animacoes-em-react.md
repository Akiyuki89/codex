## Do simples ao complexo

### CSS transitions

Uma propriedade muda, e o navegador faz a passagem. Resolve a maior parte dos casos.

### CSS animations

Vários estágios com `@keyframes`, ou algo que se repete.

### ViewTransition

Troca de telas e elementos que entram e saem, com o próprio React.

### Bibliotecas

Molas, gestos, arrastar e sequências: Motion, React Spring ou GSAP.

---

## CSS resolve muito

```tsx Menu.tsx
<nav className={aberto ? "menu menu-aberto" : "menu"} inert={!aberto}>
  …
</nav>
```

```css menu.css
.menu {
  opacity: 0;
  transform: translateY(-8px);
  transition: opacity 180ms, transform 180ms;
}

.menu-aberto {
  opacity: 1;
  transform: none;
}
```

O React só troca a classe. O **`inert`** tira o menu fechado do alcance do teclado, já que ele continua na página.

## O problema da saída

Quando `{aberto && <Menu />}` vira falso, o React **remove** o elemento na hora. Não sobra nada para animar. É para isso que servem o `ViewTransition` e as bibliotecas.

## Motion

O **Motion** é o novo nome do Framer Motion:

```bash
npm install motion
```

```tsx
import { AnimatePresence, motion } from "motion/react";

export function Aviso({ visivel }: { visivel: boolean }) {
  return (
    <AnimatePresence>
      {visivel && (
        <motion.p
          key="aviso"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
        >
          Salvo!
        </motion.p>
      )}
    </AnimatePresence>
  );
}
```

O `AnimatePresence` segura o elemento na tela até a animação de saída terminar. Ele precisa ficar **fora** da condição.

> [!atencao] React Transition Group
>
> Ele ainda aparece em projetos e tutoriais, mas é antigo e depende de um recurso que o React 19 removeu, a menos que você passe um `nodeRef`. Para código novo, prefira as opções acima.

## Boas práticas

- **Propriedades:** anime `transform` e `opacity`. Largura, altura e posição refazem o layout a cada quadro.
- **Duração:** 150 a 250 ms bastam para menus e avisos.
- **Motivo:** mostrar de onde algo veio, ou que mudou. Enfeite cansa na décima vez.

> [!nao] setState a cada quadro
>
> Animar com `setInterval` e estado renderiza o componente 60 vezes por segundo. Deixe o CSS ou a biblioteca trabalhar direto no elemento.

> [!sim] Respeite quem pediu menos movimento
>
> No CSS, use `@media (prefers-reduced-motion: reduce)`. No Motion, envolva a aplicação com `<MotionConfig reducedMotion="user">`.
