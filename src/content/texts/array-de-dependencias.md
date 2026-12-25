## O que é?

> [!definicao]
>
> O **array de dependências** é o segundo argumento do `useEffect`. Ele diz **quais valores**, ao mudar, fazem o efeito rodar de novo.

O efeito sempre roda na montagem. O array decide o que acontece depois.

| Como escrever | Quando o efeito roda |
| --- | --- |
| `useEffect(fn)` | Depois de **toda** renderização |
| `useEffect(fn, [])` | Só na montagem |
| `useEffect(fn, [a, b])` | Na montagem e quando `a` ou `b` mudar |

## Array vazio

Use quando o efeito **não lê nenhum valor** das props ou do estado.

```tsx
useEffect(() => {
  function aoRedimensionar() {
    console.log("Largura:", window.innerWidth);
  }

  window.addEventListener("resize", aoRedimensionar);
  return () => window.removeEventListener("resize", aoRedimensionar);
}, []);
```

## Array com dependências

O efeito usa o `usuarioId`. Quando ele muda, os dados precisam ser buscados de novo.

```tsx
function Perfil({ usuarioId }: { usuarioId: string }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    let ativo = true;

    buscarUsuario(usuarioId).then((dados) => {
      if (ativo) setUsuario(dados);
    });

    return () => {
      ativo = false;
    };
  }, [usuarioId]);

  return <p>{usuario ? usuario.nome : "Carregando..."}</p>;
}
```

O `ativo` evita uma falha discreta. Se a pessoa troca de perfil depressa, a resposta antiga pode chegar **depois** da nova e aparecer no lugar errado.

## Você não escolhe as dependências

A lista não é uma preferência. Ela é um **inventário**: todo valor das props, do estado ou do componente que o efeito lê precisa estar lá. O lint avisa quando falta algum.

> [!nao] Calar o lint
>
> Tirar um item da lista “para não rodar toda hora” faz o efeito usar um valor velho. O erro aparece longe dali, semanas depois.

> [!sim] Mudar o código
>
> Se o efeito roda demais, faça com que ele **precise de menos coisas**.

## Como precisar de menos

### Atualize pelo valor anterior

`setTotal(total + 1)` exige `total` na lista. Já `setTotal((t) => t + 1)` não exige.

### Crie o objeto dentro do efeito

Objetos e funções declarados no componente são novos a cada renderização. Na lista, eles fazem o efeito rodar sempre.

### Separe em dois efeitos

Um efeito que cuida de dois assuntos roda quando qualquer um deles muda.

---

```tsx Roda sempre
const opcoes = { sala, servidor }; // objeto novo a cada renderização

useEffect(() => {
  const conexao = conectar(opcoes);
  return () => conexao.fechar();
}, [opcoes]);
```

```tsx Roda só quando precisa
useEffect(() => {
  const opcoes = { sala, servidor };
  const conexao = conectar(opcoes);
  return () => conexao.fechar();
}, [sala, servidor]);
```

> [!atencao] Ciclo infinito
>
> Um efeito que muda um estado que está na própria lista roda para sempre, se o valor for sempre novo. O React interrompe com **Maximum update depth exceeded**.
