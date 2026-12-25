## O que mudou

> [!definicao]
>
> O **React Router 8** continua o mesmo por dentro. A mudança que mais aparece é que o pacote **`react-router-dom` acabou**.

O histórico ajuda a entender:

| Versão | Pacote para a web |
| --- | --- |
| 6 | `react-router-dom` |
| 7 | `react-router`. O `-dom` continuou, só repassando tudo |
| 8 | `react-router`. O `-dom` não existe mais |

## Trocar os imports

```bash
npm uninstall react-router-dom
npm install react-router@latest
```

```tsx Antes
import { Link, useNavigate, RouterProvider } from "react-router-dom";
```

```tsx Agora
import { Link, useNavigate } from "react-router";
import { RouterProvider } from "react-router/dom";
```

Quase tudo vem de `react-router`. O `RouterProvider` merece atenção: o pacote principal também tem um, mas o indicado para a web é o de `react-router/dom`.

## Requisitos

- **Node.js:** 22.22 ou mais recente.
- **React:** 19.2.7 ou mais recente.
- **Vite:** 7 ou mais recente, se você usa o modo Framework.

> [!atencao] Ainda está no React 18?
>
> Fique na versão 7 do React Router até atualizar o React.

## Como atualizar sem susto

### 1. Vá para a última versão 7

Ela mostra avisos sobre tudo o que vai deixar de existir.

### 2. Ligue as future flags

São opções que ativam, uma por vez, o comportamento da versão 8. A `v8_middleware`, por exemplo, liga o middleware nas rotas.

### 3. Troque os imports

Substitua `react-router-dom` por `react-router` em todo o projeto.

### 4. Instale a versão 8

Com os passos anteriores feitos, sobra pouca coisa para quebrar.

---

> [!sim] Uma mudança por vez
>
> Faça um commit e publique a cada passo. Se algo quebrar, você sabe qual foi a causa.

Vindo da versão **5**, o salto é maior: `Switch`, `Redirect`, `useHistory` e `exact` não existem mais. A tabela de tradução está em **Configurando o React Router**.
