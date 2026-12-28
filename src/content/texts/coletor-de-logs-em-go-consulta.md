> [!definicao]
>
> Buscar em logs é uma arte de **não ler**. Cada passo tenta jogar fora um pedaço grande sem abri-lo, e só o que sobra é examinado com calma.

> [!analogia] O brinco perdido na praia
>
> Procurar um brinco na praia inteira é loucura. Primeiro você lembra **onde esteve à tarde** e esquece o resto. Depois risca quadrados na areia, e **cada amigo peneira um**. E ninguém examina grão por grão: se não brilha, passa adiante.

```animacao
brinco-na-praia-go
```

## Ler o segmento

```go internal/disco/leitura.go
package disco

import (
	"bufio"
	"errors"
	"hash/crc32"
	"io"
	"io/fs"
	"os"
	"slices"
	"time"

	"exemplo.com/coletor/internal/coleta"
)

const maiorLote = 16 << 20

var errPelaMetade = errors.New("lote pela metade")

// percorrer entrega cada lote inteiro. O buffer é reaproveitado no lote seguinte.
func percorrer(caminho string, ate int64, visitar func(coleta.Lote) error) (int64, error) {
	arquivo, err := os.Open(caminho)
	if err != nil {
		return 0, err
	}
	defer arquivo.Close()
	leitor := bufio.NewReaderSize(io.LimitReader(arquivo, ate), 256<<10)
	buffer := make([]byte, cabecalho, 64<<10)
	lido := int64(0)
	for {
		buffer = buffer[:cabecalho]
		if _, err := io.ReadFull(leitor, buffer); err == io.EOF {
			return lido, nil
		} else if err != nil {
			return lido, errPelaMetade
		}
		tamanho := int(ordem.Uint32(buffer))
		if tamanho > maiorLote {
			return lido, errPelaMetade
		}
		buffer = slices.Grow(buffer, tamanho)[:cabecalho+tamanho]
		if _, err := io.ReadFull(leitor, buffer[cabecalho:]); err != nil {
			return lido, errPelaMetade
		}
		if crc32.Checksum(buffer[8:], tabela) != ordem.Uint32(buffer[4:]) {
			return lido, errPelaMetade
		}
		err := visitar(coleta.Lote{
			Bruto:    buffer[cabecalho:],
			Primeira: time.Unix(0, int64(ordem.Uint64(buffer[8:]))),
			Fim:      time.Unix(0, int64(ordem.Uint64(buffer[16:]))),
		})
		if err != nil {
			return lido, err
		}
		lido += int64(len(buffer))
	}
}

// examinar descobre o período do segmento e até onde ele está inteiro.
func examinar(caminho string) (*segmento, bool, error) {
	info, err := os.Stat(caminho)
	if err != nil {
		return nil, false, err
	}
	s := &segmento{caminho: caminho}
	s.tamanho, err = percorrer(caminho, info.Size(), func(l coleta.Lote) error {
		s.alargar(l.Primeira, l.Fim)
		return nil
	})
	if errors.Is(err, errPelaMetade) {
		return s, false, nil
	}
	return s, true, err
}

type trecho segmento

func (t trecho) Lotes(visitar func(coleta.Lote) error) error {
	_, err := percorrer(t.caminho, t.tamanho, visitar)
	if errors.Is(err, fs.ErrNotExist) {
		return nil // o teto de disco apagou este segmento agora há pouco
	}
	return err
}

func (d *Diario) Trechos(desde, ate time.Time) []coleta.Trecho {
	d.mu.RLock()
	defer d.mu.RUnlock()
	var trechos []coleta.Trecho
	for _, s := range slices.Backward(d.segmentos) {
		if s.tamanho > 0 && s.primeira.Before(ate) && !s.fim.Before(desde) {
			trechos = append(trechos, trecho(*s)) // cópia: o tamanho não muda durante a leitura
		}
	}
	return trechos
}
```

`percorrer` usa **um buffer só**, do começo ao fim. O lote entregue a `visitar` vale até a próxima volta. Quem quiser guardar algo precisa copiar. A consulta guarda `Linha`, que o JSON já criou à parte, então está a salvo.

Dois cuidados com arquivo que outra goroutine está escrevendo:

- `Trechos` devolve uma **cópia** da ficha do segmento. O `tamanho` copiado é o que estava confirmado naquele instante, e a leitura não passa dele.
- Se o teto de disco apagar o arquivo entre a lista e a abertura, `ErrNotExist` é tratado como “não há mais nada aqui”.

## Dividir o trabalho

```go internal/coleta/consulta.go
package coleta

import (
	"context"
	"errors"
	"runtime"
	"slices"
	"sync"

	"exemplo.com/coletor/internal/registro"
)

// Consultar devolve as últimas linhas que passam no filtro, da mais nova para a mais velha.
func (c *Coletor) Consultar(ctx context.Context, f registro.Filtro, limite int) ([]registro.Linha, error) {
	var achadas []registro.Linha
	trechos := c.diario.Trechos(f.Desde, f.Ate)
	for turma := range slices.Chunk(trechos, runtime.GOMAXPROCS(0)) {
		partes := make([][]registro.Linha, len(turma))
		err := emParalelo(turma, func(i int, t Trecho) (err error) {
			partes[i], err = procurar(ctx, t, f, limite)
			return err
		})
		if err != nil {
			return nil, err
		}
		achadas = append(achadas, slices.Concat(partes...)...)
		if len(achadas) >= limite {
			break // os trechos que faltam são mais velhos
		}
	}
	return maisNovas(achadas, limite), nil
}

func procurar(ctx context.Context, t Trecho, f registro.Filtro, limite int) ([]registro.Linha, error) {
	var achadas []registro.Linha
	err := t.Lotes(func(lote Lote) error {
		if !lote.Primeira.Before(f.Ate) || lote.Fim.Before(f.Desde) {
			return nil // o período inteiro do lote está fora: nem olhamos as linhas
		}
		for bruta := range registro.Linhas(lote.Bruto) {
			if l, ok := f.Procurar(bruta); ok {
				achadas = append(achadas, l)
			}
		}
		if len(achadas) > 4*limite {
			achadas = maisNovas(achadas, limite)
		}
		return ctx.Err() // quem fechou a página não quer mais a resposta
	})
	return maisNovas(achadas, limite), err
}

// emParalelo abre no máximo um trecho por núcleo e junta os erros.
func emParalelo(trechos []Trecho, fazer func(int, Trecho) error) error {
	vagas := make(chan struct{}, runtime.GOMAXPROCS(0))
	erros := make([]error, len(trechos))
	var wg sync.WaitGroup
	for i, t := range trechos {
		vagas <- struct{}{}
		wg.Go(func() {
			defer func() { <-vagas }()
			erros[i] = fazer(i, t)
		})
	}
	wg.Wait()
	return errors.Join(erros...)
}

func maisNovas(linhas []registro.Linha, limite int) []registro.Linha {
	slices.SortStableFunc(linhas, func(a, b registro.Linha) int { return b.Quando.Compare(a.Quando) })
	return linhas[:min(len(linhas), limite)]
}
```

Os trechos vêm do mais novo para o mais velho, e são lidos em **turmas** do tamanho do número de núcleos. Se a primeira turma já trouxe duzentas linhas, as outras nem são abertas. Quem investiga um problema quase sempre quer o que acabou de acontecer.

`emParalelo` é usada em dois lugares: aqui e na partida, para refazer a contagem da última hora. O `errors.Join` junta os erros de todas as goroutines, e nenhum some.

| Filtro | O que ele descarta | Custo |
| --- | --- | --- |
| Período do segmento | 64 MB de uma vez | Comparar duas datas |
| Período do lote | Centenas de linhas | Ler 24 bytes |
| Bytes do texto | Uma linha | 32 ns |
| JSON interpretado | Uma linha | 394 ns |

Os dois últimos números são do `BenchmarkProcurar`, com `go test -bench . ./internal/registro`.

## A armadilha do atalho

Procurar o texto nos bytes crus parece sempre certo. Não é. Em JSON, `ç` também pode ser escrito `\u00e7`, e os dois são a mesma letra. Uma busca por “cobrança” deixaria essa linha passar, **calada**.

O `Procurar` usa o atalho só quando a linha não tem barra invertida. Com barra, vai pelo caminho lento e certo. Há um teste só para isso.

## Quanto tempo leva

Com 8,5 milhões de linhas em 16 segmentos, 983 MB, todos já na memória do sistema:

| Busca | Tempo |
| --- | --- |
| Texto que não existe, tudo lido | 0,09 s |
| Todas as linhas de um serviço, ficando com 200 | 0,50 s |

A segunda é mais lenta porque quase toda linha chega ao JSON, já que o filtro por serviço não tem atalho. Com os arquivos fora da memória, manda a velocidade do disco.

> [!nao] Uma goroutine por arquivo, sem limite
>
> Com mil segmentos, seriam mil leituras ao mesmo tempo, e cada uma com seu buffer. O disco não fica mais rápido por ter mais gente pedindo. As `vagas` de `emParalelo` seguram o número no total de núcleos.

> [!atencao] Sem índice de palavras
>
> Sistemas maiores guardam uma lista de “quais palavras aparecem em qual segmento” e abrem só os certos. Isso acelera a busca e encarece a gravação. Para poucos gigabytes, ler tudo em paralelo é mais simples e, como você viu, bem rápido.
