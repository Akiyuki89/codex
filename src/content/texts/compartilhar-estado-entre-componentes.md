> [!definicao]
>
> **Elevar o estado** (*lifting state up*) é tirar um dado de dentro de um componente e colocá-lo no **pai comum mais próximo**, para que os irmãos usem **o mesmo valor**.

> [!analogia] A lista na geladeira
>
> Você e seu irmão têm, cada um, uma lista de compras no bolso. Os dois compram leite. A mãe resolve: **uma lista só**, na porta da geladeira. Todos leem a mesma e todos riscam na mesma. O leite deixa de vir em dobro.

```animacao
lista-na-geladeira-react
```

## Cada um com a sua lista

Um painel sanfona tem duas partes. A regra é: **só uma aberta por vez**. Se cada parte guarda o próprio estado, uma não sabe da outra, e as duas podem abrir.

```tsx Separados.tsx
import { useState } from "react";

function Painel({ titulo, texto }: { titulo: string; texto: string }) {
  const [aberto, setAberto] = useState(false); // cada um com o seu

  return (
    <section>
      <button onClick={() => setAberto(true)}>{titulo}</button>
      {aberto && <p>{texto}</p>}
    </section>
  );
}

export function Perguntas() {
  return (
    <>
      <Painel titulo="Entrega" texto="Chega em 3 dias." />
      <Painel titulo="Troca" texto="Você tem 30 dias." />
    </>
  );
}
```

## Uma lista só, em três passos

1. **Tire** o estado do filho.
2. **Receba** o valor e a função por props.
3. **Guarde** o estado no pai comum.

```tsx Perguntas.tsx
import { useState } from "react";

type PainelProps = {
  titulo: string;
  texto: string;
  aberto: boolean;
  aoAbrir: () => void;
};

function Painel({ titulo, texto, aberto, aoAbrir }: PainelProps) {
  return (
    <section>
      <button onClick={aoAbrir}>{titulo}</button>
      {aberto && <p>{texto}</p>}
    </section>
  );
}

export function Perguntas() {
  const [ativo, setAtivo] = useState("entrega"); // qual está aberto

  return (
    <>
      <Painel
        titulo="Entrega"
        texto="Chega em 3 dias."
        aberto={ativo === "entrega"}
        aoAbrir={() => setAtivo("entrega")}
      />
      <Painel
        titulo="Troca"
        texto="Você tem 30 dias."
        aberto={ativo === "troca"}
        aoAbrir={() => setAtivo("troca")}
      />
    </>
  );
}
```

Abrir “Troca” fecha “Entrega” sozinho. Repare no que mudou no estado: em vez de dois `true` ou `false`, há **um** valor dizendo quem está aberto. A situação proibida deixou de ser possível.

## O valor desce, o pedido sobe

```fluxo
O pai: guarda o valor
O filho: recebe e mostra
O clique: chama a função do pai
O pai: guarda o novo valor
Os filhos: recebem o novo
```

O filho nunca muda o dado. Ele **pede**. Por isso, quando algo sai errado, há um lugar só para procurar.

## Controlado e não controlado

| | Quem guarda o estado | Bom para |
| --- | --- | --- |
| **Não controlado** | O próprio componente | Usar sem configurar nada |
| **Controlado** | O pai, por props | Combinar com outras partes da tela |

É a mesma ideia dos [inputs controlados](/conceitos/inputs-controlados), aplicada aos seus componentes.

## Até onde subir

> [!sim] O pai comum mais próximo
>
> Suba só até o primeiro componente que contém todos os que precisam do dado.

> [!nao] Direto para o topo
>
> Com tudo no `App`, digitar uma letra na busca renderiza a aplicação inteira, e todo mundo recebe props que não usa.

Se o dado precisa atravessar muitos níveis, veja [composição](/conceitos/children-e-composicao) e [contexto](/conceitos/introducao-ao-contexto), nessa ordem.

> [!atencao] Sincronizar com useEffect é a segunda lista voltando
>
> Copiar o estado do pai para um estado do filho, com um efeito para manter os dois iguais, recria o problema do leite em dobro. Escolha **um dono** e leia dele.
