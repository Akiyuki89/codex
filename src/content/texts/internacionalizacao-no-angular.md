> [!definicao]
>
> **Internacionalização** (ou *i18n*: a letra i, 18 letras, a letra n) é preparar o site para mais de um idioma. O jeito do próprio Angular traduz **no build**: sai um site pronto em português e outro em inglês, sem peso extra para quem usa.

> [!analogia] A legenda do filme
>
> O filme é um só. O tradutor recebe a **lista de falas**, com o tempo de cada uma, e devolve outra lista. Ninguém filma de novo. E ele precisa do contexto: “manga” é fruta ou parte da camisa?

```animacao
legenda-do-filme-angular
```

## Marcar os textos

```bash
ng add @angular/localize
```

```ts sala.ts
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe, DatePipe],
  template: `
    <h1 i18n="Título da sala de espera@@sala.titulo">Sala de espera</h1>
    <p i18n="@@sala.fila">{fila(), plural, =0 {Ninguém esperando} =1 {Um pet esperando} other {{{ fila() }} pets esperando}}</p>
    <img src="/porta.svg" i18n-alt="@@sala.porta" alt="Porta de entrada" />
    <p>{{ hoje | date: 'fullDate' }}: {{ 80 | currency: 'BRL' }}</p>
    <button type="button" (click)="chamar()" i18n="@@sala.chamar">Chamar o próximo</button>
    <p role="status">{{ aviso() }}</p>
  `,
})
export class Sala {
  readonly fila = signal(2);
  protected readonly hoje = new Date(2026, 11, 27);
  protected readonly aviso = signal('');

  protected chamar() {
    this.fila.update((n) => Math.max(0, n - 1));
    this.aviso.set($localize`:@@sala.aviso:Restam ${this.fila()}:quantos: na fila`);
  }
}
```

| Marca | Para |
| --- | --- |
| `i18n` | O texto do elemento |
| `i18n-alt` | Um atributo, como `alt` ou `aria-label` |
| `$localize` com crases | Texto dentro da classe |
| `descrição@@id` | Uma dica ao tradutor e um nome fixo |

O **`@@id`** parece opcional. Sem ele, o nome é calculado a partir do texto: corrigiu uma vírgula, e a tradução se perde.

## Plurais

`{fila(), plural, …}` escolhe a frase pela quantidade. Não monte plural com `+ 's'`: há idiomas com três ou quatro formas.

> [!nao] Quebrar a linha entre a etiqueta e o `{fila(), plural`
>
> O espaço faz o Angular criar **duas** mensagens, uma delas sem o seu id.

## Extrair e traduzir

```bash
ng extract-i18n --format=json --output-path src/locale
```

```json messages.json
{
  "locale": "pt-BR",
  "translations": {
    "sala.titulo": "Sala de espera",
    "sala.fila": "{VAR_PLURAL, plural, =0 {Ninguém esperando} =1 {Um pet esperando} other {{INTERPOLATION} pets esperando}}",
    "sala.porta": "Porta de entrada",
    "sala.chamar": "Chamar o próximo",
    "sala.aviso": "Restam {$quantos} na fila"
  }
}
```

Copie para `messages.en.json`, traduza e troque o `locale` para `en`. Tradutores costumam pedir o formato padrão, XLIFF, que leva a descrição junto; o JSON é mais curto, e a perde.

## Gerar os sites

No `angular.json`, dentro do projeto:

```json
{
  "i18n": {
    "sourceLocale": "pt-BR",
    "locales": { "en": "src/locale/messages.en.json" }
  }
}
```

```bash
ng build --localize
```

Saem duas pastas, `browser/pt-BR` e `browser/en`. O mesmo componente, depois de um clique:

| | `pt-BR` | `en` |
| --- | --- | --- |
| Título | Sala de espera | Waiting room |
| Plural | Um pet esperando | One pet waiting |
| Data | domingo, 27 de dezembro de 2026 | Sunday, December 27, 2026 |
| Preço | R$ 80,00 | R$80.00 |

O [DatePipe](/conceitos/pipes-no-angular) e o CurrencyPipe mudaram sozinhos. A moeda continuou em real, porque é você quem a escolhe.

> [!sim] Site só em português
>
> Não precisa de nada disso. Bastam o `LOCALE_ID` e os dados de `pt`, como no artigo dos [pipes](/conceitos/pipes-no-angular).

> [!nao] Esquecer uma tradução
>
> O build só **avisa**, e deixa o texto original. Para falhar, ponha `"i18nMissingTranslation": "error"` nas opções do build.

## No build ou na hora?

| | Do Angular | Transloco, ngx-translate |
| --- | --- | --- |
| Trocar de idioma | Vai para outro endereço, `/en/` | Na mesma tela, na hora |
| Peso | Nenhum | A biblioteca e os textos |
| Mudar um texto | Publicar de novo | Trocar um arquivo |

> [!atencao] Durante o desenvolvimento
>
> O `ng serve` mostra **um** idioma por vez. Crie uma configuração com `"localize": ["en"]` para ver o inglês.
