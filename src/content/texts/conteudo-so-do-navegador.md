## O problema

Alguns componentes dependem de algo que o servidor não tem: o tamanho da janela, o `localStorage`, um mapa. Renderizá-los no servidor dá erro ou um HTML diferente.

O contorno antigo era um estado que virava `true` em um efeito:

```tsx
const [montado, setMontado] = useState(false);
useEffect(() => setMontado(true), []);
if (!montado) return <Esqueleto />;
```

> [!definicao]
>
> No **React 19.3**, o **`browser()`**, lido com `use`, diz ao servidor para **não** renderizar aquele componente e deixar o trabalho para o navegador.

## Como usar

```tsx
import { Suspense, use } from "react";
import { browser } from "react-dom";

function Mapa() {
  use(browser("O mapa precisa do WebGL."));

  const largura = window.innerWidth; // seguro: só roda no navegador
  return <MapaInterativo largura={largura} />;
}

export function Pagina() {
  return (
    <Suspense fallback={<EsqueletoDoMapa />}>
      <Mapa />
    </Suspense>
  );
}
```

```fluxo
Servidor: manda o esqueleto
Navegador: recebe a página
Hidratação: o use libera
Mapa: aparece no lugar
```

O texto é opcional e explica o motivo para quem lê os registros do servidor.

> [!atencao] O Suspense é obrigatório
>
> Sem um `<Suspense>` acima, a renderização no servidor **falha**. É ele que fornece o que mostrar enquanto isso.

> [!nao] Chamar só browser()
>
> Sozinho, ele não faz nada. O que vale é passá-lo para o `use`.

## Vale a pena?

> [!sim] Sim
>
> Mapas, editores, gráficos em canvas: o que não faz sentido em HTML puro.

> [!nao] Não
>
> Um texto ou uma lista. Tudo que fica só no navegador aparece mais tarde e some para quem lê o HTML. Se só **um valor** depende do navegador, o `useSyncExternalStore` resolve melhor.

Em uma aplicação sem servidor, como a do Vite puro, nada disso é necessário.
