> [!definicao]
>
> Uma **fonte** é o arquivo com o desenho das letras. Um **ícone** é um desenho pequeno que diz algo sem palavras. No celular, os dois precisam estar **dentro do aplicativo** antes de aparecerem na tela.

> [!analogia] A caligrafia do convite
>
> O convite de casamento foi escrito à mão, por uma calígrafa. Se ela atrasa, há duas saídas: **esperar** por ela, ou entregar com a letra comum e trocar depois, o que é estranho. A melhor é a terceira: ela escrever **antes** de os envelopes saírem. É a diferença entre carregar a fonte na abertura e trazê-la já embutida.

```animacao
caligrafia-do-convite-rn
```

## Você precisa mesmo?

Sem fazer nada, o texto sai na fonte **do sistema**: San Francisco no iPhone, Roboto ou a do fabricante no Android. Elas são ótimas de ler, têm todos os pesos, acompanham a letra grande e não ocupam espaço. Muitos aplicativos bons param aqui, ou usam a fonte da marca só nos títulos.

## Embutir na montagem

Para uma fonte do Google, instale o pacote e declare no `app.json`:

```bash
npx expo install expo-font @expo-google-fonts/nunito
```

```json app.json
{
  "expo": {
    "plugins": [
      [
        "expo-font",
        {
          "android": {
            "fonts": [
              {
                "fontFamily": "Nunito",
                "fontDefinitions": [
                  { "path": "./node_modules/@expo-google-fonts/nunito/400Regular/Nunito_400Regular.ttf", "weight": 400 },
                  { "path": "./node_modules/@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf", "weight": 700 }
                ]
              }
            ]
          },
          "ios": {
            "fonts": [
              "./node_modules/@expo-google-fonts/nunito/400Regular/Nunito_400Regular.ttf",
              "./node_modules/@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf"
            ]
          }
        }
      ]
    ]
  }
}
```

O iPhone lê o nome da família de dentro do arquivo. O Android precisa que você diga. Depois, o uso é o mesmo nos dois:

```tsx titulo.tsx
import { Text } from 'react-native';

export function Titulo({ children }: { children: string }) {
  return (
    <Text role="heading" style={{ fontFamily: 'Nunito', fontWeight: '700', fontSize: 24 }}>
      {children}
    </Text>
  );
}
```

A fonte está pronta no **primeiro instante**. O preço é precisar de um [development build](/conceitos/expo-go-e-development-build): o Expo Go não a conhece.

## Carregar na abertura

Funciona no Expo Go e na web. A splash cobre a espera:

```tsx src/app/_layout.tsx
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync();

export default function Moldura() {
  const [carregou, erro] = useFonts([
    {
      fontFamily: 'Nunito',
      fontDefinitions: [
        { path: Nunito_400Regular, weight: 400, style: 'normal' },
        { path: Nunito_700Bold, weight: 700, style: 'normal' },
      ],
    },
  ]);
  const pronto = carregou || erro !== null;

  useEffect(() => {
    if (pronto) SplashScreen.hide();
  }, [pronto]);

  return pronto ? <Stack /> : null;
}
```

Repare no **`erro`**: se a fonte falhar, o aplicativo abre com a do sistema. Uma letra diferente é melhor do que uma splash eterna.

> [!nao] Pedir um peso que não veio
>
> Com só o arquivo 400, um `fontWeight: '700'` faz o Android **engordar** a letra por conta própria, e o resultado fica borrado. Traga os pesos que usa, e só eles: cada arquivo aumenta o [tamanho do aplicativo](/conceitos/tamanho-do-aplicativo-no-react-native).

## Ícones

O `expo-symbols` usa os desenhos **de cada sistema**, que a pessoa já reconhece: SF Symbols no iPhone, Material Symbols no Android e na web.

```tsx botao-favoritar.tsx
import { SymbolView } from 'expo-symbols';
import { Pressable } from 'react-native';

export function BotaoFavoritar({ marcado, aoTocar }: { marcado: boolean; aoTocar: () => void }) {
  return (
    <Pressable
      role="button"
      accessibilityLabel={marcado ? 'Tirar dos favoritos' : 'Pôr nos favoritos'}
      onPress={aoTocar}
      style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
    >
      <SymbolView
        name={{ ios: marcado ? 'heart.fill' : 'heart', android: 'favorite', web: 'favorite' }}
        tintColor={marcado ? '#b3261e' : '#55605a'}
        size={24}
      />
    </Pressable>
  );
}
```

O desenho tem 24 pontos, e o **toque**, 48. E o `accessibilityLabel` diz a ação, porque o leitor de tela não sabe o que um coração significa.

| Você quer | Use |
| --- | --- |
| Ícones comuns, com a cara do sistema | `expo-symbols` |
| Um desenho igual nos dois sistemas | Uma coleção, como `@react-native-vector-icons/ionicons` |
| O logotipo e os ícones da marca | [SVG](/conceitos/skia-no-react-native) |

Muitos tutoriais usam `@expo/vector-icons`. Ele ainda funciona, mas a documentação do Expo avisa que será aposentado e indica os pacotes `@react-native-vector-icons`.

> [!sim] Ícone com palavra
>
> Na barra de abas, “Sacola” embaixo do desenho evita a dúvida. Sozinhos, só os muito conhecidos: voltar, fechar, buscar.

> [!nao] Emoji como ícone
>
> Cada fabricante desenha o seu, a cor não muda com o tema, e o leitor de tela lê “rosto sorridente com olhos de coração” no meio da frase.

> [!atencao] Um quadrado com um xis no lugar do ícone
>
> É a fonte dos ícones que não carregou, ou um nome que não existe nela. O mesmo quadrado em um texto quer dizer que a sua fonte não tem aquele caractere. Teste “ção”, “ê” e “R$” antes de se apaixonar por uma letra.
