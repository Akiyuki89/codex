> [!definicao]
>
> Um **formulário** junta vários campos, **confere** o que foi escrito e só então envia. No React Native não existe a etiqueta `<form>`: quem junta tudo é o seu código, em geral com o **React Hook Form** e o **Zod**.

> [!analogia] O conferente na fila do embarque
>
> No aeroporto, um funcionário passa **pela fila** olhando os documentos: “a sua mala está grande, dá tempo de ajeitar”. Você resolve ali, com calma. Pior é chegar ao balcão depois de quarenta minutos e ouvir “falta o RG, volte ao fim”. O conferente bom avisa **cedo**, aponta **o item** e não manda recomeçar. Também não pula em cima de quem ainda está abrindo a bolsa.

```animacao
conferente-da-fila-rn
```

O `TextInput`, com teclado certo e preenchimento automático, tem o [seu artigo](/conceitos/textinput-no-react-native). Aqui, vários deles trabalham juntos.

## As regras, fora da tela

```bash
npm install react-hook-form @hookform/resolvers zod
```

```ts src/retirada.ts
import { z } from 'zod';

export const Retirada = z.object({
  nome: z.string().trim().min(2, 'Diga quem vai buscar.'),
  telefone: z
    .string()
    .transform((texto) => texto.replace(/\D/g, ''))
    .pipe(z.string().regex(/^\d{10,11}$/, 'Use o DDD e o número, como 11 98765-4321.')),
  obs: z.string().trim().max(140, 'Até 140 letras.'),
});

export type NaTela = z.input<typeof Retirada>;
export type Conferida = z.output<typeof Retirada>;
```

São **dois** tipos. O que a pessoa digita é `(11) 98765-4321`. O que sai da conferência é `11987654321`. Aceite espaço, parêntese e traço, e limpe você: “apenas números” é preguiça do programa.

Cada mensagem diz **como resolver**. “Campo inválido” não ajuda ninguém.

## Um campo, feito uma vez

Na web, o [React Hook Form](/conceitos/react-hook-form) usa o `register`, que conversa com o `<input>` do navegador. Aqui não há `<input>`. Quem liga o campo ao formulário é o **`useController`**:

```tsx src/campo.tsx
import { useController, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

type Props<T extends FieldValues> = Omit<TextInputProps, 'value' | 'onChangeText' | 'onBlur'> & {
  control: Control<T, any, any>;
  name: FieldPath<T>;
  rotulo: string;
};

export function Campo<T extends FieldValues>({ control, name, rotulo, ...resto }: Props<T>) {
  const { field, fieldState } = useController({ control, name });
  const erro = fieldState.error?.message;

  return (
    <View style={{ gap: 4 }}>
      <Text>{rotulo}</Text>
      <TextInput
        ref={field.ref}
        value={field.value}
        onChangeText={field.onChange}
        onBlur={field.onBlur}
        accessibilityLabel={erro ? `${rotulo}. ${erro}` : rotulo}
        style={{ borderWidth: 1, borderColor: erro ? '#b3261e' : '#888', borderRadius: 8, padding: 12, fontSize: 16 }}
        {...resto}
      />
      {erro && (
        <Text role="alert" style={{ color: '#b3261e' }}>
          {erro}
        </Text>
      )}
    </View>
  );
}
```

O erro aparece **embaixo do campo**, em texto. Só a borda vermelha não serve para quem não distingue cores. O rótulo lido pelo [leitor de tela](/conceitos/acessibilidade-no-react-native) leva o erro junto.

## A tela

```tsx tela-de-retirada.tsx
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Pressable, ScrollView, Text } from 'react-native';
import { Campo } from '@/campo';
import { Retirada, type Conferida, type NaTela } from '@/retirada';
import { useRascunho } from '@/use-rascunho';

type Props = { enviar: (dados: Conferida) => Promise<void> };

export function TelaDeRetirada({ enviar }: Props) {
  const formulario = useForm<NaTela, unknown, Conferida>({
    resolver: zodResolver(Retirada),
    defaultValues: { nome: '', telefone: '', obs: '' },
    mode: 'onTouched',
  });
  const { control, handleSubmit, setFocus, setError, formState } = formulario;
  const apagarRascunho = useRascunho('retirada', formulario);

  const aoEnviar = handleSubmit(async (dados) => {
    try {
      await enviar(dados);
      await apagarRascunho();
    } catch {
      setError('root', { message: 'Não conseguimos enviar. O que você escreveu está guardado.' });
    }
  });

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Campo
        control={control}
        name="nome"
        rotulo="Quem vai buscar"
        autoComplete="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => setFocus('telefone')}
      />
      <Campo control={control} name="telefone" rotulo="Telefone" autoComplete="tel" keyboardType="phone-pad" />
      <Campo control={control} name="obs" rotulo="Observação" multiline maxLength={140} />

      {formState.errors.root && <Text role="alert">{formState.errors.root.message}</Text>}

      <Pressable role="button" disabled={formState.isSubmitting} onPress={() => aoEnviar()}>
        <Text>{formState.isSubmitting ? 'Enviando…' : 'Confirmar retirada'}</Text>
      </Pressable>
    </ScrollView>
  );
}
```

- **`mode: 'onTouched'`** é o conferente educado: ele olha quando a pessoa **sai** do campo e, dali em diante, a cada letra. O erro some assim que é resolvido.
- **`setFocus`** leva ao próximo campo pela tecla do teclado. O `submitBehavior="submit"` evita que o teclado desça e suba no meio do caminho.
- **`keyboardShouldPersistTaps="handled"`** faz o botão responder no **primeiro** toque. Sem ele, o primeiro só fecha o teclado.
- **`isSubmitting`** trava o segundo toque enquanto envia.

Ao tocar em enviar com erro, o React Hook Form leva o foco ao primeiro campo errado. O botão continua **ligado** de propósito: desligado e cinza, ele não conta o que falta.

## O rascunho

A pessoa sai para copiar o telefone de uma conversa, e o sistema [encerra o aplicativo](/conceitos/guardar-e-restaurar-a-navegacao-no-react-native). Na volta, tudo vazio. Grave enquanto ela escreve:

```ts src/use-rascunho.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef } from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';

export function useRascunho<T extends FieldValues>(nome: string, formulario: UseFormReturn<T, any, any>) {
  const { reset, subscribe } = formulario;
  const chave = `rascunho:${nome}`;
  const relogio = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let mexeu = false;

    const parar = subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        mexeu = true;
        clearTimeout(relogio.current);
        relogio.current = setTimeout(() => void AsyncStorage.setItem(chave, JSON.stringify(values)), 400);
      },
    });

    AsyncStorage.getItem(chave)
      .then((texto) => {
        if (texto && !mexeu) reset(JSON.parse(texto), { keepDefaultValues: true });
      })
      .catch(() => AsyncStorage.removeItem(chave));

    return () => {
      parar();
      clearTimeout(relogio.current);
    };
  }, [chave, reset, subscribe]);

  return useCallback(() => {
    clearTimeout(relogio.current);
    return AsyncStorage.removeItem(chave);
  }, [chave]);
}
```

- Grava **400 milésimos** depois da última letra, e não a cada uma.
- Se a pessoa já começou a escrever quando o rascunho chega, vale o que ela está escrevendo.
- O **`subscribe`** escuta as mudanças sem renderizar a tela.
- Quem apaga também **para o relógio**. No nosso primeiro teste, faltava isso: a pessoa enviava logo depois da última letra, o rascunho era apagado e, um instante depois, gravado de novo.

> [!nao] Cartão, senha e CPF no rascunho
>
> O `AsyncStorage` é um arquivo sem cifra. Tire esses campos antes de gravar.

## O servidor também confere

O telefone pode estar certo na forma e já ter um pedido aberto. Isso só o servidor sabe. Quando ele responde 422 com o nome do campo, mostre no lugar: `setError('telefone', { message: 'Este telefone já tem uma retirada hoje.' })`.

> [!sim] Peça menos
>
> Cada campo a mais é gente que desiste. A observação precisa existir?

> [!sim] Um formulário comprido em etapas
>
> Três telas curtas cansam menos do que uma com quinze campos. Guarde tudo em um [reducer](/conceitos/usereducer-para-telas-complexas-no-react-native) ou em uma store.

> [!atencao] O teclado cobre o campo com erro
>
> O foco vai para o campo certo, e ele está **embaixo** do teclado. Teste em um celular pequeno, com a fonte grande. O remédio está em [KeyboardAvoidingView e o teclado](/conceitos/keyboardavoidingview-e-o-teclado-no-react-native).
