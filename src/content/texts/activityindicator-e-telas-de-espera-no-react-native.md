> [!definicao]
>
> **`ActivityIndicator`** é a rodinha que gira, com a cara de cada sistema. Ela diz “estou trabalhando”. Uma **tela de espera** é mais do que isso: é o cuidado com o que a pessoa vê entre o toque e o resultado.

> [!analogia] A senha do cartório
>
> Sem senha, dez minutos parecem uma hora: você não sabe se foi visto. Com a senha na mão e o painel andando, a mesma espera **pesa menos**. E quando dão um banco e avisam “é só assinar e pronto”, você já se prepara. A espera boa mostra que alguém ouviu, o que vem a seguir e o que fazer se der errado.

```animacao
senha-do-cartorio-rn
```

## As quatro caras de uma tela

```tsx lista-de-barracas.tsx
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

export type Situacao =
  | { fase: 'buscando' }
  | { fase: 'erro' }
  | { fase: 'pronto'; barracas: string[] };

export function ListaDeBarracas({ situacao, tentarDeNovo }: { situacao: Situacao; tentarDeNovo: () => void }) {
  if (situacao.fase === 'buscando') {
    return <ActivityIndicator size="large" accessibilityLabel="Buscando as barracas" />;
  }

  if (situacao.fase === 'erro') {
    return (
      <View role="alert">
        <Text>Não conseguimos falar com a feira.</Text>
        <Pressable role="button" onPress={tentarDeNovo}>
          <Text>Tentar de novo</Text>
        </Pressable>
      </View>
    );
  }

  if (situacao.barracas.length === 0) {
    return <Text>Nenhuma barraca hoje. A próxima feira é no sábado.</Text>;
  }

  return (
    <View>
      {situacao.barracas.map((nome) => (
        <Text key={nome}>{nome}</Text>
      ))}
    </View>
  );
}
```

O tipo `Situacao` só deixa existir **uma fase por vez**. Com três variáveis soltas (`carregando`, `erro`, `barracas`), uma hora a tela mostra a rodinha **e** o erro juntos.

A terceira cara, a **vazia**, é a mais esquecida. Uma tela branca parece defeito. Diga o que houve e o que a pessoa pode fazer.

## Rápido demais também incomoda

Se a resposta chega em um décimo de segundo, a rodinha aparece e some. A tela **pisca**. Só mostre a espera quando ela for espera de verdade:

```ts use-demorou.ts
import { useEffect, useState } from 'react';

/** Vira true quando `ativo` dura mais do que `limite` milésimos de segundo. */
export function useDemorou(ativo: boolean, limite = 300) {
  const [passou, setPassou] = useState(false);

  useEffect(() => {
    if (!ativo) return;
    const relogio = setTimeout(() => setPassou(true), limite);
    return () => {
      clearTimeout(relogio);
      setPassou(false);
    };
  }, [ativo, limite]);

  return ativo && passou;
}
```

Na tela: `const mostrar = useDemorou(situacao.fase === 'buscando')`. Quem tem internet boa nunca vê a rodinha.

## Esqueleto

O **esqueleto** (*skeleton*) desenha a **forma** do que vem, em cinza: um quadrado onde vai a foto, duas tiras onde vai o texto.

```tsx esqueleto-do-produto.tsx
import { StyleSheet, View } from 'react-native';

export function EsqueletoDoProduto() {
  return (
    <View style={estilos.linha} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[estilos.osso, estilos.foto]} />
      <View style={estilos.textos}>
        <View style={[estilos.osso, { height: 16, width: '70%' }]} />
        <View style={[estilos.osso, { height: 14, width: '40%' }]} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', gap: 12, padding: 12 },
  osso: { backgroundColor: '#dfe5e1', borderRadius: 6 },
  foto: { width: 64, height: 64 },
  textos: { flex: 1, justifyContent: 'center', gap: 8 },
});
```

Ele precisa ter **o mesmo tamanho** do conteúdo real. É isso que evita o pulo da tela quando a resposta chega, com o dedo da pessoa já a caminho de um botão que mudou de lugar. As duas props de acessibilidade o escondem do leitor de tela, que não tem o que dizer sobre retângulos.

## Qual usar

| Situação | Mostre |
| --- | --- |
| Menos de 300 milésimos | Nada |
| Lista ou tela inteira pela primeira vez | Esqueleto |
| Um botão enviando | Rodinha **dentro do botão** |
| Atualizar o que já está na tela | O conteúdo antigo, com um aviso discreto |
| Envio de foto, download | Barra com a porcentagem |
| Mais de dez segundos | Explicação e um jeito de cancelar |

> [!sim] Mostre o que já tem
>
> Se a lista de ontem está guardada, mostre-a e atualize por baixo. É o que faz o [TanStack Query](/conceitos/tanstack-query-no-react-native), e a sensação é de um aplicativo que não espera.

> [!nao] Uma rodinha que tranca a tela toda
>
> A pessoa não pode voltar, nem ler o que já estava ali. Bloqueie só o que depende da resposta.

> [!atencao] Na abertura, use a splash
>
> Enquanto fontes e login são conferidos, segure a tela do logotipo com `SplashScreen.preventAutoHideAsync()` e solte com `SplashScreen.hide()`, do `expo-splash-screen`. Um logotipo seguido de uma rodinha, seguida de um esqueleto, são três esperas onde caberia uma.
