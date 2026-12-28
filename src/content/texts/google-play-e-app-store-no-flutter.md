> [!definicao]
>
> As **lojas** são o caminho oficial até o celular das pessoas. Cada uma tem uma conta paga, um painel, uma ficha do aplicativo e uma **revisão**. No Android, o painel é o **Play Console**. No iOS, o **App Store Connect**.

> [!analogia] O doce em duas cantinas
>
> A receita é uma só. Mas a cantina da escola quer o doce **embrulhado um a um**, com a lista de ingredientes. A do clube exige **provar antes**, e implica com a cor da fita. Ninguém muda o brigadeiro: muda o embrulho e o papel que vai junto. Quem deixa para ler as regras na porta volta para casa com a bandeja cheia.

```animacao
doce-em-duas-cantinas-fl
```

## Antes de tudo, as contas

| | Google Play | App Store |
| --- | --- | --- |
| Preço | 25 dólares, uma vez | 99 dólares por ano |
| Idade mínima | 18 anos | conta em nome de quem responde |
| Tipos | pessoal ou organização | individual ou organização |
| Verificação | documento e, na conta pessoal nova, um aparelho Android | documento |
| Precisa de Mac? | não | sim, para compilar |

Comece a conta **semanas antes**. A verificação de identidade pode demorar, e o próximo item demora de verdade.

### A regra dos 12 testadores

Conta **pessoal** do Google Play criada depois de 13 de novembro de 2023 não publica direto. Primeiro é preciso um **teste fechado** com pelo menos 12 pessoas inscritas, sem interrupção, por 14 dias. Depois, você pede acesso à produção e responde a perguntas sobre o teste.

Doze pessoas parecem poucas até a hora de achá-las. Convide umas vinte. Se alguém sai no décimo dia e sobram onze, a contagem é prejudicada. Conta de organização não tem essa exigência.

## Os arquivos

```bash
flutter build appbundle   # Android: build/app/outputs/bundle/release/app-release.aab
flutter build ipa         # iOS, em um Mac: build/ios/ipa/*.ipa
```

- O **App Bundle** (`.aab`) é uma caixa com tudo. O Google monta, para cada celular, um pacote só com o que ele usa.
- O **IPA** é o pacote do iOS. Envie-o pelo aplicativo **Transporter**, da Apple, ou pelo comando que está no [CI/CD](/conceitos/ci-cd-para-flutter).

Os dois já precisam estar [assinados](/conceitos/assinatura-para-android-e-ios-no-flutter).

### O que as lojas conferem no arquivo

| Exigência | Hoje |
| --- | --- |
| Google Play: API mirada | 36 (Android 16) ou mais, para novos e atualizações |
| App Store: ferramenta | Xcode 26 ou mais, com o SDK do iOS 26 |
| App Store: iOS mínimo | o aplicativo precisa mirar o iOS 13 ou mais |
| Número de build | maior que todos os já enviados |

O Flutter 3.50 já mira a API 36 e exige o iOS 15, então um projeto em dia passa. Essas linhas mudam **todo ano**, em geral no segundo semestre do lado do Google. Quem publica e some por dois anos volta com trabalho a fazer.

## A ficha

Os textos têm limite, e cada loja conta do seu jeito:

| Campo | Google Play | App Store |
| --- | --- | --- |
| Nome | 30 letras | 30 letras |
| Frase curta | 80 letras | 30 letras (subtítulo) |
| Descrição | 4.000 letras | 4.000 letras |
| Palavras-chave | não tem: usa os textos | 100 **bytes** |
| Novidades da versão | 500 letras | 4.000 letras |

Repare na palavra **bytes**. Em português, uma letra com acento ocupa dois. Um conferidor evita descobrir isso no formulário:

```dart tool/conferir_ficha.dart
import 'dart:convert';

typedef Limite = ({int maximo, bool emBytes});

const limites = <String, Limite>{
  'play/titulo': (maximo: 30, emBytes: false),
  'play/curta': (maximo: 80, emBytes: false),
  'play/novidades': (maximo: 500, emBytes: false),
  'apple/nome': (maximo: 30, emBytes: false),
  'apple/subtitulo': (maximo: 30, emBytes: false),
  'apple/palavras': (maximo: 100, emBytes: true),
};

List<String> conferir(Map<String, String> ficha) => [
  for (final MapEntry(key: campo, value: limite) in limites.entries)
    switch (ficha[campo]?.trim()) {
      null || '' => 'FALTA  $campo',
      final texto => () {
        final tamanho = limite.emBytes ? utf8.encode(texto).length : texto.length;
        final passou = tamanho > limite.maximo;
        final unidade = limite.emBytes ? 'bytes' : 'letras';
        return '${passou ? 'PASSOU' : 'ok    '} $campo: '
            '$tamanho de ${limite.maximo} $unidade';
      }(),
    },
];

void main() {
  conferir({
    'play/titulo': 'Sebinho: livros do bairro',
    'play/curta': 'Pegue emprestado e devolva livros usados perto de casa.',
    'play/novidades': 'Agora dá para renovar pela tela inicial.',
    'apple/nome': 'Sebinho',
    'apple/subtitulo': 'Livros usados perto de você, já',
    'apple/palavras':
        'biblioteca,empréstimo,devolução,bairro,sebo,romance,'
        'ficção,coleção,doação,estação,troca,renovação',
  }).forEach(print);
}
```

```text
ok     play/titulo: 25 de 30 letras
ok     play/curta: 55 de 80 letras
ok     play/novidades: 40 de 500 letras
ok     apple/nome: 7 de 30 letras
PASSOU apple/subtitulo: 31 de 30 letras
PASSOU apple/palavras: 110 de 100 bytes
```

As palavras-chave têm menos letras do que o limite, e estouram em bytes. O subtítulo passou por uma letra. A App Store já procura pelo nome do aplicativo, então não gaste palavras repetindo "sebinho".

### As figuras

| | Google Play | App Store |
| --- | --- | --- |
| Ícone | 512 × 512, PNG | vai dentro do aplicativo |
| Fotos da tela | duas ou mais | uma a dez por tamanho |
| Arte de destaque | 1024 × 500, obrigatória | não tem |

Na App Store é exigida ao menos uma foto de iPhone com Dynamic Island. Se o aplicativo roda no iPad, também uma do iPad de 13 polegadas. A Apple avisa ainda que, a partir de abril de 2027, vai exigir fotos do iPhone Duo de quem compilar com o SDK do iOS 27.1 ou mais novo.

As fotos mostram o aplicativo **de verdade**. Um [golden test](/conceitos/golden-tests-no-flutter) com a fonte carregada produz imagens no tamanho exato, em todos os idiomas, sem ninguém tirar foto à mão.

## As declarações

É aqui que se perde mais tempo. As duas lojas pedem:

- **Política de privacidade**: uma página pública, sem senha e que não seja PDF. O endereço vai na ficha **e** dentro do aplicativo. Vale até para quem não coleta nada.
- **O que você coleta**: *Segurança dos dados* no Google, *Privacidade do app* na Apple. Conta também o que os **pacotes** coletam, como relatório de falhas e estatística.
- **Classificação de idade**: um questionário.
- **Exclusão de conta**: se dá para criar conta, tem de dar para apagá-la pelo aplicativo. O Google pede também um endereço na web.

Só no Google: público-alvo, presença de anúncios e justificativa para permissões sensíveis.

Só na Apple:

- **Login de terceiros**: quem oferece login com Google precisa oferecer também uma opção que esconda o e-mail e limite os dados, como o Entrar com a Apple.
- **Criptografia**: a cada envio, uma pergunta sobre exportação. Se o aplicativo só usa HTTPS e o que vem no sistema, em geral cabe declarar isto e ela não aparece mais:

```xml ios/Runner/Info.plist
<key>ITSAppUsesNonExemptEncryption</key>
<false/>
```

Nos dois lados, assinatura e conteúdo digital passam pela [cobrança da loja](/conceitos/compras-no-aplicativo-no-flutter). Um livro de papel, não.

O assunto dos dados está em [Privacidade e LGPD](/conceitos/privacidade-e-lgpd-no-aplicativo-no-flutter).

## A revisão

A Apple informa que analisa metade dos envios em menos de 24 horas, e 90% em menos de 48. O Google avisa que certas contas podem esperar **sete dias ou mais**. Não marque a festa de lançamento para o dia seguinte ao envio.

As causas mais comuns de recusa, segundo a Apple, estão ligadas a aplicativo **incompleto**: quebra ao abrir, texto de exemplo, link morto, informação faltando.

**Antes de apertar enviar**

```fluxo
Instale a versão release em um aparelho limpo, sem nada seu dentro.
Entre com a conta do revisor, em uma rede que não é a do escritório.
Negue todas as permissões e veja se ainda dá para usar.
Toque em todos os links, inclusive o da política.
Escreva ao revisor o que ele não tem como adivinhar.
```

A **conta do revisor** é a armadilha campeã. O Sebinho manda um código por SMS, e o revisor não recebe. Crie uma conta de demonstração com senha, já com livros e empréstimos dentro. E não a apague depois: a próxima versão também será revisada.

### Recusaram. E agora?

Leia a regra citada, responda com calma pelo próprio painel e corrija. Se a recusa for um engano, explique com uma gravação de tela. As duas lojas aceitam **recurso**. Reenviar o mesmo arquivo sem mudar nada só piora.

## Publicar fora da loja

No Android, dá para distribuir o APK por conta própria. Isso está mudando: desde 30 de setembro de 2026, o Google começou no Brasil e em outros três países a exigir **desenvolvedor verificado** para aplicativos vindos das lojas participantes, em aparelhos certificados. A ideia anunciada é levar a exigência ao mundo e a todos os aplicativos em 2027. Quem está no Google Play já passa pela verificação. Quem não está deve se registrar antes.

- [ ] A conta foi criada com folga
- [ ] A política abre em uma janela anônima
- [ ] A conta do revisor funciona hoje
- [ ] As declarações batem com os pacotes do `pubspec.yaml`
- [ ] A versão enviada é a que foi testada

> [!sim] Quando usar
>
> Todo aplicativo para o público. A loja cuida da entrega, da atualização e da confiança de quem baixa.

> [!nao] Quando não usar
>
> Aplicativo só para funcionários: existem canais privados nas duas lojas. E um site pode resolver o que é uma consulta rápida, sem instalar nada.

> [!atencao] Resumindo
>
> O doce é o mesmo, e as cantinas não. Leia as duas listas de regras antes de enrolar a primeira leva, e leve sempre uma amostra para o fiscal provar.
