> [!definicao]
>
> Um **armazenamento de chave e valor** guarda textos no aparelho, cada um com um **nome**. Fechou o aplicativo, reiniciou o celular, eles continuam lá. É o parente do `localStorage` da web.

> [!analogia] A caixa de sapatos com etiquetas
>
> Em cima do armário há uma caixa com envelopes: “tema”, “última barraca”, “já viu o tutorial”. Você acha pela **etiqueta**. Não dá para perguntar “quais envelopes falam de queijo?”: teria de abrir todos. Serve para vinte papéis, e não para o arquivo da empresa. E ela não tem **tranca**: quem abre o armário lê.

```animacao
caixa-de-sapatos-rn
```

## Guardar e ler

```bash
npx expo install @react-native-async-storage/async-storage
```

```ts src/preferencias.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';

const CHAVE = 'preferencias';

const Formato = z.object({
  tema: z.enum(['claro', 'escuro', 'auto']).catch('auto'),
  avisos: z.boolean().catch(true),
});

export type Preferencias = z.infer<typeof Formato>;
export const PADRAO: Preferencias = { tema: 'auto', avisos: true };

export async function lerPreferencias(): Promise<Preferencias> {
  try {
    const texto = await AsyncStorage.getItem(CHAVE);
    return texto === null ? PADRAO : Formato.parse(JSON.parse(texto));
  } catch {
    return PADRAO;
  }
}

export async function gravarPreferencias(preferencias: Preferencias) {
  await AsyncStorage.setItem(CHAVE, JSON.stringify(preferencias));
}
```

- Só entra **texto**. Um objeto vai como JSON, na ida e na volta.
- Quem nunca gravou recebe **`null`**, e não um erro.
- O **Zod** confere na leitura. Aquele texto pode ter sido escrito pelo aplicativo do ano passado, quando `tema` valia `"dark"`. O `catch` troca só o campo estranho pelo padrão, e não perde o resto.

## Duas mãos na caixa

Este código parece certo:

```ts juntar.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export async function verBarraca(id: string) {
  const vistas: string[] = JSON.parse((await AsyncStorage.getItem('vistas')) ?? '[]');
  await AsyncStorage.setItem('vistas', JSON.stringify([...vistas, id]));
}
```

Chame duas vezes ao mesmo tempo, com `7` e `9`. As duas leem a lista **vazia**, cada uma acrescenta a sua, e a última a gravar apaga a outra. No teste, sobrou só `["9"]`.

A saída é ter **um dono** na memória, que grava uma cópia. É o que o [Zustand com persist](/conceitos/zustand-no-react-native) faz. Leia uma vez, na abertura, e dali em diante mude a memória.

## Quando esperar atrapalha

Ler do AsyncStorage leva alguns milésimos. Para a sacola, não se nota. Para o **tema**, sim: a tela abre clara e pisca para escura. Duas bibliotecas leem **na hora**, sem `await`:

```ts src/caixa-rapida.ts
import { createMMKV, useMMKVString } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

export const caixa = createMMKV({ id: 'geral' });

export const guardarNoMmkv: StateStorage = {
  getItem: (nome) => caixa.getString(nome) ?? null,
  setItem: (nome, valor) => caixa.set(nome, valor),
  removeItem: (nome) => void caixa.remove(nome),
};

export function useTema() {
  const [tema = 'auto', setTema] = useMMKVString('tema', caixa);
  return { tema, setTema };
}
```

O **MMKV** nasceu no WeChat e conversa direto com o arquivo, na memória do aparelho. O hook já atualiza a tela quando o valor muda. O `guardarNoMmkv` entra no lugar do `AsyncStorage` na configuração do Zustand.

Ele tem código nativo, e por isso **não funciona no Expo Go**: pede um [development build](/conceitos/expo-go-e-development-build). Na versão 4, cria-se com `createMMKV()`; o `new MMKV()` dos tutoriais é da 3.

A outra opção não instala nada além do [SQLite](/conceitos/sqlite-no-expo) do Expo e funciona no Expo Go:

```ts src/kv.ts
import Storage from 'expo-sqlite/kv-store';

export const temaGuardado = () => Storage.getItemSync('tema') ?? 'auto';
export const guardarTema = (tema: string) => Storage.setItemSync('tema', tema);
```

Ela tem os mesmos métodos do AsyncStorage, e os terminados em `Sync` respondem na hora.

## Qual caixa

| | AsyncStorage | MMKV | `expo-sqlite/kv-store` |
| --- | --- | --- | --- |
| Expo Go | Sim | Não | Sim |
| Responde | Depois | Na hora | Dos dois jeitos |
| Aceita | Texto | Texto, número, booleano, bytes | Texto |
| Bom quando | Você já o tem no projeto | Lê e grava muito, ou no meio de um gesto | Já usa SQLite, ou quer ler na hora sem build próprio |

> [!nao] Uma lista de cinco mil produtos
>
> Mudar um preço regrava **tudo**. No Android, o AsyncStorage guarda uns 6 MB no total, por padrão. Dado que se procura e se filtra vai no [SQLite](/conceitos/sqlite-no-expo).

> [!nao] Token e senha
>
> Os arquivos não têm cifra. A opção `encryptionKey` do MMKV cifra, mas a chave precisa morar em algum lugar: esse lugar é o [SecureStore](/conceitos/dados-sensiveis-com-securestore-no-react-native).

> [!sim] Preferências, última tela, rascunho, “já viu”
>
> Pouco, pequeno e sem segredo.

> [!atencao] A pessoa apagou o aplicativo
>
> E tudo isso foi junto. No Android, a cópia de segurança do Google às vezes **devolve** os dados ao reinstalar, inclusive em outro celular. Um “já fiz o cadastro” que volta sem o cadastro confunde. Guarde aqui só o que pode sumir, ou reaparecer, sem estrago.
