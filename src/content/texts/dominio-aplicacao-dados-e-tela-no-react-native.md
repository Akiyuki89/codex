> [!definicao]
>
> As quatro camadas são quatro **lugares para o código**. O **domínio** diz o que é permitido. A **aplicação** diz o que fazer, em que ordem. Os **dados** sabem falar com o servidor e com o aparelho. A **tela** mostra e escuta.

> [!analogia] A padaria, da receita à vitrine
>
> A **receita** diz quanto de farinha leva o pão, e vale em qualquer cozinha. O **padeiro** segue os passos: amassa, espera, assa. O **estoque** sabe de onde vem a farinha e em que prateleira está. A **vitrine** mostra o pão, e o atendente ouve o pedido. Se a farinha muda de fornecedor, a receita continua igual. Se a vitrine ganha luz nova, o padeiro nem fica sabendo.

```animacao
padaria-rn
```

## Uma funcionalidade inteira

A pessoa toca no coração e a barraca entra nas favoritas. A feira combinou um limite: vinte. Vamos passar pelas quatro camadas.

### Domínio: o que é permitido

```ts src/favoritas/dominio/favoritas.ts
export const LIMITE = 20;

export type Favoritas = readonly string[];

export type Mudanca = { favoritas: Favoritas; aceita: boolean };

/** Tira se já estava; põe se couber. */
export function alternar(favoritas: Favoritas, barracaId: string): Mudanca {
  if (favoritas.includes(barracaId)) {
    return { favoritas: favoritas.filter((id) => id !== barracaId), aceita: true };
  }
  if (favoritas.length >= LIMITE) return { favoritas, aceita: false };
  return { favoritas: [...favoritas, barracaId], aceita: true };
}
```

Leia os `import`. Não há **nenhum**. Isso é TypeScript puro, que roda no celular, no servidor e no teste.

### Aplicação: o que fazer, em que ordem

```ts src/favoritas/aplicacao/alternar-favorita.ts
import { alternar, type Favoritas, type Mudanca } from '../dominio/favoritas';

export interface GuardaDeFavoritas {
  ler(): Promise<Favoritas>;
  gravar(favoritas: Favoritas): Promise<void>;
}

export async function alternarFavorita(guarda: GuardaDeFavoritas, barracaId: string): Promise<Mudanca> {
  const mudanca = alternar(await guarda.ler(), barracaId);
  if (mudanca.aceita) await guarda.gravar(mudanca.favoritas);
  return mudanca;
}
```

Três passos: ler, decidir, gravar. A decisão é do domínio. E repare que a camada **não sabe** onde as favoritas ficam. Ela diz do que precisa, na `interface`, e alguém entrega.

### Dados: como se lê e se grava

```ts src/favoritas/dados/favoritas-no-aparelho.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import type { GuardaDeFavoritas } from '../aplicacao/alternar-favorita';

const CHAVE = 'favoritas';
const Formato = z.array(z.string()).catch([]);

export const favoritasNoAparelho: GuardaDeFavoritas = {
  async ler() {
    const texto = await AsyncStorage.getItem(CHAVE);
    return texto ? Formato.parse(JSON.parse(texto)) : [];
  },
  async gravar(favoritas) {
    await AsyncStorage.setItem(CHAVE, JSON.stringify(favoritas));
  },
};
```

Aqui moram os detalhes: o [AsyncStorage](/conceitos/asyncstorage-e-mmkv-no-react-native), a chave, o JSON e a desconfiança de que o que está gravado pode estar em outro formato.

### Tela: mostrar e escutar

```tsx src/favoritas/tela/botao-favorita.tsx
import { useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { alternarFavorita } from '../aplicacao/alternar-favorita';
import { favoritasNoAparelho } from '../dados/favoritas-no-aparelho';
import { LIMITE } from '../dominio/favoritas';

export function BotaoFavorita({ barracaId, inicial }: { barracaId: string; inicial: boolean }) {
  const [favorita, setFavorita] = useState(inicial);

  const tocar = async () => {
    const { aceita, favoritas } = await alternarFavorita(favoritasNoAparelho, barracaId);
    if (!aceita) Alert.alert('Lista cheia', `Você já tem ${LIMITE} barracas favoritas.`);
    setFavorita(favoritas.includes(barracaId));
  };

  return (
    <Pressable
      onPress={tocar}
      accessibilityRole="button"
      accessibilityLabel="Favoritar barraca"
      accessibilityState={{ selected: favorita }}
    >
      <Text>{favorita ? '♥' : '♡'}</Text>
    </Pressable>
  );
}
```

O texto do aviso é da **tela**. O domínio respondeu “não aceita”, e quem decide as palavras é quem fala com a pessoa.

## Em qual camada vai isto?

| Se o código responde… | Camada |
| --- | --- |
| “Pode? Quanto dá? Está válido?” | Domínio |
| “O que acontece, passo a passo, quando a pessoa fecha a sacola?” | Aplicação |
| “Qual é o endereço? Como se chama a coluna?” | Dados |
| “Que cor? Que palavras? Aparece quando?” | Tela |

Um teste rápido: se a Feirinha virasse um **robô de mensagens**, sem tela, o que sobraria? Domínio e aplicação inteiros. Se os arquivos dessas duas camadas têm `import` de `react-native`, algo está fora do lugar.

> [!nao] Uma camada para cada arquivo pequeno
>
> Uma lista que só busca e mostra não tem regra. Crie a pasta `dominio` quando houver o que pôr nela.

> [!atencao] Os nomes mudam de livro para livro
>
> Você vai achar *entities*, *use cases*, *infrastructure*, *presentation*, *data*. As ideias são estas quatro. Escolha os nomes com o time, escreva em um [registro de decisão](/conceitos/registro-de-decisoes-no-react-native) e não misture. O que faz mal é ter `services`, `helpers`, `utils` e `core` sem ninguém saber a diferença.
