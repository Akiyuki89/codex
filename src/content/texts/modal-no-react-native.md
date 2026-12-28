> [!definicao]
>
> **`Modal`** é uma camada que aparece **por cima** de tudo. Enquanto ela está aberta, a tela de baixo não responde. Serve para uma decisão curta, que não pode ser ignorada.

> [!analogia] A cancela do estacionamento
>
> A cancela desce, e o carro para. Você pega o tíquete, ela sobe, e a vida segue. Funciona porque é **rápida** e tem um motivo. Agora imagine uma cancela a cada dez metros, ou uma que não sobe: ninguém volta àquele estacionamento. Um modal para o carro da pessoa. Tenha um bom motivo, e deixe claro **como sair**.

```animacao
cancela-do-estacionamento-rn
```

## Confirmar antes de esvaziar

```tsx esvaziar-sacola.tsx
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

export function EsvaziarSacola({ aoEsvaziar }: { aoEsvaziar: () => void }) {
  const [aberto, setAberto] = useState(false);
  const fechar = () => setAberto(false);

  return (
    <View>
      <Pressable role="button" onPress={() => setAberto(true)}>
        <Text>Esvaziar a sacola</Text>
      </Pressable>

      <Modal visible={aberto} transparent animationType="fade" onRequestClose={fechar}>
        <View style={estilos.fundo}>
          <Pressable testID="fora" style={StyleSheet.absoluteFill} onPress={fechar} importantForAccessibility="no" />
          <View style={estilos.caixa} accessibilityViewIsModal>
            <Text role="heading" style={estilos.titulo}>
              Tirar os 6 itens da sacola?
            </Text>
            <Pressable
              role="button"
              onPress={() => {
                aoEsvaziar();
                fechar();
              }}
            >
              <Text style={estilos.perigo}>Tirar tudo</Text>
            </Pressable>
            <Pressable role="button" onPress={fechar}>
              <Text>Manter</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  fundo: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  caixa: { backgroundColor: 'white', borderRadius: 16, padding: 24, gap: 20 },
  titulo: { fontSize: 18, fontWeight: '700' },
  perigo: { color: '#b3261e', fontWeight: '700' },
});
```

Há **três saídas**, e as três funcionam: o botão “Manter”, um toque fora da caixa e o botão voltar do Android.

- **`transparent`** deixa ver a tela de baixo. O escurecido é a `View` `fundo`, que você mesmo desenha.
- **`accessibilityViewIsModal`** faz o leitor de tela do iPhone ler só a caixa. No Android, o `importantForAccessibility="no"` tira o fundo da leitura. Quem usa o leitor sai pelo “Manter”.

> [!nao] Modal sem onRequestClose
>
> No Android, o gesto de voltar **não faz nada**, e a pessoa fecha o aplicativo inteiro para sair. Enquanto o modal está aberto, nem o `BackHandler` escuta esse gesto.

## Nem sempre precisa de um Modal

Para uma pergunta só, o próprio sistema tem uma caixa pronta:

```ts confirmar.ts
import { Alert } from 'react-native';

export function confirmarCancelamento(aoCancelar: () => void) {
  Alert.alert('Cancelar a encomenda?', 'A barraca será avisada.', [
    { text: 'Manter', style: 'cancel' },
    { text: 'Cancelar encomenda', style: 'destructive', onPress: aoCancelar },
  ]);
}
```

Já fala com o leitor de tela e tem a cara que a pessoa conhece. Repare nos textos: “Manter” e “Cancelar encomenda” dizem o que acontece. “Sim” e “Não” obrigariam a reler a pergunta.

## A folha que sobe de baixo

O *bottom sheet* fica perto do polegar e fecha com um puxão. O `@expo/ui` traz a do sistema:

```tsx filtros.tsx
import { BottomSheet, Column, Host, Switch, Text } from '@expo/ui';
import { useState } from 'react';

type Props = { aberta: boolean; aoFechar: () => void };

export function Filtros({ aberta, aoFechar }: Props) {
  const [organicos, setOrganicos] = useState(false);

  return (
    <Host matchContents>
      <BottomSheet isPresented={aberta} onDismiss={aoFechar}>
        <Column spacing={16}>
          <Text>Filtrar produtos</Text>
          <Switch label="Só orgânicos" value={organicos} onValueChange={setOrganicos} />
        </Column>
      </BottomSheet>
    </Host>
  );
}
```

## Qual camada usar

| A pessoa vai | Use |
| --- | --- |
| Responder sim ou não | `Alert` |
| Escolher um filtro, ver um detalhe curto | Folha de baixo |
| Confirmar algo com a cara da marca | `Modal` |
| Preencher, navegar, voltar por um link | [Modal como rota](/conceitos/modais-como-rotas-no-react-native) |
| Só saber que deu certo | Nenhuma: um texto na própria tela |

> [!sim] Desfazer é melhor do que confirmar
>
> “Item removido. Desfazer” não para ninguém e perdoa o engano. Guarde o modal para o que não tem volta.

> [!nao] Modal ao abrir o aplicativo
>
> Pedido de nota, promoção e novidades, antes de a pessoa fazer qualquer coisa. Ela fecha sem ler, e aprende a fechar todos.

> [!atencao] Dois modais ao mesmo tempo
>
> No iPhone, abrir um segundo enquanto o primeiro ainda fecha pode não mostrar **nenhum**, ou travar a tela. Espere o `onDismiss` do primeiro. Se você precisa de modal dentro de modal, o fluxo está pedindo uma tela.
