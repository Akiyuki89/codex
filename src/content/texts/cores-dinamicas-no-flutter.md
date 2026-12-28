> [!definicao]
>
> **Cor dinâmica** é a que o aplicativo só conhece **quando abre**. Ela vem do aparelho (o papel de parede, a cor escolhida nos ajustes) ou de uma imagem. A partir dela monta-se a mesma paleta de papéis que você já usa.

> [!analogia] O camaleão no galho
>
> O camaleão da história não traz a cor pronta: ele **olha onde pousou**. No galho, marrom. Na folha, verde. Continua o mesmo bicho, com os mesmos olhos e o mesmo jeito de andar. E, se pousar em um vidro, sem cor para copiar, volta ao verde de sempre. O galho é o papel de parede. O verde de sempre é a sua cor de reserva.

```animacao
camaleao-no-galho-fl
```

## Do aparelho

```bash
flutter pub add dynamic_color
```

```dart app.dart
import 'package:dynamic_color/dynamic_color.dart';
import 'package:material_ui/material_ui.dart';

const _reserva = Color(0xFF00695C);

class SebinhoApp extends StatelessWidget {
  const SebinhoApp({super.key, required this.home});

  final Widget home;

  @override
  Widget build(BuildContext context) {
    return DynamicColorBuilder(
      builder: (claro, escuro) => MaterialApp(
        theme: ThemeData(
          colorScheme: claro ?? ColorScheme.fromSeed(seedColor: _reserva),
        ),
        darkTheme: ThemeData(
          colorScheme: escuro ??
              ColorScheme.fromSeed(
                seedColor: _reserva,
                brightness: Brightness.dark,
              ),
        ),
        home: home,
      ),
    );
  }
}
```

O `??` é a parte importante. `claro` e `escuro` podem ser **`null`**:

| Onde | O que vem |
| --- | --- |
| Android 12 ou mais novo | Paleta do papel de parede |
| macOS, Windows, Linux | A cor de destaque dos ajustes |
| iPhone, web, Android antigo | `null` |

A resposta do sistema demora um instante. No primeiro quadro, os dois são `null` em **qualquer** aparelho, e a tela nasce com a reserva.

## De uma imagem

A tela do livro com as cores da capa:

```dart
final cores = await ColorScheme.fromImageProvider(
  provider: NetworkImage(livro.capa),
  brightness: Theme.of(context).brightness,
);
```

Testamos com duas capas de uma cor só:

```text
Capa vermelha #B3261E  primary #904A42, primaryContainer #FFDAD5
Capa azul #1E4DB3      primary #4A5C92, primaryContainer #DBE1FF
```

O tom foi mantido, e a força dele baixou, para o texto continuar legível. Guarde o resultado junto do livro: a conta exige abrir a imagem, e refazê-la a cada `build` trava a tela.

## Quando uma cor precisa sobreviver

O verde de “na estante” tem sentido: não pode virar rosa porque o papel de parede é rosa. Mas um verde qualquer, ao lado de uma paleta roxa, briga com ela. **Harmonizar** é empurrar a cor um pouco na direção da paleta, sem perder o nome:

```dart
import 'package:dynamic_color/dynamic_color.dart';
import 'package:material_ui/material_ui.dart';

String emHexa(Color c) => c.toARGB32().toRadixString(16).toUpperCase();

void main() {
  const naEstante = Color(0xFF2E7D32);
  const roxo = Color(0xFF6750A4);
  const laranja = Color(0xFFE65100);

  print(emHexa(naEstante.harmonizeWith(roxo)));
  print(emHexa(naEstante.harmonizeWith(laranja)));
}
```

```text O que o teste imprimiu
FF007E4E
FF517914
```

Perto do roxo, o verde puxou para o azul. Perto do laranja, para o amarelo. Continua verde nos dois.

Para as cores de erro, `esquema.harmonized()` faz o mesmo.

## Marca ou pessoa?

| Combina com cor dinâmica | Prefira a sua cor |
| --- | --- |
| Utilitário de todo dia: notas, agenda, leitor | A cor **é** a marca |
| Quem usa gosta de personalizar | A cor informa: mapa, saúde, dinheiro |
| Só há a loja do Android | Precisa ser igual em todo aparelho |

Um caminho do meio: a cor do Sebinho por padrão, e a opção “usar as cores do aparelho” nos ajustes.

> [!sim] Teste com cores feias
>
> Um papel de parede cinza, um amarelo-vivo, um quase preto. Se tudo na tela pede a cor [pelo papel](/conceitos/material-3-e-themedata-no-flutter), continua legível. O que quebrar estava com a cor escrita na mão.

> [!nao] Ligar e esquecer a marca
>
> Nas fotos da loja o aplicativo é verde. No aparelho da pessoa, abre roxo, e ela acha que baixou o errado. Se for usar, mantenha a marca em algum lugar fixo: o símbolo, o nome no topo.

> [!atencao] Escolher o temperamento da paleta
>
> A semente vira paleta de nove jeitos, pelo `dynamicSchemeVariant`. O padrão, `tonalSpot`, é contido. `vibrant` é mais forte, e `monochrome` é só cinza. `fidelity` respeita a cor pedida: no nosso teste, a semente `#00695C` saiu **idêntica** em `primaryContainer`. É a saída para quem precisa da cor exata da marca.
