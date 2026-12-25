## O que são?

> [!definicao]
>
> **Componentes funcionais** são componentes escritos como **funções JavaScript**. São a forma recomendada desde o React 16.8, quando os **Hooks** deram a eles estado e efeitos.

Antes disso, uma função só servia para mostrar props. Quem precisava de estado usava uma classe.

## Um exemplo completo

```tsx
import { useEffect, useState } from "react";

export function Contador() {
  const [contador, setContador] = useState(0);

  useEffect(() => {
    document.title = `Contador: ${contador}`;
  }, [contador]);

  function incrementar() {
    setContador((anterior) => anterior + 1);
  }

  return (
    <div>
      <p>Contador: {contador}</p>
      <button onClick={incrementar}>Incrementar</button>
    </div>
  );
}
```

- **`useState`** devolve o valor atual e a função que o atualiza.
- **`useEffect`** sincroniza algo de fora do React, aqui o título da aba. O `[contador]` faz o efeito rodar na montagem e sempre que esse valor mudar.
- **`incrementar`** responde ao clique.

Um componente pode ter vários estados e vários efeitos, cada um cuidando de um assunto.

## Função comum ou seta?

As duas funcionam. O que importa é o time escolher uma e manter.

```tsx Função
export function Saudacao({ nome }: { nome: string }) {
  return <p>Olá, {nome}!</p>;
}
```

```tsx Seta
export const Saudacao = ({ nome }: { nome: string }) => {
  return <p>Olá, {nome}!</p>;
};
```

A função comum pode ser usada antes da linha em que foi declarada, e o nome dela já aparece nas ferramentas de depuração.

> [!atencao] React.FC não é obrigatório
>
> Muitos projetos escrevem `const Saudacao: React.FC<Props>`. Tipar as props direto no parâmetro é mais simples e funciona igual.

## Por que venceram as classes

- **Menos código:** não há `constructor`, `super` nem `this`.
- **Lógica reaproveitável:** um hook próprio leva estado e efeitos para qualquer componente.
- **Assuntos juntos:** abrir e fechar uma conexão ficam no mesmo efeito, e não em métodos separados.

Em projeto novo, use funções. As classes só aparecem em código antigo e em um caso especial: os **Error Boundaries**.
