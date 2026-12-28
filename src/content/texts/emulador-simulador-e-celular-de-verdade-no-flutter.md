> [!definicao]
>
> Para ver o aplicativo você precisa de um **destino**. O **emulador** é um Android completo dentro do computador. O **simulador** é uma imitação do iPhone, feita pela Apple, que só roda no Mac. O **celular de verdade** se liga por cabo ou pela rede sem fio.

> [!analogia] O treino no quintal e o jogo no estádio
>
> No quintal dá para treinar passe, chute e jogada ensaiada. É perto, é rápido, e você repete vinte vezes. Só que não há vento, torcida nem gramado molhado. Time que só treinou no quintal leva susto no estádio. O emulador é o quintal. O celular na mão é o jogo.

```animacao
quintal-e-estadio-fl
```

## Os destinos

| | Emulador (Android) | Simulador (iPhone) | Celular |
| --- | --- | --- | --- |
| Onde roda | Windows, macOS, Linux | Só macOS | Na sua mão |
| Vem de | Android Studio | Xcode | Loja, gaveta, amigo |
| Bom para | Tela, navegação, versões antigas | O mesmo, no iPhone | Tudo |
| Câmera e sensores | Imitados | Quase nada | Reais |
| Velocidade | Não diz nada | Não diz nada | **A verdadeira** |
| Modos do Flutter | Só debug | Só debug | Debug, profile e release |

O navegador e a janela do próprio computador também servem. São ótimos para acertar o desenho da tela.

## Escolher onde rodar

```bash
flutter devices              # o que está ligado agora
flutter emulators            # emuladores que você criou
flutter emulators --launch NOME
flutter run -d IDENTIFICADOR # roda naquele
flutter run -d all           # roda em todos ao mesmo tempo
```

O identificador é a segunda coluna de `flutter devices`. Basta digitar o começo dele.

## Ligar um Android

1. Em **Configurações**, abra “Sobre o telefone” e toque sete vezes no **número da versão**. Surge o menu de desenvolvedor.
2. Nele, ligue a **Depuração USB**.
3. Conecte o cabo e aceite, **no celular**, a pergunta sobre confiar neste computador.
4. Rode `flutter devices`.

Não apareceu? Quase sempre é o cabo, que só carrega e não passa dados. Depois, a pergunta que ficou sem resposta na tela. No Windows, pode faltar o programa do fabricante, o *driver*.

## Ligar um iPhone

Precisa de um Mac. Conecte, toque em **Confiar** e ligue o **Modo de Desenvolvedor** em Ajustes, Privacidade e Segurança. O aparelho reinicia. A Apple exige que o aplicativo seja **assinado**, mesmo para teste. Uma conta gratuita resolve para o seu próprio aparelho. Para a loja, é preciso a conta paga.

No Xcode 27, o aplicativo do simulador mudou de nome: agora é o **Device Hub**.

## O que o quintal esconde

- **Velocidade.** O emulador usa o processador do seu computador. Uma lista lisa ali pode engasgar em um celular de entrada.
- **O polegar.** Com o mouse, você acerta um botão de meio centímetro. Com o dedo, no ônibus, não.
- **O sol.** Cinza-claro sobre branco some na rua.
- **A rede.** O computador está no Wi-Fi bom. O celular entra no elevador.
- **O teclado.** No emulador, o teclado do computador digita direto, e você não percebe que o da tela cobriu o campo.

**Um ritmo que funciona**

```fluxo
Durante o dia: emulador ou navegador
Antes de fechar a tarefa: o seu celular
Antes de publicar: o aparelho mais fraco que o público usa
```

> [!sim] Compre barato de propósito
>
> O celular mais útil para testar é o **pior** que os leitores do Sebinho têm. Se ele abre a estante sem engasgar, os outros também abrem.

> [!nao] Medir desempenho no emulador
>
> O número não vale nem para comparar duas versões do seu código. Use `flutter run --profile` com o aparelho ligado.

> [!atencao] Endereço local muda no emulador
>
> Seu servidor está em `localhost:8080` no computador. Dentro do emulador de Android, `localhost` é **o próprio emulador**. O computador atende por `10.0.2.2`. No simulador do iPhone, `localhost` funciona. No celular de verdade, use o endereço do computador na rede, como `192.168.0.10`.
