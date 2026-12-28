> [!definicao]
>
> O **`expo-contacts`** e o **`expo-calendar`** dão acesso à agenda telefônica e à agenda de compromissos **do sistema**. São dados da pessoa, e também de **outras pessoas**. O melhor código aqui é o que pede menos.

> [!analogia] A agenda da recepção
>
> Na recepção há uma agenda cheia de nomes. Você quer **um** telefone. Pode pedir para folhear tudo, e a recepcionista vai estranhar. Ou diz o que precisa, e **ela** procura, copia aquele número em um papel e lhe entrega. Para marcar um horário, a mesma coisa: ela pode anotar o **seu** compromisso sem lhe mostrar os dos outros.

```animacao
agenda-da-recepcao-rn
```

## Escolher um contato

```ts src/convidar.ts
import { Contact, ContactField } from 'expo-contacts';
import { Linking } from 'react-native';

export function linkDeConvite(telefone: string, nome: string) {
  const numero = telefone.replace(/\D/g, '').replace(/^0+/, '');
  const comPais = numero.length <= 11 ? `55${numero}` : numero;
  const texto = `Oi, ${nome}! Estou comprando na feira pelo celular: https://feirinha.app`;
  return `https://wa.me/${comPais}?text=${encodeURIComponent(texto)}`;
}

export async function convidar() {
  const contato = await Contact.presentPicker();
  if (!contato) return;

  const { givenName, phones } = await contato.getDetails([ContactField.GIVEN_NAME, ContactField.PHONES]);
  const telefone = phones?.[0]?.number;
  if (telefone) await Linking.openURL(linkDeConvite(telefone, givenName ?? 'tudo bem'));
}
```

- **`presentPicker`** abre a tela **do sistema**. A pessoa escolhe um, e o resto da lista você nem sabe que existe. Quem cancela devolve `null`.
- Um `Contact` é uma **referência**. Os dados vêm no `getDetails`, e só os que você listou.
- O telefone vem **como foi digitado**: `(11) 98765-4321`, `011…`, `+55 11…`. O `linkDeConvite` arruma.

## Quando a lista é o assunto

Um aplicativo de ligações precisa de todos. Aí há [permissão](/conceitos/permissoes-no-react-native), e a resposta pode vir pela metade: do iOS 18 em diante, a pessoa libera **só alguns** contatos, e `accessPrivileges` vale `'limited'`.

```ts src/listar-contatos.ts
import { Contact, ContactField, ContactsSortOrder, requestPermissionsAsync } from 'expo-contacts';

export async function pagina(numero: number) {
  const { granted, accessPrivileges } = await requestPermissionsAsync();
  if (!granted) return null;

  const contatos = await Contact.getAllDetails([ContactField.FULL_NAME, ContactField.PHONES], {
    limit: 50,
    offset: numero * 50,
    sortOrder: ContactsSortOrder.GivenName,
  });
  return { contatos, soAlguns: accessPrivileges === 'limited' };
}
```

Peça os **campos** de que precisa e em **páginas**. Uma agenda com 3 mil nomes e fotos trava a tela e enche a memória.

Se vier `soAlguns`, mostre um botão “Liberar mais contatos”, com `Contact.presentAccessPicker()`.

## Anotar um compromisso

A Dona Cida separa o pedido para sábado, às 8h. O comprador quer isso na agenda dele:

```ts src/anotar-retirada.ts
import { EntityTypes, getCalendars, getDefaultCalendarSync, requestCalendarPermissions } from 'expo-calendar';
import { Platform } from 'react-native';

async function agendaParaEscrever() {
  if (Platform.OS === 'ios') return getDefaultCalendarSync();
  const agendas = await getCalendars(EntityTypes.EVENT);
  const editaveis = agendas.filter((agenda) => agenda.allowsModifications);
  return editaveis.find((agenda) => agenda.isPrimary) ?? editaveis[0];
}

export async function anotarRetirada(pedido: { id: number; barraca: string; inicio: Date; endereco: string }) {
  const { granted } = await requestCalendarPermissions(true);
  if (!granted) return false;

  const agenda = await agendaParaEscrever();
  if (!agenda) return false;

  await agenda.addEventWithForm({
    title: `Retirar pedido na ${pedido.barraca}`,
    startDate: pedido.inicio,
    endDate: new Date(pedido.inicio.getTime() + 30 * 60_000),
    location: pedido.endereco,
    notes: `Pedido ${pedido.id}`,
    url: `https://feirinha.app/pedidos/${pedido.id}`,
  });
  return true;
}
```

- O **`true`** do pedido quer dizer **só escrever**. No iPhone, desde o iOS 17, isso é uma permissão à parte, bem menos assustadora. Combine com `"writeOnlyAccess": true` no plugin.
- **`addEventWithForm`** abre o formulário do sistema já preenchido. A pessoa confere, muda o lembrete e salva.
- O Android não tem uma agenda “padrão”: escolha a principal entre as que aceitam escrita. E lá, para achar qual é, a leitura também é pedida.

> [!nao] Criar vinte eventos em silêncio
>
> A agenda é da pessoa. Mostre antes. Para uma repetição, crie **um** evento com `recurrenceRule`.

> [!sim] Só avisar na hora
>
> Se o objetivo é lembrar, talvez baste uma [notificação](/conceitos/notificacoes-locais-e-push-no-react-native), que não toca na agenda.

## Se você achou outro código por aí

Nos exemplos antigos aparecem `Contacts.getContactsAsync` e `Calendar.createEventAsync`. No Expo 58, essas funções soltas **dão erro** quando chamadas do pacote principal. As mesmas estão em `expo-contacts/legacy` e `expo-calendar/legacy`, para quem ainda vai migrar.

> [!atencao] “Encontre seus amigos”
>
> Mandar a agenda inteira ao servidor é o recurso que mais rende processo. Ali estão o telefone do médico, do ex e de gente que nunca ouviu falar do seu aplicativo. Se precisar mesmo, a pessoa pede, você explica, compara e **apaga**. Transformar o número em *hash* não resolve: há poucos números possíveis, e dá para testar todos.
