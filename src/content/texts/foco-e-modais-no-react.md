> [!definicao]
>
> O **foco** marca **qual elemento recebe o teclado** agora. Um **modal** é uma janela que toma o foco para si até ser fechada, e depois **o devolve**.

> [!analogia] A lanterna no quarto escuro
>
> Quem navega pelo teclado vê a tela com uma lanterna: só existe o ponto iluminado. Se você abre uma porta e a lanterna **continua apontando para a parede antiga**, a pessoa não sabe que a porta abriu. E se a luz se apaga quando a porta fecha, ela recomeça do canto do quarto.

```animacao
lanterna-no-escuro-react
```

## O modal com o dialog

O navegador já tem o [`<dialog>`](/conceitos/elemento-dialog). O React só precisa ligar a prop `aberto` aos métodos dele:

```tsx Modal.tsx
import { useEffect, useId, useRef, type ReactNode } from "react";

type ModalProps = {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  children: ReactNode;
};

export function Modal({ aberto, aoFechar, titulo, children }: ModalProps) {
  const janela = useRef<HTMLDialogElement>(null);
  const idDoTitulo = useId();

  useEffect(() => {
    if (!aberto) return;
    const dialogo = janela.current;
    dialogo?.showModal();
    return () => dialogo?.close();
  }, [aberto]);

  return (
    <dialog ref={janela} aria-labelledby={idDoTitulo} onCancel={aoFechar}>
      <h2 id={idDoTitulo}>{titulo}</h2>
      {aberto && children}
    </dialog>
  );
}
```

```tsx Fotos.tsx
import { useState } from "react";
import { Modal } from "./Modal";

export function Fotos({ apagar }: { apagar: () => void }) {
  const [confirmando, setConfirmando] = useState(false);

  return (
    <>
      <button onClick={() => setConfirmando(true)}>Apagar foto</button>

      <Modal aberto={confirmando} aoFechar={() => setConfirmando(false)} titulo="Apagar a foto?">
        <p>Ela não poderá ser recuperada.</p>
        <button onClick={() => setConfirmando(false)}>Cancelar</button>
        <button onClick={() => { apagar(); setConfirmando(false); }}>Apagar</button>
      </Modal>
    </>
  );
}
```

## Quem faz o quê

| Comportamento | Quem cuida |
| --- | --- |
| Foco entra no primeiro botão | `showModal()` |
| Resto da página não recebe clique nem Tab | `showModal()` |
| Aparece acima de tudo, sem [portal](/conceitos/portals-no-react) | `showModal()` |
| Esc fecha | O navegador, que avisa pelo `onCancel` |
| Foco volta para “Apagar foto” | `close()` |
| Saber se está aberto | O seu estado |

Por que o `onCancel`? O Esc fecha a janela **sem passar pelo React**. Se ninguém avisasse o pai, o estado continuaria `true`, e o botão “Apagar foto” não abriria mais nada.

O `{aberto && children}` faz o conteúdo recomeçar limpo a cada abertura. Bom para um formulário.

## Outros momentos de decidir o foco

| O que aconteceu | Para onde levar |
| --- | --- |
| Mudou de página | O título da página nova |
| Formulário com erro | O primeiro campo errado |
| Um item foi removido | O próximo item, ou o título da lista |
| Entrou uma linha nova | O campo da linha nova |
| Mensagem de sucesso | Lugar nenhum: use `role="status"` |

O caso da remoção costuma ser esquecido. O botão com foco some, e o foco cai no começo da página:

```tsx Lista.tsx
import { useRef, useState } from "react";

export function Lista({ iniciais }: { iniciais: string[] }) {
  const [itens, setItens] = useState(iniciais);
  const titulo = useRef<HTMLHeadingElement>(null);

  function remover(item: string) {
    setItens((atuais) => atuais.filter((x) => x !== item));
    titulo.current?.focus(); // não deixa a lanterna apagar
  }

  return (
    <>
      <h2 ref={titulo} tabIndex={-1}>Lista de compras</h2>
      <ul>
        {itens.map((item) => (
          <li key={item}>
            {item} <button onClick={() => remover(item)}>Remover {item}</button>
          </li>
        ))}
      </ul>
    </>
  );
}
```

> [!nao] autoFocus em tudo
>
> Levar o foco para o campo de busca assim que a página abre faz o leitor de tela pular o título e abre o teclado no celular. Reserve para quando a pessoa **acabou de pedir** aquele campo.

> [!nao] Mexer no foco porque o mouse passou
>
> Foco só muda por algo que a pessoa fez de propósito.

> [!atencao] Modal é uma interrupção
>
> Antes de criar um, pergunte se dá para mostrar na própria página ou **desfazer depois**. “Foto apagada. Desfazer” costuma ser melhor do que “Tem certeza?”, que todo mundo aprende a clicar sem ler.
