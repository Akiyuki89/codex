> [!definicao]
>
> Um **método como valor** é um método guardado numa variável, sem chamar: `f := ana.Saudar`, sem parênteses. A função guardada **leva junto** o dono do método.

> [!analogia] O botão de discagem rápida
>
> No telefone da avó, há um botão com a foto da Bia. Apertou, ligou. O número já está **gravado** ali: ela não precisa dizer para quem é. Se a Bia trocar de número, o botão continua ligando para o antigo, até alguém gravar de novo.

```animacao
discagem-rapida-go
```

## Guardar com o dono

```go
type Pessoa struct{ Nome string }

func (p Pessoa) Saudar(outro string) string {
	return p.Nome + " diz oi para " + outro
}
```

```go
ana := Pessoa{"Ana"}

f := ana.Saudar // sem parênteses: guarda, não chama
fmt.Printf("%T\n", f)
fmt.Println(f("Bia"))
```

```text
func(string) string
Ana diz oi para Bia
```

O tipo é `func(string) string`. Quem recebe `f` nem sabe que existe uma `Pessoa` por trás.

## Para que serve

Qualquer lugar que pede uma função aceita um método com a mesma forma:

```go
type Impressora struct{ total int }

func (i *Impressora) Imprimir(texto string) {
	i.total++
	fmt.Println(i.total, texto)
}

func paraCada(itens []string, fazer func(string)) {
	for _, it := range itens {
		fazer(it)
	}
}

func main() {
	var imp Impressora
	paraCada([]string{"nota", "recibo"}, imp.Imprimir)
	fmt.Println("total:", imp.total)
}
```

```text
1 nota
2 recibo
total: 2
```

É assim que se cadastra uma [rota](/conceitos/rotas-no-go): `mux.HandleFunc("GET /pedidos", servidor.listar)`. O `listar` carrega o `servidor`, com o banco e tudo mais.

## O botão grava na hora

```go
p := Pessoa{"Ana"}
f := p.Saudar // copia a Ana agora

p.Nome = "Duda"
fmt.Println(f("Bia"))
fmt.Println(p.Saudar("Bia"))
```

```text
Ana diz oi para Bia
Duda diz oi para Bia
```

Com receptor **por valor**, o método guarda uma **cópia**. Com receptor por **ponteiro**, como na `Impressora`, ele guarda o endereço, e enxerga as mudanças. É a mesma regra dos [métodos](/conceitos/metodos-no-go), aplicada no momento de guardar.

## Pelo tipo: o dono vira argumento

```go
g := Pessoa.Saudar // pelo tipo, não por uma pessoa
fmt.Printf("%T\n", g)
fmt.Println(g(Pessoa{"Caio"}, "Bia"))

datas := []time.Time{
	time.Date(2027, 3, 1, 0, 0, 0, 0, time.UTC),
	time.Date(2026, 1, 9, 0, 0, 0, 0, time.UTC),
}
slices.SortFunc(datas, time.Time.Compare)
fmt.Println(datas[0].Year(), datas[1].Year())
```

```text
func(main.Pessoa, string) string
Caio diz oi para Bia
2026 2027
```

O `SortFunc` quer uma função que receba **duas** datas. `time.Time.Compare` é exatamente isso: a primeira é o dono do método, a segunda é o argumento.

| Escrita | O que guarda | Argumentos que faltam |
| --- | --- | --- |
| `ana.Saudar` | O método e a Ana | `outro` |
| `Pessoa.Saudar` | Só o método | Quem saúda, e `outro` |

## Uma função com métodos

O contrário também existe. Você dá um método a um **tipo função**, e uma função solta passa a cumprir uma [interface](/conceitos/interfaces-no-go):

```go
type Avisador interface{ Avisar(texto string) }

type AvisadorFunc func(string)

func (f AvisadorFunc) Avisar(texto string) { f(texto) } // chama a si mesma

func fecharLoja(a Avisador) { a.Avisar("loja fechada") }

func main() {
	fecharLoja(AvisadorFunc(func(t string) {
		fmt.Println("no mural:", t)
	}))
}
```

```text
no mural: loja fechada
```

Sem isso, você criaria uma struct vazia só para pendurar um método. É o truque do **`http.HandlerFunc`**: converte uma função comum em algo que tem o método `ServeHTTP`.

> [!sim] Aceite a função quando for uma ação só
>
> Se a interface teria um método e nenhum estado, um parâmetro `func(...)` basta. Crie o par interface + tipo função quando as duas formas aparecem de verdade, como nos handlers.

> [!nao] Comparar funções
>
> `f == g` não compila: uma função só pode ser comparada com `nil`. Se você precisa saber qual foi escolhida, guarde um nome ao lado dela.

> [!atencao] Método de ponteiro nil
>
> Guardar `p.Imprimir` com `p` valendo `nil` é permitido, porque o método é por ponteiro. O tombo vem só na chamada, longe de onde o `nil` nasceu. Se o método fosse por valor, o panic seria já ao guardar.
