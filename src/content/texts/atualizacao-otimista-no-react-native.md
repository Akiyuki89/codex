> [!definicao]
>
> Uma **atualização otimista** mostra a mudança na tela **antes** de o servidor confirmar. Se ele aceitar, nada mais acontece. Se recusar, a tela **volta** ao que era e avisa.

> [!analogia] O fiado no caderninho
>
> Seu João chega à venda, pega o pão e diz “anota aí”. Dona Cida **entrega o pão na hora** e escreve no caderno, porque quase sempre dá certo. No fim do dia, ela confere. Se algo não bate, ela risca a linha e **avisa** o Seu João. Para um pão, é perfeito. Ninguém vende uma casa no fiado do caderninho.

```animacao
fiado-no-caderno-rn
```

## Por que no celular isso pesa mais

Na rede do celular, uma resposta costuma levar algumas centenas de milésimos, e às vezes segundos. Um coração que demora meio segundo para acender parece **quebrado**, e a pessoa toca de novo. Aí são dois pedidos, e o coração apaga.

## O coração

```ts src/use-favoritar.ts
import { useMutation } from '@tanstack/react-query';

export type Barraca = { id: string; nome: string; favorita: boolean };
type Mudanca = { id: string; favorita: boolean };

const LISTA = ['barracas'];
const NOME = ['favoritar'];

export function useFavoritar(gravar: (mudanca: Mudanca) => Promise<void>) {
  return useMutation({
    mutationKey: NOME,
    mutationFn: gravar,

    onMutate: async ({ id, favorita }, { client }) => {
      await client.cancelQueries({ queryKey: LISTA });
      const antes = client.getQueryData<Barraca[]>(LISTA)?.find((b) => b.id === id);

      client.setQueryData<Barraca[]>(LISTA, (lista) =>
        lista?.map((b) => (b.id === id ? { ...b, favorita } : b)),
      );
      return antes;
    },

    onError: (_erro, { id }, antes, { client }) => {
      if (!antes) return;
      client.setQueryData<Barraca[]>(LISTA, (lista) => lista?.map((b) => (b.id === id ? antes : b)));
    },

    onSettled: (_dados, _erro, _mudanca, _antes, { client }) => {
      if (client.isMutating({ mutationKey: NOME }) === 1) {
        return client.invalidateQueries({ queryKey: LISTA });
      }
    },
  });
}
```

Na ordem em que acontece:

1. **`cancelQueries`** interrompe uma busca que já estava a caminho. Ela traria a lista **antiga** e apagaria o coração que acabou de acender.
2. **Guarda** como estava. É a linha do caderno que permite riscar.
3. **`setQueryData`** muda a cópia, e todas as telas que a leem mudam juntas.
4. **`onError`** devolve **aquela** barraca. Só ela: se guardássemos a lista inteira, desfazer um coração apagaria os outros tocados no meio.
5. **`onSettled`** confere com o servidor, com ou sem erro. O `=== 1` espera o **último** toque: com três corações em andamento, conferir a cada um faria a tela piscar.

```tsx cartao.tsx
import { Alert, Pressable, Text } from 'react-native';
import { useFavoritar, type Barraca } from '@/use-favoritar';

type Props = { barraca: Barraca; gravar: Parameters<typeof useFavoritar>[0] };

export function Cartao({ barraca, gravar }: Props) {
  const favoritar = useFavoritar(gravar);
  const { id, nome, favorita } = barraca;

  const tocar = () =>
    favoritar.mutate(
      { id, favorita: !favorita },
      { onError: () => Alert.alert('Não deu para salvar', `${nome} continua como estava.`) },
    );

  return (
    <Pressable role="switch" aria-checked={favorita} aria-label={`Favoritar ${nome}`} onPress={tocar}>
      <Text>{favorita ? '♥' : '♡'}</Text>
    </Pressable>
  );
}
```

O teste, com um servidor que recusa depois de um instante:

```text O que a tela mostrou
no toque:          ♥
servidor recusou:  ♡   e o aviso
```

## O valor final, e não “inverta”

O pedido diz `favorita: true`, e não “troque”. Se a rede repetir “fique aceso” duas vezes, continua aceso. Se repetir “troque” duas vezes, volta ao começo. É a mesma [idempotência](/conceitos/erros-novas-tentativas-e-tempo-limite-no-react-native) do pedido de compra, de graça.

## Quando o servidor inventa o dado

Ao criar um comentário, o `id` verdadeiro só existe depois da resposta. Mostre com um provisório e apagado, para a pessoa saber que está a caminho:

```tsx comentarios.tsx
import type { UseMutationResult } from '@tanstack/react-query';
import { Text, View } from 'react-native';

type Comentario = { id: string; texto: string };
type Props = { comentarios: Comentario[]; enviar: UseMutationResult<Comentario, Error, string> };

export function Comentarios({ comentarios, enviar }: Props) {
  return (
    <View>
      {comentarios.map(({ id, texto }) => (
        <Text key={id}>{texto}</Text>
      ))}
      {enviar.isPending && <Text style={{ opacity: 0.5 }}>{enviar.variables}, enviando…</Text>}
      {enviar.isError && (
        <Text role="alert" onPress={() => enviar.mutate(enviar.variables)}>
          {enviar.variables}. Não foi, toque para tentar de novo.
        </Text>
      )}
    </View>
  );
}
```

Este jeito nem mexe na cópia: a própria mutação lembra o que foi enviado, em `variables`. É o mais curto. Use o do coração quando **várias telas** precisam ver a mudança.

## Pão, sim. Casa, não.

> [!sim] Coração, lido e não lido, ordem da lista, quantidade na sacola
>
> Quase sempre dá certo, e desfazer não machuca.

> [!nao] Pagamento, reserva, exclusão da conta
>
> “Pago!” seguido de “na verdade, não” é a pior tela que existe. Aqui, mostre o andamento e espere.

> [!nao] O que tem grande chance de ser recusado
>
> O último pote de mel, disputado por vinte pessoas.

E sem rede? O TanStack Query deixa a mutação **em pausa**, com o coração aceso, e a envia quando a conexão volta. Se o aplicativo fechar antes, ela se perde. Para isso existe a [fila de ações pendentes](/conceitos/fila-de-acoes-pendentes-no-react-native).

> [!atencao] Voltar em silêncio
>
> O coração apaga sozinho dois segundos depois, e a pessoa acha que tocou errado. Ela tenta de novo, e apaga outra vez. Toda volta precisa de uma **frase** dizendo que não foi salvo. O otimismo é com o servidor, e não com a paciência de quem usa.
