> [!definicao]
>
> Um **segmento** é um arquivo que só recebe coisas no fim. Quando fica grande, é fechado, e outro começa. Nada do que já foi escrito é mudado.

> [!analogia] O pedreiro e a chuva
>
> O pedreiro levanta o muro fileira por fileira. A chuva chega no meio de uma, e o cimento não seca. No dia seguinte ele não derruba o muro: **tira só a fileira incompleta** e continua dali. Ele sabe qual é, porque toda fileira terminada leva uma marca.

```animacao
pedreiro-e-a-chuva-go
```

## O que vai no arquivo

| Parte | Bytes | Para quê |
| --- | --- | --- |
| Tamanho | 4 | Saber onde o lote acaba |
| Conferência (CRC) | 4 | Perceber byte trocado ou lote cortado |
| Primeiro horário | 8 | Pular lotes de outra hora |
| Último horário | 8 | Idem |
| As linhas | O resto | O que o cliente mandou, sem mudar nada |

O **CRC** é uma conta feita com todos os bytes. Quem lê refaz a conta. Deu diferente, o lote está quebrado.

```go internal/disco/diario.go
// Package disco guarda os lotes em segmentos: arquivos que só crescem.
package disco

import (
	"encoding/binary"
	"errors"
	"fmt"
	"hash/crc32"
	"log/slog"
	"os"
	"path/filepath"
	"slices"
	"sync"
	"time"

	"exemplo.com/coletor/internal/coleta"
)

// Cada lote ganha um cabeçalho: tamanho (4 bytes), conferência (4), primeiro e
// último horário (8 cada). A conferência cobre tudo o que vem depois dela.
const cabecalho = 24

var (
	ordem  = binary.LittleEndian
	tabela = crc32.MakeTable(crc32.Castagnoli)
)

type segmento struct {
	caminho       string
	tamanho       int64 // só até aqui está confirmado
	primeira, fim time.Time
}

type Diario struct {
	pasta       string
	porSegmento int64
	noTotal     int64
	mu          sync.RWMutex
	segmentos   []*segmento // o último é o que recebe
	arquivo     *os.File
	numero      int
	espera      []byte
	quebrado    error
}

// Abrir relê os segmentos e corta do último o que ficou pela metade.
func Abrir(pasta string, porSegmento, noTotal int64) (*Diario, error) {
	if err := os.MkdirAll(pasta, 0o750); err != nil {
		return nil, err
	}
	d := &Diario{pasta: pasta, porSegmento: porSegmento, noTotal: noTotal}
	nomes, err := filepath.Glob(filepath.Join(pasta, "*.seg"))
	if err != nil {
		return nil, err
	}
	slices.Sort(nomes)
	for i, nome := range nomes {
		s, inteiro, err := examinar(nome)
		if err != nil {
			return nil, err
		}
		if !inteiro {
			if i < len(nomes)-1 {
				return nil, fmt.Errorf("%s está danificado no meio do diário", nome)
			}
			slog.Warn("cortando o fim que ficou pela metade", "arquivo", nome, "inteiro_ate", s.tamanho)
			if err := os.Truncate(nome, s.tamanho); err != nil {
				return nil, err
			}
		}
		fmt.Sscanf(filepath.Base(nome), "%d.seg", &d.numero)
		if s.tamanho == 0 {
			os.Remove(nome) // ligou e desligou sem receber nada
			continue
		}
		d.segmentos = append(d.segmentos, s)
	}
	return d, d.novoSegmento()
}

func (d *Diario) novoSegmento() error {
	if d.arquivo != nil {
		if err := d.arquivo.Close(); err != nil {
			return err
		}
	}
	d.numero++
	caminho := filepath.Join(d.pasta, fmt.Sprintf("%08d.seg", d.numero))
	arquivo, err := os.OpenFile(caminho, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0o640)
	if err != nil {
		return err
	}
	d.mu.Lock()
	d.arquivo = arquivo
	d.segmentos = append(d.segmentos, &segmento{caminho: caminho})
	d.apagarAntigos()
	d.mu.Unlock()
	return sincronizarPasta(d.pasta) // sem isto, o nome do arquivo pode sumir numa queda
}

// apagarAntigos respeita o teto de disco. Quem já abriu o arquivo termina de ler.
func (d *Diario) apagarAntigos() {
	var total int64
	for _, s := range d.segmentos {
		total += s.tamanho
	}
	for total > d.noTotal && len(d.segmentos) > 1 {
		total -= d.segmentos[0].tamanho
		os.Remove(d.segmentos[0].caminho)
		d.segmentos = d.segmentos[1:]
	}
}

// Gravar escreve todos os lotes com um Write e um Sync. Só uma goroutine pode chamar.
func (d *Diario) Gravar(lotes []coleta.Lote) error {
	if d.quebrado != nil {
		return d.quebrado
	}
	ativo := d.segmentos[len(d.segmentos)-1]
	if ativo.tamanho >= d.porSegmento {
		if err := d.novoSegmento(); err != nil {
			return d.quebrar(err)
		}
		ativo = d.segmentos[len(d.segmentos)-1]
	}
	d.espera = d.espera[:0]
	for _, l := range lotes {
		inicio := len(d.espera)
		d.espera = ordem.AppendUint32(d.espera, uint32(len(l.Bruto)))
		d.espera = ordem.AppendUint32(d.espera, 0) // a conferência entra no fim
		d.espera = ordem.AppendUint64(d.espera, uint64(l.Primeira.UnixNano()))
		d.espera = ordem.AppendUint64(d.espera, uint64(l.Fim.UnixNano()))
		d.espera = append(d.espera, l.Bruto...)
		soma := crc32.Checksum(d.espera[inicio+8:], tabela)
		ordem.PutUint32(d.espera[inicio+4:], soma)
	}
	_, err := d.arquivo.Write(d.espera)
	if err := errors.Join(err, d.arquivo.Sync()); err != nil {
		return d.quebrar(err)
	}
	d.mu.Lock()
	defer d.mu.Unlock()
	ativo.tamanho += int64(len(d.espera))
	for _, l := range lotes {
		ativo.alargar(l.Primeira, l.Fim)
	}
	return nil
}

// quebrar para o diário de vez. Depois de um Sync que falhou, o sistema pode ter
// jogado fora os dados e responder "tudo certo" na tentativa seguinte.
func (d *Diario) quebrar(err error) error {
	d.quebrado = fmt.Errorf("diário parado, reinicie o coletor: %w", err)
	return d.quebrado
}

func (s *segmento) alargar(primeira, fim time.Time) {
	if s.primeira.IsZero() || primeira.Before(s.primeira) {
		s.primeira = primeira
	}
	if fim.After(s.fim) {
		s.fim = fim
	}
}

func (d *Diario) Close() error { return d.arquivo.Close() }

func sincronizarPasta(pasta string) error {
	p, err := os.Open(pasta)
	if err != nil {
		return err
	}
	defer p.Close()
	return p.Sync()
}
```

## Write não é gravar

Quando `Write` volta, os bytes estão na memória do **sistema operacional**. Se o programa morrer, tudo bem: o sistema grava depois. Se a **energia** acabar, eles somem. O `Sync` espera o disco dizer que guardou, e é a parte lenta. Por isso ele aparece uma vez por turma.

Um detalhe que quase todo mundo esquece: um arquivo novo também precisa que a **pasta** seja sincronizada. É na pasta que fica anotado o nome do arquivo. Sem o `sincronizarPasta`, o conteúdo pode estar salvo num arquivo que ninguém acha.

## Quando o Sync falha

O instinto manda tentar de novo. É perigoso. Em alguns sistemas, depois de uma falha, o Linux marca os dados como resolvidos e **joga fora**. O segundo `Sync` responde que está tudo certo, e o lote não existe.

Por isso `quebrar` para o diário de vez. O coletor passa a responder 503, os clientes guardam os lotes, e alguém reinicia o programa. Ao abrir, ele lê o que de fato está no disco.

## Depois da queda

`Abrir` relê os segmentos e confere cada lote.

**O último segmento tem meio lote no fim**

```fluxo
Ler o cabeçalho: faltam bytes, ou a conferência não bate
Parar ali
Avisar no log até onde estava inteiro
Cortar o arquivo naquele ponto
Continuar num segmento novo
```

Cortar é seguro porque **ninguém recebeu recibo** pelo meio lote. A resposta 200 só sai depois do `Sync`.

E se o estrago estiver num segmento antigo? Aí não foi queda: foi disco com defeito ou alguém editando o arquivo. O programa **se recusa a abrir** e diz qual é o arquivo, para uma pessoa decidir.

## O teto de disco

Quando a soma passa de `noTotal`, o segmento mais velho é apagado inteiro. No Linux, quem já estava lendo o arquivo continua lendo até fechar. Num arquivo único, jogar fora o começo exigiria reescrever o resto.

> [!nao] Confiar no `defer arquivo.Close()`
>
> O `Close` não espera o disco, e o erro dele costuma ser ignorado. Para dado que não pode sumir, chame `Sync` e **confira o erro** antes de prometer qualquer coisa.

> [!atencao] O estrago no fim é ambíguo
>
> Um lote quebrado no fim do último segmento quase sempre é uma queda. Pode ser também um defeito que atingiu um lote já confirmado. O programa não consegue distinguir, corta e **avisa no log**. Quem não pode correr esse risco guarda cópias em mais de uma máquina.
