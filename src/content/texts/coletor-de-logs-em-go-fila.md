> [!definicao]
>
> **Contrapressão** (*backpressure*) é avisar quem manda que está rápido demais. Sem ela, o que não cabe se acumula na memória até o programa cair e levar tudo junto.

> [!analogia] A roda-gigante
>
> A roda tem um número certo de cabines. Quando lota, o funcionário fecha a cordinha e diz: “**espere a próxima volta**”. Ninguém pendura gente do lado de fora. E a roda não gira por uma pessoa só: quem está nas cabines **sobe junto**, na mesma volta.

```animacao
roda-gigante-go
```

## O coletor inteiro

```go internal/coleta/coletor.go
// Package coleta decide a ordem dos passos: entrar, conferir, gravar, confirmar, contar.
package coleta

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io"
	"sync"
	"time"

	"exemplo.com/coletor/internal/registro"
)

var ErrCheio = errors.New("coletor cheio, tente daqui a pouco")

// Lote é um punhado de linhas que vai ao disco junto, ou não vai.
type Lote struct {
	Bruto         []byte
	Primeira, Fim time.Time // menor e maior horário das linhas
}

// Trecho é um pedaço do diário que pode ser lido sem depender dos outros.
type Trecho interface {
	Lotes(visitar func(Lote) error) error
}

type Diario interface {
	// Gravar só devolve nil quando todos os lotes estão no disco.
	Gravar([]Lote) error
	// Trechos devolve os que podem ter linhas do período, do mais novo ao mais velho.
	Trechos(desde, ate time.Time) []Trecho
}

type pedido struct {
	lote   Lote
	pronto chan error
}

type Coletor struct {
	diario   Diario
	contagem *registro.Contagem
	vagas    chan struct{}
	fila     chan pedido
	fim      chan struct{}
	espera   time.Duration
	corpos   sync.Pool
}

// Novo refaz a contagem da última hora a partir do diário e começa a gravar.
func Novo(d Diario, vagas int, espera time.Duration) (*Coletor, error) {
	c := &Coletor{
		diario: d, contagem: registro.NovaContagem(), espera: espera,
		vagas: make(chan struct{}, vagas), fila: make(chan pedido, vagas), fim: make(chan struct{}),
		corpos: sync.Pool{New: func() any { return new(bytes.Buffer) }},
	}
	agora := time.Now()
	trechos := d.Trechos(agora.Add(-registro.Minutos*time.Minute), agora)
	err := emParalelo(trechos, func(_ int, t Trecho) error {
		return t.Lotes(func(l Lote) error {
			resumo, _, _, err := conferir(l.Bruto)
			c.contagem.Juntar(resumo)
			return err
		})
	})
	if err != nil {
		return nil, fmt.Errorf("refazer a contagem: %w", err)
	}
	go c.gravar()
	return c, nil
}

// Receber devolve quantas linhas foram gravadas. Com erro nil, elas estão no disco.
func (c *Coletor) Receber(ctx context.Context, corpo io.Reader) (int, error) {
	limite := time.NewTimer(c.espera)
	defer limite.Stop()
	select {
	case c.vagas <- struct{}{}:
		defer func() { <-c.vagas }()
	case <-limite.C:
		return 0, ErrCheio
	case <-ctx.Done():
		return 0, ctx.Err()
	}

	// Só quem tem vaga lê o corpo: a memória tem teto.
	b := c.corpos.Get().(*bytes.Buffer)
	b.Reset()
	defer c.corpos.Put(b)
	if _, err := b.ReadFrom(corpo); err != nil {
		return 0, err
	}
	resumo, lote, linhas, err := conferir(b.Bytes())
	if err != nil || linhas == 0 {
		return 0, err
	}

	p := pedido{lote, make(chan error, 1)}
	c.fila <- p // nunca trava: há um lugar na fila para cada vaga
	// Mesmo que o cliente vá embora, esperamos: o buffer ainda está em uso.
	if err := <-p.pronto; err != nil {
		return 0, err
	}
	c.contagem.Juntar(resumo)
	return linhas, nil
}

func conferir(bruto []byte) (registro.Resumo, Lote, int, error) {
	resumo, lote, linhas, agora := registro.Resumo{}, Lote{Bruto: bruto}, 0, time.Now()
	for bruta := range registro.Linhas(bruto) {
		l, err := registro.Ler(bruta)
		if err == nil && !l.NoPrazo(agora) {
			err = fmt.Errorf("%w: horário fora do prazo", registro.ErrInvalida)
		}
		if err != nil {
			return nil, lote, 0, fmt.Errorf("linha %d do lote: %w", linhas+1, err)
		}
		if linhas == 0 || l.Quando.Before(lote.Primeira) {
			lote.Primeira = l.Quando
		}
		if l.Quando.After(lote.Fim) {
			lote.Fim = l.Quando
		}
		resumo.Somar(l)
		linhas++
	}
	return resumo, lote, linhas, nil
}

// gravar é a única goroutine que escreve. Junta o que estiver esperando numa ida só.
func (c *Coletor) gravar() {
	defer close(c.fim)
	for p := range c.fila {
		juntos := []pedido{p}
		for len(c.fila) > 0 {
			juntos = append(juntos, <-c.fila)
		}
		lotes := make([]Lote, len(juntos))
		for i, p := range juntos {
			lotes[i] = p.lote
		}
		err := c.diario.Gravar(lotes)
		for _, p := range juntos {
			p.pronto <- err
		}
	}
}

func (c *Coletor) Contar(ultimosMinutos int64) map[registro.Serie]uint64 {
	return c.contagem.Ultimos(time.Now().Unix()/60, ultimosMinutos)
}

// Encerrar espera a fila esvaziar. Chame depois que ninguém mais usar Receber.
func (c *Coletor) Encerrar() {
	close(c.fila)
	<-c.fim
}
```

São três ideias encaixadas. Vamos uma por vez.

## As vagas

`vagas` é um *channel* com 256 lugares. Entrar é **pôr** algo nele. Sair é **tirar**. Com ele cheio, a tentativa de pôr fica esperando.

**O que o select decide**

```fluxo
Abriu vaga: segue
Passaram 200 ms sem vaga: ErrCheio
O cliente desistiu: vai embora
```

A posição dessa espera importa muito. Ela vem **antes** de ler o corpo do pedido. Assim há no máximo 256 lotes de até 1 MB na memória, venham dois mil clientes ou vinte mil. Quem espera do lado de fora custa só uma conexão.

O `sync.Pool` reaproveita os buffers. Sem ele, cada pedido pediria memória nova, e o [coletor de lixo](/conceitos/coletor-de-lixo-do-go) trabalharia para devolvê-la.

## A ida em grupo

Uma única goroutine, `gravar`, escreve no disco. Ela pega o primeiro da fila e leva **todos os que já estavam esperando**. Enquanto o disco trabalha, outros chegam e formam a próxima turma.

| Movimento | Quem vai em cada ida | Efeito |
| --- | --- | --- |
| Calmo | Um lote | Resposta rápida |
| Cheio | Dezenas de lotes | O disco trabalha o mesmo e entrega muito mais |

Ninguém ajustou um tamanho de turma. Ele cresce com a fila e diminui quando ela esvazia.

## O recibo

Cada pedido leva o próprio *channel*, `pronto`. É por ele que a goroutine do disco avisa “gravei” ou “não deu”. O buffer de um lugar garante que o aviso nunca trava quem grava.

Repare no comentário depois de `c.fila <- p`. Se o cliente fechar a conexão agora, seria tentador ir embora também. Só que o lote ainda está sendo escrito, e devolver o buffer ao `sync.Pool` deixaria **outro pedido escrever por cima** dele. Por isso a espera do recibo não olha o `ctx`.

## O teste: um disco que demora um segundo

```go internal/coleta/coletor_test.go
package coleta

import (
	"errors"
	"fmt"
	"strings"
	"sync"
	"testing"
	"testing/synctest"
	"time"
)

// diarioLento demora um segundo por ida ao disco e conta as idas.
type diarioLento struct {
	idas, lotes int
	erro        error
}

func (d *diarioLento) Gravar(lotes []Lote) error {
	time.Sleep(time.Second)
	d.idas++
	d.lotes += len(lotes)
	return d.erro
}
func (d *diarioLento) Trechos(_, _ time.Time) []Trecho { return nil }

func corpo() *strings.Reader {
	return strings.NewReader(fmt.Sprintf(`{"quando":%q,"servico":"a","nivel":"info","texto":""}`,
		time.Now().Format(time.RFC3339)))
}

func TestQuemEsperaVaiJuntoNaMesmaIda(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		d := &diarioLento{}
		c, _ := Novo(d, 100, time.Minute)
		var wg sync.WaitGroup
		for range 100 {
			wg.Go(func() {
				if _, err := c.Receber(t.Context(), corpo()); err != nil {
					t.Error(err)
				}
			})
		}
		wg.Wait()
		c.Encerrar()
		if d.lotes != 100 || d.idas > 3 {
			t.Fatalf("%d lotes em %d idas ao disco", d.lotes, d.idas)
		}
	})
}

func TestCheioDizNaoDepressa(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		c, _ := Novo(&diarioLento{}, 2, 200*time.Millisecond)
		var wg sync.WaitGroup
		for range 2 {
			wg.Go(func() { c.Receber(t.Context(), corpo()) })
		}
		synctest.Wait() // as duas vagas estão tomadas
		antes := time.Now()
		_, err := c.Receber(t.Context(), corpo())
		if !errors.Is(err, ErrCheio) || time.Since(antes) != 200*time.Millisecond {
			t.Fatalf("erro %v depois de %v", err, time.Since(antes))
		}
		wg.Wait()
		c.Encerrar()
	})
}

func TestDiscoComErroNaoConfirmaNemConta(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		c, _ := Novo(&diarioLento{erro: errors.New("disco cheio")}, 2, time.Second)
		if _, err := c.Receber(t.Context(), corpo()); err == nil {
			t.Error("confirmou o que não gravou")
		}
		if n := len(c.Contar(5)); n != 0 {
			t.Errorf("contou %d séries", n)
		}
		c.Encerrar()
	})
}
```

`synctest.Test` cria uma bolha com **relógio próprio**. Quando todo mundo lá dentro está dormindo, o relógio pula para a hora em que alguém acorda. Cem lotes num disco de um segundo terminam em milésimos, e dá para exigir que o “não” venha em **exatos** 200 milésimos.

> [!nao] Uma goroutine por pedido e pronto
>
> `go salvar(lote)` seguido de um 200 imediato parece ótimo nos testes. Com o disco lento, as goroutines se acumulam sem limite. E, se o programa cair, foi confirmado o que nunca foi gravado.

> [!atencao] 200 milésimos é uma escolha
>
> Espera curta avisa cedo e gera mais 429. Espera longa esconde o problema e segura a conexão do cliente. O valor certo depende de quem manda: um programa com espaço para guardar lotes prefere ouvir “não” depressa.
