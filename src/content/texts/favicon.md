> [!definicao]
>
> **Favicon** (de *favorite icon*) é o pequeno ícone que identifica o site na aba do navegador, nos favoritos e na tela inicial do celular.

Com vinte abas abertas, é por ele que a pessoa encontra o seu site.

## Quais arquivos criar

| Arquivo | Tamanho | Quem usa |
| --- | --- | --- |
| `favicon.ico` | 32 × 32 | Navegadores antigos e leitores de feed |
| `icone.svg` | qualquer | Navegadores atuais, com nitidez total |
| `apple-touch-icon.png` | 180 × 180 | Tela inicial do iPhone e do iPad |

```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icone.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

O navegador escolhe a opção que melhor atende. Mesmo sem nenhuma dessas linhas, ele tenta buscar `/favicon.ico` na raiz do site.

## Como fazer um bom ícone

- Desenhe em um **quadrado**.
- Use uma forma simples ou uma letra. O logotipo completo vira um borrão em 16 pixels.
- Teste sobre fundo claro e escuro: a aba pode ter os dois.

> [!atencao] Troquei o ícone e ele não mudou
>
> O navegador guarda o favicon em cache por bastante tempo. Teste em uma janela anônima ou mude o endereço: `/icone.svg?v=2`.
