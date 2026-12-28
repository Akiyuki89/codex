> [!definicao]
>
> **Seletores** são peças para escolher sem digitar. O **`Switch`** é a chavinha de ligado e desligado. Para escolher **um entre vários**, ou uma **data**, o sistema tem peças próprias, que o pacote **`@expo/ui`** traz para o React Native.

> [!analogia] O interruptor e o botão do ventilador
>
> A luz do corredor tem **duas** posições. Já o ventilador tem um botão que **gira** entre desligado, 1, 2 e 3: só uma vale por vez. Ninguém instala quatro interruptores no ventilador, nem um botão giratório na luz. Quem escolhe a peça certa não precisa de manual.

```animacao
interruptor-e-ventilador-rn
```

## Ligado ou desligado

```tsx avisos.tsx
import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

export function Avisos() {
  const [ligado, setLigado] = useState(true);

  return (
    <View style={estilos.linha}>
      <Text style={estilos.texto}>Avisar quando a encomenda estiver pronta</Text>
      <Switch
        accessibilityLabel="Avisar quando a encomenda estiver pronta"
        value={ligado}
        onValueChange={setLigado}
        trackColor={{ true: '#2f7d4f' }}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  texto: { flex: 1, fontSize: 16 },
});
```

O `Switch` promete efeito **imediato**, como a luz. Se a mudança só vale depois de um “Salvar”, a peça certa é uma caixa de marcar.

> [!nao] Esquecer de devolver o valor
>
> O `value` manda. Se o `onValueChange` não mudar o estado, a chave vai e **volta sozinha**. Quem vê acha que o celular está com defeito.

## Um entre poucos: mostre todos

Até cinco opções, deixe tudo à vista. Um toque resolve, sem abrir nada:

```tsx horario-de-retirada.tsx
import { Pressable, StyleSheet, Text, View } from 'react-native';

const horarios = ['8h', '9h', '10h', '11h'] as const;
export type Horario = (typeof horarios)[number];

type Props = { escolhido: Horario; aoEscolher: (horario: Horario) => void };

export function HorarioDeRetirada({ escolhido, aoEscolher }: Props) {
  return (
    <View role="radiogroup" accessibilityLabel="Horário de retirada" style={estilos.grupo}>
      {horarios.map((horario) => {
        const marcado = horario === escolhido;
        return (
          <Pressable
            key={horario}
            role="radio"
            aria-checked={marcado}
            onPress={() => aoEscolher(horario)}
            style={[estilos.opcao, marcado && estilos.marcada]}
          >
            <Text style={marcado && estilos.textoMarcado}>{horario}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { flexDirection: 'row', gap: 8 },
  opcao: { minHeight: 48, minWidth: 56, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1 },
  marcada: { backgroundColor: '#2f7d4f', borderColor: '#2f7d4f' },
  textoMarcado: { color: 'white', fontWeight: '700' },
});
```

Os papéis `radiogroup` e `radio` fazem o leitor de tela dizer “9h, opção marcada”. Repare no tipo `Horario`: ele nasce da própria lista, e um `'9 horas'` escrito em outro arquivo vira erro no editor.

## Um entre muitos: o seletor do sistema

Com trinta bairros, é hora do seletor nativo. O `Picker` do `@expo/ui` usa o menu de cada sistema:

```tsx escolher-bairro.tsx
import { Host, Picker } from '@expo/ui';
import { useState } from 'react';

const bairros = ['Centro', 'Vila Nova', 'Jardim das Flores', 'Boa Vista'];

export function EscolherBairro() {
  const [bairro, setBairro] = useState('Centro');

  return (
    <Host matchContents={{ vertical: true }} style={{ width: '100%' }}>
      <Picker selectedValue={bairro} onValueChange={setBairro} accessibilityLabel="Bairro">
        {bairros.map((nome) => (
          <Picker.Item key={nome} label={nome} value={nome} />
        ))}
      </Picker>
    </Host>
  );
}
```

O **`Host`** é a ponte: do lado de fora, React Native; do lado de dentro, peças de SwiftUI no iPhone e de Jetpack Compose no Android. O `matchContents` manda o `Host` ter a altura do que está dentro. No iPhone, `appearance="wheel"` mostra a roda que gira.

Passou de cem opções, como cidades? Nenhum seletor é bom. Abra uma tela com [campo de busca](/conceitos/textinput-no-react-native) e [lista](/conceitos/flatlist-no-react-native).

## Uma data

```tsx dia-da-feira.tsx
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';

export function DiaDaFeira({ hoje }: { hoje: Date }) {
  const [dia, setDia] = useState(hoje);

  return (
    <DateTimePicker
      value={dia}
      mode="date"
      minimumDate={hoje}
      onValueChange={(_evento, novoDia) => setDia(novoDia)}
    />
  );
}
```

A pessoa vê o calendário a que está acostumada, no idioma do celular. O `minimumDate` impede encomendar para ontem.

## Resumo da escolha

| Situação | Peça |
| --- | --- |
| Liga e desliga, efeito na hora | `Switch` |
| Aceitar termos, marcar vários | Caixa de marcar (`Checkbox` do `@expo/ui`) |
| Uma entre 2 e 5 | Todas à vista, como acima |
| Uma entre 6 e 50 | `Picker` |
| Mais do que isso | Tela com busca |
| Data e hora | `DateTimePicker` |
| Um valor numa faixa, sem precisão | `Slider` do `@expo/ui` |

> [!sim] Já venha com o mais provável
>
> O horário mais pedido marcado, o bairro da última compra. A melhor escolha é a que a pessoa só confirma.

> [!nao] Refazer o seletor em JavaScript para ficar “bonito”
>
> O do sistema já fala com o leitor de tela, respeita a letra grande e gira com a mão. Refazer isso custa semanas.

> [!atencao] Data não é texto
>
> Guarde e envie no formato `2026-12-28`, e mostre no idioma da pessoa. Um campo que aceita `03/04` é lido como 3 de abril por uns e 4 de março por outros. E cuidado com fuso: `new Date('2026-12-28')` é meia-noite em Londres, que ainda é dia 27 no Brasil.
