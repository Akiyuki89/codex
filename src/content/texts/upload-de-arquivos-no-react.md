> [!definicao]
>
> Fazer **upload** é mandar um arquivo do aparelho da pessoa para o servidor. Na tela, são quatro passos: **escolher, conferir, mostrar e enviar**.

> [!analogia] O balcão dos correios
>
> O atendente pesa o pacote (**tamanho**), pergunta o que há dentro (**tipo**), cola a etiqueta (**prévia**) e entrega um código para você **acompanhar** a viagem (**progresso**). Recusar no balcão poupa todo mundo: ninguém quer descobrir em outra cidade que o pacote era pesado demais.

```animacao
balcao-dos-correios-react
```

## Escolher e conferir

```ts conferir.ts
const LIMITE = 5 * 1024 * 1024; // 5 MB
const TIPOS = ["image/jpeg", "image/png", "image/webp"];

export function conferir(arquivo: File): string | null {
  if (!TIPOS.includes(arquivo.type)) return "Envie uma imagem JPG, PNG ou WebP.";
  if (arquivo.size > LIMITE) return "A imagem passa de 5 MB.";
  return null;
}
```

```tsx EscolherFoto.tsx
import { useEffect, useState } from "react";
import { conferir } from "./conferir";

export function EscolherFoto({ aoEscolher }: { aoEscolher: (foto: File) => void }) {
  const [erro, setErro] = useState<string | null>(null);
  const [foto, setFoto] = useState<File | null>(null);
  const [previa, setPrevia] = useState<string>();

  useEffect(() => {
    if (!foto) return;
    const endereco = URL.createObjectURL(foto);
    setPrevia(endereco);
    return () => URL.revokeObjectURL(endereco); // libera a memória
  }, [foto]);

  function receber(arquivo: File | undefined) {
    if (!arquivo) return; // a pessoa cancelou
    const problema = conferir(arquivo);
    setErro(problema);
    if (problema) return;
    setFoto(arquivo);
    aoEscolher(arquivo);
  }

  return (
    <div
      onDragOver={(evento) => evento.preventDefault()}
      onDrop={(evento) => {
        evento.preventDefault();
        receber(evento.dataTransfer.files[0]);
      }}
    >
      <label>
        Escolha uma foto ou arraste até aqui
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(evento) => receber(evento.target.files?.[0])}
        />
      </label>
      {erro && <p role="alert">{erro}</p>}
      {foto && previa && <img src={previa} alt={`Prévia de ${foto.name}`} width={160} />}
    </div>
  );
}
```

- **Sem `value`.** Por segurança, o navegador não deixa uma página escolher um arquivo. O campo é sempre [não controlado](/conceitos/inputs-controlados).
- **`accept`** só filtra a janela de escolha. A pessoa pode trocar o filtro ou arrastar outra coisa, por isso existe o `conferir`.
- **`createObjectURL`** cria um endereço temporário que aponta para o arquivo na memória. Sem o `revokeObjectURL`, ele fica ocupando espaço até a página fechar.
- **`onDragOver` com `preventDefault`** avisa que ali se pode soltar. Sem ele, o navegador abre a imagem no lugar da sua página.

O arrastar é um extra. O `<input>` continua lá para quem usa teclado e celular.

## Enviar

O arquivo vai em um `FormData`, o mesmo formato dos formulários:

```ts enviar.ts
export async function enviarFoto(foto: File) {
  const dados = new FormData();
  dados.append("foto", foto);

  const resposta = await fetch("/api/fotos", { method: "POST", body: dados });
  if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
}
```

> [!nao] Escrever o Content-Type na mão
>
> Com `FormData`, o navegador cria o cabeçalho com um separador sorteado. Se você escreve `multipart/form-data` por conta própria, o separador falta, e o servidor não entende nada.

## A barra de progresso

O `fetch` não conta quanto já subiu. O `XMLHttpRequest`, mais antigo, conta:

```ts enviarComProgresso.ts
export function enviarComProgresso(foto: File, aoAndar: (porcento: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const pedido = new XMLHttpRequest();
    const dados = new FormData();
    dados.append("foto", foto);

    pedido.upload.onprogress = (evento) => {
      if (evento.lengthComputable) {
        aoAndar(Math.round((evento.loaded / evento.total) * 100));
      }
    };
    pedido.onload = () =>
      pedido.status < 300 ? resolve() : reject(new Error(`Erro ${pedido.status}`));
    pedido.onerror = () => reject(new Error("Sem conexão"));

    pedido.open("POST", "/api/fotos");
    pedido.send(dados);
  });
}
```

Mostre com `<progress max={100} value={porcento} />`. O [Axios](/conceitos/axios-no-react) oferece o mesmo pela opção `onUploadProgress`.

## Arquivos grandes

Mandar um vídeo de 2 GB pela sua API ocupa o servidor à toa. O caminho comum é outro:

```fluxo
Tela: pede permissão para enviar
API: confere quem é e devolve uma URL assinada
Tela: envia direto para o armazenamento
Tela: avisa a API que terminou
```

> [!atencao] A conferência na tela é só gentileza
>
> O `arquivo.type` vem da **extensão** do nome: um programa renomeado para `foto.png` passa. Quem protege é o servidor, que confere o conteúdo, limita o tamanho e troca o nome do arquivo. Veja o outro lado em [upload no NestJS](/conceitos/upload-de-arquivos-no-nestjs).
