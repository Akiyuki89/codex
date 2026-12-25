## O que são?

> [!definicao]
>
> **Eventos personalizados** são eventos que você mesmo cria e dispara. Eles usam o `CustomEvent`, um recurso do **navegador**, e não do React.

Com eles, duas partes da página conversam sem que uma conheça a outra.

## Como fazer

```tsx Quem dispara
import { useState } from "react";

export function Contador() {
  const [contador, setContador] = useState(0);

  function incrementar() {
    const novo = contador + 1;
    setContador(novo);
    document.dispatchEvent(new CustomEvent("incremento", { detail: novo }));
  }

  return <button onClick={incrementar}>Contador: {contador}</button>;
}
```

```tsx Quem ouve
import { useEffect } from "react";

export function Registro() {
  useEffect(() => {
    function aoIncrementar(evento: Event) {
      const { detail } = evento as CustomEvent<number>;
      console.log("Contador foi para:", detail);
    }

    document.addEventListener("incremento", aoIncrementar);
    return () => document.removeEventListener("incremento", aoIncrementar);
  }, []);

  return <p>Observando o contador</p>;
}
```

A informação vai no `detail`. A limpeza do efeito é obrigatória: sem ela, cada montagem deixa um ouvinte para trás.

## Quase sempre há opção melhor

Entre componentes React, evento personalizado é a **última** escolha. Ele não aparece nas props, o TypeScript não confere o nome, e quem montar depois do disparo não fica sabendo de nada.

| Quem precisa conversar | Use |
| --- | --- |
| Filho avisa o pai | Uma função passada por prop |
| Dois irmãos | Estado no pai comum |
| Componentes distantes | Context, Zustand ou Redux |
| React e código que não é React | **Evento personalizado** |

> [!sim] Um bom caso
>
> Um site antigo em que só o carrinho foi refeito em React. O resto da página dispara `produto-adicionado`, e o carrinho escuta.

> [!atencao] Evento é aviso, não armazenamento
>
> Ele não guarda o último valor. Se alguém precisa saber o estado **atual**, isso é papel de estado compartilhado.
