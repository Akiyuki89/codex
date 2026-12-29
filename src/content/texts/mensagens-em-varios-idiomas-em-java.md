> [!definicao]
>
> **Internacionalizar** é preparar o programa para falar vários idiomas sem mudar o código. **`Locale`** diz qual idioma e país. **`ResourceBundle`** acha o arquivo de textos daquele idioma.

> [!analogia] O cardápio do restaurante turístico
>
> O garçom anota “**prato 12**”. O cardápio da mesa pode estar em português, inglês ou japonês: o 12 é sempre a feijoada. A cozinha **só conhece números**. Para receber turistas franceses, imprime-se outro cardápio, e nem o garçom nem a cozinha mudam nada.

```animacao
cardapio-turistico-java
```

## Um arquivo por idioma

```properties textos.properties
saudacao=Olá, {0}!
itens={0,choice,0#Nenhum item|1#Um item|1<{0} itens}
```

```properties textos_en.properties
saudacao=Hello, {0}!
itens={0,choice,0#No items|1#One item|1<{0} items}
```

O final do nome diz o idioma. O primeiro, sem nada, é o **reserva**, usado quando não há o pedido.

```java Turista.java
import java.text.*;

String texto(Locale idioma, String chave, Object... valores) {
    var textos = ResourceBundle.getBundle("textos", idioma, new URLClassLoader(url()),
        ResourceBundle.Control.getNoFallbackControl(ResourceBundle.Control.FORMAT_DEFAULT));
    return new MessageFormat(textos.getString(chave), idioma).format(valores);
}

URL[] url() {
    try { return new URL[] { Path.of(".").toUri().toURL() }; }
    catch (MalformedURLException e) { throw new IllegalStateException(e); }
}

void main() {
    for (var idioma : List.of(Locale.of("pt", "BR"), Locale.US, Locale.JAPAN)) {
        IO.println(idioma + ": " + texto(idioma, "saudacao", "Bia") + " " + texto(idioma, "itens", 3));
    }
}
```

Rodando com `java Turista.java`:

```text saída
pt_BR: Olá, Bia! 3 itens
en_US: Hello, Bia! 3 items
ja_JP: Olá, Bia! 3 itens
```

O japonês não tem arquivo, e recebeu o reserva. (O método `url()` só ensina este exemplo solto a achar os arquivos na pasta. Num projeto de verdade, eles ficam em `src/main/resources`, e basta `ResourceBundle.getBundle("textos", idioma)`.)

`{0}` é o lugar do primeiro valor. Não cole frases com `+`: em outro idioma, a **ordem** das palavras muda.

## Não são só palavras

```java Numeros.java
import java.text.NumberFormat;
import java.time.format.*;

void main() {
    var dia = LocalDate.of(2026, 4, 3);
    for (var l : List.of(Locale.of("pt", "BR"), Locale.US, Locale.GERMANY)) {
        IO.println(l + ": " + NumberFormat.getInstance(l).format(1234.5) + " | "
            + dia.format(DateTimeFormatter.ofLocalizedDate(FormatStyle.SHORT).withLocale(l)));
    }
}
```

Rodando com `java Numeros.java`:

```text saída
pt_BR: 1.234,5 | 03/04/2026
en_US: 1,234.5 | 4/3/26
de_DE: 1.234,5 | 03.04.26
```

`03/04` aqui e `4/3` lá são o **mesmo dia**. E 1.234,5 para um é 1,234.5 para outro.

| Muda com o idioma | Muda com o país |
| --- | --- |
| Frases, plurais | Moeda, formato de data |
| Ordem alfabética | Feriados, impostos |

**Converter** a moeda não é tarefa disto: R$ 7 formatados à americana continuam sendo sete **reais**.

- [ ] Nenhuma frase para o cliente está no código
- [ ] Uso `{0}`, e não `+`
- [ ] Há um arquivo reserva completo

> [!nao] Deixar para depois
>
> Caçar trezentas frases no código, um ano mais tarde, dá muito mais trabalho. Se há chance de outro idioma, comece com as chaves, mesmo com um arquivo só.

> [!atencao] O apóstrofo
>
> No `MessageFormat`, uma aspa simples é especial. `d'água, {0}` mostra o `{0}` cru. Escreva `d''água`, com duas.
