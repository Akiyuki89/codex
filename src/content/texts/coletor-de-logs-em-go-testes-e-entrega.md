> [!definicao]
>
> O teste mais importante deste projeto faz **uma pergunta**: tudo o que recebeu 200 ainda está lá depois que o programa morre?

> [!analogia] O boneco no carro da fábrica
>
> A fábrica não pergunta ao motorista se o cinto é bom. Ela põe um **boneco com sensores** no banco, joga o carro contra a parede e lê os números. Nosso boneco são dezesseis clientes, e a parede é o `SIGKILL`.

```animacao
boneco-no-carro-go
```

## A batida

```go cmd/coletor/main_test.go
package main

import (
	"encoding/json/v2"
	"fmt"
	"net/http"
	"os"
	"os/exec"
	"strings"
	"sync"
	"sync/atomic"
	"syscall"
	"testing"
	"time"
)

// O próprio programa de teste vira o coletor quando é chamado com esta variável.
func TestMain(m *testing.M) {
	if pasta := os.Getenv("COLETOR_PASTA"); pasta != "" {
		if err := rodar(os.Getenv("COLETOR_ENDERECO"), pasta, 1<<20, 1<<30, 64); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
		os.Exit(0)
	}
	os.Exit(m.Run())
}

const endereco = "127.0.0.1:18099"

func ligar(t *testing.T, pasta string) *exec.Cmd {
	t.Helper()
	eu, _ := os.Executable()
	filho := exec.Command(eu)
	filho.Env = append(os.Environ(), "COLETOR_PASTA="+pasta, "COLETOR_ENDERECO="+endereco)
	filho.Stderr = os.Stderr
	if err := filho.Start(); err != nil {
		t.Fatal(err)
	}
	for range 100 {
		if r, err := http.Get("http://" + endereco + "/contagem"); err == nil {
			r.Body.Close()
			return filho
		}
		time.Sleep(20 * time.Millisecond)
	}
	t.Fatal("o coletor não abriu")
	return nil
}

func mandar(texto string) bool {
	linha := fmt.Sprintf(`{"quando":%q,"servico":"teste","nivel":"info","texto":%q}`,
		time.Now().Format(time.RFC3339Nano), texto)
	r, err := http.Post("http://"+endereco+"/linhas", "application/x-ndjson", strings.NewReader(linha))
	if err != nil {
		return false
	}
	r.Body.Close()
	return r.StatusCode == http.StatusOK
}

func contadas(t *testing.T) (total int) {
	t.Helper()
	r, err := http.Get("http://" + endereco + "/contagem?minutos=60")
	if err != nil {
		t.Fatal(err)
	}
	defer r.Body.Close()
	var itens []struct {
		Total int `json:"total"`
	}
	if err := json.UnmarshalRead(r.Body, &itens); err != nil {
		t.Fatal(err)
	}
	for _, i := range itens {
		total += i.Total
	}
	return total
}

func TestNadaConfirmadoSeSome(t *testing.T) {
	for _, c := range []struct {
		nome  string
		sinal os.Signal
	}{{"tomada arrancada", syscall.SIGKILL}, {"desligamento educado", syscall.SIGTERM}} {
		t.Run(c.nome, func(t *testing.T) {
			pasta := t.TempDir()
			filho := ligar(t, pasta)
			var confirmadas atomic.Int64
			var wg sync.WaitGroup
			for quem := range 16 {
				wg.Go(func() {
					for i := 0; mandar(fmt.Sprint(quem, "-", i)); i++ {
						confirmadas.Add(1)
					}
				})
			}
			time.Sleep(700 * time.Millisecond)
			filho.Process.Signal(c.sinal) // com dezesseis clientes no meio do envio
			wg.Wait()
			err := filho.Wait()
			if c.sinal == syscall.SIGTERM && err != nil {
				t.Fatalf("saída com erro: %v", err)
			}

			filho = ligar(t, pasta)
			defer filho.Wait()
			defer filho.Process.Kill()
			achadas, prometidas := contadas(t), int(confirmadas.Load())
			t.Logf("%d confirmadas, %d no diário", prometidas, achadas)
			// Pode sobrar: foi gravada, e a queda veio antes da resposta.
			if prometidas == 0 || achadas < prometidas || achadas > prometidas+16 {
				t.Fatal("a conta não fecha")
			}
		})
	}
}
```

O truque está no `TestMain`. O programa de teste **vira o coletor** quando encontra a variável `COLETOR_PASTA`. Assim o teste liga um processo de verdade, que pode ser morto de verdade, sem precisar compilar nada antes.

Olhe a conta final. O diário pode ter **a mais** no máximo dezesseis linhas, uma por cliente: foram gravadas, e a queda veio antes da resposta. A menos, nenhuma.

```text
    main_test.go:110: 30198 confirmadas, 30198 no diário
    main_test.go:110: 24883 confirmadas, 24883 no diário
```

## A queda no meio da escrita

```go internal/disco/diario_test.go
package disco

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"exemplo.com/coletor/internal/coleta"
)

var dia = time.Date(2026, 3, 1, 10, 0, 0, 0, time.UTC)

func lote(n int) coleta.Lote {
	quando := dia.Add(time.Duration(n) * time.Minute)
	bruto := fmt.Sprintf(`{"quando":%q,"servico":"a","nivel":"info","texto":"n%d"}`, quando.Format(time.RFC3339), n)
	return coleta.Lote{Bruto: []byte(bruto), Primeira: quando, Fim: quando}
}

func abrir(t *testing.T, pasta string, porSegmento int64) *Diario {
	t.Helper()
	d, err := Abrir(pasta, porSegmento, 1<<30)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { d.Close() })
	return d
}

func TestQuedaNoMeioDaEscrita(t *testing.T) {
	pasta := t.TempDir()
	d := abrir(t, pasta, 1<<20)
	if err := d.Gravar([]coleta.Lote{lote(1), lote(2)}); err != nil {
		t.Fatal(err)
	}
	// A energia acaba: sobrou só o começo do terceiro lote.
	arquivo := filepath.Join(pasta, "00000001.seg")
	inteiro, _ := os.ReadFile(arquivo)
	os.WriteFile(arquivo, append(inteiro, inteiro[:20]...), 0o640)

	d = abrir(t, pasta, 1<<20)
	lidos := 0
	for _, trecho := range d.Trechos(dia, dia.Add(time.Hour)) {
		trecho.Lotes(func(coleta.Lote) error { lidos++; return nil })
	}
	if lidos != 2 {
		t.Fatalf("leu %d lotes, queria 2", lidos)
	}
	if info, _ := os.Stat(arquivo); info.Size() != int64(len(inteiro)) {
		t.Fatal("o pedaço quebrado continua no arquivo")
	}
}

func TestByteTrocadoEPercebido(t *testing.T) {
	pasta := t.TempDir()
	d := abrir(t, pasta, 1) // um segmento por gravação
	for n := range 3 {
		if err := d.Gravar([]coleta.Lote{lote(n)}); err != nil {
			t.Fatal(err)
		}
	}
	arquivo := filepath.Join(pasta, "00000002.seg")
	bytes, _ := os.ReadFile(arquivo)
	bytes[30] ^= 1
	os.WriteFile(arquivo, bytes, 0o640)
	if _, err := Abrir(pasta, 1, 1<<30); err == nil || !strings.Contains(err.Error(), "danificado") {
		t.Fatalf("erro = %v", err)
	}
}
```

```bash
go test -race ./...
```

Um arquivo com meio lote no fim abre e perde só o meio lote. Um arquivo com um byte trocado no meio do diário nem abre.

A opção `-race` vigia a memória e acusa duas goroutines mexendo no mesmo lugar sem trava. Deixa os testes mais lentos e vale cada segundo.

## A entrega

```bash
CGO_ENABLED=0 go build -trimpath -ldflags='-s -w' -o coletor ./cmd/coletor
```

Sai um arquivo de 7 MB que não depende de nada instalado. Copie para `/usr/local/bin` e entregue o resto ao systemd:

```text coletor.service
[Unit]
Description=Coletor de logs
After=network-online.target
Wants=network-online.target

[Service]
ExecStart=/usr/local/bin/coletor -endereco 127.0.0.1:8088 -pasta /var/lib/coletor
DynamicUser=yes
StateDirectory=coletor
Restart=on-failure
TimeoutStopSec=30
MemoryMax=512M
LimitNOFILE=65536
ProtectSystem=strict
ProtectHome=yes
NoNewPrivileges=yes

[Install]
WantedBy=multi-user.target
```

`DynamicUser` cria um usuário só para o serviço, e `ProtectSystem` impede que ele escreva fora de `/var/lib/coletor`. O `TimeoutStopSec` é maior que os 20 segundos do nosso `Shutdown`, para o sistema não perder a paciência antes do programa. Conferimos o arquivo com `systemd-analyze verify`, sem instalar o serviço. Se preferir contêiner, veja o [Docker mínimo para Go](/conceitos/docker-minimo-para-go).

## Antes de abrir a porta

- [ ] Dados num disco que não seja o do sistema, com alerta de espaço
- [ ] HTTPS e senha por cliente num servidor na frente
- [ ] Clientes que guardam o lote e repetem em 429 e 503
- [ ] Alerta para 503, para muitos 429 e para `outros` crescendo
- [ ] Regra escrita sobre o que não pode ir para o log
- [ ] `carga/medir.sh` rodado no disco de produção

## Para ir além

1. **Lote sem repetição.** Se a resposta se perde, o cliente manda de novo, e as linhas ficam em dobro. Dê um número a cada lote e recuse o que já foi visto.
2. **Segmentos comprimidos.** Comprima os que foram fechados e meça quanto a busca muda.
3. **Atalho por serviço.** Anote em cada cabeçalho quais serviços aparecem no lote e pule os outros.

> [!atencao] O que este teste não prova
>
> `SIGKILL` mata o programa, e não a energia. O que estava na memória do Linux continua lá. Contra a tomada arrancada, a garantia é o `Sync`, e só um teste com máquina virtual desligada à força a comprovaria. Não fizemos esse teste.
