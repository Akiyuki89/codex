## Por que usar

- **Erros antes de rodar:** esquecer uma prop aparece no editor, e não na tela do usuário.
- **Sugestões:** o editor sabe quais props existem.
- **Mudanças seguras:** ao renomear um campo, você vê todos os lugares que quebraram.
- **Documentação viva:** o tipo diz o que o componente aceita, e não fica desatualizado.

## Começar

```bash
npm create vite@latest meu-app -- --template react-ts
```

Em um projeto que já existe, instale `typescript`, `@types/react` e `@types/react-dom`, e crie o `tsconfig.json`. O Next.js já vem com tudo.

> [!atencao] O create-react-app acabou
>
> Muitos tutoriais mandam rodar `create-react-app --template typescript`. Ele foi descontinuado em fevereiro de 2025.

## Tipando props

```tsx
type SaudacaoProps = {
  nome: string;
  idade?: number;                    // opcional
  tamanho: "pequeno" | "grande";     // só estes valores
  children: React.ReactNode;         // qualquer coisa que o React mostra
  aoFechar: (motivo: string) => void;
};

export function Saudacao({ nome, tamanho, children }: SaudacaoProps) {
  return <div className={tamanho}>Olá, {nome}! {children}</div>;
}
```

> [!sim] Função comum ou React.FC?
>
> As duas funcionam. A função comum é mais simples e aceita genéricos. O `React.FC` já não inclui `children` sozinho desde o React 18.

## Aproveitar o que já existe

```tsx
type BotaoProps = React.ComponentProps<"button"> & {
  carregando?: boolean;
};

export function Botao({ carregando, disabled, ...resto }: BotaoProps) {
  return <button {...resto} disabled={disabled || carregando} />;
}
```

O `Botao` aceita tudo que um `<button>` aceita, incluindo a `ref`.

## Eventos

| Evento | Tipo |
| --- | --- |
| `onChange` | `ChangeEvent<HTMLInputElement>` |
| `onSubmit` | `SubmitEvent<HTMLFormElement>` |
| `onClick` | `MouseEvent<HTMLButtonElement>` |
| `onKeyDown` | `KeyboardEvent<HTMLInputElement>` |

Todos vêm do pacote `react`. Escrito direto no JSX, o tipo é deduzido, e você não precisa de nada disso. O `FormEvent`, comum em exemplos antigos, está obsoleto.

## Hooks

```tsx
const [nome, setNome] = useState("");                          // deduzido
const [usuario, setUsuario] = useState<Usuario | null>(null);  // informe
const campo = useRef<HTMLInputElement>(null);
```

## Props que dependem umas das outras

```tsx
type AvisoProps =
  | { tipo: "info"; texto: string }
  | { tipo: "erro"; texto: string; aoTentar: () => void };

<Aviso tipo="erro" texto="Falhou" />
// Erro: falta a prop aoTentar
```

## Componente genérico

```tsx
type ListaProps<T> = {
  itens: T[];
  mostrar: (item: T) => React.ReactNode;
  chave: (item: T) => string;
};

export function Lista<T>({ itens, mostrar, chave }: ListaProps<T>) {
  return <ul>{itens.map((i) => <li key={chave(i)}>{mostrar(i)}</li>)}</ul>;
}
```

> [!nao] any e as para calar o erro
>
> `resposta as Usuario` não confere nada: só manda o TypeScript acreditar. O que vem de fora se valida, por exemplo com o Zod.
