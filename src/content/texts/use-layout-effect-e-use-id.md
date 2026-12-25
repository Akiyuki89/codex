## useLayoutEffect

> [!definicao]
>
> O **`useLayoutEffect`** é igual ao `useEffect`, mas roda **antes** de o navegador pintar a tela.

```fluxo
Renderiza: calcula o que mudou
Atualiza o DOM: os elementos já existem
useLayoutEffect: mede e ajusta
Navegador pinta: a pessoa vê
useEffect: o resto
```

Ele existe para **medir** um elemento e corrigir a posição sem a pessoa ver o pulo:

```tsx
function Dica({ alvo, children }: DicaProps) {
  const caixa = useRef<HTMLDivElement>(null);
  const [altura, setAltura] = useState(0);

  useLayoutEffect(() => {
    setAltura(caixa.current!.getBoundingClientRect().height);
  }, [children]);

  return (
    <div ref={caixa} style={{ position: "fixed", top: alvo.top - altura }}>
      {children}
    </div>
  );
}
```

> [!nao] Usar no lugar do useEffect
>
> Tudo que está nele **segura a tela**. Buscar dados ou registrar um evento ali só deixa a página mais lenta. Comece com `useEffect` e troque só se vir algo piscar.

No servidor ele não roda, porque não há layout para medir.

## useId

> [!definicao]
>
> O **`useId`** gera um identificador único, igual no servidor e no navegador, para ligar elementos por acessibilidade.

```tsx
import { useId } from "react";

function CampoSenha() {
  const id = useId();

  return (
    <>
      <label htmlFor={id}>Senha</label>
      <input id={id} type="password" aria-describedby={`${id}-dica`} />
      <p id={`${id}-dica`}>Use pelo menos 12 caracteres.</p>
    </>
  );
}
```

Com um `id="senha"` fixo, dois campos na mesma página teriam o mesmo identificador, e o rótulo do segundo apontaria para o primeiro.

> [!nao] Não serve para key
>
> A `key` de uma lista deve vir dos **dados**, como o `id` do banco. E o hook nem pode ser chamado dentro do `map`.
