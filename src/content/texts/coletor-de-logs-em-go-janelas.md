> [!definicao]
>
> Uma **janela de tempo** é um pedaço do relógio usado para agrupar: “quantos erros entre 10h05 e 10h06?”. Guardar a soma de cada janela responde na hora, sem reler o diário.

> [!analogia] A caixinha de remédios da semana
>
> Ela tem sete divisórias, de domingo a sábado. Quando chega a próxima segunda, você usa **a mesma divisória** da segunda passada, depois de esvaziá-la. A caixinha serve para o ano inteiro e nunca fica maior.

```animacao
caixinha-da-semana-go
```

## O que é uma linha válida

```go internal/registro/linha.go
// Package registro guarda as regras: o que é uma linha válida e como contá-la.
package registro

import (
	"bytes"
	"encoding/json/v2"
	"errors"
	"fmt"
	"iter"
	"strings"
	"time"
)

type Linha struct {
	Quando  time.Time `json:"quando"`
	Servico string    `json:"servico"`
	Nivel   string    `json:"nivel"`
	Texto   string    `json:"texto"`
}

var ErrInvalida = errors.New("linha inválida")

func Ler(bruta []byte) (Linha, error) {
	var l Linha
	if err := json.Unmarshal(bruta, &l); err != nil {
		return l, fmt.Errorf("%w: %v", ErrInvalida, err)
	}
	if l.Quando.IsZero() || l.Servico == "" || len(l.Servico) > 64 {
		return l, fmt.Errorf("%w: faltam quando ou servico", ErrInvalida)
	}
	switch l.Nivel {
	case "info", "aviso", "erro":
		return l, nil
	}
	return l, fmt.Errorf("%w: nivel %q", ErrInvalida, l.Nivel)
}

// NoPrazo recusa relógio maluco: uma linha "do ano que vem" ocuparia a contagem de agora.
func (l Linha) NoPrazo(agora time.Time) bool {
	return l.Quando.Year() > 1970 && l.Quando.Before(agora.Add(5*time.Minute))
}

// Linhas separa um lote em linhas, sem copiar nada.
func Linhas(lote []byte) iter.Seq[[]byte] {
	return func(yield func([]byte) bool) {
		for l := range bytes.Lines(lote) {
			if l = bytes.TrimSpace(l); len(l) > 0 && !yield(l) {
				return
			}
		}
	}
}

type Filtro struct {
	Desde, Ate     time.Time
	Servico, Texto string
}

// Procurar devolve a linha se ela passa no filtro.
func (f Filtro) Procurar(bruta []byte) (Linha, bool) {
	// Sem barra invertida não há letra escondida em \u00e7: dá para olhar os
	// bytes e só interpretar o JSON de quem tem chance de passar.
	if !bytes.Contains(bruta, []byte(`\`)) && !bytes.Contains(bruta, []byte(f.Texto)) {
		return Linha{}, false
	}
	l, err := Ler(bruta)
	ok := err == nil && !l.Quando.Before(f.Desde) && l.Quando.Before(f.Ate) &&
		(f.Servico == "" || l.Servico == f.Servico) && strings.Contains(l.Texto, f.Texto)
	return l, ok
}
```

- **`json/v2`** recusa sozinho texto com bytes inválidos e chave repetida, coisas que a versão antiga aceitava calada.
- **`NoPrazo`** recebe a hora de fora. A regra continua testável, e um servidor com o relógio errado não estraga a conta dos outros.
- **`Linhas`** devolve um [iterador](/conceitos/iteradores-no-go). Quem chama usa `for … range`, e nenhuma linha é copiada.

O `Procurar` será assunto [da consulta](/conceitos/coletor-de-logs-em-go-consulta).

## O anel

```go internal/registro/contagem.go
package registro

import "sync"

const (
	Minutos       = 60   // quantas janelas de um minuto ficam na memória
	MaximoDeSerie = 5000 // pares de serviço e nível; o resto vira "outros"
)

type Serie struct {
	Servico string `json:"servico"`
	Nivel   string `json:"nivel"`
}

type ponto struct {
	serie  Serie
	minuto int64
}

// Resumo é a soma de um lote só. Não precisa de trava: tem um dono.
type Resumo map[ponto]uint32

func (r Resumo) Somar(l Linha) {
	r[ponto{Serie{l.Servico, l.Nivel}, l.Quando.Unix() / 60}]++
}

type casa struct {
	minuto int64
	total  uint32
}

// Contagem é um anel: o minuto 61 ocupa a casa do minuto 1.
type Contagem struct {
	mu     sync.RWMutex
	series map[Serie]*[Minutos]casa
}

func NovaContagem() *Contagem {
	return &Contagem{series: make(map[Serie]*[Minutos]casa)}
}

func (c *Contagem) Juntar(r Resumo) {
	c.mu.Lock()
	defer c.mu.Unlock()
	for p, total := range r {
		anel := c.series[p.serie]
		if anel == nil {
			if len(c.series) >= MaximoDeSerie {
				p.serie = Serie{"outros", p.serie.Nivel}
			}
			if anel = c.series[p.serie]; anel == nil {
				anel = new([Minutos]casa)
				c.series[p.serie] = anel
			}
		}
		k := &anel[(p.minuto%Minutos+Minutos)%Minutos]
		if p.minuto > k.minuto {
			*k = casa{minuto: p.minuto}
		}
		if p.minuto == k.minuto { // linha de uma hora atrás não entra na conta de agora
			k.total += total
		}
	}
}

// Ultimos soma, por série, os minutos em (agora-quantos, agora].
func (c *Contagem) Ultimos(agora, quantos int64) map[Serie]uint64 {
	c.mu.RLock()
	defer c.mu.RUnlock()
	totais := make(map[Serie]uint64)
	for serie, anel := range c.series {
		for _, k := range anel {
			if k.total > 0 && k.minuto > agora-quantos && k.minuto <= agora {
				totais[serie] += uint64(k.total)
			}
		}
	}
	return totais
}
```

O minuto 100 cai na casa 40, porque 100 dividido por 60 deixa resto 40. O minuto 160 também. A casa guarda **de qual minuto é o número**, e isso resolve os três casos:

| Chegou | A casa tem | O que acontece |
| --- | --- | --- |
| Minuto 160 | Minuto 100 | Zera e começa a contar o 160 |
| Minuto 160 | Minuto 160 | Soma |
| Minuto 100, atrasada | Minuto 160 | Fica fora da conta, e continua no diário |

## Somar antes, travar depois

Com cem goroutines disputando a mesma trava a cada linha, elas passariam o tempo esperando. Por isso cada lote é somado num `Resumo` **próprio**, sem trava. Duzentas linhas viram umas poucas somas, e a trava fechada dura quase nada.

## Nomes demais

Um dia alguém põe o número do pedido no nome do serviço: `loja-pedido-88121`. Cada pedido vira uma série nova, e a memória cresce para sempre. O nome disso é **explosão de cardinalidade**, e derruba até sistemas famosos.

O limite de 5.000 séries protege o coletor. Os nomes a mais somam em `outros`, e um `outros` alto é o aviso para ir atrás do culpado. As linhas em si continuam todas no diário.

## Os testes das regras

```go internal/registro/registro_test.go
package registro

import (
	"fmt"
	"testing"
	"time"
)

func TestAcentoEscondidoTambemEAchado(t *testing.T) {
	f := Filtro{Ate: time.Now(), Texto: "cobrança"}
	for _, texto := range []string{`cobrança falhou`, `cobran\u00e7a falhou`} {
		bruta := fmt.Sprintf(`{"quando":"2026-03-01T10:00:00Z","servico":"a","nivel":"erro","texto":"%s"}`, texto)
		if _, ok := f.Procurar([]byte(bruta)); !ok {
			t.Errorf("não achou em %s", texto)
		}
	}
}

func TestOAnelEsqueceOMinutoVelho(t *testing.T) {
	c := NovaContagem()
	somar := func(minuto int64) {
		r := Resumo{}
		r.Somar(Linha{Quando: time.Unix(minuto*60, 0), Servico: "a", Nivel: "erro"})
		c.Juntar(r)
	}
	somar(100)
	somar(160) // mesma casa do 100
	somar(100) // atrasada: não pode apagar o 160
	if n := c.Ultimos(160, Minutos)[Serie{"a", "erro"}]; n != 1 {
		t.Fatalf("contou %d, queria 1", n)
	}
}

func TestNomesDemaisNaoEnchemAMemoria(t *testing.T) {
	c := NovaContagem()
	for i := range MaximoDeSerie + 500 {
		r := Resumo{}
		r.Somar(Linha{Quando: time.Unix(6000, 0), Servico: fmt.Sprint("pedido-", i), Nivel: "info"})
		c.Juntar(r)
	}
	if n := c.Ultimos(100, 1)[Serie{"outros", "info"}]; n != 500 {
		t.Fatalf("outros = %d, queria 500", n)
	}
}

func BenchmarkProcurar(b *testing.B) {
	bruta := []byte(`{"quando":"2026-03-01T10:00:00Z","servico":"loja-07","nivel":"info","texto":"pedido 88 levou 12 ms"}`)
	f := Filtro{Ate: time.Now(), Texto: "estoque negativo"}
	b.Run("bytes primeiro", func(b *testing.B) {
		for b.Loop() {
			f.Procurar(bruta)
		}
	})
	b.Run("sempre o JSON", func(b *testing.B) {
		for b.Loop() {
			Ler(bruta)
		}
	})
}
```

O `BenchmarkProcurar` compara dois jeitos de procurar uma palavra. Falaremos dele adiante.

> [!nao] Usar `time.Now()` dentro da regra
>
> O teste do anel precisaria esperar sessenta minutos. Aqui o minuto entra como número, e uma hora passa em nada.

> [!atencao] Conta aproximada tem dono
>
> Linha que chega com mais de uma hora de atraso não entra na contagem. Para um alarme, tudo bem. Para cobrar um cliente por uso, conte pelo diário, que tem tudo.
