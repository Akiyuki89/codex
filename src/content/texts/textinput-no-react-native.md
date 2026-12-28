> [!definicao]
>
> **`TextInput`** é o campo onde a pessoa escreve. Ao tocar nele, o **teclado do sistema** sobe. O texto vai para o estado do seu componente, e a tela mostra o que está no estado.

> [!analogia] O bloquinho do garçom
>
> O cliente fala, o garçom anota, e **o que vale é o que está no bloco**. Se o cliente muda de ideia, o garçom risca e escreve de novo. A cozinha nunca ouve o cliente: lê o bloco. O estado é o bloco. E o bom garçom não oferece a carta de vinhos a quem pediu a senha do wi-fi: cada pergunta tem **o seu teclado**.

```animacao
bloquinho-do-garcom-rn
```

## O campo básico

```tsx nome-de-quem-retira.tsx
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

export function NomeDeQuemRetira() {
  const [nome, setNome] = useState('');

  return (
    <View style={{ gap: 6 }}>
      <Text>Quem vai retirar?</Text>
      <TextInput
        accessibilityLabel="Quem vai retirar?"
        value={nome}
        onChangeText={setNome}
        placeholder="Nome e sobrenome"
        autoCapitalize="words"
        autoComplete="name"
        style={estilos.campo}
      />
      {nome.length > 0 && <Text>Vamos chamar por {nome}.</Text>}
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: { minHeight: 48, borderWidth: 1, borderColor: '#8a958e', borderRadius: 10, paddingHorizontal: 12, fontSize: 16 },
});
```

O **`onChangeText`** já entrega o texto pronto. Na web, era preciso abrir um evento para chegar ao valor.

> [!nao] Usar o placeholder como rótulo
>
> Ele some na primeira letra. Quem parou para atender a porta volta e não sabe mais o que aquele campo pedia. Mantenha o texto **fora** do campo.

## O teclado certo

| O dado | Props |
| --- | --- |
| E-mail | `keyboardType="email-address"`, `autoCapitalize="none"`, `autoComplete="email"` |
| Telefone | `keyboardType="phone-pad"`, `autoComplete="tel"` |
| Quantidade | `keyboardType="number-pad"` |
| Preço | `keyboardType="decimal-pad"` |
| Senha | `secureTextEntry`, `autoComplete="current-password"` |
| Código por SMS | `keyboardType="number-pad"`, `autoComplete="one-time-code"` |
| Busca | `returnKeyType="search"` |
| Observação longa | `multiline`, com `textAlignVertical: 'top'` no estilo |

O **`autoComplete`** poupa mais trabalho do que parece. Com ele, o celular oferece o e-mail salvo, o gerenciador de senhas se apresenta, e o código do SMS aparece como sugestão.

> [!nao] Achar que o teclado protege
>
> `number-pad` muda o teclado, e não a regra. A pessoa pode **colar** letras. Confira o valor antes de usar.

## Do primeiro campo ao último

A pessoa não deveria tirar o polegar do teclado:

```tsx entrar.tsx
import { useRef, useState } from 'react';
import { TextInput, View, type TextInputInstance } from 'react-native';

export function Entrar({ aoEntrar }: { aoEntrar: (email: string, senha: string) => void }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const campoSenha = useRef<TextInputInstance>(null);

  return (
    <View>
      <TextInput
        accessibilityLabel="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => campoSenha.current?.focus()}
      />
      <TextInput
        ref={campoSenha}
        accessibilityLabel="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={() => aoEntrar(email, senha)}
      />
    </View>
  );
}
```

- **`returnKeyType`** muda o que está escrito na tecla do canto: “próximo”, “ir”, “buscar”.
- **`onSubmitEditing`** roda quando ela é tocada.
- **`submitBehavior="submit"`** evita que o teclado desça e suba de novo entre um campo e outro.

## Formatar enquanto digita

A regra que evita dor: **guarde só os números, e formate para mostrar**.

```ts telefone.ts
export const soNumeros = (texto: string) => texto.replace(/\D/g, '').slice(0, 11);

export function formatarTelefone(numeros: string) {
  const ddd = numeros.slice(0, 2);
  const resto = numeros.slice(2);
  if (numeros.length <= 2) return numeros;

  const corte = resto.length > 8 ? 5 : 4;
  const [inicio, fim] = [resto.slice(0, corte), resto.slice(corte)];
  return `(${ddd}) ${inicio}${fim ? `-${fim}` : ''}`;
}
```

```tsx campo-telefone.tsx
import { useState } from 'react';
import { TextInput } from 'react-native';
import { formatarTelefone, soNumeros } from './telefone';

export function CampoTelefone() {
  const [numeros, setNumeros] = useState('');

  return (
    <TextInput
      accessibilityLabel="Telefone"
      keyboardType="phone-pad"
      autoComplete="tel"
      value={formatarTelefone(numeros)}
      onChangeText={(texto) => setNumeros(soNumeros(texto))}
    />
  );
}
```

```text O que aparece a cada passo
11          → 11
1134        → (11) 34
1134567890  → (11) 3456-7890
11934567890 → (11) 93456-7890
```

Para o servidor vão só os números. Ele não precisa saber de parênteses.

> [!sim] Diga o erro perto do campo
>
> “Faltam 2 números” embaixo do telefone. Muitos campos, regras cruzadas e envio são assunto de [formulários e validação](/conceitos/formularios-e-validacao-no-react-native).

> [!atencao] Dezenas de campos e a tela engasga
>
> A cada letra, o componente que guarda o texto renderiza de novo. Se o estado está na tela inteira, a tela inteira participa. Deixe cada campo em um componente seu, ou use uma biblioteca que [guarda o texto fora do estado](/conceitos/react-hook-form).
