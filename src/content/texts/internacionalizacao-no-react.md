> [!definicao]
>
> **Internacionalizar** (*i18n*: a letra i, 18 letras, a letra n) é preparar a aplicação para **falar vários idiomas** sem mudar os componentes.

> [!analogia] A legenda do filme
>
> O filme é um só: as cenas, os atores e a música não mudam. O que troca é **o arquivo de legenda**. Ninguém filma de novo para lançar em outro país. Na sua aplicação, o componente é a cena, e a tradução é a legenda.

```animacao
legenda-do-filme-react
```

## As legendas

A biblioteca mais usada é o **i18next**, com a ligação para o React:

```bash
npm install i18next react-i18next
```

```ts idiomas.ts
import i18next from "i18next";
import { initReactI18next } from "react-i18next";

export const pt = {
  saudacao: "Olá, {{nome}}!",
  carrinho_zero: "Seu carrinho está vazio",
  carrinho_one: "{{count}} item no carrinho",
  carrinho_other: "{{count}} itens no carrinho",
};

export const en: typeof pt = {
  saudacao: "Hello, {{nome}}!",
  carrinho_zero: "Your cart is empty",
  carrinho_one: "{{count}} item in your cart",
  carrinho_other: "{{count}} items in your cart",
};

await i18next.use(initReactI18next).init({
  resources: { pt: { translation: pt }, en: { translation: en } },
  lng: "pt",
  fallbackLng: "pt", // falta a tradução? usa o português
  interpolation: { escapeValue: false }, // o React já protege o texto
});
```

O `typeof pt` faz o TypeScript acusar quando falta uma chave no inglês.

## A cena

```tsx Topo.tsx
import { useTranslation } from "react-i18next";
import "./idiomas";

export function Topo({ nome, itens }: { nome: string; itens: number }) {
  const { t, i18n } = useTranslation();

  function trocar(idioma: string) {
    void i18n.changeLanguage(idioma);
    document.documentElement.lang = idioma === "pt" ? "pt-BR" : idioma;
  }

  return (
    <header>
      <h1>{t("saudacao", { nome })}</h1>
      <p>{t("carrinho", { count: itens })}</p>
      <button onClick={() => trocar("pt")}>Português</button>
      <button onClick={() => trocar("en")}>English</button>
    </header>
  );
}
```

Com `itens={1}`, a tela diz “1 item no carrinho”. Com 3, “3 itens no carrinho”. Você pediu `carrinho`, e a biblioteca escolheu a terminação pelo `count`.

## Por que não um if para o plural?

`itens === 1 ? "item" : "itens"` funciona em português. O árabe tem seis formas, e o russo muda conforme o último algarismo. As regras já estão no navegador, no `Intl.PluralRules`, e o i18next as usa.

Pelo mesmo motivo, não some pedaços:

> [!nao] Frase montada
>
> `t("voce_tem") + total + t("mensagens")`. Em outro idioma, o número pode vir no começo ou no fim. Uma frase é **uma chave**.

## Datas, números e moedas

Isso não é tradução, é **formato**. O `Intl` já faz:

```ts formatos.ts
export function preco(valor: number, idioma: string) {
  return new Intl.NumberFormat(idioma, { style: "currency", currency: "BRL" }).format(valor);
}

export function dia(data: Date, idioma: string) {
  return new Intl.DateTimeFormat(idioma, { dateStyle: "long", timeZone: "UTC" }).format(data);
}
```

| Chamada | `pt-BR` | `en-US` |
| --- | --- | --- |
| `preco(1234.5, …)` | R$ 1.234,50 | R$1,234.50 |
| `dia(new Date("2026-12-27"), …)` | 27 de dezembro de 2026 | December 27, 2026 |

A moeda **não muda** com o idioma. Um caderno de R$ 20 não custa US$ 20 para quem lê em inglês.

## Quando os idiomas crescem

- **Baixe só o idioma em uso**, com `import()`, como em [tamanho do bundle](/conceitos/tamanho-do-bundle-no-react).
- **Guarde a escolha** da pessoa. O `navigator.language` é só o palpite da primeira visita.
- **Ponha o idioma na URL**, como `/en/produtos`, se a página deve ser encontrada em buscadores.
- **Deixe sobrar espaço.** O alemão costuma ser bem mais comprido do que o inglês. Botão com largura fixa corta o texto.
- **Idiomas da direita para a esquerda**, como o árabe, pedem `dir="rtl"` e CSS com `margin-inline-start` em vez de `margin-left`.

> [!sim] Um idioma só por enquanto?
>
> Ainda assim, use o `Intl` para datas e preços desde o primeiro dia. Já a biblioteca de tradução pode esperar o segundo idioma.

> [!atencao] A chave que é a própria frase
>
> Usar `t("Salvar")`, com o texto como chave, é tentador. No dia em que alguém corrigir para “Gravar”, todas as traduções se perdem. Prefira chaves que dizem **o lugar**, como `perfil.botao_salvar`.
