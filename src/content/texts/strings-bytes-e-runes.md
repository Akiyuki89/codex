> [!definicao]
>
> Uma **`string`** é uma sequência de **bytes** que não muda depois de criada. Uma **`rune`** é **um caractere**, guardado como número. Acentos e emojis ocupam vários bytes, então bytes e caracteres nem sempre batem.

> [!analogia] O colar de contas
>
> Olhe um colar de longe: você vê **três pedras**. Olhe de perto: a do meio é feita de **duas contas** coladas. Quem conta pedras responde 3. Quem conta contas responde 4. As duas respostas estão certas, para perguntas diferentes.

```animacao
colar-de-contas-go
```

## Bytes ou letras?

```go
palavra := "pão"

fmt.Println(len(palavra))                    // bytes
fmt.Println(utf8.RuneCountInString(palavra)) // caracteres
fmt.Println(palavra[1])                      // um byte solto, e não uma letra
```

```text
4
3
195
```

O texto em Go é guardado em **UTF-8**. Nesse formato, as letras sem acento usam 1 byte, o `ã` usa 2, e um emoji costuma usar 4.

## Percorrer do jeito certo

O `range` sabe juntar as contas de cada pedra:

```go
for i, letra := range "pão" {
	fmt.Printf("%d %c %d\n", i, letra, letra)
}
```

```text
0 p 112
1 ã 227
3 o 111
```

Repare nas posições: 0, 1, **3**. O `ã` começou no byte 1 e ocupou dois. O `%c` mostra o caractere, e o `%d`, o número dele na tabela Unicode.

## Cortar sem quebrar

```go
nome := "Conceição"

fmt.Println(nome[:7])                 // corta bytes: pode partir uma letra
fmt.Println(string([]rune(nome)[:7])) // corta letras
```

```text
Concei�
Conceiç
```

O losango com interrogação é uma letra partida ao meio. Para cortar por letras, converta para `[]rune`, corte e volte para `string`.

## As três formas

| Forma | É | Use para |
| --- | --- | --- |
| `string` | Texto que não muda | Quase tudo |
| `[]byte` | Bytes que você pode alterar | Arquivos, rede, montar dados |
| `[]rune` | Uma casa por caractere | Cortar, inverter, trocar letras |

```go
texto := "gol"
b := []byte(texto)
b[0] = 's'
fmt.Println(string(b), texto)
```

```text
sol gol
```

A conversão fez uma cópia. O `texto` original não mudou, porque strings nunca mudam. As aspas simples de `'s'` indicam **uma** rune, e não um texto.

## Textos longos

A crase cria um texto **cru**, que aceita várias linhas e não interpreta `\n`:

```go
ajuda := `Uso:
  loja abrir
  loja fechar`
fmt.Println(ajuda)
```

```text
Uso:
  loja abrir
  loja fechar
```

> [!atencao] Um emoji pode ser várias runes
>
> A bandeira do Brasil são **duas** runes, e uma família de emoji pode ter sete. O que a pessoa enxerga como “um desenho” se chama *grafema*, e a biblioteca padrão não conta grafemas. Para limitar um campo a 100 caracteres, runes bastam. Para um editor de texto, procure um pacote próprio.
