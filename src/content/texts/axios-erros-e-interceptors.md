## Tratando erros

O Axios rejeita qualquer resposta fora da faixa 200. O erro pode ter três origens:

```ts
try {
  await api.post("/pedidos", pedido);
} catch (erro) {
  if (!axios.isAxiosError(erro)) throw erro; // não veio do Axios

  if (erro.response) {
    // o servidor respondeu com erro
    console.log(erro.response.status, erro.response.data);
  } else if (erro.request) {
    // o pedido saiu, mas não houve resposta: rede ou tempo esgotado
    console.log("Sem resposta do servidor");
  } else {
    // nem chegou a sair: erro ao montar o pedido
    console.log(erro.message);
  }
}
```

## Interceptors

> [!definicao]
>
> Um **interceptor** é uma função que passa por todo pedido ou por toda resposta da instância.

```fluxo
api.get: a tela pede
Interceptor de pedido: acrescenta o token
Servidor: responde
Interceptor de resposta: trata o 401
Tela: recebe os dados
```

```ts Pedido
api.interceptors.request.use((config) => {
  const token = lerToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config; // obrigatório
});
```

```ts Resposta
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    if (axios.isAxiosError(erro) && erro.response?.status === 401) {
      irParaLogin();
    }
    return Promise.reject(erro); // o erro continua até a tela
  },
);
```

> [!nao] Engolir o erro
>
> Esquecer o `Promise.reject(erro)` transforma a falha em sucesso com `undefined`. A tela quebra depois, longe da causa.

Registre os interceptors **uma vez**, no arquivo da instância. Dentro de um componente, eles se acumulam a cada montagem.

## Autenticação

- **Bearer token:** o cabeçalho `Authorization`, como no exemplo acima.
- **HTTP Basic:** a opção `auth: { username, password }`, sempre com HTTPS.
- **Cookie:** a opção `withCredentials: true`, quando a API está em outro domínio.

> [!atencao] Onde guardar o token?
>
> O que está no `localStorage` pode ser lido por qualquer script da página, inclusive um malicioso. Um cookie **HttpOnly**, criado pelo servidor, não pode.

## Cancelar buscas antigas

Em um campo de busca, cada tecla deve cancelar o pedido anterior. Com um efeito, é automático:

```tsx
useEffect(() => {
  const controle = new AbortController();

  const espera = setTimeout(() => {
    api
      .get<Produto[]>("/produtos", { params: { busca }, signal: controle.signal })
      .then(({ data }) => setResultados(data))
      .catch((erro) => {
        if (!axios.isCancel(erro)) setErro("A busca falhou.");
      });
  }, 300);

  return () => {
    clearTimeout(espera);
    controle.abort();
  };
}, [busca]);
```

O `setTimeout` espera a pessoa parar de digitar. O `abort` descarta o que já tinha saído.

> [!sim] Só tente de novo o que é seguro
>
> Repetir um `GET` não causa problema. Repetir um `POST` pode criar dois pedidos. Só o repita se a API aceitar uma chave de idempotência.
