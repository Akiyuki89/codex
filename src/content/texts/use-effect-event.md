## O problema

Um efeito às vezes precisa **ler** um valor sem **reagir** a ele.

```tsx
useEffect(() => {
  const conexao = conectar(salaId);
  conexao.on("conectado", () => avisar("Conectado!", tema));
  return () => conexao.desconectar();
}, [salaId, tema]);
```

Trocar de sala deve reconectar. Trocar o tema, não. Mas tirar `tema` da lista deixaria o efeito com um valor antigo.

> [!definicao]
>
> O **`useEffectEvent`** separa a parte que é um **evento** da parte que sincroniza. A função que ele devolve sempre enxerga os valores mais recentes e não entra nas dependências.

## Como fica

```tsx
import { useEffect, useEffectEvent } from "react";

function Sala({ salaId, tema }: SalaProps) {
  const aoConectar = useEffectEvent(() => {
    avisar("Conectado!", tema); // sempre o tema atual
  });

  useEffect(() => {
    const conexao = conectar(salaId);
    conexao.on("conectado", () => aoConectar());
    return () => conexao.desconectar();
  }, [salaId]); // só a sala

  return <h1>Sala {salaId}</h1>;
}
```

Ele chegou no **React 19.2**. Antes, o contorno era copiar o valor para uma ref a cada renderização.

## Regras

- Chame a função **só dentro de efeitos** ou de outra função de `useEffectEvent`.
- **Não a coloque** na lista de dependências.
- **Não a passe** para outro componente nem para outro hook.

O `eslint-plugin-react-hooks` conhece essas regras. Se ele pedir para incluir a função na lista, atualize-o: a sua versão é anterior ao hook.

> [!nao] Usar para calar o lint
>
> Se o efeito **deveria** rodar de novo quando o valor muda, esconder o valor aqui cria um erro silencioso. Pergunte: “quando isto mudar, preciso sincronizar outra vez?”.

> [!sim] Bons casos
>
> Registrar uma visita com a quantidade atual do carrinho, avisar com o tema atual, ou um timer que lê o passo atual sem reiniciar.
