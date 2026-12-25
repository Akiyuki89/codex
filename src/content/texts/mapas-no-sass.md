> [!analogia] A lista de contatos
>
> Você não decora o número da Ana. Procura "Ana" e lê o número ao lado. O nome é a **chave**, e o número é o **valor**.

## Criar e ler

```scss
@use "sass:map";

$espacos: (
  pequeno: 8px,
  medio: 16px,
  grande: 32px,
);

.cartao { padding: map.get($espacos, medio); }
```
```css
.cartao {
  padding: 16px;
}
```

## Funções mais usadas

| Função | Faz |
| --- | --- |
| `map.get($mapa, chave)` | Lê um valor |
| `map.has-key($mapa, chave)` | Diz se a chave existe |
| `map.merge($a, $b)` | Junta dois. O segundo vence |
| `map.set($mapa, chave, valor)` | Devolve um mapa com a chave alterada |
| `map.remove($mapa, chave)` | Devolve um mapa sem a chave |
| `map.keys($mapa)` e `map.values($mapa)` | Só as chaves ou só os valores |

Mapa dentro de mapa funciona: `map.get($tema, cores, marca)`.

## A chave errada

```scss
@use "sass:map";

$espacos: (pequeno: 8px, medio: 16px);

.erro-silencioso {
  color: teal;
  padding: map.get($espacos, medioo);
}
```
```css
.erro-silencioso {
  color: teal;
}
```

`medioo` não existe, então veio `null`, e o `padding` sumiu **sem nenhum aviso**. Uma função pequena resolve:

```scss
@use "sass:map";

$espacos: (pequeno: 8px, medio: 16px);

@function espaco($nome) {
  @if not map.has-key($espacos, $nome) {
    @error "Espaço \"#{$nome}\" não existe. Use: #{map.keys($espacos)}.";
  }
  @return map.get($espacos, $nome);
}

.cartao { padding: espaco(medio); }
```
```css
.cartao {
  padding: 16px;
}
```

> [!atencao] Chaves que são cores
>
> `(red: 1px)` usa a **cor** `red` como chave, e não o texto. Para nomes de cor, escreva entre aspas: `("red": 1px)`.
