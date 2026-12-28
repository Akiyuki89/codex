> [!definicao]
>
> **Rotas com tipos** é um recurso do Expo Router que transforma a lista de telas em um **tipo** do TypeScript. Um `href` para uma tela que não existe deixa de compilar.

> [!analogia] O GPS que só aceita rua existente
>
> Você digita “Rua das Flroes”. Um mapa de papel não reclama: você descobre na esquina. O GPS diz na hora: “não encontrei; você quis dizer **Rua das Flores**?”. E se a prefeitura muda o nome de uma rua, a atualização acusa **todos** os trajetos salvos que passavam por ela.

```animacao
gps-de-rua-existente-rn
```

## Ligar

O projeto criado pelo Expo já vem com isto no `app.json`:

```json app.json
{
  "expo": {
    "experiments": { "typedRoutes": true }
  }
}
```

Ao rodar `npx expo start`, ele olha `src/app` e escreve os tipos em `.expo/types/router.d.ts`. Criou uma tela, o arquivo se atualiza. Você não o edita, e ele não vai para o Git.

## O que ele pega

```tsx com-erros.tsx
<Link href="/sacolla" />
<Link href={{ pathname: '/barraca/[id]', params: { codigo: '7' } }} />
```

```text O TypeScript responde
error TS2820: Type '"/sacolla"' is not assignable to type '"/" | … | "/sacola" | …'. Did you mean '"/sacola"'?

error TS2322: Type '{ codigo: string; }' is not assignable to type 'UnknownInputParams & { id: string | number; }'.
  Property 'id' is missing in type '{ codigo: string; }' but required in type '{ id: string | number; }'.
```

O primeiro erro traz até a sugestão. O segundo diz o parâmetro que faltou. O ganho maior vem no dia de **renomear**: mude `sacola.tsx` para `carrinho.tsx`, rode o `tsc`, e a lista de erros é a lista de links a trocar.

## As formas que compilam

```tsx links.tsx
import { Link, type Href } from 'expo-router';

export const fixo = <Link href="/sacola">Sacola</Link>;

export const comTexto = (id: string) => <Link href={`/barraca/${id}`}>Barraca</Link>;

export const comObjeto = (id: string) => (
  <Link href={{ pathname: '/barraca/[id]', params: { id } }}>Barraca</Link>
);

const menu: { nome: string; destino: Href }[] = [
  { nome: 'Pedidos', destino: '/pedidos' },
  { nome: 'Conta', destino: '/conta' },
];

export const itens = menu.map(({ nome, destino }) => (
  <Link key={nome} href={destino}>
    {nome}
  </Link>
));
```

O tipo **`Href`** é “qualquer endereço válido”. Use-o em props e em listas como esse menu. Com `string` no lugar, o `Link` recusa: ele não tem como garantir que aquele texto é uma tela.

Prefira o objeto quando há colchetes. A forma com texto aceita até `/barraca/` seguido de vazio, se o `id` vier vazio.

## Do outro lado

O hook também conhece as rotas. Passe o endereço, e ele sabe quais parâmetros existem:

```tsx src/app/barraca/[id].tsx
import { useLocalSearchParams } from 'expo-router';
import { Text } from 'react-native';

export default function Barraca() {
  const { id } = useLocalSearchParams<'/barraca/[id]'>();
  return <Text>Barraca {id}</Text>;
}
```

Aqui o `id` é `string`, sem você declarar.

> [!nao] Calar com as Href
>
> `href={destino as Href}` compila sempre, certo ou errado. É honesto em **um** caso: um endereço que veio do servidor. E aí confira antes se ele está em uma lista que você aceita.

> [!sim] Confira na esteira
>
> Rode `npx tsc --noEmit` antes de juntar cada mudança. No servidor, onde ninguém roda o `expo start`, gere os tipos com `npx expo customize tsconfig.json`.

> [!atencao] Tipo não é conferência
>
> Os tipos somem quando o aplicativo é montado. Um link de WhatsApp com `/barraca/<script>` chega do mesmo jeito. O tipo protege **você** de errar; a [validação](/conceitos/parametros-entre-telas-no-react-native) protege a tela do que vem de fora.
