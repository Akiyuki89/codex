> [!definicao]
>
> Um **parâmetro** é uma informação que vai junto quando se abre uma tela: **qual** barraca, **qual** filtro. No Expo Router ele faz parte do **endereço**, e o endereço é sempre **texto**.

> [!analogia] O bilhete colado na encomenda
>
> O motoboy recebe um pacote com um bilhete: “apartamento **304**”. Só isso. Ele não precisa da planta do prédio nem da história do morador, e se lhe dessem uma cópia da planta, ela estaria **velha** no mês seguinte. Com o número, o porteiro consulta a lista **de hoje**. O parâmetro bom é o bilhete curto.

```animacao
bilhete-na-encomenda-rn
```

## Mandar e receber

```tsx src/app/index.tsx
import { Link } from 'expo-router';

export default function Inicio() {
  return (
    <Link href={{ pathname: '/barraca/[id]', params: { id: '7', ordem: 'preço' } }}>Barraca da Dona Cida</Link>
  );
}
```

```tsx src/app/barraca/[id].tsx
import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

export default function Barraca() {
  const { id, ordem = 'nome' } = useLocalSearchParams<{ id: string; ordem?: string }>();

  return (
    <Text>
      Barraca {id}, por {ordem}
    </Text>
  );
}
```

O endereço montado é `/barraca/7?ordem=preço` (o “ç” vira um código no caminho e volta ao normal). O `id` entrou no lugar dos colchetes. O que não tem colchetes foi para depois da interrogação.

## Tudo vira texto

Isto é o que sai do outro lado quando mandamos `{ id: 7, quantos: 2, aberta: true }`:

```json O que a tela recebe
{ "id": "7", "quantos": "2", "aberta": "true" }
```

O TypeScript não protege: o tipo entre `< >` é uma **promessa sua**. Se você escreve `{ quantos: number }`, ele acredita, e `quantos + 1` dá `"21"`.

E quem abre a tela pode ser um [link de fora](/conceitos/deep-links-e-links-universais-no-react-native), com `?quantos=banana`. Confira na porta, com o [Zod](/conceitos/formularios-e-validacao-no-react-native):

```ts ler-parametros.ts
import { z } from 'zod';

const esquema = z.object({
  id: z.string().min(1),
  quantos: z.coerce.number().int().min(1).max(99).catch(1),
  ordem: z.enum(['nome', 'preco']).catch('nome'),
});

export function lerParametros(crus: unknown) {
  const lido = esquema.safeParse(crus);
  return lido.success ? lido.data : null;
}
```

`lerParametros({ id: '7', quantos: '2' })` dá `{ id: '7', quantos: 2, ordem: 'nome' }`, agora com um número de verdade. `quantos: 'banana'` cai em 1. Sem `id`, dá `null`, e a tela mostra “barraca não encontrada”.

## O identificador, e não o objeto

> [!nao] Mandar o produto inteiro
>
> Um `params: { produto: JSON.stringify(produto) }` funciona no primeiro teste. Depois, o preço muda no servidor, e a tela mostra **o antigo**. O endereço fica com 900 letras. E um link compartilhado carrega a foto errada para sempre.

> [!sim] Mande o id, e busque
>
> “Mas aí a pessoa espera de novo?” Não: a lista já trouxe quase tudo, e o [TanStack Query](/conceitos/tanstack-query-no-react-native) mostra o que tem guardado enquanto confere o resto.

## Mudar o parâmetro sem trocar de tela

Filtros combinam com o endereço, porque sobrevivem ao voltar e podem ser compartilhados:

```tsx src/app/busca.tsx
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

export default function Busca() {
  const { tipo = 'tudo' } = useLocalSearchParams<{ tipo?: string }>();
  const router = useRouter();

  return (
    <View>
      <Text>Mostrando: {tipo}</Text>
      <Pressable role="button" onPress={() => router.setParams({ tipo: 'frutas' })}>
        <Text>Só frutas</Text>
      </Pressable>
    </View>
  );
}
```

## Devolver um valor

A tela “Escolher barraca” precisa **responder** a quem a abriu. Um endereço só leva para a frente, então há dois caminhos:

1. **Estado compartilhado.** A escolha vai para a [store](/conceitos/zustand-no-react-native) ou para o contexto da sacola, e as duas telas leem dali. É o mais comum.
2. **Voltar com parâmetro.** `router.dismissTo({ pathname: '/sacola', params: { barraca: '7' } })` volta à sacola que já estava embaixo e entrega o valor a ela.

Passar uma função como parâmetro não funciona: função não vira texto.

> [!atencao] Local ou global?
>
> O `useLocalSearchParams` dá os parâmetros **desta** tela. O `useGlobalSearchParams` dá os do endereço **atual**, seja qual for. Como as telas de baixo da pilha continuam vivas, a barraca 7 que usa o global passa a ver o `id` 12 quando você abre a barraca 12 por cima dela. Use o local. O global é para medir acesso e coisas assim.
