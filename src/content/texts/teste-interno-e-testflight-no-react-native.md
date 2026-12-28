> [!definicao]
>
> O **teste interno** entrega o aplicativo de verdade a um grupo pequeno, pela própria loja, sem aparecer na busca. No Android, isso é feito no **Play Console**, o painel da Play Store. No iPhone, pelo **TestFlight**, um aplicativo da Apple.

> [!analogia] A pré-estreia do filme
>
> Uma semana antes de lançar, o diretor enche uma sala com cinquenta convidados. O filme é o final, na tela grande, com o som do cinema. Ele não olha para a tela: olha para as **pessoas**. Onde riem, onde bocejam, onde ninguém entendeu. Ainda dá tempo de cortar uma cena. No dia da estreia, com mil salas cheias, não dá mais.

```animacao
estreia-rn
```

## Três jeitos de entregar

| Caminho | Para quem | O que a pessoa faz |
| --- | --- | --- |
| Link da EAS | A equipe, no dia a dia | Abre o link e instala |
| Teste interno da loja | Gente de confiança, com o pacote final | Aceita um convite e baixa pela loja |
| Teste com convidados | Dezenas ou milhares de pessoas | Entra por convite ou link público |

O primeiro usa o perfil `preview` da [EAS Build](/conceitos/builds-com-eas-build). No Android ele entrega um APK. No iPhone, só abre em aparelhos **registrados** antes, até 100 por ano, e aparelho novo pede pacote novo.

Os outros dois passam pela loja. Isso importa: a [assinatura](/conceitos/assinatura-do-aplicativo-no-react-native) final, o corte do pacote por aparelho e as compras só existem ali.

## Android: as trilhas da Play Store

A Play Store chama cada fila de lançamento de **trilha**:

| Trilha | Quantas pessoas | Detalhe |
| --- | --- | --- |
| Teste interno | Até 100 | Sai em minutos. Pode vir antes de preencher a ficha da loja |
| Teste fechado | Listas de até 2.000 e-mails | Pede a ficha pronta |
| Teste aberto | Quem quiser | Aparece na Play Store. Só depois do acesso à produção |
| Produção | Todos | É a loja |

Quem entra no teste interno deixa de receber os outros dois. Para trocar, precisa sair primeiro.

### A regra dos 12 testadores

Se a sua conta é **pessoal** e foi criada depois de 13 de novembro de 2023, a produção começa trancada. A página do Google, lida em 28/12/2026, pede um teste **fechado** com pelo menos **12 pessoas** inscritas por **14 dias seguidos**. Depois você responde a algumas perguntas e pede o acesso.

Repare nos detalhes que atrasam o lançamento: o teste interno não conta, e a pessoa que sai no décimo dia quebra a contagem dela. Convide vinte.

## iPhone: o TestFlight

| | Equipe (interno) | Convidados (externo) |
| --- | --- | --- |
| Quantas pessoas | Até 100, da sua conta na Apple | Até 10.000 |
| Revisão da Apple | Não | Sim, no primeiro pacote. Os seguintes podem dispensar |
| Como entra | Convite por e-mail | E-mail ou link público |
| Validade | 90 dias | 90 dias |

No dia 91 o pacote para de abrir. Se a Zuleide só usa a versão de teste, ela fica sem aplicativo no meio da feira. Mande um pacote novo antes.

## Enviar

O arquivo `eas.json` ganha uma parte `submit`:

```json eas.json (trecho)
{
  "submit": {
    "production": {
      "android": { "track": "internal", "releaseStatus": "draft" },
      "ios": { "ascAppId": "1234567890" }
    }
  }
}
```

```bash
eas submit --platform android --profile production
eas submit --platform ios --profile production
```

O `track` escolhe a trilha. O `draft` sobe o pacote e espera você apertar o botão no painel. O `ascAppId` é o número do aplicativo no **App Store Connect**, o painel da Apple. O pacote do iPhone costuma levar de 10 a 15 minutos para aparecer no TestFlight, segundo a Expo.

O envio automático precisa de uma chave de acesso de cada loja, guardada na Expo. Estes comandos pedem contas nas três empresas, então não foram executados aqui. Conferimos o arquivo com o leitor oficial do `eas.json`.

## O que pedir a quem testa

Mandar “dá uma olhada” traz “ficou bonito”. Mande um roteiro curto, com tarefas da vida real:

1. Peça uma dúzia de ovos para sábado.
2. Desligue a internet e mude para duas dúzias.
3. Ligue de novo e confira o que a banca recebeu.

E diga **onde reclamar**. O TestFlight deixa enviar uma captura de tela com comentário. Na Play Store, você informa um e-mail ou um link de resposta. Peça sempre o número da [versão e do build](/conceitos/versoes-e-numeros-de-build-no-react-native).

> [!sim] Teste a atualização, e não só a instalação
>
> Instale a versão da loja, use por um dia e atualize por cima. É aí que aparece a [migração do banco](/conceitos/migracoes-do-banco-no-aparelho-no-react-native) que só funcionava em celular limpo.

> [!nao] Doze contas alugadas
>
> Há quem venda testadores para cumprir a regra. O Google pede que você conte o que aprendeu no teste, e quem nunca abriu o aplicativo não ensina nada. Chame gente que vai usar.

> [!atencao] Teste interno não passa pela revisão comum
>
> O Google avisa que essa trilha pode dispensar a revisão. Funcionar ali não quer dizer que a loja vai aprovar.
