> [!definicao]
>
> O **Recados** é um mural: a tela mostra recados, e a **API** guarda e devolve a lista. Todos os artigos desta trilha publicam este mesmo projeto.

> [!analogia] O boneco da aula de primeiros socorros
>
> O instrutor não treina em gente de verdade. Usa um **boneco** simples, sempre o mesmo, para todos aprenderem o movimento. O Recados é o nosso boneco: pequeno, e com tudo o que importa.

```animacao
boneco-de-treino-deploys
```

## As pastas

```arvore
recados/
├── api/
│   ├── app.js        # as rotas
│   ├── index.js      # abre a porta
│   └── package.json
└── web/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        └── main.jsx
```

## A API

```js api/app.js
import express from "express";
import cors from "cors";

const app = express();

app.use(cors({ origin: process.env.WEB_URL ?? "http://localhost:5173" }));
app.use(express.json());

const recados = [{ id: 1, texto: "Oi, mundo!" }];

app.get("/saude", (req, res) => {
  res.json({ ok: true });
});

app.get("/recados", (req, res) => {
  res.json(recados);
});

app.post("/recados", (req, res) => {
  const texto = String(req.body?.texto ?? "").trim();
  if (!texto) return res.status(400).json({ erro: "Escreva alguma coisa." });
  const novo = { id: recados.length + 1, texto };
  recados.push(novo);
  res.status(201).json(novo);
});

export default app;
```

O arquivo termina com `export default app` e **não abre porta nenhuma**. Quem abre é o `index.js`, mostrado em [preparar a API](/conceitos/preparar-a-api-para-o-deploy).

## O front

```tsx web/src/App.jsx
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export function App() {
  const [recados, setRecados] = useState([]);
  const [erro, setErro] = useState("");

  useEffect(() => {
    fetch(`${API}/recados`)
      .then((resposta) => resposta.json())
      .then(setRecados)
      .catch(() => setErro("A API não respondeu."));
  }, []);

  if (location.pathname === "/sobre") return <p>Um mural de recados.</p>;

  return (
    <main>
      <h1>Recados</h1>
      {erro && <p>{erro}</p>}
      <ul>
        {recados.map((recado) => (
          <li key={recado.id}>{recado.texto}</li>
        ))}
      </ul>
      <a href="/sobre">Sobre</a>
    </main>
  );
}
```

A tela `/sobre` existe só no JavaScript. Ela vai render uma lição quando você apertar F5 depois do deploy.

## Rode os dois

Abra dois terminais, um para cada pasta:

```bash
cd api && npm install express cors && npm run dev
```

```bash
cd web && npm install && npm run dev
```

Confira a API antes de olhar a tela:

```bash
curl localhost:3000/recados
```

```text
[{"id":1,"texto":"Oi, mundo!"}]
```

> [!sim] Suba os dois para o GitHub em um repositório só
>
> As plataformas sabem olhar apenas para uma pasta. Você vai dizer a uma "use `web`" e a outra "use `api`".

> [!nao] Publicar o que não roda em casa
>
> Se dá erro no seu terminal, vai dar erro lá, só que com um log mais difícil de ler.

> [!atencao] A memória é de peixinho
>
> A lista vive dentro do programa. Reiniciou, voltou para um recado só. Em funções, isso pode acontecer entre dois pedidos seguidos. Guardar de verdade é trabalho do banco.
