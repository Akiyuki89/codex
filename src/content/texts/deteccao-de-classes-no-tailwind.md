> [!analogia] O caça-palavras
>
> O Tailwind procura palavras em uma folha. Se "CASA" está escrita, ele acha. Se está "CA" em um canto e "SA" em outro, **não existe palavra** ali.

```animacao
tw-classe-montada
```

## A causa número um

```tsx
<div className={`text-${cor}-600`} />         // não funciona
<div className={cores[cor]} />                // funciona, com nomes inteiros no mapa
```

> [!atencao] "Mas na minha máquina funcionou"
>
> Talvez `text-red-600` estivesse escrita em outra tela, e a classe já existia por sorte. Alguém apaga aquela tela, e a sua quebra.

## Onde ele procura

Em todos os arquivos do projeto, **menos** no `.gitignore`, em `node_modules`, em arquivos binários, nos de CSS e nos de trava, como o `package-lock.json`.

## Incluir ou tirar

```css
@import "tailwindcss";

@source "../node_modules/@empresa/ui";    /* uma biblioteca com Tailwind */
@source not "../src/legado";              /* uma pasta que não interessa */
```

Os caminhos partem do arquivo CSS.

## Classes que vêm do banco

Se o conteúdo só existe em execução, diga antes quais podem aparecer:

```css
@source inline("bg-red-600 bg-green-700");
@source inline("{hover:,}bg-emerald-{100,500,900}");
```

A segunda linha cria seis classes: as três cores, com e sem `hover:`.

## Lista de conferência

- [ ] O nome está escrito inteiro em algum arquivo?
- [ ] O arquivo está em uma pasta que ele lê?
- [ ] A classe existe? Passe o mouse nela, no editor
- [ ] Outro CSS está vencendo? Olhe no DevTools
- [ ] O CSS com o `@import` está na página?
