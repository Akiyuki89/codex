> [!definicao]
>
> Um **hook próprio** é uma função sua, com nome começado por `use`, que junta outros hooks. Serve para dar **nome** a uma lógica e usá-la em várias telas.

> [!analogia] O caderno de receitas da família
>
> Ninguém explica o molho da avó do zero a cada domingo. Está **no caderno**, com nome: “molho da vó”. Quem cozinha lê a receita e faz a **sua** panela. Duas pessoas usando a mesma receita não dividem a mesma panela. O hook é a receita. O estado é o que está em cada panela.

```animacao
caderno-de-receitas-rn
```

A ideia geral está em [hooks personalizados](/conceitos/hooks-personalizados). No celular eles rendem ainda mais, porque o aparelho manda avisos o tempo todo: abriu, fechou, girou, perdeu a rede. Cada aviso precisa ser ouvido e **parar** de ser ouvido.

## A pessoa voltou

A pessoa sai para responder uma mensagem e volta dez minutos depois. Os preços podem ter mudado. O **`AppState`** avisa:

```tsx src/use-ao-voltar.ts
import { useEffect, useEffectEvent } from 'react';
import { AppState } from 'react-native';

export function useAoVoltar(fazer: () => void) {
  const aoVoltar = useEffectEvent(fazer);

  useEffect(() => {
    let estava = AppState.currentState;

    const escuta = AppState.addEventListener('change', (agora) => {
      if (estava === 'background' && agora === 'active') aoVoltar();
      if (agora !== 'inactive') estava = agora;
    });

    return () => escuta.remove();
  }, []);
}
```

- **`background`** é estar fora da tela. **`active`** é estar em uso.
- **`inactive`** só existe no iPhone: é o meio do caminho, ou a Central de Notificações aberta. Puxar a cortina e soltar não é “sair”, e por isso ele não conta.
- O **`useEffectEvent`** deixa a função sempre atualizada sem religar o ouvinte a cada render. Está explicado em [useEffectEvent](/conceitos/use-effect-event).
- O **`escuta.remove()`** fecha o ouvinte quando a tela some.

Quem usa não vê nada disso: `useAoVoltar(() => atualizarPrecos())`.

## A contagem que para

“Reenviar o código em 30 s.” O jeito óbvio é tirar 1 a cada segundo. A pessoa sai para abrir a mensagem com o código, o sistema **congela** o aplicativo, e o timer para junto. Ela volta 40 segundos depois e a tela ainda diz “faltam 27”.

O conserto é não contar. Guarde **a hora em que termina** e pergunte ao relógio:

```tsx src/use-contagem.ts
import { useCallback, useEffect, useState } from 'react';
import { useAoVoltar } from '@/use-ao-voltar';

export function useContagem(segundos: number) {
  const [fim, setFim] = useState(() => Date.now() + segundos * 1000);
  const [agora, setAgora] = useState(() => Date.now());

  const restam = Math.max(0, Math.ceil((fim - agora) / 1000));
  const acabou = restam === 0;

  useEffect(() => {
    if (acabou) return;
    const relogio = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(relogio);
  }, [acabou]);

  useAoVoltar(() => setAgora(Date.now()));

  const recomecar = useCallback(() => {
    setAgora(Date.now());
    setFim(Date.now() + segundos * 1000);
  }, [segundos]);

  return { restam, acabou, recomecar };
}
```

```tsx reenviar-codigo.tsx
import { Pressable, Text } from 'react-native';
import { useContagem } from '@/use-contagem';

export function ReenviarCodigo({ enviar }: { enviar: () => void }) {
  const { restam, acabou, recomecar } = useContagem(30);

  const reenviar = () => {
    enviar();
    recomecar();
  };

  return (
    <Pressable role="button" disabled={!acabou} onPress={reenviar}>
      <Text>{acabou ? 'Reenviar código' : `Reenviar em ${restam} s`}</Text>
    </Pressable>
  );
}
```

O `setInterval` só **pede** para olhar o relógio. Se ele parar por quarenta segundos, a conta continua certa.

Repare no reaproveitamento: um hook usa o outro. No teste, avançamos o relógio 40 segundos **sem** disparar o timer, como o sistema faz, e avisamos que o aplicativo voltou:

```text O que a tela mostrou
aos 3 s:           Reenviar em 27 s
voltou aos 43 s:   Reenviar código
```

## Uma receita, várias panelas

Duas telas com `useContagem(30)` têm **duas** contagens. O hook reaproveita a lógica, e não o valor. Para dividir o valor, ele precisa ler de um [contexto](/conceitos/estado-local-e-context-no-react-native) ou de uma store.

> [!sim] Faça um hook quando houver algo para fechar
>
> Teclado, sensor, localização, `AppState`: abrir e fechar juntos, em um lugar só.

> [!sim] Dê o nome do que resolve
>
> `useAoVoltar` diz para que serve. `useAppStateListener` diz como foi feito.

> [!nao] Hook com um `useState` só dentro
>
> Não economiza nada e obriga a abrir outro arquivo.

> [!nao] Um `useTelaDaSacola` com quinze retornos
>
> Mudou de arquivo, e continua emaranhado. Prefira três hooks pequenos.

Para testar um hook sem montar tela, existe o `renderHook`, da [Testing Library](/conceitos/jest-e-react-native-testing-library).

> [!atencao] No React Native 0.89 já vem um
>
> A versão seguinte à do SDK 58 traz o `useAppState`, que devolve o estado e renderiza a cada mudança. Ele serve para **mostrar** algo diferente. Para só **fazer** algo na volta, a própria documentação recomenda o ouvinte, como aqui.
