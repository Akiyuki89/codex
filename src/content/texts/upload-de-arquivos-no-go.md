> [!definicao]
>
> Um **upload** é um arquivo que chega no corpo de um pedido, no formato **`multipart/form-data`**: várias **partes**, cada uma com o seu nome e o seu conteúdo. Quem recebe precisa de três cuidados: **tamanho**, **tipo** e **nome**.

> [!analogia] O recebimento do almoxarifado
>
> O caminhão encosta. O funcionário não descarrega tudo no corredor para depois olhar. Ele confere o **peso na balança**, **abre uma caixa** para ver se é o que está escrito, e põe a **etiqueta da casa**. O rótulo do fornecedor fica anotado, e só.

```animacao
almoxarifado-go
```

## Receber em fluxo

```go upload.go
package main

import (
	"bytes"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"uuid"
)

const maximo = 5 << 20 // 5 MB

var tipos = map[string]string{"image/png": ".png", "image/jpeg": ".jpg", "application/pdf": ".pdf"}

type Loja struct{ pasta *os.Root } // nada é gravado fora desta pasta

func (l Loja) receber(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, maximo)

	partes, err := r.MultipartReader()
	if err != nil {
		http.Error(w, "envie multipart/form-data", http.StatusBadRequest)
		return
	}
	for {
		parte, err := partes.NextPart()
		if err == io.EOF {
			http.Error(w, "faltou o campo arquivo", http.StatusBadRequest)
			return
		}
		if err != nil {
			http.Error(w, "corpo malformado", http.StatusBadRequest)
			return
		}
		if parte.FormName() != "arquivo" {
			continue // outro campo do formulário
		}

		nome, err := l.guardar(parte)
		if _, grande := errors.AsType[*http.MaxBytesError](err); grande {
			http.Error(w, "passou de 5 MB", http.StatusRequestEntityTooLarge)
			return
		}
		if errors.Is(err, errTipo) {
			http.Error(w, err.Error(), http.StatusUnsupportedMediaType)
			return
		}
		if err != nil {
			http.Error(w, "não foi possível guardar", http.StatusInternalServerError)
			return
		}
		w.WriteHeader(http.StatusCreated)
		fmt.Fprintln(w, "guardado como", nome)
		return
	}
}

var errTipo = errors.New("tipo não aceito")

func (l Loja) guardar(r io.Reader) (nome string, err error) {
	comeco := make([]byte, 512) // é o que o DetectContentType olha
	n, err := io.ReadFull(r, comeco)
	if err != nil && err != io.ErrUnexpectedEOF && err != io.EOF {
		return "", err
	}
	comeco = comeco[:n]

	ext, ok := tipos[http.DetectContentType(comeco)]
	if !ok {
		return "", errTipo
	}

	nome = uuid.New().String() + ext // o nome é nosso
	f, err := l.pasta.Create(nome)
	if err != nil {
		return "", err
	}
	defer func() {
		err = errors.Join(err, f.Close())
		if err != nil {
			l.pasta.Remove(nome) // não deixa metade no disco
		}
	}()
	_, err = io.Copy(f, io.MultiReader(bytes.NewReader(comeco), r)) // o que já li, e o resto
	return nome, err
}
```

O arquivo passa da rede para o disco **aos pedaços**, com poucos KB na memória. O `ParseMultipartForm`, mais curto, lê o corpo inteiro antes: guarda parte na memória e o resto em arquivos temporários. Para formulários pequenos, `r.FormFile("arquivo")` serve bem.

O [`os.Root`](/conceitos/arquivos-no-go) impede que qualquer nome escape da pasta.

## Testar

```go upload_test.go
package main

import (
	"bytes"
	"mime/multipart"
	"net/http/httptest"
	"os"
	"testing"
)

func TestReceber(t *testing.T) {
	casos := []struct {
		nome     string
		conteudo []byte
		status   int
	}{
		{"foto.png", []byte("\x89PNG\r\n\x1a\n...."), 201},
		{"virus.png", []byte("MZ um programa disfarçado"), 415},
		{"enorme.pdf", append([]byte("%PDF-1.7"), make([]byte, maximo)...), 413},
	}
	raiz, err := os.OpenRoot(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	defer raiz.Close()

	for _, c := range casos {
		t.Run(c.nome, func(t *testing.T) {
			var corpo bytes.Buffer
			m := multipart.NewWriter(&corpo)
			parte, _ := m.CreateFormFile("arquivo", c.nome)
			parte.Write(c.conteudo)
			m.Close()

			r := httptest.NewRequest("POST", "/arquivos", &corpo)
			r.Header.Set("Content-Type", m.FormDataContentType())
			w := httptest.NewRecorder()
			Loja{raiz}.receber(w, r)
			if w.Code != c.status {
				t.Errorf("veio %d, queria %d: %s", w.Code, c.status, w.Body)
			}
		})
	}
}
```

```bash
go test -v . | grep -- '---'
```

```text
--- PASS: TestReceber (0.01s)
    --- PASS: TestReceber/foto.png (0.00s)
    --- PASS: TestReceber/virus.png (0.00s)
    --- PASS: TestReceber/enorme.pdf (0.01s)
```

O `virus.png` tinha o nome certo e os bytes errados. O conteúdo é que manda.

## Os três cuidados

| Cuidado | Sem ele |
| --- | --- |
| `MaxBytesReader` antes de ler | Um pedido de 50 GB enche o disco |
| Tipo pelos primeiros bytes | Um programa entra como “foto” |
| Nome inventado por você | `../../etc/passwd`, ou um arquivo por cima do outro |

O `DetectContentType` conhece os formatos comuns pelos 512 primeiros bytes. É uma peneira, e não uma garantia: um PDF pode ser PDF e ter algo ruim dentro. Se o público é aberto, passe um antivírus antes de liberar.

## Onde guardar

Disco local serve com **uma** cópia do serviço. Com várias, a foto fica só em uma delas. Use um serviço de objetos, como o S3. Melhor ainda: gere uma **URL assinada** e deixe o navegador enviar direto para lá. O arquivo nem passa pelo seu servidor.

> [!nao] Servir o arquivo com o tipo que o cliente declarou
>
> Um HTML “disfarçado” de imagem, servido no seu domínio, roda como página sua. Mande `Content-Disposition: attachment` e `X-Content-Type-Options: nosniff`, ou sirva de outro domínio.

> [!sim] Estenda o prazo só nesta rota
>
> Um `ReadTimeout` de 5 segundos corta um upload honesto no 3G. Dentro do handler, `http.NewResponseController(w).SetReadDeadline(...)` dá mais tempo só a este pedido.

> [!atencao] Responder cedo derruba a conexão
>
> Se você recusa sem ler o corpo até o fim, o navegador ainda está enviando, e pode mostrar “conexão interrompida” em vez da sua mensagem. Confira o tamanho também na tela, antes de enviar, para o caso comum terminar bem.
