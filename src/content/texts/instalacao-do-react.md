## Antes de começar

Você precisa do **Node.js** instalado. Ele traz o `npm`, que baixa as bibliotecas. Confira:

```bash
node -v
npm -v
```

## Dois caminhos — Vite ou framework

| | Vite | Framework (Next.js, React Router) |
| --- | --- | --- |
| O que entrega | React no navegador e mais nada | React com rotas, busca de dados e servidor |
| Ideal para | Aprender e fazer painéis internos | Sites e produtos completos |
| Você escolhe | Rotas, dados e o resto | Pouca coisa: já vem decidido |

A documentação oficial do React recomenda **começar por um framework** em aplicações novas. Para aprender o React em si, o **Vite** é mais simples, porque não mistura outros assuntos.

> [!atencao] E o Create React App?
>
> O `create-react-app` foi por anos a instalação comum. Ele foi **descontinuado em fevereiro de 2025**. Se um tutorial mandar usá-lo, troque pelo Vite.

## Instalação com Vite — passo a passo

O **Vite** é uma ferramenta de construção rápida, que serve também para Vue e Svelte.

### 1. Crie o projeto

Troque `meu-app` pelo nome que quiser. O modelo `react-ts` já vem com TypeScript.

```bash
npm create vite@latest meu-app -- --template react-ts
```

### 2. Instale as dependências

```bash
cd meu-app
npm install
```

### 3. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Abra no navegador o endereço que aparece no terminal. O padrão é `http://localhost:5173`.

---

Não é preciso instalar nada com `npm install -g`. O `npm create` baixa a versão mais recente na hora.

## O primeiro teste

Troque o conteúdo de `src/App.tsx` e salve:

```tsx src/App.tsx
export default function App() {
  return <h1>Olá, React!</h1>;
}
```

A página muda sem recarregar. É o **HMR** (Hot Module Replacement): o Vite troca só o módulo editado e, quando possível, mantém o estado da tela.

## Os comandos do projeto

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Sobe o servidor de desenvolvimento |
| `npm run build` | Confere os tipos e gera a versão final na pasta `dist` |
| `npm run preview` | Mostra localmente a versão gerada pelo build |
| `npm run lint` | Procura problemas no código |

> [!nao] Erro comum
>
> Publicar o `npm run dev` em produção. Ele serve só para desenvolver. O que vai para o ar é o conteúdo da pasta `dist`.

## Começando com um framework

```bash Next.js
npx create-next-app@latest
```

```bash React Router
npx create-react-router@latest
```

```bash Expo (celular)
npx create-expo-app@latest
```
