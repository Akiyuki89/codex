> [!analogia] Ferramenta perto do serviço
>
> A colher de pau fica na cozinha, e não na garagem. Se a sala também começa a usar, aí sim ela ganha um lugar comum.

```arvore
src/
├── styles/
│   ├── tema.ts
│   ├── styled.d.ts
│   └── EstiloGlobal.ts
├── components/
│   └── Botao/
│       ├── Botao.tsx
│       └── Botao.test.tsx
└── features/
    └── perfil/
        ├── Perfil.tsx
        └── Perfil.styles.ts
```

## Dois jeitos

**No mesmo arquivo**, para até uns cinco estilizados:

```tsx Aviso.tsx
import styled from "styled-components";

export function Aviso({ texto }: { texto: string }) {
  return <Caixa role="status">{texto}</Caixa>;
}

const Caixa = styled.p`
  padding: 12px;
`;
```

**Em um arquivo ao lado**, importado com um prefixo:

```tsx Perfil.tsx
import * as S from "./Perfil.styles";

export function Perfil() {
  return (
    <S.Cartao>
      <S.Titulo>Ada</S.Titulo>
    </S.Cartao>
  );
}
```

O `S.` mostra, no JSX, o que é só aparência e o que é componente de verdade.

> [!nao] Uma pasta `styles/` com tudo
>
> Separar o estilo do componente devolve o problema antigo: ninguém sabe se pode apagar. Deixe junto.

> [!sim] A regra dos três
>
> O mesmo botão em três lugares pede um componente compartilhado. Antes disso, copiar custa menos do que inventar a abstração errada.
