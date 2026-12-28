> [!definicao]
>
> Quando o teclado sobe, ele **cobre** a parte de baixo do aplicativo. O **`KeyboardAvoidingView`** é uma caixa que percebe a altura do teclado e **abre espaço** para o conteúdo continuar visível.

> [!analogia] Sentar atrás de alguém alto
>
> No cinema, o filme está ótimo, até um senhor de chapéu sentar na sua frente. A tela não mudou de lugar: **você é que não a vê**. Pode levantar o corpo, pode ir para outra cadeira. Ficar parado e reclamar do filme não ajuda. O teclado é o senhor de chapéu. Alguém tem de se mexer, e é o conteúdo.

```animacao
atras-de-alguem-alto-rn
```

## Uma tela que abre espaço

```tsx recado-para-a-barraca.tsx
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

export function RecadoParaABarraca({ aoEnviar }: { aoEnviar: (recado: string) => void }) {
  const [recado, setRecado] = useState('');

  return (
    <KeyboardAvoidingView behavior="padding" style={estilos.tela}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={estilos.conteudo}>
        <Text style={estilos.titulo}>Recado para a Dona Cida</Text>
        <TextInput
          accessibilityLabel="Recado"
          multiline
          value={recado}
          onChangeText={setRecado}
          placeholder="Ex.: escolha bananas mais verdes"
          style={estilos.campo}
        />
      </ScrollView>
      <Pressable role="button" onPress={() => aoEnviar(recado)} style={estilos.botao}>
        <Text style={estilos.textoDoBotao}>Enviar</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { padding: 16, gap: 12 },
  titulo: { fontSize: 20, fontWeight: '700' },
  campo: { minHeight: 120, textAlignVertical: 'top', borderWidth: 1, borderRadius: 10, padding: 12 },
  botao: { margin: 16, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#2f7d4f' },
  textoDoBotao: { color: 'white', fontWeight: '600' },
});
```

**O que acontece**

```fluxo
A pessoa toca no campo
O sistema avisa que o teclado vai subir, e com que altura
A caixa ganha um espaço embaixo, do mesmo tamanho
A área que rola encolhe, e o botão sobe junto
```

O **`behavior`** diz como abrir espaço: `padding` acrescenta um recheio embaixo e serve nos dois sistemas.

> [!nao] Deixar sem behavior no Android
>
> Tutoriais antigos dizem que o Android se vira sozinho. Era verdade quando a janela encolhia com o teclado. Hoje os aplicativos ocupam a tela [de borda a borda](/conceitos/area-segura-e-as-bordas-da-tela-no-react-native), a janela não encolhe mais, e sem `behavior` o campo fica escondido.

## O cabeçalho atrapalha a conta

A caixa precisa saber quanto existe **acima** dela. Sob um cabeçalho de navegação, sobra ou falta espaço. Informe a altura:

```tsx com-cabecalho.tsx
import { useHeaderHeight } from 'expo-router/react-navigation';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView } from 'react-native';

export function ComCabecalho({ children }: { children: ReactNode }) {
  const altura = useHeaderHeight();

  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={altura} style={{ flex: 1 }}>
      {children}
    </KeyboardAvoidingView>
  );
}
```

## O toque que não vale

Com o teclado aberto dentro de uma `ScrollView`, o primeiro toque em qualquer lugar **só fecha o teclado**. A pessoa toca em “Enviar”, nada acontece, e ela toca de novo. O **`keyboardShouldPersistTaps="handled"`** corrige: se o toque caiu em algo que responde, vale; se caiu no vazio, fecha.

Para fechar por conta própria:

```ts fechar.ts
import { Keyboard } from 'react-native';

export const fecharTeclado = () => Keyboard.dismiss();
```

E para fechar **arrastando** a lista, como nas conversas: `keyboardDismissMode="interactive"` no iPhone, ou `"on-drag"` nos dois.

## Formulário longo

Com oito campos, abrir espaço não basta: é preciso **rolar até o campo** que está sendo escrito. A biblioteca **`react-native-keyboard-controller`** faz isso e acompanha o movimento do teclado quadro a quadro:

```bash
npx expo install react-native-keyboard-controller
```

```tsx cadastro-longo.tsx
import { TextInput } from 'react-native';
import { KeyboardAwareScrollView, KeyboardProvider, KeyboardToolbar } from 'react-native-keyboard-controller';

const campos = ['Nome', 'Telefone', 'Rua', 'Número', 'Bairro', 'Ponto de referência'];

export function CadastroLongo() {
  return (
    <KeyboardProvider>
      <KeyboardAwareScrollView bottomOffset={62} contentContainerStyle={{ gap: 16, padding: 16 }}>
        {campos.map((campo) => (
          <TextInput key={campo} accessibilityLabel={campo} placeholder={campo} />
        ))}
      </KeyboardAwareScrollView>
      <KeyboardToolbar />
    </KeyboardProvider>
  );
}
```

O **`KeyboardProvider`** fica uma vez só, no topo do aplicativo; aqui está junto para o exemplo ser completo. O **`KeyboardToolbar`** é a barrinha com “anterior”, “próximo” e “pronto”, que o teclado numérico do iPhone não tem. A biblioteca tem código nativo e não vem no Expo Go: precisa de uma [development build](/conceitos/expo-go-e-development-build).

## Qual escolher

| A tela tem | Use |
| --- | --- |
| Um ou dois campos no topo | Nada: o teclado não alcança |
| Campo e botão embaixo | `KeyboardAvoidingView` |
| Formulário longo | `KeyboardAwareScrollView` |
| Conversa, com o campo colado no teclado | `KeyboardStickyView`, da mesma biblioteca |

> [!sim] Ponha o campo mais perto do topo
>
> A solução mais barata é de desenho. Um campo no terço de cima nunca é coberto.

> [!atencao] O teclado não tem uma altura só
>
> Muda com a marca, com a barra de sugestões, com os emojis e com a letra grande. Nunca escreva `marginBottom: 300`. E teste com o teclado que a pessoa usa de verdade: no emulador, ele às vezes nem aparece, porque o teclado do computador assume. No simulador do iPhone, `Cmd+K` mostra e esconde.
