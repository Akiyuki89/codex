## CSS continua sendo CSS

O React não muda a cascata, a herança, a especificidade nem o layout. Ele só oferece jeitos diferentes de **levar o CSS até o componente**. Domine o CSS antes de escolher uma biblioteca.

## As abordagens

### CSS puro

Um arquivo `.css` importado. Simples e conhecido, mas todas as classes são globais e podem colidir.

### CSS Modules

Um arquivo por componente. Os nomes são trocados por outros únicos no build, e a colisão acaba.

### Utilitários

Classes prontas e pequenas direto no JSX, como no Tailwind CSS. Rápido de montar e consistente.

### CSS-in-JS

O estilo é escrito no JavaScript, junto do componente, como no Styled Components e no Emotion.

### Bibliotecas de componentes

Botões, tabelas e janelas prontos, como no Material UI e no Ant Design.

### Estilo em linha

A prop `style`. Serve para valores calculados na hora, como a largura de uma barra.

---

## O básico em JSX

```tsx
import "./cartao.css";

export function Cartao({ ativo, progresso }: CartaoProps) {
  return (
    <div className={ativo ? "cartao cartao-ativo" : "cartao"}>
      <div className="barra" style={{ width: `${progresso}%` }} />
    </div>
  );
}
```

É **`className`**, e não `class`. No `style`, as propriedades ficam em camelCase, como `backgroundColor`, e um número sozinho vira pixels na maioria delas.

> [!nao] style para tudo
>
> O estilo em linha não tem `:hover`, media query nem animação com keyframes. Use-o só para o valor que muda.

## Como escolher

| Situação | Boa opção |
| --- | --- |
| Quer CSS comum, sem surpresas | CSS Modules |
| Quer velocidade e consistência | Tailwind CSS |
| Estilos que dependem muito de props | Styled Components |
| Painel interno, prazo curto | Material UI |

Nenhuma é melhor em tudo. O que mais pesa é o time usar **uma** e seguir um padrão.

> [!atencao] CSS-in-JS pode ter custo
>
> Algumas bibliotecas montam o CSS no navegador, enquanto a página roda. Verifique como a sua funciona com renderização no servidor antes de adotar.
