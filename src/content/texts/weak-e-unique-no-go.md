> [!definicao]
>
> Dois pacotes para quem tem **muita coisa na memória**. O `unique` guarda cada valor repetido **uma vez**. O `weak` cria um **ponteiro fraco**: ele aponta para algo, mas não conta como uso, e o [coletor de lixo](/conceitos/coletor-de-lixo-do-go) pode levar embora.

> [!analogia] O CEP e o bilhete da feira
>
> Em vez de escrever o endereço inteiro em mil envelopes, usa-se o **CEP**: curto, e CEP igual quer dizer rua igual. Já o **bilhete** “pastel na terceira barraca” não obriga a barraca a ficar. Enquanto ela estiver lá, o bilhete ajuda. Depois que ela foi embora, você chega, vê o espaço vazio e procura outra.

```animacao
bilhete-da-feira-go
```

## unique: o CEP

```go
type Evento struct {
	ID     int
	Cidade unique.Handle[string]
}

// um texto novo a cada leitura, como viria de um arquivo
ler := func() string { return strings.Clone("São José dos Campos") }

a := Evento{1, unique.Make(ler())}
b := Evento{2, unique.Make(ler())}

fmt.Println(a.Cidade == b.Cidade) // compara dois endereços, não 20 letras
fmt.Println(a.Cidade.Value())
fmt.Println("no evento:", unsafe.Sizeof(a.Cidade), "bytes; um texto ocuparia", unsafe.Sizeof(""))
```

```text
true
São José dos Campos
no evento: 8 bytes; um texto ocuparia 16
```

Com um milhão de eventos de cem cidades, há cem textos na memória, e não um milhão. Quando ninguém mais usa uma cidade, o Go a retira.

Serve para textos que se repetem muito: cidades, nomes de rota, etiquetas de [métrica](/conceitos/prometheus-em-go). Não ajuda quando quase tudo é diferente. A biblioteca padrão usa no `net/netip`, para guardar a zona dos endereços IPv6.

## weak: o bilhete

Um cache comum é um [map](/conceitos/maps-no-go) que segura tudo **para sempre**. Com ponteiros fracos, ele só lembra do que alguém ainda usa:

```go
package main

import (
	"fmt"
	"runtime"
	"sync"
	"weak"
)

type Imagem struct {
	Nome  string
	Dados [1 << 20]byte // 1 MB
}

type Cache struct {
	mu    sync.Mutex
	itens map[string]weak.Pointer[Imagem]
}

func (c *Cache) Pegar(nome string) *Imagem {
	c.mu.Lock()
	defer c.mu.Unlock()

	if img := c.itens[nome].Value(); img != nil { // ainda está lá?
		fmt.Println("reaproveitada:", nome)
		return img
	}
	fmt.Println("lida do disco:", nome)
	img := &Imagem{Nome: nome}
	fraco := weak.Make(img)
	c.itens[nome] = fraco

	// quando a imagem for embora, tira a chave do map
	runtime.AddCleanup(img, func(nome string) {
		c.mu.Lock()
		defer c.mu.Unlock()
		if c.itens[nome] == fraco { // pode já haver uma nova no lugar
			delete(c.itens, nome)
		}
	}, nome)
	return img
}

func main() {
	c := &Cache{itens: map[string]weak.Pointer[Imagem]{}}

	capa := c.Pegar("capa.png")
	outra := c.Pegar("capa.png")
	fmt.Println("a mesma:", capa == outra)
	runtime.KeepAlive(capa) // até aqui, em uso
	runtime.KeepAlive(outra)

	runtime.GC() // só para a demonstração
	c.Pegar("capa.png")
}
```

```text
lida do disco: capa.png
reaproveitada: capa.png
a mesma: true
lida do disco: capa.png
```

O `Value` devolve o ponteiro normal, ou `nil` se o objeto já foi. Enquanto você guarda esse ponteiro normal, o objeto fica. Por isso, teste **uma vez** e use a variável: chamar `Value` duas vezes pode dar respostas diferentes.

## AddCleanup

Ele agenda uma função para **algum momento** depois que ninguém mais alcança o objeto. Substitui o antigo `runtime.SetFinalizer`:

| | `AddCleanup` | `SetFinalizer` |
| --- | --- | --- |
| Quantos por objeto | Vários | Um |
| A função recebe | Outro valor | O próprio objeto, que volta à vida |
| Objetos em círculo | Funciona | Podem nunca ser liberados |

Três regras:

- A função **não** pode alcançar o objeto. Se alcançar, ele nunca vai embora. No exemplo, ela recebe só o nome.
- Ela pode **nunca** rodar: o programa termina sem esperar.
- Por isso, fechar arquivo continua sendo com [`defer f.Close()`](/conceitos/defer-no-go). O AddCleanup é só a rede embaixo.

## Preciso disso?

| Problema | Primeiro tente |
| --- | --- |
| O cache cresce sem parar | Limite de itens ou prazo, com uma biblioteca de LRU |
| Muitos textos iguais | `unique`, depois de ver o tamanho no [pprof](/conceitos/pprof-no-go) |
| Vários pedem o mesmo dado ao mesmo tempo | [singleflight](/conceitos/singleflight-no-go) |
| O dado precisa viver enquanto alguém usa, e só | `weak` |

> [!sim] O limite de itens é mais previsível
>
> Num cache fraco, quem decide quando algo sai é o coletor de lixo. Ele pode levar um item que você pediria de novo no segundo seguinte. Um cache com tamanho fixo é mais fácil de entender e de medir.

> [!nao] Ponteiro fraco para coisa pequena
>
> O Go junta objetos muito pequenos num bloco só. Enquanto um vizinho estiver em uso, o seu não sai, e a função de limpeza pode nunca rodar. A documentação cita uns 16 bytes como referência.

> [!atencao] Feitos para quem escreve bibliotecas
>
> O `weak` e o `AddCleanup` são peças para construir caches e ligações com C. Num serviço comum, é normal passar anos sem usar. O `unique` aparece um pouco mais.
