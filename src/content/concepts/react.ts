import type { ConceptMap } from "../types";

export const react = {
  "componentes-e-props": {
    slug: "componentes-e-props",
    title: "Componentes e props",
    domain: "front-end",
    track: "react",
    aliases: ["Componente", "Props", "JSX"],
    keywords: ["children", "chave", "key", "composição", "interface"],
    summary: "Componentes são funções que descrevem partes da tela. Props são os dados que recebem de quem os usa.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Lista", detail: "Tem os dados dos produtos." },
        { title: "Props", detail: "`nome` e `preco` descem para cada item." },
        { title: "Produto", detail: "Devolve o trecho de interface." },
      ],
    },
    visualCaption: "Os dados descem do componente pai para os filhos.",
    whatItIs: ["Um componente React é uma função cujo nome começa com maiúscula e que devolve a descrição de uma parte da interface, em geral escrita em JSX. As props são o argumento dessa função."],
    problem: ["Telas repetem estruturas. Copiar a marcação de cada cartão espalha a mesma correção por vários lugares. Um componente concentra a estrutura e recebe só o que varia."],
    howItWorks: [
      "O pai usa o componente como uma tag e passa as props.",
      "O React chama a função e recebe a descrição da interface.",
      "Quando o pai renderiza de novo com outras props, o filho também é atualizado.",
      "Para responder a eventos, o pai passa uma função, e o filho a chama.",
    ],
    whenToUse: ["Um trecho se repete com dados diferentes.", "Uma parte da tela tem responsabilidade clara, mesmo que apareça uma só vez."],
    limitations: ["Props são somente leitura. O filho não deve alterá-las.", "Passar a mesma prop por muitos níveis cansa. Composição com `children` ou contexto pode resolver.", "Dividir demais dificulta seguir o fluxo."],
    example: {
      intro: "Uma lista que reutiliza o componente `Produto`.",
      samples: [{ language: "TSX", code: `interface ProdutoProps {
  nome: string;
  preco: number;
}

function Produto({ nome, preco }: ProdutoProps) {
  return <li>{nome}: R$ {preco}</li>;
}

export function Lista() {
  const produtos = [
    { id: 1, nome: "Caderno", preco: 20 },
    { id: 2, nome: "Caneta", preco: 3 },
  ];

  return (
    <ul>
      {produtos.map((produto) => (
        <Produto key={produto.id} nome={produto.nome} preco={produto.preco} />
      ))}
    </ul>
  );
}` }],
      result: "• Caderno: R$ 20\n• Caneta: R$ 3",
      explanation: "O mesmo componente é usado duas vezes com props diferentes. `key` identifica cada item para o React e não chega ao componente como prop.",
    },
    commonMistake: {
      title: "Usar o índice como key em listas que mudam",
      description: "Se um item for inserido no início, todos os índices mudam e o React associa o estado ao item errado. Use um identificador do próprio dado.",
      sample: { language: "TSX", code: `{tarefas.map((tarefa, indice) => (
  <Tarefa key={indice} {...tarefa} />
))}` },
    },
    related: ["estado-no-react", "server-components", "programacao-funcional"],
  },
  "estado-no-react": {
    slug: "estado-no-react",
    title: "Estado no React",
    domain: "front-end",
    track: "react",
    aliases: ["useState", "State", "Estado"],
    keywords: ["hook", "renderização", "imutabilidade", "setState"],
    summary: "Dados que um componente guarda entre renderizações e que, ao mudar, atualizam a tela.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Clique", detail: "Chama `setTotal`." },
        { title: "Nova renderização", detail: "O React chama o componente com o novo estado." },
        { title: "Tela", detail: "Só o que mudou é atualizado no DOM." },
      ],
    },
    visualCaption: "Você muda o estado, e o React cuida da tela.",
    whatItIs: ["Estado é a memória de um componente. O hook `useState` devolve o valor atual e uma função para solicitar a mudança."],
    problem: ["Uma variável comum é recriada a cada chamada da função e, ao mudar, não avisa o React. O estado persiste entre renderizações e dispara a atualização."],
    howItWorks: [
      "`useState(inicial)` cria o estado na primeira renderização.",
      "A função de atualização agenda uma nova renderização.",
      "Durante uma renderização, o valor do estado é fixo, como uma fotografia.",
      "Quando o novo valor depende do anterior, passe uma função: `setTotal((atual) => atual + 1)`.",
    ],
    whenToUse: ["Texto digitado, item selecionado, painel aberto ou fechado.", "Dados que mudam por interação e afetam o que aparece."],
    limitations: ["O que pode ser calculado a partir de props ou de outro estado não deve virar estado.", "Estado usado por dois componentes precisa subir para um ancestral comum.", "Objetos e arrays devem ser substituídos, não alterados."],
    example: {
      intro: "Um contador que muda a cada clique.",
      samples: [{ language: "TSX", code: `import { useState } from "react";

export function Contador() {
  const [total, setTotal] = useState(0);

  return (
    <button onClick={() => setTotal((atual) => atual + 1)}>
      Cliques: {total}
    </button>
  );
}` }],
      result: "Ao carregar: Cliques: 0\nApós dois cliques: Cliques: 2",
      explanation: "Cada clique agenda uma renderização. O React chama `Contador` de novo e atualiza o texto do botão.",
    },
    commonMistake: {
      title: "Alterar o array ou objeto existente",
      description: "`push` modifica o mesmo array. Como a referência não muda, o React entende que o estado é igual e pode não atualizar a tela.",
      sample: { language: "TSX", code: `// Errado
itens.push(novo);
setItens(itens);

// Certo
setItens([...itens, novo]);` },
    },
    related: ["componentes-e-props", "efeitos-no-react", "programacao-funcional"],
  },
  "efeitos-no-react": {
    slug: "efeitos-no-react",
    title: "Efeitos no React",
    domain: "front-end",
    track: "react",
    aliases: ["useEffect", "Efeito", "Effects"],
    keywords: ["hook", "sincronização", "dependências", "limpeza", "cleanup"],
    summary: "Sincronizam um componente com algo fora do React, como um temporizador ou uma conexão.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Renderização", detail: "A tela é atualizada." },
        { title: "Efeito", detail: "Conecta ao sistema externo." },
        { title: "Limpeza", detail: "Desconecta antes de repetir ou ao sair da tela." },
      ],
    },
    visualCaption: "Todo efeito que inicia algo deve saber encerrar.",
    whatItIs: ["O hook `useEffect` executa código depois que o React atualiza a tela. Serve para ligar o componente a sistemas externos: eventos do navegador, conexões, temporizadores e bibliotecas que não usam React."],
    problem: ["A renderização precisa ser pura, sem alterar nada de fora. O efeito dá um lugar próprio para essa ligação e para desfazê-la."],
    howItWorks: [
      "Depois da renderização, o React executa a função do efeito.",
      "O array de dependências indica quais valores, ao mudar, exigem nova sincronização.",
      "Antes de repetir o efeito, o React executa a função de limpeza anterior.",
      "Em desenvolvimento, o Strict Mode monta o componente uma vez a mais para revelar limpezas ausentes.",
    ],
    whenToUse: ["Assinar eventos de `window`.", "Manter uma conexão aberta enquanto o componente está na tela.", "Integrar um mapa ou gráfico de outra biblioteca."],
    limitations: ["Para calcular um valor na renderização, não é preciso efeito.", "Para reagir a um clique, use a função do evento.", "Buscar dados em efeitos exige tratar respostas fora de ordem. Um framework ou biblioteca de dados costuma resolver melhor."],
    example: {
      intro: "Um relógio que atualiza a cada segundo e para quando sai da tela.",
      samples: [{ language: "TSX", code: `import { useEffect, useState } from "react";

export function Cronometro() {
  const [segundos, setSegundos] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSegundos((atual) => atual + 1);
    }, 1000);

    return () => clearInterval(id);
  }, []);

  return <p>{segundos} s</p>;
}` }],
      result: "0 s\n1 s\n2 s",
      explanation: "O array vazio indica que o efeito não depende de props nem de estado. A função devolvida cancela o temporizador quando o componente é removido.",
    },
    commonMistake: {
      title: "Usar efeito para derivar dados",
      description: "O nome completo pode ser calculado durante a renderização. Com efeito, a tela aparece primeiro com o valor antigo e é renderizada de novo.",
      sample: { language: "TSX", code: `// Desnecessário
useEffect(() => {
  setCompleto(nome + " " + sobrenome);
}, [nome, sobrenome]);

// Suficiente
const completo = nome + " " + sobrenome;` },
    },
    related: ["estado-no-react", "escopo-e-closures", "server-components"],
  },
} satisfies ConceptMap;
