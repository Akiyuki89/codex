> [!definicao]
>
> **Restaurar a navegação** é reabrir o aplicativo na tela em que a pessoa **estava**, depois de o sistema tê-lo encerrado. Você guarda o lugar enquanto ela usa e o lê na abertura.

> [!analogia] O marcador de página
>
> Você lê na rede, cochila, e o livro fecha. Com um marcador, abre na 142 e continua. Sem ele, procura. Mas ninguém usa um marcador esquecido **há três anos**: nesse caso, começa do início. E o marcador guarda **a página**, e não o que você estava pensando. Se havia uma anotação a lápis, ela precisava estar **escrita**.

```animacao
marcador-de-pagina-rn
```

## Por que o aplicativo some

A pessoa sai para copiar um código do WhatsApp. O celular tem pouca memória, e o sistema **encerra** o seu aplicativo para dar lugar. Dois minutos depois, ela volta e encontra a tela inicial, com o formulário vazio. Para ela, o aplicativo “deu problema”.

Isso acontece todo dia em Androids com pouca memória. Em um celular bom, na mão de quem programa, quase nunca. Para ver acontecer, ligue **“Não manter atividades”** nas Opções do desenvolvedor do Android, ou encerre o aplicativo à mão.

| Onde o dado mora | Trocou de aplicativo | O sistema encerrou |
| --- | --- | --- |
| `useState`, contexto, store | Fica | **Some** |
| [AsyncStorage, SQLite](/conceitos/asyncstorage-e-mmkv-no-react-native) | Fica | Fica |
| Servidor | Fica | Fica |

## Guardar o endereço

Com o Expo Router, o lugar é um **texto**. Não é preciso guardar a pilha inteira:

```ts src/marcador.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = 'marcador';
const VALIDADE = 30 * 60 * 1000;
const PODE_VOLTAR = [/^\/barraca\/[\w-]+$/, /^\/sacola$/, /^\/busca$/];

export async function marcar(caminho: string, agora = Date.now()) {
  await AsyncStorage.setItem(CHAVE, JSON.stringify({ caminho, quando: agora }));
}

export async function ondeParou(agora = Date.now()): Promise<string | null> {
  try {
    const { caminho, quando } = JSON.parse((await AsyncStorage.getItem(CHAVE)) ?? '');
    const recente = agora - quando < VALIDADE;
    return recente && PODE_VOLTAR.some((regra) => regra.test(caminho)) ? caminho : null;
  } catch {
    return null;
  }
}
```

As três decisões estão no topo do arquivo:

- **Validade.** Depois de meia hora, a pessoa quer começar de novo, e não cair na busca de ontem.
- **Uma lista de telas que valem.** Voltar ao meio de um **pagamento** é perigoso: a cobrança pode já ter sido feita.
- **Na dúvida, `null`.** Dado estragado ou de uma versão antiga leva ao início, sem travar.

## Usar na raiz

```tsx src/app/_layout.tsx
import * as Linking from 'expo-linking';
import { Stack, usePathname, useRouter, type Href } from 'expo-router';
import { useEffect, useRef } from 'react';
import { marcar, ondeParou } from '@/marcador';

export default function Raiz() {
  const router = useRouter();
  const caminho = usePathname();
  const conferiu = useRef(false);

  useEffect(() => {
    const restaurar = async () => {
      const veioDeLink = Linking.getLinkingURL() !== null;
      const antes = veioDeLink ? null : await ondeParou();
      if (antes) router.push(antes as Href);
      conferiu.current = true;
    };
    void restaurar();
  }, [router]);

  useEffect(() => {
    if (conferiu.current) void marcar(caminho);
  }, [caminho]);

  return <Stack />;
}
```

- **Um link ganha do marcador.** Quem tocou em uma mensagem quer aquela barraca, e não a de antes.
- É **`push`**, sobre a tela inicial. O voltar funciona como sempre.
- Só se marca **depois** de conferir. Sem a trava, a abertura gravaria `/` por cima do lugar que íamos ler.

## A página certa, e a anotação

Voltar à tela de avaliação com o texto **vazio** é meia solução. O que foi digitado precisa de um rascunho, gravado enquanto a pessoa escreve ou quando o aplicativo perde o foco. O artigo de [formulários](/conceitos/formularios-e-validacao-no-react-native) mostra como.

> [!sim] Restaure o que custou esforço
>
> Formulário comprido, filtro montado, leitura longa.

> [!nao] Restaurar tudo, sempre
>
> Quem abre o aplicativo no sábado de manhã espera a feira de **hoje**, e não o detalhe do queijo da semana passada.

> [!atencao] Se a tela restaurada quebra, a pessoa fica presa
>
> Ela abre, o marcador leva à tela com defeito, o aplicativo fecha. Abre de novo, e de novo. Apague o marcador quando houver um erro grave, na [barreira de erros](/conceitos/error-boundaries), para a próxima abertura começar limpa.
