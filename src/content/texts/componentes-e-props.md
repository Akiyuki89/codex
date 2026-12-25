## O que são props?

> [!definicao]
>
> **Props** são os dados que um componente **recebe de quem o usa**. São como os argumentos de uma função.

```tsx
interface AvatarProps {
  src: string;
  alt: string;
  tamanho?: number;
}

function Avatar({ src, alt, tamanho = 40 }: AvatarProps) {
  return <img src={src} alt={alt} width={tamanho} height={tamanho} />;
}

const exemplo = <Avatar src="/ana.png" alt="Foto da Ana" />;
```

O `?` marca a prop como opcional, e o `= 40` define o valor padrão. O tipo funciona como um **contrato**: quem usa o componente sabe o que precisa passar.

## Fluxo em uma direção

Os dados **descem** pelas props. Os avisos **sobem** por funções que o pai entregou.

```animacao
props-descem-eventos-sobem
```

```tsx
import { useState } from "react";

function BotaoSalvar({ aoSalvar }: { aoSalvar: () => void }) {
  return <button onClick={aoSalvar}>Salvar</button>;
}

export function Editor() {
  const [salvo, setSalvo] = useState(false);

  return (
    <>
      <BotaoSalvar aoSalvar={() => setSalvo(true)} />
      {salvo && <p>Tudo salvo!</p>}
    </>
  );
}
```

O botão não sabe o que acontece depois do clique. Ele só avisa.

## Props são somente leitura

Um componente nunca altera as props que recebeu. Se algo precisa mudar, quem muda é o dono do dado, e o valor novo desce de novo.

> [!nao] Erro comum
>
> Copiar a prop para o estado: `const [nome, setNome] = useState(props.nome)`. O estado só usa esse valor **na primeira vez**. Se o pai mudar o nome, o filho continua mostrando o antigo.

Use a prop direto. Se der para calcular algo a partir dela, calcule durante a renderização:

```tsx
function Saudacao({ nome, sobrenome }: { nome: string; sobrenome: string }) {
  const nomeCompleto = `${nome} ${sobrenome}`; // não precisa de estado
  return <p>Olá, {nomeCompleto}!</p>;
}
```

A cópia só faz sentido quando é proposital, como um rascunho que a pessoa edita antes de salvar. Nesse caso, dê à prop um nome que avise, como `nomeInicial`.

## Prop drilling — quando a prop atravessa a casa toda

É passar a mesma prop por vários componentes que não a usam, só para chegar a um lá embaixo. Antes de recorrer ao Context, verifique:

1. O estado está alto demais? Talvez possa ficar mais perto de quem usa.
2. Dá para passar o componente pronto, como `children`, em vez dos dados?
3. Muitos componentes distantes precisam mesmo do valor? Aí o **Context** ajuda.

## Uma boa API de componente

> [!nao] Chuva de opções
>
> `<Cartao compacto escuro bordado selecionavel clicavel elevado />`

> [!sim] Composição e variantes
>
> `<Cartao variante="destaque">` com `<Cartao.Titulo>` e `<Cartao.Corpo>` dentro.

Cada opção de ligar e desligar dobra o número de combinações possíveis. Seis delas já dão 64, e ninguém vai testar todas.
